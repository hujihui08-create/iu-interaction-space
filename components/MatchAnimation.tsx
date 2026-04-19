"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Headphones, Film, Sparkles } from "lucide-react";
import StarBackground from "./StarBackground";

// ============ 类型定义 ============
export type MatchType = "song" | "movie";

export interface MatchAnimationProps {
  /** 匹配类型 */
  type: MatchType;
  /** 是否显示动画 */
  isVisible: boolean;
  /** 匹配的歌曲/电影标题 */
  title: string;
  /** 副标题（歌手/主演） */
  subtitle?: string;
  /** 动画时长（毫秒） */
  duration?: number;
  /** 动画结束回调 */
  onComplete?: () => void;
}

// ============ 组件 ============

/**
 * 匹配动画组件
 * 
 * 功能特性：
 * - 歌曲匹配：星空加速流动+粒子汇聚效果（1.5秒）
 * - 电影匹配：星空加速流动+胶片卷轴过渡效果（1.5秒）
 * - 动画结束后触发跳转回调
 */
export default function MatchAnimation({
  type,
  isVisible,
  title,
  subtitle,
  duration = 1500,
  onComplete,
}: MatchAnimationProps) {
  const [phase, setPhase] = useState<"idle" | "accelerating" | "converging" | "complete">("idle");

  // 动画阶段控制
  useEffect(() => {
    if (!isVisible) {
      setPhase("idle");
      return;
    }

    // 开始加速阶段
    setPhase("accelerating");

    // 进入汇聚阶段
    const convergeTimer = setTimeout(() => {
      setPhase("converging");
    }, duration * 0.3);

    // 动画完成
    const completeTimer = setTimeout(() => {
      setPhase("complete");
      onComplete?.();
    }, duration);

    return () => {
      clearTimeout(convergeTimer);
      clearTimeout(completeTimer);
    };
  }, [isVisible, duration, onComplete]);

  return (
    <AnimatePresence>
      {isVisible && phase !== "complete" && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* 星空背景 - 加速模式 */}
          <StarBackground 
            isAccelerated={phase === "accelerating" || phase === "converging"} 
            starCount={80}
            showMeteors={false}
          />

          {/* 中心内容区域 */}
          <div className="relative z-10 flex flex-col items-center">
            {/* 图标动画 */}
            <motion.div
              className="relative mb-8"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ 
                scale: phase === "converging" ? [1, 1.5, 0] : 1,
                rotate: phase === "accelerating" ? 360 : 0,
              }}
              transition={{
                scale: { duration: 0.5 },
                rotate: { duration: 1, ease: "linear" },
              }}
            >
              {/* 发光背景 */}
              <motion.div
                className="absolute inset-0 rounded-full blur-2xl"
                style={{
                  background: type === "song" 
                    ? "linear-gradient(135deg, #A3D9E8, #B39EEB)" 
                    : "linear-gradient(135deg, #B39EEB, #F1A7C5)",
                }}
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.5, 0.8, 0.5],
                }}
                transition={{ duration: 1, repeat: Infinity }}
              />

              {/* 图标容器 */}
              <div
                className="relative w-24 h-24 rounded-full flex items-center justify-center"
                style={{
                  background: type === "song"
                    ? "linear-gradient(135deg, #A3D9E8, #B39EEB)"
                    : "linear-gradient(135deg, #B39EEB, #F1A7C5)",
                  boxShadow: "0 0 60px rgba(179,158,235,0.5)",
                }}
              >
                {type === "song" ? (
                  <Headphones size={40} className="text-white" />
                ) : (
                  <Film size={40} className="text-white" />
                )}
              </div>

              {/* 旋转装饰 */}
              <motion.div
                className="absolute inset-0"
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              >
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute w-2 h-2 rounded-full"
                    style={{
                      background: type === "song" ? "#A3D9E8" : "#F1A7C5",
                      left: "50%",
                      top: "50%",
                      transform: `rotate(${i * 60}deg) translateX(60px)`,
                    }}
                    animate={{
                      scale: [1, 1.5, 1],
                      opacity: [0.5, 1, 0.5],
                    }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                      delay: i * 0.1,
                    }}
                  />
                ))}
              </motion.div>
            </motion.div>

            {/* 标题文字 */}
            <motion.div
              className="text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <motion.p
                className="text-white/60 text-sm mb-2"
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                {type === "song" ? "正在寻找同频的人..." : "正在寻找共鸣的灵魂..."}
              </motion.p>
              
              <motion.h2
                className="text-xl font-bold text-white mb-1"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, type: "spring", stiffness: 300, damping: 25 }}
              >
                {title}
              </motion.h2>
              
              {subtitle && (
                <motion.p
                  className="text-white/50 text-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.4 }}
                >
                  {subtitle}
                </motion.p>
              )}
            </motion.div>

            {/* 粒子汇聚效果（歌曲匹配） */}
            {type === "song" && phase === "converging" && (
              <div className="absolute inset-0 pointer-events-none">
                {[...Array(12)].map((_, i) => (
                  <motion.div
                    key={`particle-${i}`}
                    className="absolute w-3 h-3 rounded-full"
                    style={{
                      background: "linear-gradient(135deg, #A3D9E8, #B39EEB)",
                      left: `${50 + Math.cos((i / 12) * Math.PI * 2) * 40}%`,
                      top: `${50 + Math.sin((i / 12) * Math.PI * 2) * 40}%`,
                    }}
                    initial={{ scale: 0, x: 0, y: 0 }}
                    animate={{
                      scale: [0, 1, 0],
                      x: -Math.cos((i / 12) * Math.PI * 2) * 150,
                      y: -Math.sin((i / 12) * Math.PI * 2) * 150,
                    }}
                    transition={{
                      duration: 0.8,
                      ease: "easeOut",
                    }}
                  />
                ))}
              </div>
            )}

            {/* 胶片卷轴效果（电影匹配） */}
            {type === "movie" && (
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {/* 胶片条 */}
                {[...Array(3)].map((_, i) => (
                  <motion.div
                    key={`film-${i}`}
                    className="absolute h-12 rounded-lg overflow-hidden"
                    style={{
                      width: "200%",
                      left: "-50%",
                      top: `${30 + i * 20}%`,
                      background: "rgba(0,0,0,0.6)",
                      border: "2px solid rgba(179,158,235,0.3)",
                    }}
                    initial={{ x: "-100%", opacity: 0 }}
                    animate={{
                      x: phase === "accelerating" ? "100%" : "0%",
                      opacity: phase === "converging" ? 0 : 0.8,
                    }}
                    transition={{
                      x: { duration: 1, ease: "linear" },
                      opacity: { duration: 0.3 },
                    }}
                  >
                    {/* 胶片孔 */}
                    <div className="flex justify-between px-4 h-full items-center">
                      {[...Array(20)].map((_, j) => (
                        <div
                          key={j}
                          className="w-2 h-3 bg-white/30 rounded-sm"
                        />
                      ))}
                    </div>
                  </motion.div>
                ))}

                {/* 中心闪光 */}
                <motion.div
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{
                    scale: phase === "converging" ? [0, 2, 3] : 0,
                    opacity: phase === "converging" ? [0, 1, 0] : 0,
                  }}
                  transition={{ duration: 0.5 }}
                >
                  <Sparkles size={100} className="text-[#F1A7C5]" />
                </motion.div>
              </div>
            )}

            {/* 进度指示器 */}
            <motion.div
              className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              {[...Array(3)].map((_, i) => (
                <motion.div
                  key={i}
                  className="w-2 h-2 rounded-full"
                  style={{
                    background: type === "song" ? "#A3D9E8" : "#F1A7C5",
                  }}
                  animate={{
                    scale: [1, 1.5, 1],
                    opacity: [0.3, 1, 0.3],
                  }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    delay: i * 0.2,
                  }}
                />
              ))}
            </motion.div>
          </div>

          {/* 渐变遮罩 - 底部淡出 */}
          <div 
            className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
            style={{
              background: "linear-gradient(to top, #1E1B38 0%, transparent 100%)",
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
