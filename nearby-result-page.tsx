"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, MapPin, RefreshCw, Zap } from "lucide-react";
import StarBackground from "./components/StarBackground";
import GalaxyMap from "./components/GalaxyMap";
import DistanceFilter from "./components/DistanceFilter";
import LocationPicker from "./components/LocationPicker";
import NoteModal from "./components/NoteModal";
import UserCard from "./components/UserCard";
import {
  GalaxyPoint,
  NearbyUser,
  UserLocation,
  DistanceFilter as DistanceFilterType,
  DEFAULT_REFRESH_CONFIG,
} from "./types/nearby";
import { getAvatarUrl } from "./avatar-data";

// ============ 动画配置常量 ============
const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };

// ============ 模拟数据 ============
const MOCK_GALAXY_POINTS: GalaxyPoint[] = [
  {
    id: "1",
    name: "星巴克咖啡",
    location: { latitude: 34.3416, longitude: 108.9398, distance: 50 },
    users: [
      { id: "1", avatar: getAvatarUrl("nb_gal_1"), username: "深海", bio: "喜欢咖啡和音乐", tags: ["咖啡", "音乐"], isOnline: true, location: { latitude: 34.3416, longitude: 108.9398 } },
      { id: "2", avatar: getAvatarUrl("nb_gal_2"), username: "光2", bio: "摄影爱好者", tags: ["摄影", "旅行"], isOnline: false, location: { latitude: 34.3416, longitude: 108.9398 } },
    ],
    adjacentGalaxyIds: ["2", "3"],
  },
  {
    id: "2",
    name: "云端月球",
    location: { latitude: 34.3420, longitude: 108.9400, distance: 80 },
    users: [
      { id: "3", avatar: getAvatarUrl("nb_gal_3"), username: "月球", bio: "天文爱好者", tags: ["天文", "科幻"], isOnline: true, location: { latitude: 34.3420, longitude: 108.9400 } },
      { id: "4", avatar: getAvatarUrl("nb_gal_4"), username: "流星", bio: "运动达人", tags: ["运动", "健身"], isOnline: true, location: { latitude: 34.3420, longitude: 108.9400 } },
      { id: "5", avatar: getAvatarUrl("nb_gal_5"), username: "小王", bio: "设计师", tags: ["设计", "艺术"], isOnline: false, location: { latitude: 34.3420, longitude: 108.9400 } },
    ],
    adjacentGalaxyIds: ["1", "4"],
  },
  {
    id: "3",
    name: "星尘极光",
    location: { latitude: 34.3410, longitude: 108.9395, distance: 120 },
    users: [
      { id: "6", avatar: getAvatarUrl("nb_gal_6"), username: "星尘", bio: "喜欢星空", tags: ["星空", "旅行"], isOnline: true, location: { latitude: 34.3410, longitude: 108.9395 } },
      { id: "7", avatar: getAvatarUrl("nb_gal_7"), username: "极光", bio: "摄影师", tags: ["摄影", "自然"], isOnline: false, location: { latitude: 34.3410, longitude: 108.9395 } },
    ],
    adjacentGalaxyIds: ["1", "5"],
  },
  {
    id: "4",
    name: "星野小夏",
    location: { latitude: 34.3425, longitude: 108.9405, distance: 150 },
    users: [
      { id: "8", avatar: getAvatarUrl("nb_gal_8"), username: "星野", bio: "喜欢夏天", tags: ["夏天", "海边"], isOnline: true, location: { latitude: 34.3425, longitude: 108.9405 } },
    ],
    adjacentGalaxyIds: ["2"],
  },
  {
    id: "5",
    name: "全家便利店",
    location: { latitude: 34.3405, longitude: 108.9390, distance: 200 },
    users: [
      { id: "9", avatar: getAvatarUrl("nb_gal_9"), username: "便利", bio: "夜猫子", tags: ["夜宵", "游戏"], isOnline: true, location: { latitude: 34.3405, longitude: 108.9390 } },
      { id: "10", avatar: getAvatarUrl("nb_gal_10"), username: "店小二", bio: "爱读书", tags: ["阅读", "文学"], isOnline: false, location: { latitude: 34.3405, longitude: 108.9390 } },
    ],
    adjacentGalaxyIds: ["3"],
  },
];

const MOCK_NEARBY_USERS: NearbyUser[] = [
  { id: "1", avatar: getAvatarUrl("nb_user1"), username: "深海", age: 24, gender: "female", bio: "寻找一起看展的灵魂伴侣", tags: ["摄影", "ISTP", "设计"], isOnline: true, location: { latitude: 34.3416, longitude: 108.9398, distance: 50 }, matchPercent: 85 },
  { id: "2", avatar: getAvatarUrl("nb_user2"), username: "光2", age: 26, gender: "male", bio: "周末喜欢去山里露营", tags: ["户外", "旅行", "ENFJ"], isOnline: false, location: { latitude: 34.3416, longitude: 108.9398, distance: 50 }, matchPercent: 72 },
  { id: "3", avatar: getAvatarUrl("nb_user3"), username: "月球", age: 23, gender: "female", bio: "拿铁重度爱好者", tags: ["咖啡控", "周末探店"], isOnline: true, location: { latitude: 34.3420, longitude: 108.9400, distance: 80 }, matchPercent: 91 },
  { id: "4", avatar: getAvatarUrl("nb_user4"), username: "流星", age: 25, gender: "male", bio: "分享生活中的小确幸", tags: ["记录生活", "电影"], isOnline: true, location: { latitude: 34.3420, longitude: 108.9400, distance: 80 }, matchPercent: 67 },
  { id: "5", avatar: getAvatarUrl("nb_user5"), username: "小王", age: 27, gender: "female", bio: "喜欢听老歌", tags: ["音乐", "夜猫子"], isOnline: false, location: { latitude: 34.3420, longitude: 108.9400, distance: 80 }, matchPercent: 78 },
];

// ============ 组件属性 ============
interface NearbyResultPageProps {
  /** 导航回调 */
  onNavigate?: (path: string) => void;
}

// ============ 组件 ============

/**
 * 身边人结果页
 * 
 * 功能特性：
 * - 顶部导航栏：返回按钮、标题"身边人"、选择位置按钮📍、刷新按钮
 * - 距离筛选栏：横向可滑动Chip标签组
 * - 星系点地图展示匹配结果
 * - 底部"换一批"按钮（带冷却倒计时）
 * - 空状态展示
 */
export default function NearbyResultPage({ onNavigate }: NearbyResultPageProps) {
  const [galaxyPoints, setGalaxyPoints] = useState<GalaxyPoint[]>(MOCK_GALAXY_POINTS);
  const [nearbyUsers, setNearbyUsers] = useState<NearbyUser[]>(MOCK_NEARBY_USERS);
  const [selectedFilter, setSelectedFilter] = useState<DistanceFilterType>("3km");
  const [isLocationPickerOpen, setIsLocationPickerOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<UserLocation | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<NearbyUser | null>(null);
  const [showEmptyState, setShowEmptyState] = useState(false);
  const [showResultToast, setShowResultToast] = useState(true);
  const cooldownRef = useRef<NodeJS.Timeout | null>(null);

  const currentLocation: UserLocation = {
    latitude: 34.3416,
    longitude: 108.9398,
    address: "当前位置",
  };

  // 显示结果提示
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowResultToast(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  // 处理返回
  const handleBack = () => {
    if (onNavigate) {
      onNavigate("home-preview.html");
    } else {
      window.location.href = "home-preview.html";
    }
  };

  // 处理距离筛选变化
  const handleFilterChange = (filter: DistanceFilterType) => {
    setSelectedFilter(filter);
    // 模拟筛选后的数据更新
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 500);
  };

  // 处理位置选择
  const handleLocationSelect = (location: UserLocation, placeName?: string) => {
    setSelectedLocation({
      ...location,
      address: placeName || location.address,
    });
    setIsLocationPickerOpen(false);
    
    // 重新搜索
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setShowResultToast(true);
      setTimeout(() => setShowResultToast(false), 3000);
    }, 1500);
  };

  // 处理换一批
  const handleRefresh = () => {
    if (cooldownSeconds > 0) return;

    setIsRefreshing(true);
    
    // 模拟刷新数据
    setTimeout(() => {
      setIsRefreshing(false);
      setCooldownSeconds(DEFAULT_REFRESH_CONFIG.cooldownSeconds);
      setShowResultToast(true);
      setTimeout(() => setShowResultToast(false), 3000);
    }, 1500);
  };

  // 冷却倒计时
  useEffect(() => {
    if (cooldownSeconds > 0) {
      cooldownRef.current = setInterval(() => {
        setCooldownSeconds(prev => {
          if (prev <= 1) {
            if (cooldownRef.current) clearInterval(cooldownRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (cooldownRef.current) clearInterval(cooldownRef.current);
    };
  }, [cooldownSeconds]);

  // 处理用户点击
  const handleUserClick = (user: NearbyUser) => {
    // 跳转到个人资料页
    if (onNavigate) {
      onNavigate(`other-user-profile-preview.html?userId=${user.id}&relation=stranger&source=nearby`);
      return;
    }
    window.location.href = `other-user-profile-preview.html?userId=${user.id}&relation=stranger&source=nearby`;
    }
  };

  // 处理传纸条
  const handleMessageClick = (userId: string | number) => {
    const user = nearbyUsers.find(u => u.id === userId);
    if (user) {
      setSelectedUser(user);
      setShowNoteModal(true);
    }
  };

  // 处理发送纸条
  const handleSendNote = (content: string) => {
    setShowNoteModal(false);
    // 跳转到消息页
    setTimeout(() => {
      if (onNavigate) {
        onNavigate(`message-preview.html?userId=${selectedUser?.id}`);
      } else {
        window.location.href = `message-preview.html?userId=${selectedUser?.id}`;
      }
    }, 500);
  };

  return (
    <div className="relative w-full min-h-screen bg-[#1E1B38] text-white flex overflow-hidden">
      {/* 星空背景 */}
      <StarBackground starCount={60} showMeteors={true} />

      {/* 主内容区域 */}
      <main className="relative z-10 flex-1 flex flex-col">
        {/* 顶部导航栏 */}
        <motion.header
          className="flex items-center justify-between px-4 pt-12 pb-2"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* 左侧：返回按钮 */}
          <motion.button
            onClick={handleBack}
            className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white/70 hover:bg-white/[0.1] hover:text-white transition-colors"
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
          >
            <ChevronLeft size={24} />
          </motion.button>

          {/* 中间：标题 */}
          <h1 className="text-lg font-bold text-white">身边人</h1>

          {/* 右侧：选择位置 + 刷新 */}
          <div className="flex items-center gap-2">
            {/* 选择位置按钮 */}
            <motion.button
              onClick={() => setIsLocationPickerOpen(true)}
              className="flex flex-col items-center px-2 py-1"
              whileTap={{ scale: 0.9 }}
            >
              <MapPin size={20} className="text-white/70" />
              {selectedLocation?.address && selectedLocation.address !== "当前位置" && (
                <span className="text-[10px] text-white/50 truncate max-w-[60px]">
                  {selectedLocation.address}
                </span>
              )}
            </motion.button>

            {/* 刷新按钮 */}
            <motion.button
              onClick={handleRefresh}
              disabled={isRefreshing || cooldownSeconds > 0}
              className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white/70 hover:bg-white/[0.1] disabled:opacity-50"
              whileTap={{ scale: 0.9 }}
              animate={isRefreshing ? { rotate: 360 } : {}}
              transition={{ duration: 1 }}
            >
              <RefreshCw size={18} />
            </motion.button>
          </div>
        </motion.header>

        {/* 距离筛选栏 */}
        <motion.div
          className="px-4"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.2 }}
        >
          <DistanceFilter
            selectedFilter={selectedFilter}
            onFilterChange={handleFilterChange}
            isVisible={true}
          />
        </motion.div>

        {/* 结果提示 */}
        <AnimatePresence>
          {showResultToast && (
            <motion.div
              className="absolute top-28 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-[#B39EEB]/20 border border-[#B39EEB]/30 z-20"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <span className="text-sm text-white/80">
                发现附近 <span className="text-[#B39EEB] font-bold">{nearbyUsers.length}</span> 位小伙伴
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 星系点地图区域 */}
        <div className="flex-1 relative overflow-hidden">
          {showEmptyState ? (
            // 空状态
            <motion.div
              className="absolute inset-0 flex flex-col items-center justify-center px-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {/* 空状态插画 */}
              <motion.div
                className="w-32 h-32 mb-6 rounded-full bg-gradient-to-br from-[#B39EEB]/20 to-[#F1A7C5]/20 flex items-center justify-center"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[#B39EEB]/50">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
                  <path d="M2 12h20" />
                </svg>
              </motion.div>

              <h3 className="text-white/80 text-lg font-medium mb-2">周围暂无小伙伴</h3>
              <p className="text-white/50 text-sm mb-6">试试换个位置？</p>

              <motion.button
                onClick={() => setIsLocationPickerOpen(true)}
                className="flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white font-medium"
                whileTap={{ scale: 0.95 }}
              >
                <MapPin size={18} />
                选择位置
              </motion.button>
            </motion.div>
          ) : (
            // 星系点地图
            <GalaxyMap
              galaxyPoints={galaxyPoints}
              onUserClick={handleUserClick}
              animate={true}
            />
          )}
        </div>

        {/* 底部"换一批"按钮 */}
        <motion.div
          className="px-4 pb-8 pt-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <motion.button
            onClick={handleRefresh}
            disabled={isRefreshing || cooldownSeconds > 0}
            className={`w-full py-4 rounded-full flex items-center justify-center gap-2 text-base font-bold transition-all duration-300 ${
              cooldownSeconds > 0 || isRefreshing
                ? "bg-white/10 text-white/40 cursor-not-allowed"
                : "bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white shadow-[0_8px_32px_rgba(179,158,235,0.4)]"
            }`}
            whileTap={cooldownSeconds === 0 && !isRefreshing ? { scale: 0.97 } : {}}
          >
            <Zap size={18} fill={cooldownSeconds > 0 ? "none" : "white"} />
            <span>
              {isRefreshing 
                ? "搜索中..." 
                : cooldownSeconds > 0 
                  ? `换一批 (${cooldownSeconds}s)` 
                  : "换一批"
              }
            </span>
          </motion.button>
        </motion.div>
      </main>

      {/* 位置选择弹窗 */}
      <LocationPicker
        isOpen={isLocationPickerOpen}
        currentLocation={currentLocation}
        onClose={() => setIsLocationPickerOpen(false)}
        onConfirm={handleLocationSelect}
      />

      {/* 传纸条弹窗 */}
      <NoteModal
        isOpen={showNoteModal}
        receiverName={selectedUser?.username || ""}
        onClose={() => setShowNoteModal(false)}
        onSend={handleSendNote}
      />
    </div>
  );
}
