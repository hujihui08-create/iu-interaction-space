"use client";

import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ChevronLeft,
  Heart,
  MessageCircle,
  Share2,
  Play,
  MessageCircle as WechatIcon,
  Image as ImageIcon,
  MessageSquare,
  Radio,
  Link as LinkIcon,
  FileText,
} from "lucide-react";
import { useNavigation } from "./navigation-context";
import type { SocialPost } from "./types/social-circle";
import { mockPosts, mockTopics, mockUsers } from "./data/social-circle-mock-data";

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

/** 格式化数字（千分位） */
function formatNumber(num: number): string {
  return num.toLocaleString("zh-CN");
}

/** 解析内容中的话题标签 */
function parseContentWithTopics(
  content: string,
  topics?: { name: string }[]
): React.ReactNode[] {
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

  const getGridClass = () => {
    switch (count) {
      case 1:
        return "grid grid-cols-1";
      case 2:
        return "grid grid-cols-2 gap-1";
      case 3:
        return "grid grid-cols-2 gap-1";
      case 4:
        return "grid grid-cols-2 gap-1";
      case 5:
        return "grid grid-cols-2 gap-1";
      case 6:
        return "grid grid-cols-3 gap-1";
      default:
        return "grid grid-cols-3 gap-1";
    }
  };

  const getSpecialSpan = (index: number) => {
    if (count === 3 && index === 0) return "row-span-2";
    if (count === 5 && index === 4)
      return "col-span-2 justify-self-center";
    if (count === 7 && index === 6)
      return "col-span-2 justify-self-center";
    return "";
  };

  return (
    <div className={getGridClass()}>
      {images.map((img, i) => (
        <div
          key={i}
          className={`relative rounded-lg overflow-hidden ${getSpecialSpan(
            i
          )} ${count === 1 ? "max-h-64" : "aspect-square"}`}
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
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-12 h-12 rounded-full bg-black/50 flex items-center justify-center backdrop-blur-sm">
          <Play size={22} className="text-white ml-0.5" fill="white" />
        </div>
      </div>
      <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/60 text-white text-xs font-medium">
        {formatDuration(duration)}
      </div>
    </div>
  );
}

// ============ 动态卡片组件 PostCard ============

interface PostCardProps {
  post: SocialPost;
  onLike: (postId: string) => void;
  onClick: (postId: string) => void;
  onShare: (post: SocialPost) => void;
}

function PostCard({ post, onLike, onClick, onShare }: PostCardProps) {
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

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    onShare(post);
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
        <div className="w-9 h-9 rounded-full p-0.5 bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] shrink-0">
          <img
            src={post.authorAvatar}
            alt={post.authorName}
            className="w-full h-full rounded-full object-cover border-[1.5px] border-[#1E1B38]"
          />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm text-white truncate">
            {post.authorName}
          </p>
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
          <VideoCover
            coverUrl={post.video.coverUrl}
            duration={post.video.duration}
          />
        </div>
      )}

      {/* 底部互动区 */}
      <div className="flex items-center gap-4 pt-2.5 mt-1 border-t border-white/[0.06]">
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

        <div className="flex items-center gap-1 text-xs text-white/50">
          <MessageCircle size={16} />
          <span>{post.commentCount}</span>
        </div>

        <button
          onClick={handleShare}
          className="flex items-center gap-1 text-xs text-white/50 hover:text-white/70 transition-colors"
        >
          <Share2 size={16} />
          <span>{post.shareCount}</span>
        </button>
      </div>
    </motion.div>
  );
}

// ============ 分享面板 SharePanel 组件 ============

interface SharePanelProps {
  visible: boolean;
  onClose: () => void;
  shareData?: {
    title: string;
    summary: string;
    thumbnail?: string;
  };
  onChannelSelect?: (channel: string) => void;
}

const SHARE_CHANNELS = [
  { id: "wechat", label: "微信好友", icon: WechatIcon, color: "#07C160" },
  { id: "moments", label: "朋友圈", icon: ImageIcon, color: "#07C160" },
  { id: "qq", label: "QQ", icon: MessageSquare, color: "#12B7F5" },
  { id: "weibo", label: "微博", icon: Radio, color: "#FF6A3D" },
  { id: "link", label: "复制链接", icon: LinkIcon, color: "#9CA3AF" },
  { id: "poster", label: "生成海报", icon: FileText, color: "#A78BFA" },
];

export function SharePanel({
  visible,
  onClose,
  shareData,
  onChannelSelect,
}: SharePanelProps) {
  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* 蒙层 */}
          <motion.div
            className="fixed inset-0 z-40 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />

          {/* 面板主体 */}
          <motion.div
            className="fixed bottom-0 left-0 right-0 z-50 bg-[#1E1B38] rounded-t-2xl overflow-hidden"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            {/* 标题栏 */}
            <div className="px-6 pt-5 pb-2 flex items-center justify-between">
              <h3 className="text-base font-semibold text-white">分享到</h3>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="text-white/60"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* 分享渠道网格：两行3列 */}
            <div className="grid grid-cols-3 gap-4 px-6 py-4">
              {SHARE_CHANNELS.map((channel) => {
                const IconComp = channel.icon;
                return (
                  <button
                    key={channel.id}
                    onClick={() => onChannelSelect?.(channel.id)}
                    className="flex flex-col items-center gap-2 py-2 active:scale-95 transition-transform"
                  >
                    <div
                      className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center mb-1"
                      style={{ borderColor: channel.color + "30", borderWidth: 1 }}
                    >
                      <IconComp size={22} style={{ color: channel.color }} />
                    </div>
                    <span className="text-xs text-white/60 text-center leading-tight">
                      {channel.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 分享预览卡 */}
            {shareData && (
              <div className="mx-4 mb-4 bg-[#2A2545] rounded-xl p-3">
                <div className="flex gap-3">
                  {/* 缩略图 */}
                  {shareData.thumbnail ? (
                    <img
                      src={shareData.thumbnail}
                      alt=""
                      className="w-16 h-16 rounded-lg object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-[#B39EEB]/20 to-[#F1A7C5]/20 shrink-0 flex items-center justify-center">
                      <FileText size={20} className="text-white/40" />
                    </div>
                  )}
                  {/* 文字信息 */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white line-clamp-1">
                      {shareData.title.length > 30
                        ? shareData.title.slice(0, 30) + "\u2026"
                        : shareData.title}
                    </p>
                    <p className="text-xs text-white/50 mt-1 line-clamp-2">
                      {shareData.summary.length > 50
                        ? shareData.summary.slice(0, 50) + "\u2026"
                        : shareData.summary}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* 取消按钮 */}
            <button
              onClick={onClose}
              className="w-full py-3.5 text-sm text-white/60 hover:text-white/80 active:bg-white/5 transition-colors border-t border-white/[0.06]"
            >
              取消
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export { SharePanel };

// ============ 主页面组件 SocialCircleTopicPage ============

interface SocialCircleTopicPageProps {
  topicId?: string;
  onBack?: () => void;
  [key: string]: any;
}

/** 话题Tab类型 */
type TopicTabType = "latest" | "hot";

export default function SocialCircleTopicPage({
  topicId = "topic-002",
  onBack,
}: SocialCircleTopicPageProps) {
  const { goBack } = useNavigation();

  // 获取话题数据（默认使用 周末出游）
  const topic = mockTopics.find((t) => t.id === topicId) ?? mockTopics[1];

  // 关注状态
  const [isFollowed, setIsFollowed] = useState(topic.isFollowed ?? false);

  // Tab状态
  const [activeTab, setActiveTab] = useState<TopicTabType>("latest");

  // 过滤该话题下的动态
  const topicPosts = mockPosts.filter(
    (post) =>
      post.topics?.some((t) => t.name === topic.name)
  );

  // 根据Tab排序
  const sortedPosts =
    activeTab === "hot"
      ? [...topicPosts].sort((a, b) => b.likeCount - a.likeCount)
      : [...topicPosts].sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        );

  // 热门用户（最多10个）
  const hotUsers = topic.hotUsers || [];

  // 分享面板状态
  const [sharePanelVisible, setSharePanelVisible] = useState(false);
  const [sharePostData, setSharePostData] = useState<{
    title: string;
    summary: string;
    thumbnail?: string;
  } | null>(null);

  // ============ 事件处理 ============

  const handleFollowToggle = () => {
    setIsFollowed((prev) => !prev);
  };

  const handlePostClick = (_postId: string) => {
    // 可扩展为跳转到动态详情页
  };

  const handleLike = (_postId: string) => {};

  const handleShare = (post: SocialPost) => {
    setSharePostData({
      title: post.content.slice(0, 30),
      summary: post.content.slice(0, 50),
      thumbnail: post.images?.[0],
    });
    setSharePanelVisible(true);
  };

  const handleChannelSelect = (channel: string) => {
    console.log(`分享到: ${channel}`);
    setSharePanelVisible(false);
  };

  // ============ 渲染 ============

  return (
    <div className="relative w-full min-h-screen bg-[#1E1B38] text-white flex flex-col overflow-hidden">
      {/* 全局背景渐变 */}
      <div className="fixed inset-0 bg-gradient-to-br from-[#1C1936] via-[#2B2455] to-[#16142E] pointer-events-none z-0" />

      {/* 装饰光晕 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-32 -left-32 w-[600px] h-[600px] bg-[#B39EEB]/10 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-[#F1A7C5]/10 rounded-full blur-[140px]" />
        <div className="absolute -bottom-40 left-0 w-96 h-96 bg-[#A3D9E8]/15 rounded-full blur-[100px]" />
      </div>

      {/* ========== 9.1 话题头部 ========== */}
      <header className="relative z-10 px-4 pt-12 pb-3 flex items-center gap-3 shrink-0">
        {/* 返回按钮 */}
        <button
          onClick={onBack || goBack}
          className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/10 transition-colors shrink-0"
        >
          <ChevronLeft size={22} className="text-white/80" />
        </button>

        {/* 话题名称 + 统计 */}
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-[#B39EEB] truncate">
            #{topic.name}#
          </h1>
          <p className="text-sm text-white/50 mt-0.5">
            {formatNumber(topic.postCount)} 条动态
          </p>
        </div>

        {/* 关注/已关注按钮 */}
        <button
          onClick={handleFollowToggle}
          className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
            isFollowed
              ? "border border-[#B39EEB]/40 text-[#B39EEB] hover:bg-[#B39EEB]/10"
              : "bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white hover:opacity-90"
          }`}
        >
          {isFollowed ? "已关注" : "关注"}
        </button>
      </header>

      {/* ========== 9.2 参与用户横向滚动 ========== */}
      <div className="relative z-10 shrink-0">
        <div className="flex overflow-x-auto gap-3 px-4 py-3 scrollbar-hide">
          {hotUsers.slice(0, 10).map((user) => (
            <div key={user.id} className="flex flex-col items-center shrink-0">
              <div className="w-12 h-12 rounded-full p-0.5 bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5]">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-full h-full rounded-full object-cover border-[1.5px] border-[#1E1B38]"
                />
              </div>
              <span className="text-xs text-white/60 mt-1 text-center truncate w-14">
                {user.name}
              </span>
            </div>
          ))}
          {/* 查看更多链接 */}
          <button className="flex flex-col items-center justify-center shrink-0 self-center ml-1">
            <span className="text-xs text-[#8BB5FF] whitespace-nowrap">
              查看更多 &gt;
            </span>
          </button>
        </div>
      </div>

      {/* ========== 9.3 话题Tab切换 ========== */}
      <div className="relative z-10 px-4 pb-3 shrink-0">
        <div className="flex gap-8 relative">
          {([
            { id: "latest" as TopicTabType, label: "最新" },
            { id: "hot" as TopicTabType, label: "最热" },
          ]).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="relative py-2"
            >
              <span
                className={`text-sm font-medium transition-colors ${
                  activeTab === tab.id ? "text-white" : "text-white/50"
                }`}
              >
                {tab.label}
              </span>
              {activeTab === tab.id && (
                <motion.div
                  className="absolute -bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] rounded-full"
                  layoutId="topicTabIndicator"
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
      </div>

      {/* ========== 9.4 瀑布流动态列表 ========== */}
      <div className="relative z-10 flex-1 overflow-y-auto overflow-x-hidden px-3 pb-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {sortedPosts.length === 0 ? (
              <div className="py-20 flex flex-col items-center">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#B39EEB]/20 to-[#F1A7C5]/20 flex items-center justify-center mb-4">
                  <svg
                    width="36"
                    height="36"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"
                      stroke="url(#emptyTopicGrad)"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <defs>
                      <linearGradient
                        id="emptyTopicGrad"
                        x1="3"
                        y1="3"
                        x2="21"
                        y2="21"
                      >
                        <stop stopColor="#B39EEB" />
                        <stop offset="1" stopColor="#F1A7C5" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
                <p className="text-white/60 text-sm mt-4">
                  该话题下暂无动态，快来发布第一条吧！
                </p>
              </div>
            ) : (
              <div
                className="columns-2 sm:columns-3 lg:columns-4 gap-2 sm:gap-3"
                style={{ columnFill: "auto" }}
              >
                {sortedPosts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onLike={handleLike}
                    onClick={handlePostClick}
                    onShare={handleShare}
                  />
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ========== 分享面板 ========== */}
      <SharePanel
        visible={sharePanelVisible}
        onClose={() => setSharePanelVisible(false)}
        shareData={sharePostData ?? undefined}
        onChannelSelect={handleChannelSelect}
      />

      {/* ========== 自定义样式 ========== */}
      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-200%); }
          100% { transform: translateX(200%); }
        }
        .animate-shimmer {
          animation: shimmer 1.5s infinite linear;
        }

        .columns-2 { column-count: 2; }
        .columns-3 { column-count: 3; }
        .columns-4 { column-count: 4; }

        /* 隐藏滚动条但保留功能 */
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }

        @media (max-width: 428px) {
          .sm\\:columns-3 { column-count: 2; }
          .lg\\:columns-4 { column-count: 2; }
        }
        @media (min-width: 429px) and (max-width: 768px) {
          .columns-2 { column-count: 3; }
          .lg\\:columns-4 { column-count: 3; }
        }
        @media (min-width: 769px) {
          .columns-2 { column-count: 4; }
          .sm\\:columns-3 { column-count: 4; }
        }
      `}</style>
    </div>
  );
}
