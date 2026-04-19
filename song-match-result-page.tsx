"use client";

import { motion } from "motion/react";
import { ChevronLeft, Quote, Music } from "lucide-react";
import UserCard from "./components/UserCard";
import NotePanel from "./components/NotePanel";
import { useState, useCallback } from "react";
import { getAvatarUrl } from "./avatar-data";

// ============ 动画配置常量 ============
const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };
const SPRING_CARD = { type: "spring" as const, stiffness: 400, damping: 0.7 };

// ============ 类型定义 ============
interface SongMatchResultPageProps {
  /** 导航回调 */
  onNavigate?: (path: string) => void;
  /** 传纸条回调 */
  onSendNote?: (userId: string, checkInId: string) => void;
  /** 歌曲信息 */
  songInfo?: {
    title: string;
    artist: string;
    lyrics: string;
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

// ============ 默认歌曲数据 ============
const defaultSongInfo = {
  title: "晴天",
  artist: "周杰伦",
  lyrics: "故事的小黄花，从出生那年就飘着...",
  cover: undefined,
};

// ============ 默认用户数据 ============
const defaultMatchedUsers: MatchedUser[] = [
  {
    id: "1",
    avatar: getAvatarUrl("sm_user1"),
    username: "星野樱",
    isOnline: true,
    matchPercent: 85,
    bio: "寻找一起看展的灵魂伴侣",
    tags: ["摄影", "ISTP", "设计"],
  },
  {
    id: "2",
    avatar: getAvatarUrl("sm_user2"),
    username: "夏日微风",
    isOnline: false,
    matchPercent: 72,
    bio: "周末喜欢去山里露营",
    tags: ["户外", "旅行", "ENFJ"],
  },
  {
    id: "3",
    avatar: getAvatarUrl("sm_user3"),
    username: "CoffeeBean",
    isOnline: true,
    matchPercent: 91,
    bio: "拿铁重度爱好者",
    tags: ["咖啡控", "周末探店"],
  },
  {
    id: "4",
    avatar: getAvatarUrl("sm_user4"),
    username: "云端漫步",
    isOnline: false,
    matchPercent: 67,
    bio: "分享生活中的小确幸",
    tags: ["记录生活", "电影"],
  },
  {
    id: "5",
    avatar: getAvatarUrl("sm_user5"),
    username: "深夜电台",
    isOnline: true,
    matchPercent: 78,
    bio: "喜欢听老歌",
    tags: ["音乐", "夜猫子"],
  },
];

// ============ 组件 ============

/**
 * 歌曲匹配结果页 - 同频的人列表页
 *
 * 功能特性：
 * - 顶部返回按钮 + 标题
 * - 歌曲信息展示区（封面、歌名、歌手、歌词）
 * - 匹配人数提示
 * - 用户卡片列表（使用UserCard组件）
 * - 页面从右侧滑入（350ms）
 * - 卡片依次从底部滑入（间隔100ms，spring动画damping: 0.7）
 * - 点击卡片跳转个人资料页
 * - 点击传纸条按钮跳转消息-传纸条页面
 */
export default function SongMatchResultPage({
  onNavigate,
  onSendNote,
  songInfo = defaultSongInfo,
  matchedUsers = defaultMatchedUsers,
}: SongMatchResultPageProps) {
  const [showNotePanel, setShowNotePanel] = useState(false);
  const [noteTarget, setNoteTarget] = useState<{ userId: string | number; userName: string }>({ userId: '', userName: '' });
  // 处理返回按钮点击
  const handleBackClick = () => {
    if (onNavigate) {
      onNavigate("song-match-preview.html");
    } else {
      window.location.href = "song-match-preview.html";
    }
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

  const handleNoteSend = useCallback((content: string) => {
    console.log('发送纸条:', content, '给:', noteTarget.userId);
    onSendNote?.(String(noteTarget.userId), String(noteTarget.userId));
  }, [noteTarget.userId, onSendNote]);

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
        <div className="absolute -bottom-40 right-0 w-96 h-96 bg-[#A3D9E8]/15 rounded-full blur-[100px]" />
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
          {/* 歌曲信息区域 */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.35 }}
          >
            {/* 歌曲封面和基本信息 */}
            <div className="flex items-center gap-4 mb-5">
              {/* 歌曲封面 */}
              <motion.div
                className="relative w-20 h-20 rounded-2xl overflow-hidden shrink-0"
                whileHover={{ scale: 1.05 }}
                style={{
                  background: songInfo.cover
                    ? undefined
                    : "linear-gradient(135deg, #B39EEB 0%, #F1A7C5 50%, #A3D9E8 100%)",
                }}
              >
                {songInfo.cover ? (
                  <img
                    src={songInfo.cover}
                    alt={songInfo.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Music size={32} className="text-white/80" />
                  </div>
                )}
                {/* 封面光晕 */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />
              </motion.div>

              {/* 歌曲信息 */}
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-bold text-white mb-1 truncate">
                  {songInfo.title}
                </h2>
                <p className="text-sm text-white/50 truncate">{songInfo.artist}</p>
              </div>
            </div>

            {/* 歌词展示区域 */}
            <div className="relative rounded-2xl p-5 border border-white/[0.08] overflow-hidden">
              {/* 背景渐变 */}
              <div
                className="absolute inset-0 opacity-30"
                style={{
                  background:
                    "linear-gradient(135deg, rgba(179,158,235,0.2) 0%, rgba(241,167,197,0.1) 50%, rgba(163,217,232,0.2) 100%)",
                }}
              />

              {/* 装饰引号 */}
              <div className="absolute top-3 left-3 opacity-20">
                <Quote size={24} className="text-[#B39EEB]" />
              </div>
              <div className="absolute bottom-3 right-3 opacity-20 rotate-180">
                <Quote size={24} className="text-[#F1A7C5]" />
              </div>

              {/* 歌词内容 */}
              <div className="relative z-10 text-center">
                <p className="text-base text-white/80 leading-relaxed font-medium">
                  "{songInfo.lyrics}"
                </p>
              </div>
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
              为您找到
              <span className="text-[#B39EEB] font-bold mx-1">{matchedUsers.length}</span>
              位灵魂契合的搭友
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
