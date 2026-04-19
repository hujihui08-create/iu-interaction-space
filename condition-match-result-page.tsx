"use client";

import { motion } from "motion/react";
import { ChevronLeft, Home, Search } from "lucide-react";
import UserCard from "./components/UserCard";
import { useState } from "react";
import NotePanel from "./components/NotePanel";
import { getAvatarUrl } from "./avatar-data";

// ============ 动画配置常量 ============
const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };

// ============ 类型定义 ============
interface ConditionMatchResultPageProps {
  /** 导航回调 */
  onNavigate?: (path: string) => void;
  /** 传纸条回调 */
  onSendNote?: (userId: string, checkInId: string) => void;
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

// ============ 默认用户数据 ============
const defaultMatchedUsers: MatchedUser[] = [
  {
    id: "1",
    avatar: getAvatarUrl("cm_user1"),
    username: "星辰大海",
    isOnline: true,
    matchPercent: 89,
    bio: "喜欢旅行和摄影，用镜头记录世界的美好",
    tags: ["旅行", "摄影", "ENFP"],
  },
  {
    id: "2",
    avatar: getAvatarUrl("cm_user2"),
    username: "咖啡时光",
    isOnline: true,
    matchPercent: 76,
    bio: "咖啡店老板，每天与香气为伴",
    tags: ["咖啡", "美食", "创业"],
  },
  {
    id: "3",
    avatar: getAvatarUrl("cm_user3"),
    username: "书虫小明",
    isOnline: false,
    matchPercent: 82,
    bio: "每周读一本书，在文字中寻找宁静",
    tags: ["阅读", "文学", "安静"],
  },
  {
    id: "4",
    avatar: getAvatarUrl("cm_user4"),
    username: "运动达人",
    isOnline: true,
    matchPercent: 71,
    bio: "健身房常客，享受汗水带来的快乐",
    tags: ["健身", "跑步", "健康"],
  },
  {
    id: "5",
    avatar: getAvatarUrl("cm_user5"),
    username: "音乐爱好者",
    isOnline: false,
    matchPercent: 85,
    bio: "会弹吉他，用音乐表达内心的情感",
    tags: ["音乐", "吉他", "创作"],
  },
];

// ============ 组件 ============

/**
 * 条件匹配结果页
 *
 * 功能特性：
 * - 顶部：返回按钮 + 首页快捷图标 + 标题"匹配结果"
 * - 搜索框（支持在结果中搜索）
 * - "为您找到X位灵魂契合的搭友"提示
 * - 用户卡片列表（使用UserCard组件）
 * - 卡片依次飞入动画
 * - 点击卡片跳转个人资料页
 * - 点击传纸条按钮跳转消息-传纸条页面
 * - 导航栏左侧返回按钮可返回首页，首页快捷图标可直接返回首页
 */
export default function ConditionMatchResultPage({
  onNavigate,
  onSendNote,
  matchedUsers = defaultMatchedUsers,
}: ConditionMatchResultPageProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showNotePanel, setShowNotePanel] = useState(false);
  const [noteTarget, setNoteTarget] = useState<{ userId: string | number; userName: string }>({ userId: '', userName: '' });

  // 根据搜索词过滤用户
  const filteredUsers = matchedUsers.filter(
    (user) =>
      user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.bio.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.tags.some((tag) =>
        tag.toLowerCase().includes(searchQuery.toLowerCase())
      )
  );

  // 处理返回按钮点击
  const handleBackClick = () => {
    if (onNavigate) {
      onNavigate("index.html");
    } else {
      window.location.href = "index.html";
    }
  };

  // 处理首页快捷图标点击
  const handleHomeClick = () => {
    if (onNavigate) {
      onNavigate("index.html");
    } else {
      window.location.href = "index.html";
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

          {/* 首页快捷图标 */}
          <motion.button
            className="w-10 h-10 rounded-full flex items-center justify-center bg-white/[0.04] border border-white/[0.08]"
            whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.08)" }}
            whileTap={{ scale: 0.95 }}
            onClick={handleHomeClick}
          >
            <Home size={20} className="text-white/80" />
          </motion.button>

          {/* 页面标题 */}
          <h1 className="text-lg font-bold text-white flex-1 text-center pr-20">
            匹配结果
          </h1>
        </motion.header>

        {/* 可滚动内容 */}
        <div className="flex-1 overflow-y-auto px-4 pb-6">
          {/* 搜索框 */}
          <motion.div
            className="mb-5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.35 }}
          >
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2">
                <Search size={18} className="text-white/40" />
              </div>
              <input
                type="text"
                placeholder="在结果中搜索..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-12 pl-11 pr-4 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-[#B39EEB]/50 transition-colors"
              />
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
              <span className="text-[#B39EEB] font-bold mx-1">
                {filteredUsers.length}
              </span>
              位灵魂契合的搭友
            </p>
          </motion.div>

          {/* 用户卡片列表 */}
          <div className="flex flex-col gap-4">
            {filteredUsers.map((user, index) => (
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

          {/* 无搜索结果提示 */}
          {filteredUsers.length === 0 && (
            <motion.div
              className="flex flex-col items-center justify-center py-16"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <div className="w-20 h-20 rounded-full bg-white/[0.04] flex items-center justify-center mb-4">
                <Search size={32} className="text-white/30" />
              </div>
              <p className="text-white/50 text-sm">未找到匹配的搭友</p>
              <p className="text-white/30 text-xs mt-2">试试其他关键词</p>
            </motion.div>
          )}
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
