"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, MapPin, Navigation, Check } from "lucide-react";
import { NearbyPlace, UserLocation, MAX_LOCATION_PICKER_RANGE } from "../types/nearby";

// ============ 动画配置常量 ============
const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };

// ============ 模拟附近地点数据 ============
const MOCK_NEARBY_PLACES: NearbyPlace[] = [
  { id: "1", name: "星巴克咖啡", type: "cafe", location: { latitude: 34.3416, longitude: 108.9398, address: "长安路123号" }, distance: 50, icon: "☕" },
  { id: "2", name: "全家便利店", type: "store", location: { latitude: 34.3420, longitude: 108.9400, address: "长安路125号" }, distance: 80, icon: "🏪" },
  { id: "3", name: "绿茶餐厅", type: "restaurant", location: { latitude: 34.3410, longitude: 108.9395, address: "长安路120号" }, distance: 120, icon: "🍽️" },
  { id: "4", name: "万达广场", type: "mall", location: { latitude: 34.3425, longitude: 108.9405, address: "长安路130号" }, distance: 200, icon: "🏢" },
  { id: "5", name: "中央公园", type: "park", location: { latitude: 34.3405, longitude: 108.9390, address: "长安路118号" }, distance: 280, icon: "🌳" },
];

// ============ 组件属性 ============
interface LocationPickerProps {
  /** 是否显示 */
  isOpen: boolean;
  /** 当前位置 */
  currentLocation: UserLocation;
  /** 关闭回调 */
  onClose: () => void;
  /** 确认选择回调 */
  onConfirm: (location: UserLocation, placeName?: string) => void;
}

// ============ 组件 ============

/**
 * 位置选择弹窗组件
 * 
 * 功能特性：
 * - 从底部弹入（高度占屏幕约85%，时长350ms，ease-decelerate）
 * - 地图区域（上半部分）：展示地图、300米范围圈、当前位置、选中位置
 * - 地点列表区域（下半部分）：附近地标/POI列表
 * - 支持地图选点和列表选点
 * - 超出300米范围自动回弹
 */
export default function LocationPicker({
  isOpen,
  currentLocation,
  onClose,
  onConfirm,
}: LocationPickerProps) {
  const [selectedLocation, setSelectedLocation] = useState<UserLocation>(currentLocation);
  const [selectedPlace, setSelectedPlace] = useState<NearbyPlace | null>(null);
  const [showOutOfRangeWarning, setShowOutOfRangeWarning] = useState(false);

  // 重置选择当弹窗打开
  useEffect(() => {
    if (isOpen) {
      setSelectedLocation(currentLocation);
      setSelectedPlace(null);
      setShowOutOfRangeWarning(false);
    }
  }, [isOpen, currentLocation]);

  // 处理地图点击（模拟）
  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // 模拟地图点击选择位置
    // 实际项目中这里应该使用地图SDK获取点击坐标
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // 模拟距离计算（简单模拟）
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const distance = Math.sqrt(Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2));
    const maxDistance = Math.min(rect.width, rect.height) * 0.4; // 300米范围圈半径
    
    if (distance > maxDistance) {
      // 超出范围，显示警告
      setShowOutOfRangeWarning(true);
      setTimeout(() => setShowOutOfRangeWarning(false), 2000);
      
      // 将选中点投影回范围边缘
      const angle = Math.atan2(y - centerY, x - centerX);
      const newX = centerX + Math.cos(angle) * maxDistance;
      const newY = centerY + Math.sin(angle) * maxDistance;
      
      setSelectedLocation({
        ...currentLocation,
        address: "选中位置（范围边缘）",
      });
    } else {
      setShowOutOfRangeWarning(false);
      setSelectedLocation({
        ...currentLocation,
        address: "选中位置",
      });
      setSelectedPlace(null);
    }
  };

  // 处理地点列表选择
  const handlePlaceSelect = (place: NearbyPlace) => {
    setSelectedPlace(place);
    setSelectedLocation(place.location);
    setShowOutOfRangeWarning(false);
  };

  // 恢复当前位置
  const handleRestoreCurrent = () => {
    setSelectedLocation(currentLocation);
    setSelectedPlace(null);
  };

  // 确认选择
  const handleConfirm = () => {
    const placeName = selectedPlace?.name;
    onConfirm(selectedLocation, placeName);
  };

  // 是否选择了自定义位置
  const isCustomLocation = selectedLocation !== currentLocation && !selectedPlace;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 蒙层 */}
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          {/* 弹窗 */}
          <motion.div
            className="fixed bottom-0 left-0 right-0 z-50 bg-[#2A2645] rounded-t-[32px] overflow-hidden flex flex-col"
            style={{ height: "85vh" }}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            {/* 顶部栏 */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
              <h3 className="text-white font-semibold text-lg">选择位置</h3>
              <motion.button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/[0.06] flex items-center justify-center text-white/60 hover:bg-white/[0.1] hover:text-white/80 transition-colors"
                whileTap={{ scale: 0.9 }}
              >
                <X size={18} />
              </motion.button>
            </div>

            {/* 地图区域 */}
            <div 
              className="relative h-[45%] bg-[#1E1B38] overflow-hidden cursor-pointer"
              onClick={handleMapClick}
            >
              {/* 地图网格背景 */}
              <div 
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage: `
                    linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
                  `,
                  backgroundSize: '40px 40px',
                }}
              />

              {/* 300米范围圈 */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div 
                  className="rounded-full border-2 border-dashed border-[#F1A7C5]/50"
                  style={{
                    width: "80%",
                    height: "80%",
                    maxWidth: "300px",
                    maxHeight: "300px",
                  }}
                >
                  {/* 范围圈标签 */}
                  <div className="absolute -top-6 left-1/2 -translate-x-1/2">
                    <span className="text-xs text-[#F1A7C5]/70">300米范围</span>
                  </div>
                </div>
              </div>

              {/* 当前位置标记 */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="relative">
                  <motion.div
                    className="absolute inset-0 bg-[#22D59C]/30 rounded-full"
                    animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    style={{ width: "40px", height: "40px", margin: "-8px" }}
                  />
                  <div className="w-6 h-6 rounded-full bg-[#22D59C] flex items-center justify-center border-2 border-white">
                    <Navigation size={12} className="text-white" />
                  </div>
                </div>
              </div>

              {/* 选中位置标记 */}
              {selectedPlace && (
                <motion.div
                  className="absolute"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  style={{
                    top: "30%",
                    left: "60%",
                  }}
                >
                  <div className="relative">
                    <div className="w-8 h-8 rounded-full bg-[#F1A7C5] flex items-center justify-center border-2 border-white shadow-lg">
                      <MapPin size={16} className="text-white" />
                    </div>
                    {/* 选中脉冲效果 */}
                    <motion.div
                      className="absolute inset-0 bg-[#F1A7C5]/30 rounded-full"
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      style={{ margin: "-4px" }}
                    />
                  </div>
                </motion.div>
              )}

              {/* 超出范围警告 */}
              <AnimatePresence>
                {showOutOfRangeWarning && (
                  <motion.div
                    className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-[#FDE0A6]/20 border border-[#FDE0A6]/30"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                  >
                    <span className="text-sm text-[#FDE0A6]">请在300米范围内选择</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 当前选中信息条 */}
            <div className="px-5 py-3 border-b border-white/[0.06] bg-white/[0.02]">
              <div className="flex items-center gap-2">
                <MapPin size={16} className="text-[#B39EEB]" />
                <span className="text-white/80 text-sm">
                  {selectedPlace?.name || selectedLocation.address || "点击地图或选择下方地点"}
                </span>
                {selectedPlace && (
                  <span className="text-white/40 text-xs">({selectedPlace.distance}m)</span>
                )}
              </div>
            </div>

            {/* 地点列表区域 */}
            <div className="flex-1 overflow-y-auto">
              <div className="px-5 py-3">
                <h4 className="text-white/60 text-sm mb-3">附近地点</h4>
                <div className="space-y-2">
                  {MOCK_NEARBY_PLACES.map((place, index) => (
                    <motion.button
                      key={place.id}
                      onClick={() => handlePlaceSelect(place)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
                        selectedPlace?.id === place.id
                          ? "bg-[#B39EEB]/20 border border-[#B39EEB]/30"
                          : "bg-white/[0.03] border border-transparent hover:bg-white/[0.06]"
                      }`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <span className="text-2xl">{place.icon}</span>
                      <div className="flex-1 text-left">
                        <p className="text-white text-sm font-medium">{place.name}</p>
                        <p className="text-white/40 text-xs">{place.distance}m</p>
                      </div>
                      {selectedPlace?.id === place.id && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-5 h-5 rounded-full bg-[#B39EEB] flex items-center justify-center"
                        >
                          <Check size={12} className="text-white" />
                        </motion.div>
                      )}
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>

            {/* 底部操作栏 */}
            <div className="px-5 py-4 border-t border-white/[0.06] flex items-center justify-between">
              {/* 恢复当前位置按钮 */}
              <motion.button
                onClick={handleRestoreCurrent}
                className={`px-4 py-3 rounded-full text-sm font-medium transition-all ${
                  isCustomLocation || selectedPlace
                    ? "text-white/60 hover:text-white/80"
                    : "text-white/30 cursor-not-allowed"
                }`}
                disabled={!isCustomLocation && !selectedPlace}
                whileTap={isCustomLocation || selectedPlace ? { scale: 0.95 } : {}}
              >
                恢复当前位置
              </motion.button>

              {/* 确认选择按钮 */}
              <motion.button
                onClick={handleConfirm}
                className="px-8 py-3 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white font-semibold shadow-[0_8px_32px_rgba(179,158,235,0.4)]"
                whileTap={{ scale: 0.95 }}
              >
                确认选择
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
