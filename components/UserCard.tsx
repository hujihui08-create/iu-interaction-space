"use client";

import { motion } from "motion/react";
import { MessageSquare } from "lucide-react";
import { getAvatarUrl } from '../avatar-data';
import { useRouter } from 'next/navigation';

// ============ 动画配置常量 ============
const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };

// ============ 类型定义 ============
export interface UserCardProps {
  /** 用户ID */
  id: string | number;
  /** 用户头像URL */
  avatar: string;
  /** 用户名 */
  username: string;
  /** 是否在线 */
  isOnline?: boolean;
  /** 匹配度百分比 (0-100) */
  matchPercent: number;
  /** 个人简介 */
  bio: string;
  /** 标签列表 */
  tags: string[];
  /** 点击卡片回调 - 跳转个人资料页 */
  onCardClick?: (userId: string | number) => void;
  /** 点击传纸条按钮回调 */
  onMessageClick?: (userId: string | number) => void;
  /** 卡片入场动画延迟（秒） */
  delay?: number;
}

// ============ 组件 ============

/**
 * 用户卡片组件
 * 
 * 功能特性：
 * - 展示用户头像（带在线状态指示器）
 * - 显示用户名和匹配度百分比
 * - 渐变进度条展示匹配度
 * - 个人简介和标签列表
 * - "传纸条"按钮
 * - 支持点击跳转个人资料页（从右侧滑入350ms）
 * - 卡片按下时缩放至0.95
 */
export default function UserCard({
  id,
  avatar,
  username,
  isOnline = false,
  matchPercent,
  bio,
  tags,
  onCardClick,
  onMessageClick,
  delay = 0,
}: UserCardProps) {
  const router = useRouter();

  // 使用 getAvatarUrl 获取真实头像（优先使用传入的 avatar，否则根据 id 生成）
  const avatarUrl = avatar || getAvatarUrl(String(id));

  // 处理卡片点击
  const handleCardClick = () => {
    onCardClick?.(id);
  };

  // 处理头像点击 - 导航到用户资料页
  const handleAvatarClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // 使用 Next.js 路由导航到第三方用户资料页预览
    router.push(`/other-user-profile-preview?userId=${id}`);
  };

  // 处理传纸条按钮点击
  const handleMessageClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onMessageClick?.(id);
  };

  // 根据匹配度获取渐变色
  const getMatchGradient = (percent: number): string => {
    if (percent >= 80) return "from-[#22D59C] to-[#A3D9E8]";
    if (percent >= 60) return "from-[#B39EEB] to-[#A3D9E8]";
    if (percent >= 40) return "from-[#F1A7C5] to-[#B39EEB]";
    return "from-[#FDE0A6] to-[#F1A7C5]";
  };

  // 根据匹配度获取文字颜色
  const getMatchTextColor = (percent: number): string => {
    if (percent >= 80) return "text-[#22D59C]";
    if (percent >= 60) return "text-[#B39EEB]";
    if (percent >= 40) return "text-[#F1A7C5]";
    return "text-[#FDE0A6]";
  };

  return (
    <motion.div
      className="relative rounded-[28px] p-5 border border-white/[0.08] cursor-pointer overflow-hidden"
      style={{
        background: "linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)",
        backdropFilter: "blur(20px)",
      }}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, ...SPRING_STANDARD }}
      whileHover={{ scale: 1.02, y: -4 }}
      whileTap={{ scale: 0.95 }}
      onClick={handleCardClick}
    >
      {/* 顶部装饰线 */}
      <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* 头部区域：头像 + 用户名 + 匹配度 */}
      <div className="flex items-start gap-4 mb-4">
        {/* 头像区域 */}
        <div className="relative shrink-0">
          {/* 头像光晕效果 */}
          <motion.div
            className="absolute inset-0 rounded-full bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] blur-lg opacity-30"
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />
          
          {/* 头像容器 */}
          <div className="relative w-16 h-16 rounded-full p-[2px] bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5]">
            <img
              src={avatarUrl}
              alt={`${username}的头像`}
              className="w-full h-full rounded-full object-cover border-2 border-[#1E1B38]"
              style={{ cursor: 'pointer' }}
              onClick={handleAvatarClick}
            />
          </div>

          {/* 在线状态指示器 */}
          {isOnline && (
            <motion.div
              className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-[#22D59C] rounded-full border-2 border-[#1E1B38]"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: delay + 0.2, type: "spring", stiffness: 500, damping: 25 }}
            >
              {/* 呼吸效果 */}
              <motion.div
                className="absolute inset-0 bg-[#22D59C] rounded-full"
                animate={{ scale: [1, 1.5, 1], opacity: [0.6, 0, 0.6] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </motion.div>
          )}
        </div>

        {/* 用户信息区域 */}
        <div className="flex-1 min-w-0">
          {/* 用户名 */}
          <h3 className="text-base font-bold text-white mb-1 truncate">{username}</h3>
          
          {/* 匹配度 */}
          <div className="flex items-center gap-2">
            <span className={`text-xs font-bold ${getMatchTextColor(matchPercent)}`}>
              {matchPercent}% 匹配
            </span>
          </div>
        </div>
      </div>

      {/* 匹配度进度条 */}
      <div className="mb-4">
        <div className="h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden">
          <motion.div
            className={`h-full rounded-full bg-gradient-to-r ${getMatchGradient(matchPercent)}`}
            initial={{ width: 0 }}
            animate={{ width: `${matchPercent}%` }}
            transition={{ delay: delay + 0.1, duration: 0.8, ease: "easeOut" }}
          />
        </div>
      </div>

      {/* 个人简介 */}
      <p className="text-sm text-white/60 mb-4 line-clamp-2 leading-relaxed">
        {bio}
      </p>

      {/* 标签列表 */}
      <div className="flex flex-wrap gap-2 mb-4">
        {tags.slice(0, 3).map((tag, index) => (
          <motion.span
            key={index}
            className="px-3 py-1 rounded-full text-[11px] font-medium bg-white/[0.04] border border-white/[0.06] text-white/70"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: delay + 0.2 + index * 0.05, ...SPRING_STANDARD }}
          >
            {tag}
          </motion.span>
        ))}
        {tags.length > 3 && (
          <span className="px-3 py-1 rounded-full text-[11px] font-medium text-white/40">
            +{tags.length - 3}
          </span>
        )}
      </div>

      {/* 传纸条按钮 */}
      <motion.button
        className="w-full py-3 rounded-full flex items-center justify-center gap-2 text-sm font-semibold text-white"
        style={{
          background: "linear-gradient(135deg, rgba(179,158,235,0.2) 0%, rgba(241,167,197,0.2) 100%)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
        whileHover={{ 
          scale: 1.02,
          background: "linear-gradient(135deg, rgba(179,158,235,0.3) 0%, rgba(241,167,197,0.3) 100%)",
        }}
        whileTap={{ scale: 0.95 }}
        onClick={handleMessageClick}
      >
        <MessageSquare size={16} className="text-[#B39EEB]" />
        <span>传纸条</span>
      </motion.button>
    </motion.div>
  );
}
