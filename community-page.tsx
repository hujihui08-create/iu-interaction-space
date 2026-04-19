"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Plus,
  Bell,
  Heart,
  MessageCircle,
  Share2,
  Play,
  ChevronLeft,
} from "lucide-react";
import { useNavigation, ROUTES } from "./navigation-context";
import type { SocialPost, SocialCircleTab } from "./types/social-circle";
const AVATAR_BUST = "20260419b";

function pickAvatarFallbackByKey(key: string): string {
  let h = 0;
  const s = String(key);
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  const n = (h % 4) + 1;
  return `./assets/local-images/avatar-fallback-${n}.png?v=${AVATAR_BUST}`;
}

function getAvatarUrl(name: string, index: number): string {
  return pickAvatarFallbackByKey(`${name}_${index}`);
}

const mockPosts: SocialPost[] = [
  {
    id: '1',
    authorId: 'user001',
    authorName: '林小雨',
    authorAvatar: pickAvatarFallbackByKey("林小雨_1"),
    content: '今天天气真好，出去走走！🌞',
    images: ['./assets/local-images/img_d38cf54d2706b8773970.jpg'],
    likeCount: 128,
    commentCount: 23,
    shareCount: 5,
    isLiked: false,
    topics: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: '2',
    authorId: 'user002',
    authorName: '张三丰',
    authorAvatar: pickAvatarFallbackByKey("张三丰_2"),
    content: '分享一个超好用的开发工具，效率提升200%！',
    images: [],
    likeCount: 256,
    commentCount: 45,
    shareCount: 12,
    isLiked: true,
    topics: [],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
  },
  {
    id: '3',
    authorId: 'user003',
    authorName: '王美丽',
    authorAvatar: pickAvatarFallbackByKey("王美丽_3"),
    content: '新学的菜谱，味道还不错~ 🍜',
    images: ['./assets/local-images/img_42a2258022e297c8a329.jpg', './assets/local-images/img_2b6bd8852e528673848d.jpg'],
    likeCount: 89,
    commentCount: 15,
    shareCount: 3,
    isLiked: false,
    topics: [{ name: '美食' }],
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
  },
];

// ============ 辅助函数 ============

/** 格式化相对时间 */
function formatTimeAgo(dateStr: string | Date): string {
  const now = Date.now();
  const time = new Date(dateStr).getTime();
  const diffMs = now - time;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffMin < 1) return "刚刚";
  if (diffMin < 60) return `${diffMin}分钟前`;
  if (diffHour < 24) return `${diffHour}小时前`;
  if (diffDay < 30) return `${diffDay}天前`;
  return new Date(dateStr).toLocaleDateString("zh-CN");
}

/** 解析内容中的话题标签 */
function parseContentWithTopics(content: string, topics?: { name: string }[]): React.ReactNode[] {
  if (!topics || topics.length === 0) {
    return [content];
  }

  let result: React.ReactNode[] = [content];
  topics.forEach((topic) => {
    const tag = `#${topic.name}#`;
    const newResult: React.ReactNode[] = [];
    result.forEach((part) => {
      if (typeof part === "string") {
        const parts = part.split(tag);
        for (let i = 0; i < parts.length; i++) {
          if (i > 0) {
            newResult.push(
              <span
                key={`${topic.name}-${i}`}
                className="text-[#8BB5FF] font-medium cursor-pointer hover:underline"
              >
                {tag}
              </span>
            );
          }
          if (parts[i]) {
            newResult.push(parts[i]);
          }
        }
      } else {
        newResult.push(part);
      }
    });
    result = newResult;
  });

  return result;
}

// ============ 图片网格组件 ============

interface ImageGridProps {
  images: string[];
}

function ImageGrid({ images }: ImageGridProps) {
  const count = images.length;

  // 根据图片数量返回不同的布局
  const getGridClass = () => {
    switch (count) {
      case 1:
        return "grid grid-cols-1";
      case 2:
        return "grid grid-cols-2 gap-1";
      case 3:
        return "grid grid-cols-2 gap-1"; // 第1张row-span-2
      case 4:
        return "grid grid-cols-2 gap-1";
      case 5:
        return "grid grid-cols-2 gap-1"; // 最后1张居中
      case 6:
        return "grid grid-cols-3 gap-1";
      case 7:
        return "grid grid-cols-3 gap-1"; // 最后1张居中
      case 8:
        return "grid grid-cols-4 gap-1";
      case 9:
        return "grid grid-cols-3 gap-1";
      default:
        return "grid grid-cols-3 gap-1";
    }
  };

  const getSpecialSpan = (index: number) => {
    if (count === 3 && index === 0) return "row-span-2";
    if (count === 5 && index === 4) return "col-span-2 justify-self-center";
    if (count === 7 && index === 6) return "col-span-2 justify-self-center";
    return "";
  };

  return (
    <div className={getGridClass()}>
      {images.map((img, i) => (
        <div
          key={i}
          className={`relative rounded-lg overflow-hidden ${getSpecialSpan(i)} ${
            count === 1 ? "max-h-64" : "aspect-square"
          }`}
        >
          <img
            src={img}
            alt=""
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
      ))}
    </div>
  );
}

// ============ 视频封面组件 ============

interface VideoCoverProps {
  coverUrl: string;
  duration: number;
}

function VideoCover({ coverUrl, duration }: VideoCoverProps) {
  const formatDuration = (seconds: number): string => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec.toString().padStart(2, "0")}`;
  };

  return (
    <div className="relative w-full max-h-64 rounded-lg overflow-hidden">
      <img
        src={coverUrl}
        alt="视频封面"
        className="w-full h-full object-cover"
        loading="lazy"
      />
      {/* 播放按钮 */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-12 h-12 rounded-full bg-black/50 flex items-center justify-center backdrop-blur-sm">
          <Play size={22} className="text-white ml-0.5" fill="white" />
        </div>
      </div>
      {/* 时长标签 */}
      <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/60 text-white text-xs font-medium">
        {formatDuration(duration)}
      </div>
    </div>
  );
}

// ============ 骨架屏卡片 ============

function SkeletonCard() {
  const heights = ["h-48", "h-56", "h-64", "h-52", "h-60"];
  const randomHeight = heights[Math.floor(Math.random() * heights.length)];

  return (
    <div className={`break-inside-avoid mb-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 p-3 ${randomHeight} relative overflow-hidden`}>
      {/* Shimmer effect */}
      <div
        className="absolute inset-0 -translate-x-full animate-shimmer"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)",
          backgroundSize: "200% 100%",
        }}
      />
      {/* 头像行 */}
      <div className="flex items-center gap-2 mb-3">
        <div className="w-9 h-9 rounded-full bg-white/8 shrink-0" />
        <div className="flex-1 space-y-1.5">
          <div className="h-3 w-16 rounded bg-white/8" />
          <div className="h-2.5 w-12 rounded bg-white/6" />
        </div>
      </div>
      {/* 文字占位 */}
      <div className="space-y-2 mb-3">
        <div className="h-3 w-full rounded bg-white/7" />
        <div className="h-3 w-4/5 rounded bg-white/7" />
        <div className="h-3 w-3/5 rounded bg-white/7" />
      </div>
      {/* 图片占位 */}
      <div className="w-full h-32 rounded-lg bg-white/6" />
      {/* 底部互动区占位 */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
        <div className="h-3 w-8 rounded bg-white/6" />
        <div className="h-3 w-8 rounded bg-white/6" />
        <div className="h-3 w-8 rounded bg-white/6" />
      </div>
    </div>
  );
}

// ============ 动态卡片组件 PostCard ============

interface PostCardProps {
  post: SocialPost;
  onLike: (postId: string) => void;
  onClick: (postId: string) => void;
}

function PostCard({ post, onLike, onClick }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(post.isLiked ?? false);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [likeAnimating, setLikeAnimating] = useState(false);

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLikeAnimating(true);
    const newLiked = !isLiked;
    setIsLiked(newLiked);
    setLikeCount((prev) => (newLiked ? prev + 1 : prev - 1));
    onLike(post.id);

    setTimeout(() => setLikeAnimating(false), 300);
  };

  const handleClick = () => {
    onClick(post.id);
  };

  return (
    <motion.div
      className="break-inside-avoid mb-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 p-3 cursor-pointer active:scale-[0.98] transition-transform"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      whileHover={{ y: -1 }}
      onClick={handleClick}
    >
      {/* 用户信息行 */}
      <div className="flex items-center gap-2.5 mb-2.5">
        {/* 头像：圆形 + 渐变描边 */}
        <div className="w-9 h-9 rounded-full p-0.5 bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] shrink-0">
          <img
            src={post.authorAvatar}
            alt={post.authorName}
            className="w-full h-full rounded-full object-cover border-[1.5px] border-[#1E1B38]"
          />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm text-white truncate">{post.authorName}</p>
          <p className="text-xs text-white/40">{formatTimeAgo(post.createdAt)}</p>
        </div>
      </div>

      {/* 文字内容 */}
      <div className="mb-2.5">
        <p className="text-sm text-white/80 leading-relaxed line-clamp-3">
          {parseContentWithTopics(post.content, post.topics)}
        </p>
      </div>

      {/* 图片网格 */}
      {post.images && post.images.length > 0 && (
        <div className="mb-2.5">
          <ImageGrid images={post.images} />
        </div>
      )}

      {/* 视频封面 */}
      {post.video && (
        <div className="mb-2.5">
          <VideoCover coverUrl={post.video.coverUrl} duration={post.video.duration} />
        </div>
      )}

      {/* 底部互动区 */}
      <div className="flex items-center gap-4 pt-2.5 mt-1 border-t border-white/[0.06]">
        {/* 点赞 */}
        <button
          onClick={handleLike}
          className="flex items-center gap-1 text-xs text-white/50 hover:text-white/70 transition-colors"
        >
          <motion.div
            animate={
              likeAnimating
                ? { scale: [1, 1.3, 1.0] }
                : { scale: 1 }
            }
            transition={{
              duration: 0.3,
              type: "spring",
              stiffness: 400,
              damping: 15,
            }}
          >
            <Heart
              size={16}
              fill={isLiked ? "#F1A7C5" : "none"}
              stroke={isLiked ? "#F1A7C5" : undefined}
              className={isLiked ? "text-[#F1A7C5]" : ""}
            />
          </motion.div>
          <span>{likeCount}</span>
        </button>

        {/* 评论 */}
        <div className="flex items-center gap-1 text-xs text-white/50">
          <MessageCircle size={16} />
          <span>{post.commentCount}</span>
        </div>

        {/* 分享 */}
        <div className="flex items-center gap-1 text-xs text-white/50">
          <Share2 size={16} />
          <span>{post.shareCount}</span>
        </div>
      </div>
    </motion.div>
  );
}

// ============ 空状态组件 ============

interface EmptyStateProps {
  onPublish: () => void;
}

function EmptyState({ onPublish }: EmptyStateProps) {
  return (
    <div className="py-20 flex flex-col items-center">
      {/* 渐变图标 */}
      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#B39EEB]/20 to-[#F1A7C5]/20 flex items-center justify-center mb-4">
        <svg
          width="36"
          height="36"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"
            stroke="url(#emptyGrad)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
            stroke="url(#emptyGrad)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient id="emptyGrad" x1="2" y1="2" x2="22" y2="22">
              <stop stopColor="#B39EEB" />
              <stop offset="1" stopColor="#F1A7C5" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <p className="text-white/60 text-sm mt-4">还没有动态，快来发布第一条吧！</p>
      <button
        onClick={onPublish}
        className="mt-6 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white text-sm font-medium hover:opacity-90 transition-opacity"
      >
        发布动态
      </button>
    </div>
  );
}

// ============ 主页面组件 CommunityPage ============

export default function CommunityPage() {
  const { navigate, goBack } = useNavigation();

  // Tab 状态
  const [activeTab, setActiveTab] = useState<SocialCircleTab>("recommend");

  // 动态列表数据
  const [posts, setPosts] = useState<SocialPost[]>(mockPosts);
  const [displayedPosts, setDisplayedPosts] = useState<SocialPost[]>(mockPosts.slice(0, 10));

  // 加载状态
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);

  // 新内容提示红点（关注Tab默认显示）
  const [hasNewContent, setHasNewContent] = useState<Record<string, boolean>>({
    following: true,
  });

  // 滚动容器 ref
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreTriggerRef = useRef<HTMLDivElement>(null);

  // Tab 配置
  const tabs: Array<{ id: SocialCircleTab; label: string }> = [
    { id: "recommend", label: "推荐" },
    { id: "latest", label: "最新" },
    { id: "following", label: "关注" },
  ];

  // ============ 加载更多逻辑 ============

  const loadMore = useCallback(() => {
    if (loading || !hasMore) return;

    setLoading(true);

    // 模拟异步加载
    setTimeout(() => {
      const nextPage = page + 1;
      const startIdx = nextPage * 10;
      const endIdx = startIdx + 10;

      if (startIdx >= posts.length) {
        setHasMore(false);
        setLoading(false);
        return;
      }

      const newPosts = posts.slice(startIdx, endIdx);
      setDisplayedPosts((prev) => [...prev, ...newPosts]);
      setPage(nextPage);
      setLoading(false);
    }, 800);
  }, [loading, hasMore, page, posts]);

  // ============ IntersectionObserver 监听滚动到底部 ============

  useEffect(() => {
    if (loadMoreTriggerRef.current) {
      // 清理旧的 observer
      if (observerRef.current) {
        observerRef.current.disconnect();
      }

      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            loadMore();
          }
        },
        {
          rootMargin: "100px",
        }
      );

      observerRef.current.observe(loadMoreTriggerRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [loadMore]);

  // ============ 下拉刷新 ============

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      setPage(1);
      setDisplayedPosts(posts.slice(0, 10));
      setHasMore(true);
    }, 1000);
  };

  // ============ Tab 切换处理 ============

  const handleTabChange = (tabId: SocialCircleTab) => {
    setActiveTab(tabId);
    // 清除该Tab的红点提示
    if (hasNewContent[tabId]) {
      setHasNewContent((prev) => ({ ...prev, [tabId]: false }));
    }
    // 重置滚动位置
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  };

  // ============ 导航事件处理 ============

  const handleSearch = () => {
    navigate(ROUTES.SOCIAL_CIRCLE_SEARCH);
  };

  const handlePublish = () => {
    navigate(ROUTES.SOCIAL_CIRCLE_PUBLISH);
  };

  const handlePostClick = (postId: string) => {
    navigate(ROUTES.SOCIAL_CIRCLE_DETAIL, { postId });
  };

  const handleLike = (_postId: string) => {
    // 点赞回调（可扩展为API调用）
  };

  // ============ 获取当前显示的帖子（根据Tab排序） ============

  const getSortedPosts = (): SocialPost[] => {
    switch (activeTab) {
      case "latest":
        return [...displayedPosts].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      case "recommend":
      default:
        return displayedPosts;
    }
  };

  const sortedPosts = getSortedPosts();

  // ============ 渲染 ============

  return (
    <div className="relative w-full min-h-screen bg-[#1E1B38] text-white flex flex-col overflow-hidden">
      {/* 全局背景渐变 */}
      <div className="fixed inset-0 bg-gradient-to-br from-[#1C1936] via-[#2B2455] to-[#16142E] pointer-events-none z-0" />

      {/* 装饰光晕 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-32 -left-32 w-[600px] h-[600px] bg-[#F1A7C5]/10 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-[#A3D9E8]/10 rounded-full blur-[140px]" />
        <div className="absolute -bottom-40 left-0 w-96 h-96 bg-[#B39EEB]/15 rounded-full blur-[100px]" />
      </div>

      {/* 主内容区域 */}
      <main className="relative z-10 flex flex-col h-screen overflow-hidden">
        {/* ========== 2.1 顶部导航栏 ========== */}
        <motion.header
          className="px-4 pt-12 pb-3 flex items-center justify-between shrink-0"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* 左侧：搜索图标 */}
          <button
            onClick={handleSearch}
            className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
          >
            <Search size={20} className="text-white/70" />
          </button>

          {/* 中间：标题 */}
          <h1 className="text-lg font-bold text-white">社友圈</h1>

          {/* 右侧：发布 + 通知铃铛 */}
          <div className="flex items-center gap-2">
            {/* 发布图标 */}
            <button
              onClick={handlePublish}
              className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              <Plus size={20} className="text-white/70" />
            </button>

            {/* 通知铃铛带红点 badge */}
            <button className="relative w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors">
              <Bell size={20} className="text-white/70" />
              {/* 红点 badge */}
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-red-500 rounded-full" />
            </button>
          </div>
        </motion.header>

        {/* ========== 2.2 Tab栏 ========== */}
        <motion.div
          className="px-4 pb-3 shrink-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex gap-8 relative">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className="relative py-2 flex items-center gap-1.5"
              >
                <span
                  className={`text-sm font-medium transition-colors ${
                    activeTab === tab.id ? "text-white" : "text-white/50"
                  }`}
                >
                  {tab.label}
                </span>
                {/* 新内容红点提示 */}
                {hasNewContent[tab.id] && (
                  <span className="w-1.5 h-1.5 bg-[#F1A7C5] rounded-full" />
                )}
                {/* 下划线动画指示器 */}
                {activeTab === tab.id && (
                  <motion.div
                    className="absolute -bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] rounded-full"
                    layoutId="tabIndicator"
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 30,
                      duration: 0.2,
                    }}
                  />
                )}
              </button>
            ))}
          </div>
        </motion.div>

        {/* ========== 2.7 下拉刷新指示器 ========== */}
        <AnimatePresence>
          {refreshing && (
            <motion.div
              className="shrink-0 px-4 py-2 flex items-center justify-center"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="flex items-center gap-2 text-xs text-white/50">
                <motion.div
                  className="w-4 h-4 border-2 border-[#B39EEB]/30 border-t-[#B39EEB] rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                />
                <span>刷新中...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ========== 2.3 瀑布流布局区域 ========== */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto overflow-x-hidden px-3 pb-6"
          onScroll={(e) => {
            const el = e.currentTarget;
            // 简化版下拉刷新检测
            if (el.scrollTop < -30 && !refreshing) {
              handleRefresh();
            }
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {/* 2.8 空状态判断 */}
              {sortedPosts.length === 0 && !loading ? (
                <EmptyState onPublish={handlePublish} />
              ) : (
                <>
                  {/* CSS Columns 瀑布流容器 */}
                  <div
                    className="columns-2 sm:columns-3 lg:columns-4 gap-2 sm:gap-3"
                    style={{
                      columnFill: "auto",
                    }}
                  >
                    {sortedPosts.map((post) => (
                      <PostCard
                        key={post.id}
                        post={post}
                        onLike={handleLike}
                        onClick={handlePostClick}
                      />
                    ))}

                    {/* 2.6 / 2.9 加载骨架屏 */}
                    {loading &&
                      Array.from({ length: 3 }).map((_, i) => (
                        <SkeletonCard key={`skeleton-${i}`} />
                      ))}
                  </div>

                  {/* IntersectionObserver 触发器 */}
                  <div ref={loadMoreTriggerRef} className="h-1" />

                  {/* 到底了提示 */}
                  {!hasMore && sortedPosts.length > 0 && (
                    <div className="text-center py-6">
                      <span className="text-xs text-white/40">已经到底了~</span>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* ========== 自定义样式（Shimmer 动画） ========== */}
      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-200%); }
          100% { transform: translateX(200%); }
        }
        .animate-shimmer {
          animation: shimmer 1.5s infinite linear;
        }

        /* 响应式瀑布流列数 */
        .columns-2 { column-count: 2; }
        .columns-3 { column-count: 3; }
        .columns-4 { column-count: 4; }

        /* 媒体查询覆盖 Tailwind 的响应式断点以匹配需求规格 */
        @media (max-width: 428px) {
          .sm\\:columns-3 { column-count: 2; }
          .lg\\:columns-4 { column-count: 2; }
          .gap-2 { gap: 8pt; }
        }
        @media (min-width: 429px) and (max-width: 768px) {
          .columns-2 { column-count: 3; }
          .lg\\:columns-4 { column-count: 3; }
          .gap-3 { gap: 12pt; }
        }
        @media (min-width: 769px) {
          .columns-2 { column-count: 4; }
          .sm\\:columns-3 { column-count: 4; }
          .gap-3 { gap: 12pt; }
        }
      `}</style>
    </div>
  );
}
