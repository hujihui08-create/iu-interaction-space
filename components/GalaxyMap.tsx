"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, X } from "lucide-react";
import { GalaxyPoint, NearbyUser } from "../types/nearby";

// ============ 动画配置常量 ============
const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };
const SPRING_BOUNCY = { type: "spring" as const, stiffness: 400, damping: 20 };

// ============ 组件属性 ============
interface GalaxyMapProps {
  /** 星系点列表 */
  galaxyPoints: GalaxyPoint[];
  /** 点击用户头像回调 */
  onUserClick: (user: NearbyUser) => void;
  /** 是否显示动画 */
  animate?: boolean;
}

// ============ 组件 ============

/**
 * 星系点地图组件
 * 
 * 功能特性：
 * - 每个地理位置为一个发光圆点（星系点）
 * - 星系点上方排列用户头像（最多5个，超出显示"+N"）
 * - 星系点之间有淡紫色/粉色星光连线
 * - 点击星系点放大展示详情
 * - 支持浏览相邻星系点
 */
export default function GalaxyMap({
  galaxyPoints,
  onUserClick,
  animate = true,
}: GalaxyMapProps) {
  const [selectedGalaxy, setSelectedGalaxy] = useState<GalaxyPoint | null>(null);
  const [currentGalaxyIndex, setCurrentGalaxyIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // 处理星系点点击
  const handleGalaxyClick = (galaxy: GalaxyPoint, index: number) => {
    setSelectedGalaxy(galaxy);
    setCurrentGalaxyIndex(index);
  };

  // 关闭放大视图
  const handleCloseDetail = () => {
    setSelectedGalaxy(null);
  };

  // 切换到相邻星系点
  const handleNavigateGalaxy = (direction: "prev" | "next") => {
    const newIndex = direction === "next" 
      ? (currentGalaxyIndex + 1) % galaxyPoints.length
      : (currentGalaxyIndex - 1 + galaxyPoints.length) % galaxyPoints.length;
    
    setCurrentGalaxyIndex(newIndex);
    setSelectedGalaxy(galaxyPoints[newIndex]);
  };

  // 获取相邻星系点
  const getAdjacentGalaxies = () => {
    if (!selectedGalaxy) return [];
    
    return selectedGalaxy.adjacentGalaxyIds
      .map(id => galaxyPoints.find(g => g.id === id))
      .filter((g): g is GalaxyPoint => g !== undefined);
  };

  // 计算星系点大小（根据用户数量）
  const getGalaxySize = (userCount: number) => {
    if (userCount === 1) return "w-12 h-12";
    if (userCount <= 3) return "w-16 h-16";
    return "w-20 h-20";
  };

  // 计算星系点位置（模拟分布）
  const getGalaxyPosition = (index: number, total: number) => {
    const positions = [
      { x: "20%", y: "25%" },
      { x: "70%", y: "20%" },
      { x: "75%", y: "55%" },
      { x: "30%", y: "65%" },
      { x: "60%", y: "75%" },
      { x: "15%", y: "45%" },
    ];
    return positions[index % positions.length];
  };

  const adjacentGalaxies = getAdjacentGalaxies();

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden">
      {/* 星系点地图全景 */}
      <AnimatePresence mode="wait">
        {!selectedGalaxy && (
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.35, ...SPRING_STANDARD }}
          >
            {/* 星光连线 */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
              {galaxyPoints.map((galaxy, index) => {
                const pos = getGalaxyPosition(index, galaxyPoints.length);
                return galaxy.adjacentGalaxyIds.map((adjId, adjIndex) => {
                  const adjGalaxy = galaxyPoints.find(g => g.id === adjId);
                  if (!adjGalaxy) return null;
                  const adjIndex2 = galaxyPoints.findIndex(g => g.id === adjId);
                  if (adjIndex2 <= index) return null; // 避免重复绘制
                  
                  const adjPos = getGalaxyPosition(adjIndex2, galaxyPoints.length);
                  
                  return (
                    <motion.line
                      key={`${galaxy.id}-${adjId}`}
                      x1={pos.x}
                      y1={pos.y}
                      x2={adjPos.x}
                      y2={adjPos.y}
                      stroke="url(#starLineGradient)"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 0.4 }}
                      transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                    />
                  );
                });
              })}
              <defs>
                <linearGradient id="starLineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#B39EEB" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#F1A7C5" stopOpacity="0.6" />
                </linearGradient>
              </defs>
            </svg>

            {/* 星系点 */}
            {galaxyPoints.map((galaxy, index) => {
              const position = getGalaxyPosition(index, galaxyPoints.length);
              const galaxySize = getGalaxySize(galaxy.users.length);
              
              return (
                <motion.div
                  key={galaxy.id}
                  className="absolute cursor-pointer"
                  style={{ left: position.x, top: position.y }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ 
                    delay: animate ? index * 0.2 : 0, 
                    ...SPRING_BOUNCY 
                  }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleGalaxyClick(galaxy, index)}
                >
                  {/* 星系点发光效果 */}
                  <motion.div
                    className={`absolute inset-0 rounded-full blur-xl ${galaxySize}`}
                    style={{
                      background: "radial-gradient(circle, rgba(179,158,235,0.5) 0%, transparent 70%)",
                      transform: "translate(-50%, -50%)",
                    }}
                    animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
                    transition={{ duration: 2 + index * 0.3, repeat: Infinity }}
                  />

                  {/* 星系点主体 */}
                  <div 
                    className={`relative ${galaxySize} rounded-full bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] flex items-center justify-center shadow-[0_0_30px_rgba(179,158,235,0.5)]`}
                    style={{ transform: "translate(-50%, -50%)" }}
                  >
                    <span className="text-white font-bold text-xs">
                      {galaxy.users.length}
                    </span>
                  </div>

                  {/* 用户头像列表 */}
                  <div 
                    className="absolute flex -space-x-2"
                    style={{ 
                      transform: "translate(-50%, -120%)",
                      top: "0",
                    }}
                  >
                    {galaxy.users.slice(0, 5).map((user, userIndex) => (
                      <motion.div
                        key={user.id}
                        className="relative"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 + index * 0.2 + userIndex * 0.05 }}
                      >
                        <div className="w-8 h-8 rounded-full p-[1px] bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5]">
                          <img
                            src={user.avatar}
                            alt={user.username}
                            className="w-full h-full rounded-full object-cover border border-[#1E1B38]"
                          />
                        </div>
                        {/* 在线状态 */}
                        {user.isOnline && (
                          <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-[#F1A7C5] rounded-full border-2 border-[#1E1B38]" />
                        )}
                      </motion.div>
                    ))}
                    {galaxy.users.length > 5 && (
                      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/60 text-xs border border-white/20">
                        +{galaxy.users.length - 5}
                      </div>
                    )}
                  </div>

                  {/* 位置名称和距离 */}
                  <div 
                    className="absolute text-center whitespace-nowrap"
                    style={{ transform: "translate(-50%, 80%)" }}
                  >
                    <p className="text-white/80 text-xs font-medium">{galaxy.name}</p>
                    <p className="text-white/50 text-[10px]">{galaxy.location.distance}m</p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 星系点放大视图 */}
      <AnimatePresence>
        {selectedGalaxy && (
          <motion.div
            className="absolute inset-0 flex flex-col"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* 返回按钮 */}
            <motion.button
              className="absolute top-4 left-4 z-20 w-10 h-10 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white/70 hover:bg-white/[0.1]"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleCloseDetail}
            >
              <ChevronLeft size={24} />
            </motion.button>

            {/* 相邻星系点导航 */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-4">
              {adjacentGalaxies.slice(0, 2).map((adjGalaxy, idx) => (
                <motion.button
                  key={adjGalaxy.id}
                  className="flex items-center gap-2 px-3 py-2 rounded-full bg-white/[0.06] border border-white/[0.08]"
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + idx * 0.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    const adjIndex = galaxyPoints.findIndex(g => g.id === adjGalaxy.id);
                    handleGalaxyClick(adjGalaxy, adjIndex);
                  }}
                >
                  <div className="flex -space-x-1">
                    {adjGalaxy.users.slice(0, 2).map(user => (
                      <img
                        key={user.id}
                        src={user.avatar}
                        alt={user.username}
                        className="w-5 h-5 rounded-full border border-[#1E1B38]"
                      />
                    ))}
                  </div>
                  <span className="text-white/60 text-xs">{adjGalaxy.name}</span>
                </motion.button>
              ))}
            </div>

            {/* 中央星系点详情 */}
            <motion.div
              className="flex-1 flex flex-col items-center justify-center"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 25 }}
            >
              {/* 位置信息 */}
              <div className="text-center mb-6">
                <motion.h2 
                  className="text-2xl font-bold text-white mb-1"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  {selectedGalaxy.name}
                </motion.h2>
                <motion.p 
                  className="text-white/50"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                >
                  {selectedGalaxy.location.distance}m
                </motion.p>
              </div>

              {/* 用户头像列表 */}
              <motion.div 
                className="flex flex-wrap justify-center gap-4 max-w-[80%]"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                {selectedGalaxy.users.map((user, idx) => (
                  <motion.button
                    key={user.id}
                    className="flex flex-col items-center gap-2"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.25 + idx * 0.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onUserClick(user)}
                  >
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full p-[2px] bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5]">
                        <img
                          src={user.avatar}
                          alt={user.username}
                          className="w-full h-full rounded-full object-cover border-2 border-[#1E1B38]"
                        />
                      </div>
                      {/* 在线状态 */}
                      {user.isOnline && (
                        <div className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-[#F1A7C5] rounded-full border-2 border-[#1E1B38]" />
                      )}
                    </div>
                    <span className="text-white/80 text-sm">{user.username}</span>
                  </motion.button>
                ))}
              </motion.div>
            </motion.div>

            {/* 滑动指示器 */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
              {galaxyPoints.map((_, idx) => (
                <motion.div
                  key={idx}
                  className={`w-2 h-2 rounded-full ${
                    idx === currentGalaxyIndex 
                      ? "bg-[#B39EEB]" 
                      : "bg-white/20"
                  }`}
                  animate={{ scale: idx === currentGalaxyIndex ? 1.2 : 1 }}
                />
              ))}
            </div>

            {/* 左右滑动区域 */}
            <button
              className="absolute left-0 top-1/2 -translate-y-1/2 w-16 h-32 flex items-center justify-center"
              onClick={() => handleNavigateGalaxy("prev")}
            >
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center">
                <ChevronLeft size={20} className="text-white/30" />
              </div>
            </button>
            <button
              className="absolute right-0 top-1/2 -translate-y-1/2 w-16 h-32 flex items-center justify-center"
              onClick={() => handleNavigateGalaxy("next")}
            >
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center rotate-180">
                <ChevronLeft size={20} className="text-white/30" />
              </div>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
