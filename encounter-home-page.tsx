"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, MapPin, ChevronRight, User } from "lucide-react";
import { getAvatarUrl } from "./avatar-data";

// ============ 类型定义 ============

type TimeRangeType = "30min" | "1hour" | "today" | "custom";

interface TimeRange {
  type: TimeRangeType;
  label: string;
}

interface UserBubble {
  id: string;
  avatar: string;
  nickname: string;
  distance: number;
  checkInTime: Date;
  position: { x: number; y: number };
  isHot?: boolean;
  hotCount?: number;
}

interface EncounterHomePageProps {
  onBack?: () => void;
  onViewFeed?: () => void;
  onCheckIn?: () => void;
  onViewProfile?: (userId: string) => void;
  onChangeLocation?: () => void;
  currentLocation?: string;
}

// ============ 常量配置 ============

const TIME_RANGES: TimeRange[] = [
  { type: "30min", label: "30分钟" },
  { type: "1hour", label: "1小时" },
  { type: "today", label: "今天" },
  { type: "custom", label: "自定义" },
];

const SPRING_SOFT = { type: "spring" as const, stiffness: 300, damping: 30 };

// ============ 模拟数据 ============

const MOCK_USERS: UserBubble[] = [
  {
    id: "1",
    avatar: getAvatarUrl("u1"),
    nickname: "Daniel",
    distance: 150,
    checkInTime: new Date(Date.now() - 5 * 60 * 1000),
    position: { x: 15, y: 20 },
  },
  {
    id: "2",
    avatar: getAvatarUrl("u2"),
    nickname: "Maria",
    distance: 200,
    checkInTime: new Date(Date.now() - 8 * 60 * 1000),
    position: { x: 65, y: 15 },
  },
  {
    id: "3",
    avatar: getAvatarUrl("u3"),
    nickname: "吴彦祖",
    distance: 300,
    checkInTime: new Date(Date.now() - 12 * 60 * 1000),
    position: { x: 45, y: 40 },
    isHot: true,
    hotCount: 520,
  },
  {
    id: "4",
    avatar: getAvatarUrl("u4"),
    nickname: "范范范",
    distance: 350,
    checkInTime: new Date(Date.now() - 15 * 60 * 1000),
    position: { x: 20, y: 55 },
  },
  {
    id: "5",
    avatar: getAvatarUrl("u5"),
    nickname: "Verno",
    distance: 400,
    checkInTime: new Date(Date.now() - 18 * 60 * 1000),
    position: { x: 70, y: 50 },
  },
  {
    id: "6",
    avatar: getAvatarUrl("u6"),
    nickname: "Nettie",
    distance: 450,
    checkInTime: new Date(Date.now() - 20 * 60 * 1000),
    position: { x: 80, y: 70 },
  },
];

// ============ 辅助函数 ============

function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${meters}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
}

function formatTimeAgo(date: Date): string {
  const minutes = Math.floor((Date.now() - date.getTime()) / (1000 * 60));
  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes}分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}小时前`;
  return `${Math.floor(hours / 24)}天前`;
}

// ============ 组件 ============

export default function EncounterHomePage({
  onBack,
  onViewFeed,
  onCheckIn,
  onViewProfile,
  onChangeLocation,
  currentLocation = "科苑地铁站",
}: EncounterHomePageProps) {
  const [selectedTimeRange, setSelectedTimeRange] = useState<TimeRangeType>("30min");
  const [users, setUsers] = useState<UserBubble[]>(MOCK_USERS);
  const [isLoading, setIsLoading] = useState(false);

  // 根据时间范围筛选用户
  const filteredUsers = useMemo(() => {
    const now = Date.now();
    let timeLimit: number;

    switch (selectedTimeRange) {
      case "30min":
        timeLimit = 30 * 60 * 1000;
        break;
      case "1hour":
        timeLimit = 60 * 60 * 1000;
        break;
      case "today":
        timeLimit = 24 * 60 * 60 * 1000;
        break;
      default:
        timeLimit = 30 * 60 * 1000;
    }

    return users.filter((user) => now - user.checkInTime.getTime() <= timeLimit);
  }, [users, selectedTimeRange]);

  // 切换时间范围
  const handleTimeRangeChange = (type: TimeRangeType) => {
    if (type === "custom") {
      // 自定义时间范围，可以弹出选择器
      return;
    }
    setIsLoading(true);
    setSelectedTimeRange(type);
    // 模拟加载
    setTimeout(() => setIsLoading(false), 500);
  };

  return (
    <div className="relative w-full min-h-screen bg-[#1E1B38] text-white overflow-hidden">
      {/* ========== 背景渐变 ========== */}
      <div className="fixed inset-0 pointer-events-none z-0">
        {/* 粉紫橙渐变背景 */}
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(ellipse at 20% 30%, rgba(255, 107, 157, 0.25) 0%, transparent 50%),
              radial-gradient(ellipse at 80% 20%, rgba(192, 132, 252, 0.2) 0%, transparent 45%),
              radial-gradient(ellipse at 60% 80%, rgba(251, 146, 60, 0.2) 0%, transparent 50%),
              radial-gradient(ellipse at 30% 70%, rgba(255, 107, 157, 0.15) 0%, transparent 40%)
            `,
          }}
        />
        {/* 流体效果装饰 */}
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full"
          style={{
            background: "linear-gradient(135deg, rgba(255, 107, 157, 0.15), rgba(192, 132, 252, 0.1))",
            filter: "blur(60px)",
          }}
          animate={{
            x: [0, 30, 0],
            y: [0, -20, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full"
          style={{
            background: "linear-gradient(135deg, rgba(251, 146, 60, 0.12), rgba(255, 107, 157, 0.08))",
            filter: "blur(50px)",
          }}
          animate={{
            x: [0, -25, 0],
            y: [0, 25, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      {/* ========== 导航栏 ========== */}
      <motion.header
        className="relative z-20 flex items-center justify-between px-4 pt-12 pb-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <button
          onClick={onBack}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 backdrop-blur-sm"
        >
          <ChevronLeft size={24} className="text-white" />
        </button>
        <h1 className="text-lg font-bold text-white">迹遇</h1>
        <button className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 backdrop-blur-sm">
          <User size={20} className="text-white/80" />
        </button>
      </motion.header>

      {/* ========== 位置信息 ========== */}
      <motion.div
        className="relative z-20 px-4 mb-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <button
          onClick={onChangeLocation}
          className="flex items-center gap-2 text-white/90"
        >
          <MapPin size={18} className="text-[#FF6B9D]" />
          <span className="text-base font-medium">{currentLocation}</span>
          <ChevronRight size={16} className="text-white/50" />
        </button>
      </motion.div>

      {/* ========== 时间选择器 ========== */}
      <motion.div
        className="relative z-20 px-4 mb-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.15 }}
      >
        <div className="flex gap-2">
          {TIME_RANGES.map((range) => (
            <button
              key={range.type}
              onClick={() => handleTimeRangeChange(range.type)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                selectedTimeRange === range.type
                  ? "bg-[#FF6B9D] text-white"
                  : "bg-white/10 text-white/60 hover:bg-white/15"
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* ========== 用户气泡区域 ========== */}
      <div className="relative z-10 flex-1 px-4 pb-32">
        <AnimatePresence mode="wait">
          {isLoading ? (
            // 加载骨架屏
            <motion.div
              key="loading"
              className="relative h-[400px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-12 h-12 rounded-full bg-white/10 animate-pulse"
                  style={{
                    left: `${15 + (i % 3) * 30}%`,
                    top: `${20 + Math.floor(i / 3) * 35}%`,
                  }}
                />
              ))}
            </motion.div>
          ) : filteredUsers.length > 0 ? (
            // 用户气泡列表
            <motion.div
              key="users"
              className="relative h-[400px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {filteredUsers.map((user, index) => (
                <motion.button
                  key={user.id}
                  className="absolute flex flex-col items-center"
                  style={{
                    left: `${user.position.x}%`,
                    top: `${user.position.y}%`,
                  }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1, ...SPRING_SOFT }}
                  onClick={() => onViewProfile?.(user.id)}
                >
                  {/* 浮动动画容器 */}
                  <motion.div
                    animate={{ y: [0, -5, 0] }}
                    transition={{
                      duration: 3 + index * 0.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="flex flex-col items-center"
                  >
                    {/* 头像 */}
                    <div
                      className={`relative rounded-full p-0.5 ${
                        user.isHot
                          ? "bg-gradient-to-br from-[#FF6B9D] to-[#F1A7C5]"
                          : "bg-white/20"
                      }`}
                    >
                      <img
                        src={user.avatar}
                        alt={user.nickname}
                        className="w-12 h-12 rounded-full object-cover border-2 border-[#1E1B38]"
                      />
                      {/* 热度标签 */}
                      {user.isHot && (
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-gradient-to-r from-[#FF6B9D] to-[#F1A7C5] text-[10px] font-medium whitespace-nowrap">
                          <span>💗</span>
                          <span>{user.hotCount}</span>
                        </div>
                      )}
                    </div>
                    {/* 昵称 */}
                    <span className="mt-1.5 text-xs text-white/80 font-medium">
                      {user.nickname}
                    </span>
                    {/* 距离标签 */}
                    <span className="text-[10px] text-white/50">
                      {formatDistance(user.distance)}
                    </span>
                    {/* 时间标签（当时间范围>30分钟时显示） */}
                    {selectedTimeRange !== "30min" && (
                      <span className="text-[10px] text-white/40">
                        {formatTimeAgo(user.checkInTime)}
                      </span>
                    )}
                  </motion.div>
                </motion.button>
              ))}
            </motion.div>
          ) : (
            // 空状态
            <motion.div
              key="empty"
              className="flex flex-col items-center justify-center h-[400px]"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-4">
                <MapPin size={40} className="text-white/30" />
              </div>
              <p className="text-white/60 text-base mb-2">暂无其他人在这里打卡</p>
              <p className="text-white/40 text-sm">换个时间看看，或去打个卡吧~</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ========== 底部操作按钮 ========== */}
      <motion.div
        className="fixed bottom-0 left-0 right-0 z-30 px-4 pb-8 pt-4"
        style={{
          background: "linear-gradient(to top, rgba(30, 27, 56, 0.95) 0%, rgba(30, 27, 56, 0.7) 70%, transparent 100%)",
        }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <div className="flex gap-3">
          {/* 查看迹遇 - 次按钮 */}
          <motion.button
            onClick={onViewFeed}
            className="flex-1 py-3.5 rounded-xl border border-[#FF6B9D] text-[#FF6B9D] font-medium text-base bg-transparent"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            查看迹遇
          </motion.button>
          {/* 立即打卡 - 主按钮 */}
          <motion.button
            onClick={onCheckIn}
            className="flex-[1.5] py-3.5 rounded-xl font-medium text-base text-white"
            style={{
              background: "linear-gradient(135deg, #FF6B9D 0%, #F1A7C5 100%)",
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            立即打卡
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
