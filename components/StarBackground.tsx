"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

// ============ 类型定义 ============
export interface StarBackgroundProps {
  /** 是否启用加速流动效果（用于匹配动画） */
  isAccelerated?: boolean;
  /** 星星数量 */
  starCount?: number;
  /** 是否显示流星效果 */
  showMeteors?: boolean;
  /** 额外的类名 */
  className?: string;
}

interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  opacity: number;
  duration: number;
  delay: number;
}

// ============ 组件 ============

/**
 * 星空背景组件
 * 
 * 功能特性：
 * - 实现类星空粒子效果（使用CSS动画）
 * - 支持渐显动画（500ms）
 * - 支持加速流动效果（用于匹配动画）
 * - 包含闪烁星星和流星效果
 */
export default function StarBackground({
  isAccelerated = false,
  starCount = 60,
  showMeteors = true,
  className = "",
}: StarBackgroundProps) {
  const [stars, setStars] = useState<Star[]>([]);
  const [isVisible, setIsVisible] = useState(false);

  // 生成星星数据
  useEffect(() => {
    const generatedStars: Star[] = [];
    for (let i = 0; i < starCount; i++) {
      generatedStars.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 2 + 1,
        opacity: Math.random() * 0.5 + 0.2,
        duration: Math.random() * 3 + 2,
        delay: Math.random() * 2,
      });
    }
    setStars(generatedStars);
    
    // 渐显动画
    const timer = setTimeout(() => setIsVisible(true), 50);
    return () => clearTimeout(timer);
  }, [starCount]);

  return (
    <div 
      className={`fixed inset-0 overflow-hidden pointer-events-none z-0 ${className}`}
      style={{
        background: "linear-gradient(135deg, #1C1936 0%, #2B2455 50%, #16142E 100%)",
      }}
    >
      {/* 装饰光晕 */}
      <motion.div
        className="absolute -top-32 -left-32 w-[600px] h-[600px] bg-[#F1A7C5]/10 rounded-full blur-[120px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: isVisible ? 1 : 0 }}
        transition={{ duration: 0.5 }}
      />
      <motion.div
        className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-[#A3D9E8]/10 rounded-full blur-[140px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: isVisible ? 1 : 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      />
      <motion.div
        className="absolute -bottom-40 left-0 w-96 h-96 bg-[#B39EEB]/15 rounded-full blur-[100px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: isVisible ? 1 : 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      />

      {/* 星星层 */}
      <div className="absolute inset-0">
        {stars.map((star) => (
          <motion.div
            key={star.id}
            className="absolute rounded-full"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: star.size,
              height: star.size,
              backgroundColor: "white",
              boxShadow: `0 0 ${star.size * 2}px rgba(255,255,255,0.5)`,
            }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              opacity: isVisible ? [star.opacity * 0.3, star.opacity, star.opacity * 0.3] : 0,
              scale: isVisible ? [0.8, 1.2, 0.8] : 0,
              y: isAccelerated ? [0, -100] : 0,
            }}
            transition={{
              opacity: {
                duration: star.duration,
                repeat: Infinity,
                ease: "easeInOut",
                delay: star.delay,
              },
              scale: {
                duration: star.duration,
                repeat: Infinity,
                ease: "easeInOut",
                delay: star.delay,
              },
              y: isAccelerated ? {
                duration: 0.5,
                repeat: Infinity,
                ease: "linear",
              } : {
                duration: 0,
              },
            }}
          />
        ))}
      </div>

      {/* 大星星 */}
      <div className="absolute inset-0">
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={`big-star-${i}`}
            className="absolute"
            style={{
              left: `${10 + i * 12}%`,
              top: `${15 + (i % 3) * 25}%`,
            }}
            initial={{ opacity: 0, scale: 0 }}
            animate={{
              opacity: isVisible ? [0.2, 0.6, 0.2] : 0,
              scale: isVisible ? [0.8, 1.1, 0.8] : 0,
              rotate: isAccelerated ? 360 : 0,
            }}
            transition={{
              opacity: {
                duration: 3 + i * 0.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.3,
              },
              scale: {
                duration: 3 + i * 0.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.3,
              },
              rotate: isAccelerated ? {
                duration: 2,
                repeat: Infinity,
                ease: "linear",
              } : {
                duration: 0,
              },
            }}
          >
            <svg
              width={6 + (i % 3) * 2}
              height={6 + (i % 3) * 2}
              viewBox="0 0 24 24"
              fill="white"
            >
              <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
            </svg>
          </motion.div>
        ))}
      </div>

      {/* 流星效果 */}
      {showMeteors && !isAccelerated && (
        <div className="absolute inset-0">
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={`meteor-${i}`}
              className="absolute w-1 h-1 bg-white rounded-full"
              style={{
                boxShadow: "0 0 6px 2px rgba(255,255,255,0.8), 0 0 20px 4px rgba(179,158,235,0.4)",
                left: "80%",
                top: "10%",
              }}
              initial={{ x: 0, y: 0, opacity: 0 }}
              animate={{
                x: [-100, -400],
                y: [0, 300],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                repeatDelay: 3 + i * 2,
                delay: i * 2,
                ease: "easeOut",
              }}
            />
          ))}
        </div>
      )}

      {/* 加速流动时的粒子效果 */}
      {isAccelerated && (
        <div className="absolute inset-0">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={`particle-${i}`}
              className="absolute w-0.5 h-8 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: "-10%",
                background: `linear-gradient(to bottom, transparent, ${
                  i % 3 === 0 ? "#B39EEB" : i % 3 === 1 ? "#F1A7C5" : "#A3D9E8"
                }, transparent)`,
                opacity: 0.6,
              }}
              animate={{
                y: ["0vh", "120vh"],
                opacity: [0, 0.8, 0],
              }}
              transition={{
                duration: 0.8 + Math.random() * 0.5,
                repeat: Infinity,
                delay: Math.random() * 0.5,
                ease: "linear",
              }}
            />
          ))}
        </div>
      )}

      {/* 星云效果 */}
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(179,158,235,0.08) 0%, transparent 70%)",
        }}
        animate={{
          scale: isAccelerated ? [1, 1.3, 1] : [1, 1.1, 1],
          rotate: isAccelerated ? 360 : 0,
        }}
        transition={{
          scale: {
            duration: isAccelerated ? 1 : 4,
            repeat: Infinity,
            ease: "easeInOut",
          },
          rotate: isAccelerated ? {
            duration: 2,
            repeat: Infinity,
            ease: "linear",
          } : {
            duration: 0,
          },
        }}
      />
    </div>
  );
}
