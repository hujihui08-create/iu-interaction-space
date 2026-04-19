"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChevronLeft, Quote, Film, Heart } from "lucide-react";
import UserCard from "./components/UserCard";
import NotePanel from "./components/NotePanel";
import { getAvatarUrl } from "./avatar-data";

// ============ 动画配置常量 ============
const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };
const SPRING_CARD = { type: "spring" as const, stiffness: 400, damping: 0.7 };

// ============ 类型定义 ============
interface MovieQuoteResultPageProps {
  /** 导航回调 */
  onNavigate?: (path: string) => void;
  /** 传纸条回调 */
  onSendNote?: (userId: string, checkInId: string) => void;
  /** 电影信息 */
  movieInfo?: {
    title: string;
    actor: string;
    quote: string;
    cover?: string;
  };
  /** 匹配用户列表 */
  matchedUsers?: MatchedUser[];
}

interface MatchedUser {
  id: string | number;
  avatar: string;
  username: string;
  isOnline?: boolean;
  matchPercent: number;
  bio: string;
  tags: string[];
}

// ============ 默认电影数据 ============
const defaultMovieInfo = {
  title: "怦然心动",
  actor: "玛德琳·卡罗尔",
  quote: "有一天你会遇到一个彩虹般的人，从此以后，其他人不过就是匆匆浮云。",
  cover: undefined,
};

// ============ 默认用户数据 ============
const defaultMatchedUsers: MatchedUser[] = [
  {
    id: "1",
    avatar: getAvatarUrl("mq_user1"),
    username: "电影迷小雅",
    isOnline: true,
    matchPercent: 88,
    bio: "热爱经典电影，喜欢在周末重温老片",
    tags: ["电影", "文艺", "INFP"],
  },
  {
    id: "2",
    avatar: getAvatarUrl("mq_user2"),
    username: "周末影评人",
    isOnline: false,
    matchPercent: 75,
    bio: "每周至少看三部电影，写影评是我的习惯",
    tags: ["影评", "剧情片"],
  },
  {
    id: "3",
    avatar: getAvatarUrl("mq_user3"),
    username: "胶片收藏家",
    isOnline: true,
    matchPercent: 92,
    bio: "收藏了500+部经典电影，欢迎交流",
    tags: ["收藏", "经典"],
  },
  {
    id: "4",
    avatar: getAvatarUrl("mq_user4"),
    username: "爆米花爱好者",
    isOnline: false,
    matchPercent: 68,
    bio: "喜欢去电影院看大片，享受视听盛宴",
    tags: ["影院", "动作片"],
  },
  {
    id: "5",
    avatar: getAvatarUrl("mq_user5"),
    username: "独立电影人",
    isOnline: true,
    matchPercent: 81,
    bio: "正在拍摄自己的短片，寻找志同道合的伙伴",
    tags: ["导演", "创作"],
  },
];

// ============ 组件 ============

/**
 * 电影台词匹配结果页 - 同频的人列表页
 *
 * 功能特性：
 * - 顶部返回按钮 + 标题"同频的人"
 * - 电影信息区域（封面、电影名、主演、台词）
 * - 喜欢/取消喜欢按钮（带缩放弹跳动画1.0->1.3->1.0，300ms）
 * - "同样喜欢这部电影的人"提示
 * - 用户卡片列表（使用UserCard组件）
 * - 页面从右侧滑入（350ms）
 * - 卡片依次从底部滑入（间隔100ms，spring动画damping: 0.7）
 * - 点击卡片跳转个人资料页
 * - 点击传纸条按钮跳转消息-传纸条页面
 */
export default function MovieQuoteResultPage({
  onNavigate,
  onSendNote,
  movieInfo = defaultMovieInfo,
  matchedUsers = defaultMatchedUsers,
}: MovieQuoteResultPageProps) {
  // 喜欢状态
  const [isLiked, setIsLiked] = useState(false);
  const [showNotePanel, setShowNotePanel] = useState(false);
  const [noteTarget, setNoteTarget] = useState<{ userId: string | number; userName: string }>({ userId: '', userName: '' });

  // 处理返回按钮点击
  const handleBackClick = () => {
    if (onNavigate) {
      onNavigate("movie-quote-preview.html");
    } else {
      window.location.href = "movie-quote-preview.html";
    }
  };

  // 处理喜欢按钮点击
  const handleLikeClick = () => {
    setIsLiked(!isLiked);
  };

  // 处理用户卡片点击 - 跳转个人资料页
  const handleUserCardClick = (userId: string | number) => {
    if (onNavigate) {
      onNavigate(`profile-preview.html?userId=${userId}`);
    } else {
      window.location.href = `profile-preview.html?userId=${userId}`;
    }
  };

  // 处理传纸条按钮点击 - 打开 NotePanel
  const handleMessageClick = (userId: string | number) => {
    const user = matchedUsers.find((u) => u.id === userId);
    setNoteTarget({ userId, userName: user?.username || '' });
    setShowNotePanel(true);
  };

  const handleNoteSend = (content: string) => {
    console.log('发送纸条:', content, '给:', noteTarget.userId);
    onSendNote?.(String(noteTarget.userId), String(noteTarget.userId));
  };

  return (
    <motion.div
      className="relative w-full min-h-screen bg-[#1E1B38] text-white flex flex-col overflow-hidden"
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
    >
      {/* ========== 全局背景 ========== */}
      <div className="fixed inset-0 bg-gradient-to-br from-[#1C1936] via-[#2B2455] to-[#16142E] pointer-events-none z-0" />

      {/* 装饰光晕 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-[#B39EEB]/10 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 -left-40 w-[400px] h-[400px] bg-[#F1A7C5]/10 rounded-full blur-[140px]" />
        <div className="absolute -bottom-40 right-0 w-96 h-96 bg-[#FDE0A6]/10 rounded-full blur-[100px]" />
      </div>

      {/* ========== 主内容区域 ========== */}
      <main className="relative z-10 flex-1 flex flex-col overflow-hidden">
        {/* 顶部导航栏 */}
        <motion.header
          className="flex items-center gap-3 px-4 pt-12 pb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.3 }}
        >
          {/* 返回按钮 */}
          <motion.button
            className="w-10 h-10 rounded-full flex items-center justify-center bg-white/[0.04] border border-white/[0.08]"
            whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.08)" }}
            whileTap={{ scale: 0.95 }}
            onClick={handleBackClick}
          >
            <ChevronLeft size={24} className="text-white/80" />
          </motion.button>

          {/* 页面标题 */}
          <h1 className="text-lg font-bold text-white">同频的人</h1>
        </motion.header>

        {/* 可滚动内容 */}
        <div className="flex-1 overflow-y-auto px-4 pb-6">
          {/* 电影信息区域 */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.35 }}
          >
            {/* 电影封面和基本信息 */}
            <div className="flex items-center gap-4 mb-5">
              {/* 电影封面 */}
              <motion.div
                className="relative w-20 h-20 rounded-2xl overflow-hidden shrink-0"
                whileHover={{ scale: 1.05 }}
                style={{
                  background: movieInfo.cover
                    ? undefined
                    : "linear-gradient(135deg, #FDE0A6 0%, #F1A7C5 50%, #B39EEB 100%)",
                }}
              >
                {movieInfo.cover ? (
                  <img
                    src={movieInfo.cover}
                    alt={movieInfo.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Film size={32} className="text-white/80" />
                  </div>
                )}
                {/* 封面光晕 */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />
              </motion.div>

              {/* 电影信息 */}
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-bold text-white mb-1 truncate">
                  {movieInfo.title}
                </h2>
                <p className="text-sm text-white/50 truncate">{movieInfo.actor}</p>
              </div>
            </div>

            {/* 电影台词展示区域 */}
            <div className="relative rounded-2xl p-5 border border-white/[0.08] overflow-hidden">
              {/* 背景渐变 */}
              <div
                className="absolute inset-0 opacity-30"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(253,224,166,0.2) 0%, rgba(241,167,197,0.1) 50%, rgba(179,158,235,0.2) 100%)",
                }}
              />

              {/* 装饰引号 */}
              <div className="absolute top-3 left-3 opacity-20">
                <Quote size={24} className="text-[#FDE0A6]" />
              </div>
              <div className="absolute bottom-3 right-3 opacity-20 rotate-180">
                <Quote size={24} className="text-[#F1A7C5]" />
              </div>

              {/* 台词内容 */}
              <div className="relative z-10 text-center">
                <p className="text-base text-white/80 leading-relaxed font-medium">
                  "{movieInfo.quote}"
                </p>
              </div>

              {/* 喜欢按钮 */}
              <motion.button
                className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center bg-white/[0.04] border border-white/[0.08]"
                animate={isLiked ? { scale: [1, 1.3, 1] } : { scale: 1 }}
                transition={{ duration: 0.3 }}
                whileHover={{ backgroundColor: "rgba(255,255,255,0.08)" }}
                whileTap={{ scale: 0.9 }}
                onClick={handleLikeClick}
              >
                <Heart
                  size={18}
                  className={isLiked ? "text-[#F1A7C5] fill-[#F1A7C5]" : "text-white/60"}
                />
              </motion.button>
            </div>
          </motion.div>

          {/* 匹配人数提示 */}
          <motion.div
            className="mb-5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.35 }}
          >
            <p className="text-sm text-white/60">
              同样喜欢这部电影的人
              <span className="text-[#FDE0A6] font-bold mx-1">{matchedUsers.length}</span>
              位
            </p>
          </motion.div>

          {/* 用户卡片列表 */}
          <div className="flex flex-col gap-4">
            {matchedUsers.map((user, index) => (
              <UserCard
                key={user.id}
                id={user.id}
                avatar={user.avatar}
                username={user.username}
                isOnline={user.isOnline}
                matchPercent={user.matchPercent}
                bio={user.bio}
                tags={user.tags}
                onCardClick={handleUserCardClick}
                onMessageClick={handleMessageClick}
                delay={0.25 + index * 0.1}
              />
            ))}
          </div>
        </div>
      </main>

      {/* ========== 传纸条面板 ========== */}
      <NotePanel
        visible={showNotePanel}
        onClose={() => setShowNotePanel(false)}
        targetUserId={String(noteTarget.userId)}
        targetUserName={noteTarget.userName}
        onSend={handleNoteSend}
      />
    </motion.div>
  );
}
