"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, MapPin, RefreshCw, Zap } from "lucide-react";
import StarBackground from "./components/StarBackground";
import LocationPicker from "./components/LocationPicker";
import { UserLocation, LOADING_TIMEOUT } from "./types/nearby";

// ============ 动画配置常量 ============
const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };

// ============ 组件属性 ============
interface NearbyPageProps {
  /** 导航回调 */
  onNavigate?: (path: string) => void;
}

// ============ 组件 ============

/**
 * 身边人模块主页面
 * 
 * 功能特性：
 * - 深紫色宇宙星空背景
 * - 中央发光圆形"立即匹配"按钮（闪电图标 + "立即匹配"文字）
 * - 按钮默认态有呼吸脉冲光效
 * - 顶部导航栏：返回按钮、标题"身边人"、选择位置按钮📍、刷新按钮
 * - 位置选择弹窗
 */
export default function NearbyPage({ onNavigate }: NearbyPageProps) {
  const [isLocationPickerOpen, setIsLocationPickerOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<UserLocation | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // 默认当前位置
  const currentLocation: UserLocation = {
    latitude: 34.3416,
    longitude: 108.9398,
    address: "当前位置",
  };

  // 处理返回
  const handleBack = () => {
    if (onNavigate) {
      onNavigate("home-preview.html");
    } else {
      window.location.href = "home-preview.html";
    }
  };

  // 处理立即匹配
  const handleStartMatch = () => {
    if (onNavigate) {
      onNavigate("nearby-search-preview.html");
    } else {
      window.location.href = "nearby-search-preview.html";
    }
  };

  // 处理位置选择
  const handleLocationSelect = (location: UserLocation, placeName?: string) => {
    setSelectedLocation({
      ...location,
      address: placeName || location.address,
    });
    setIsLocationPickerOpen(false);
    
    // 选择位置后自动跳转到搜索页
    setTimeout(() => {
      if (onNavigate) {
        onNavigate("nearby-search-preview.html");
      } else {
        window.location.href = "nearby-search-preview.html";
      }
    }, 300);
  };

  // 处理刷新
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 1000);
  };

  return (
    <div className="relative w-full min-h-screen bg-[#1E1B38] text-white flex overflow-hidden">
      {/* 星空背景 */}
      <StarBackground starCount={60} showMeteors={true} />

      {/* 主内容区域 */}
      <main className="relative z-10 flex-1 flex flex-col">
        {/* 顶部导航栏 */}
        <motion.header
          className="flex items-center justify-between px-4 pt-12 pb-4"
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
              className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white/70 hover:bg-white/[0.1]"
              whileTap={{ scale: 0.9 }}
              animate={isRefreshing ? { rotate: 360 } : {}}
              transition={{ duration: 1 }}
            >
              <RefreshCw size={18} />
            </motion.button>
          </div>
        </motion.header>

        {/* 中央内容 */}
        <div className="flex-1 flex flex-col items-center justify-center px-8">
          {/* 立即匹配按钮 */}
          <motion.button
            onClick={handleStartMatch}
            className="relative w-44 h-44 rounded-full flex flex-col items-center justify-center gap-3"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, ...SPRING_STANDARD }}
            whileTap={{ scale: 0.95 }}
          >
            {/* 发光外圈 */}
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{
                background: "linear-gradient(135deg, rgba(179,158,235,0.3) 0%, rgba(241,167,197,0.3) 100%)",
                boxShadow: "0 0 60px rgba(232,121,249,0.5), inset 0 0 30px rgba(232,121,249,0.2)",
              }}
              animate={{ 
                scale: [1, 1.05, 1],
                opacity: [0.8, 1, 0.8],
              }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            
            {/* 内圈 */}
            <div 
              className="absolute inset-3 rounded-full flex flex-col items-center justify-center gap-3"
              style={{
                background: "linear-gradient(135deg, rgba(179,158,235,0.2) 0%, rgba(241,167,197,0.2) 100%)",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              {/* 闪电图标 */}
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Zap size={36} className="text-white" fill="white" />
              </motion.div>
              
              {/* 文字 */}
              <span className="text-white font-bold text-base">立即匹配</span>
            </div>
          </motion.button>

          {/* 提示文字 */}
          <motion.p
            className="text-white/40 text-sm mt-10 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            点击按钮，发现身边的灵魂伙伴
          </motion.p>

          {/* 范围提示 */}
          <motion.div
            className="flex items-center gap-2 mt-4 px-4 py-2 rounded-full bg-white/[0.04] border border-white/[0.06]"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <MapPin size={14} className="text-[#B39EEB]" />
            <span className="text-white/50 text-xs">
              搜索范围：{selectedLocation?.address || "当前位置"} 附近300米
            </span>
          </motion.div>
        </div>
      </main>

      {/* 位置选择弹窗 */}
      <LocationPicker
        isOpen={isLocationPickerOpen}
        currentLocation={currentLocation}
        onClose={() => setIsLocationPickerOpen(false)}
        onConfirm={handleLocationSelect}
      />
    </div>
  );
}
