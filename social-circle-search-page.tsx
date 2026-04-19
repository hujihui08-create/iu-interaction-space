"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ChevronLeft,
  Search,
  X,
  Clock,
  TrendingUp,
  SearchX,
} from "lucide-react";
import { useNavigation } from "./navigation-context";
import type {
  SearchHistoryItem,
  SearchCategory,
  SocialPost,
  Topic,
} from "./types/social-circle";
import {
  mockPosts,
  mockTopics,
  mockUsers,
  mockSearchHotKeywords,
} from "./data/social-circle-mock-data";
import { getAvatarUrl } from "./avatar-data";
import {
// ============ 常量 ============

const DEBOUNCE_MS = 300;
const MAX_HISTORY_COUNT = 10;
const HISTORY_STORAGE_KEY = "social_circle_search_history";

const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };

/** Tab 配置 */
const TABS: { key: SearchCategory; label: string }[] = [
  { key: "posts", label: "动态" },
  { key: "topics", label: "话题" },
  { key: "users", label: "用户" },
];

// ============ 工具函数 ============

/** 从 localStorage 读取搜索历史 */
function loadSearchHistory(): SearchHistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/** 将搜索历史写入 localStorage */
function saveSearchHistory(history: SearchHistoryItem[]) {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  } catch {
    // ignore
  }
}

/** 搜索过滤 - 动态 */
function searchPosts(query: string): SocialPost[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return mockPosts.filter(
    (p) =>
      p.content.toLowerCase().includes(q) ||
      p.authorName.toLowerCase().includes(q) ||
      p.authorTags?.some((t) => t.toLowerCase().includes(q)) ||
      p.topics?.some((t) => t.name.toLowerCase().includes(q))
  );
}

/** 搜索过滤 - 话题 */
function searchTopics(query: string): Topic[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return mockTopics.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.description?.toLowerCase().includes(q)
  );
}

/** 搜索过滤 - 用户 */
function searchUsers(query: string): typeof mockUsers {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return mockUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(q) ||
      u.tags?.some((t) => t.toLowerCase().includes(q))
  );
}

// ============ 子组件：骨架屏 ============

function SkeletonCard() {
  return (
    <motion.div
      className="bg-[#2A2545] rounded-2xl p-4 space-y-3"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING_STANDARD}
    >
      {/* 头像 + 名称行 */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-white/10 shimmer" />
        <div className="flex-1">
          <div className="h-4 w-24 rounded bg-white/10 shimmer mb-1.5" />
          <div className="h-3 w-16 rounded bg-white/5 shimmer" />
        </div>
      </div>
      {/* 内容行 */}
      <div className="space-y-2">
        <div className="h-3 w-full rounded bg-white/8 shimmer" />
        <div className="h-3 w-4/5 rounded bg-white/8 shimmer" />
      </div>
      {/* 图片占位 */}
      <div className="h-36 rounded-xl bg-white/6 shimmer" />
      {/* 底部交互行 */}
      <div className="flex gap-4 pt-1">
        {[40, 50, 35].map((w, i) => (
          <div key={i} className={`h-3 w-${w / 4} rounded bg-white/6 shimmer`} style={{ width: `${w}px` }} />
        ))}
      </div>
    </motion.div>
  );
}

// ============ 子组件：无结果状态 ============

function EmptyResultState() {
  return (
    <motion.div
      className="flex flex-col items-center justify-center py-20 px-8"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={SPRING_STANDARD}
    >
      <SearchX size={56} strokeWidth={1.2} className="text-white/30 mb-4" />
      <p className="text-white/60 text-base font-medium mb-2">未找到相关内容</p>
      <p className="text-white/40 text-sm text-center">
        试试其他关键词或浏览热门话题
      </p>
    </motion.div>
  );
}

// ============ 主组件属性 ============

interface SocialCircleSearchPageProps {
  onBack?: () => void;
  onItemClick?: (category: string, id: string) => void;
  [key: string]: any;
}

// ============ 主组件 ============

/**
 * 社友圈搜索页面
 *
 * 功能特性：
 * - 固定顶部搜索框，支持自动聚焦、返回、清空
 * - 防抖实时搜索（300ms），Enter 立即触发
 * - localStorage 持久化搜索历史（最近10条），pill 标签展示，清除前二次确认
 * - 热门搜索标签（最多8个），渐变样式，点击直接搜索
 * - 三分类结果 Tab（动态/话题/用户），下划线 layoutId spring 切换动画
 * - 搜索中骨架屏（shimmer 占位）
 * - 无结果空态提示
 * - 初始状态仅展示历史 + 热门搜索
 */
export default function SocialCircleSearchPage({
  onBack,
  onItemClick,
}: SocialCircleSearchPageProps) {
  // ---- 导航 ----
  const { goBack } = useNavigation();

  // ---- 状态 ----
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<SearchCategory>("posts");
  const [isLoading, setIsLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<{
    posts: SocialPost[];
    topics: Topic[];
    users: typeof mockUsers;
  }>({ posts: [], topics: [], users: [] });
  const [hasSearched, setHasSearched] = useState(false);
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // ---- Refs ----
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // ---- 初始化搜索历史 ----
  useEffect(() => {
    setHistory(loadSearchHistory());
  }, []);

  // ---- 防抖搜索逻辑 ----
  const performSearch = useCallback(
    (keyword: string) => {
      setIsLoading(true);

      // 模拟网络延迟
      setTimeout(() => {
        const results = {
          posts: searchPosts(keyword),
          topics: searchTopics(keyword),
          users: searchUsers(keyword),
        };
        setSearchResults(results);
        setIsLoading(false);
        setHasSearched(true);

        // 记录到历史（去重）
        if (keyword.trim()) {
          const newRecord: SearchHistoryItem = {
            keyword: keyword.trim(),
            searchedAt: new Date(),
          };
          setHistory((prev) => {
            const filtered = prev.filter(
              (item) => item.keyword !== keyword.trim()
            );
            const updated = [newRecord, ...filtered].slice(0, MAX_HISTORY_COUNT);
            saveSearchHistory(updated);
            return updated;
          });
        }
      }, 500); // 模拟 API 延迟
    },
    []
  );

  // 输入变化时防抖
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!query.trim()) {
      setHasSearched(false);
      setSearchResults({ posts: [], topics: [], users: [] });
      return;
    }

    debounceRef.current = setTimeout(() => {
      performSearch(query);
    }, DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, performSearch]);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  // ---- 事件处理 ----

  /** 返回 */
  const handleBack = () => {
    if (onBack) onBack();
    else goBack();
  };

  /** 输入变化 */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
  };

  /** Enter 键立即搜索 */
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (debounceRef.current) clearTimeout(debounceRef.current);
      performSearch(query);
    }
  };

  /** 清空输入 */
  const handleClearInput = () => {
    setQuery("");
    setHasSearched(false);
    setSearchResults({ posts: [], topics: [], users: [] });
    inputRef.current?.focus();
  };

  /** 点击历史记录 / 热门标签搜索 */
  const handleKeywordClick = (keyword: string) => {
    setQuery(keyword);
    performSearch(keyword);
  };

  /** 清除所有历史 */
  const handleClearHistory = () => {
    setShowClearConfirm(true);
  };

  /** 确认清除历史 */
  const confirmClearHistory = () => {
    setHistory([]);
    saveSearchHistory([]);
    setShowClearConfirm(false);
  };

  /** 取消清除 */
  const cancelClearHistory = () => {
    setShowClearConfirm(false);
  };

  // ---- 当前 Tab 的结果数据 ----
  const currentResults =
    activeTab === "posts"
      ? searchResults.posts
      : activeTab === "topics"
      ? searchResults.topics
      : searchResults.users;

  // ---- 渲染 ----

  return (
    <div className="min-h-screen bg-[#1E1B38] text-white flex flex-col">
      {/* ========== 8.1 搜索框（固定顶部）========== */}
      <header className="sticky top-0 z-30 px-4 pt-12 pb-3 bg-[#1E1B38]/95 backdrop-blur-md">
        <div className="flex items-center gap-3">
          {/* 返回按钮 */}
          <motion.button
            onClick={handleBack}
            className="w-10 h-10 shrink-0 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white/70 hover:bg-white/[0.1] hover:text-white transition-colors"
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
          >
            <ChevronLeft size={22} />
          </motion.button>

          {/* 搜索框 */}
          <div className="flex-1 relative">
            <div className="bg-[#2A2545] rounded-full px-4 py-2.5 flex items-center gap-3">
              {/* 搜索图标 */}
              <Search size={18} className="text-white/40 shrink-0" />

              {/* 输入框 */}
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                autoFocus
                placeholder="搜索动态、话题、用户"
                className="flex-1 bg-transparent outline-none text-sm text-white placeholder:text-white/30 min-w-0"
              />

              {/* 清除按钮 */}
              <AnimatePresence>
                {query.length > 0 && (
                  <motion.button
                    onClick={handleClearInput}
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={{ duration: 0.15 }}
                    className="w-5 h-5 rounded-full bg-white/15 flex items-center justify-center hover:bg-white/25 transition-colors shrink-0"
                  >
                    <X size={12} className="text-white/60" />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </header>

      {/* ========== 内容区域（可滚动）========== */}
      <main className="flex-1 overflow-y-auto scrollbar-hide px-4 pb-8">
        {/* ---------- 初始状态：历史 + 热门 ---------- */}
        {!hasSearched && (
          <AnimatePresence mode="wait">
            <motion.div
              key="initial"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={SPRING_STANDARD}
              className="pt-4 space-y-6"
            >
              {/* 8.3 搜索历史区块 */}
              {history.length > 0 && (
                <section>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Clock size={15} className="text-white/40" />
                      <h3 className="text-sm font-medium text-white/60">
                        搜索历史
                      </h3>
                    </div>
                    <button
                      onClick={handleClearHistory}
                      className="text-xs text-white/40 hover:text-white/60 transition-colors"
                    >
                      清除
                    </button>
                  </div>

                  {/* 历史 pill 标签列表 */}
                  <div className="flex flex-wrap gap-2">
                    {history.map((item) => (
                      <motion.button
                        key={`${item.keyword}-${item.searchedAt}`}
                        onClick={() => handleKeywordClick(item.keyword)}
                        className="bg-white/5 px-3 py-1.5 rounded-full text-sm text-white/70 hover:bg-white/10 hover:text-white/90 transition-colors"
                        whileTap={{ scale: 0.95 }}
                      >
                        {item.keyword}
                      </motion.button>
                    ))}
                  </div>
                </section>
              )}

              {/* 8.4 热门搜索标签 */}
              <section>
                <div className="flex items-center gap-2 mb-3">
                  <TrendingUp size={15} className="text-[#B39EEB]/60" />
                  <h3 className="text-sm font-medium text-white/60">
                    热门搜索
                  </h3>
                </div>

                <div className="flex flex-wrap gap-2">
                  {mockSearchHotKeywords.slice(0, 8).map((keyword, index) => (
                    <motion.button
                      key={keyword}
                      onClick={() => handleKeywordClick(keyword)}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: index * 0.04,
                        ...SPRING_STANDARD,
                      }}
                      className="bg-gradient-to-r from-[#B39EEB]/20 to-[#F1A7C5]/20 px-3 py-1.5 rounded-full text-sm text-[#B39EEB] border border-[#B39EEB]/20 hover:border-[#B39EEB]/40 hover:from-[#B39EEB]/30 hover:to-[#F1A7C5]/30 transition-all"
                      whileTap={{ scale: 0.95 }}
                    >
                      {keyword}
                    </motion.button>
                  ))}
                </div>
              </section>
            </motion.div>
          </AnimatePresence>
        )}

        {/* ---------- 搜索结果区域 ---------- */}
        {hasSearched && (
          <AnimatePresence mode="wait">
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={SPRING_STANDARD}
              className="pt-4"
            >
              {/* 8.5 分类 Tab 栏 */}
              <div className="flex items-center gap-6 border-b border-white/[0.06] mb-4 pb-0 relative">
                {TABS.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`relative py-2.5 text-sm font-medium transition-colors ${
                      activeTab === tab.key
                        ? "text-white"
                        : "text-white/40 hover:text-white/60"
                    }`}
                  >
                    {tab.label}
                    {activeTab === tab.key && (
                      <motion.div
                        layoutId="search-tab-indicator"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] rounded-full"
                        transition={SPRING_STANDARD}
                      />
                    )}
                  </button>
                ))}
              </div>

              {/* 结果内容区 */}
              <div className="mt-2">
                {/* 加载骨架屏 */}
                {isLoading && (
                  <div className="space-y-4">
                    {[...Array(4)].map((_, i) => (
                      <SkeletonCard key={`skel-${i}`} />
                    ))}
                  </div>
                )}

                {/* 无结果 */}
                {!isLoading && currentResults.length === 0 && (
                  <EmptyResultState />
                )}

                {/* 动态结果列表 */}
                {!isLoading &&
                  activeTab === "posts" &&
                  currentResults.length > 0 && (
                    <div className="space-y-4">
                      {(currentResults as SocialPost[]).map((post, index) => (
                        <motion.article
                          key={post.id}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            delay: index * 0.06,
                            ...SPRING_STANDARD,
                          }}
                          onClick={() =>
                            onItemClick?.("post", post.id)
                          }
                          className="bg-[#2A2545] rounded-2xl p-4 cursor-pointer hover:bg-[#2f2952] transition-colors"
                        >
                          {/* 作者信息 */}
                          <div className="flex items-center gap-3 mb-3">
                            <img
                              src={getAvatarUrl(post.authorId)}
                              alt={post.authorName}
                              className="w-10 h-10 rounded-full object-cover bg-white/10"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-white truncate">
                                {post.authorName}
                              </p>
                              {post.authorTags &&
                                post.authorTags.length > 0 && (
                                  <div className="flex gap-1 mt-0.5">
                                    {post.authorTags.slice(0, 2).map((tag) => (
                                      <span
                                        key={tag}
                                        className="text-xs text-white/40"
                                      >
                                        {tag}
                                      </span>
                                    ))}
                                  </div>
                                )}
                            </div>
                          </div>

                          {/* 内容摘要 */}
                          <p className="text-sm text-white/80 leading-relaxed line-clamp-3 mb-3">
                            {post.content}
                          </p>

                          {/* 图片预览 */}
                          {post.images && post.images.length > 0 && (
                            <div
                              className={`grid gap-1.5 mb-3 ${
                                post.images.length === 1
                                  ? "grid-cols-1"
                                  : post.images.length <= 3
                                  ? "grid-cols-3"
                                  : "grid-cols-3"
                              }`}
                            >
                              {post.images
                                .slice(
                                  0,
                                  post.images.length <= 3
                                    ? post.images.length
                                    : 3
                                )
                                .map((img, imgIdx) => (
                                  <img
                                    key={imgIdx}
                                    src={img}
                                    alt=""
                                    className={`rounded-lg object-cover bg-white/5 ${
                                      post.images!.length === 1
                                        ? "h-44 w-full"
                                        : "aspect-square"
                                    }`}
                                  />
                                ))}
                              {post.images!.length > 3 && (
                                <div className="relative aspect-square rounded-lg overflow-hidden">
                                  <img
                                    src={post.images![3]}
                                    alt=""
                                    className="w-full h-full object-cover bg-white/5"
                                  />
                                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                    <span className="text-white/90 text-sm font-medium">
                                      +{post.images!.length - 3}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {/* 底部互动栏 */}
                          <div className="flex items-center gap-5 pt-1 text-white/40 text-xs">
                            <span>{post.likeCount} 赞</span>
                            <span>{post.commentCount} 评论</span>
                            <span>{post.shareCount} 分享</span>
                          </div>
                        </motion.article>
                      ))}
                    </div>
                  )}

                {/* 话题结果列表 */}
                {!isLoading &&
                  activeTab === "topics" &&
                  currentResults.length > 0 && (
                    <div className="space-y-3">
                      {(currentResults as Topic[]).map((topic, index) => (
                        <motion.div
                          key={topic.id}
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{
                            delay: index * 0.06,
                            ...SPRING_STANDARD,
                          }}
                          onClick={() =>
                            onItemClick?.("topic", topic.id)
                          }
                          className="flex items-center gap-4 bg-[#2A2545] rounded-2xl p-4 cursor-pointer hover:bg-[#2f2952] transition-colors"
                        >
                          {/* 话题图标 */}
                          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#B39EEB]/20 to-[#F1A7C5]/20 flex items-center justify-center shrink-0">
                            <span className="text-lg">#</span>
                          </div>

                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">
                              {topic.name}
                            </p>
                            <p className="text-xs text-white/40 mt-0.5">
                              {topic.postCount.toLocaleString()} 条动态
                            </p>
                          </div>

                          {/* 关注按钮示意 */}
                          <div
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              topic.isFollowed
                                ? "bg-white/10 text-white/60"
                                : "bg-gradient-to-r from-[#B39EEB]/30 to-[#F1A7C5]/30 text-[#B39EEB]"
                            }`}
                          >
                            {topic.isFollowed ? "已关注" : "+关注"}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}

                {/* 用户结果列表 */}
                {!isLoading &&
                  activeTab === "users" &&
                  currentResults.length > 0 && (
                    <div className="space-y-3">
                      {(currentResults as typeof mockUsers).map(
                        (user, index) => (
                          <motion.div
                            key={user.id}
                            initial={{ opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{
                              delay: index * 0.06,
                              ...SPRING_STANDARD,
                            }}
                            onClick={() =>
                              onItemClick?.("user", user.id)
                            }
                            className="flex items-center gap-4 bg-[#2A2545] rounded-2xl p-4 cursor-pointer hover:bg-[#2f2952] transition-colors"
                          >
                            {/* 头像 */}
                            <img
                              src={getAvatarUrl(user.id)}
                              alt={user.name}
                              className="w-11 h-11 rounded-full object-cover bg-white/10 shrink-0"
                            />

                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-white truncate">
                                {user.name}
                              </p>
                              {user.tags && user.tags.length > 0 && (
                                <div className="flex gap-1 mt-1 flex-wrap">
                                  {user.tags.map((tag) => (
                                    <span
                                      key={tag}
                                      className="text-xs text-white/40 bg-white/5 px-1.5 py-0.5 rounded"
                                    >
                                      {tag}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )
                      )}
                    </div>
                  )}
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      {/* ========== 二次确认弹窗：清除历史 ========== */}
      <AnimatePresence>
        {showClearConfirm && (
          <>
            {/* 背景遮罩 */}
            <motion.div
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={cancelClearHistory}
            />

            {/* 弹窗主体 */}
            <motion.div
              className="fixed z-50 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-72 bg-[#2A2545] rounded-2xl p-6 shadow-2xl"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={SPRING_STANDARD}
            >
              <p className="text-center text-sm text-white/90 font-medium mb-6">
                确定清除所有搜索历史？
              </p>

              <div className="flex gap-3">
                <button
                  onClick={cancelClearHistory}
                  className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white/60 bg-white/5 hover:bg-white/10 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={confirmClearHistory}
                  className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-red-500/80 to-pink-500/80 hover:from-red-500 hover:to-pink-500 transition-all"
                >
                  确定清除
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ========== Shimmer 动画样式注入 ========== */}
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        .shimmer {
          background: linear-gradient(
            90deg,
            rgba(255,255,255,0.04) 25%,
            rgba(255,255,255,0.08) 50%,
            rgba(255,255,255,0.04) 75%
          );
          background-size: 200% 100%;
          animation: shimmer 1.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
