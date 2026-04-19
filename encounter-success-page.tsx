"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check } from "lucide-react";

// ============ 类型定义 ============

interface EncounterSuccessPageProps {
  onComplete?: () => void;
  nearbyUserCount?: number;
  autoRedirectDelay?: number;
}

// ============ 粒子组件 ============

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  duration: number;
}

function SuccessParticles() {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    // 生成20个粒子
    const newParticles: Particle[] = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 360 - 180, // -180 到 180 度
      y: Math.random() * 200 + 100, // 100 到 300 距离
      size: Math.random() * 16 + 8, // 8 到 24px
      delay: Math.random() * 0.3,
      duration: Math.random() * 0.5 + 1, // 1 到 1.5秒
    }));
    setParticles(newParticles);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute left-1/2 top-1/2 rounded-full"
          style={{
            width: particle.size,
            height: particle.size,
            background: "linear-gradient(135deg, #FF6B9D, #F1A7C5)",
          }}
          initial={{
            x: "-50%",
            y: "-50%",
            scale: 0,
            opacity: 1,
          }}
          animate={{
            x: `calc(-50% + ${Math.cos((particle.x * Math.PI) / 180) * particle.y}px)`,
            y: `calc(-50% + ${Math.sin((particle.x * Math.PI) / 180) * particle.y}px)`,
            scale: [0, 1, 0.5],
            opacity: [1, 1, 0],
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            ease: "easeOut",
          }}
        />
      ))}
    </div>
  );
}

// ============ 组件 ============

export default function EncounterSuccessPage({
  onComplete,
  nearbyUserCount = 3,
  autoRedirectDelay = 2000,
}: EncounterSuccessPageProps) {
  const [showText, setShowText] = useState(false);
  const [showNearbyText, setShowNearbyText] = useState(false);

  useEffect(() => {
    // 延迟显示"打卡成功"文字
    const textTimer = setTimeout(() => {
      setShowText(true);
    }, 300);

    // 延迟显示附近用户提示
    const nearbyTimer = setTimeout(() => {
      setShowNearbyText(true);
    }, 800);

    // 自动跳转
    const redirectTimer = setTimeout(() => {
      onComplete?.();
    }, autoRedirectDelay);

    return () => {
      clearTimeout(textTimer);
      clearTimeout(nearbyTimer);
      clearTimeout(redirectTimer);
    };
  }, [onComplete, autoRedirectDelay]);

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* ========== 渐变背景 ========== */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse at 30% 20%, rgba(255, 107, 157, 0.4) 0%, transparent 50%),
            radial-gradient(ellipse at 70% 30%, rgba(192, 132, 252, 0.35) 0%, transparent 45%),
            radial-gradient(ellipse at 50% 80%, rgba(251, 146, 60, 0.35) 0%, transparent 50%),
            linear-gradient(135deg, #1E1B38 0%, #2B2455 50%, #1E1B38 100%)
          `,
        }}
      />

      {/* ========== 粒子动效 ========== */}
      <SuccessParticles />

      {/* ========== 中心内容 ========== */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full px-8">
        {/* 对勾图标 */}
        <motion.div
          className="relative mb-6"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            type: "spring",
            stiffness: 400,
            damping: 15,
            duration: 0.3,
          }}
        >
          {/* 外圈光晕 */}
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{
              background: "linear-gradient(135deg, rgba(255, 107, 157, 0.3), rgba(241, 167, 197, 0.3))",
              filter: "blur(20px)",
            }}
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 0.8, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          
          {/* 图标容器 */}
          <motion.div
            className="relative w-24 h-24 rounded-full flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, #FF6B9D 0%, #F1A7C5 100%)",
              boxShadow: "0 8px 32px rgba(255, 107, 157, 0.4)",
            }}
            animate={{
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: 0.5,
              ease: "easeOut",
            }}
          >
            <Check size={48} className="text-white" strokeWidth={3} />
          </motion.div>

          {/* 装饰星星 */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full bg-white"
              style={{
                top: `${20 + Math.random() * 60}%`,
                left: `${20 + Math.random() * 60}%`,
              }}
              animate={{
                scale: [0, 1, 0],
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 1.5,
                delay: 0.2 + i * 0.1,
                repeat: Infinity,
                repeatDelay: 0.5,
              }}
            />
          ))}
        </motion.div>

        {/* 打卡成功文字 */}
        <AnimatePresence>
          {showText && (
            <motion.h2
              className="text-2xl font-bold text-white mb-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              打卡成功
            </motion.h2>
          )}
        </AnimatePresence>

        {/* 附近用户提示 */}
        <AnimatePresence>
          {showNearbyText && (
            <motion.p
              className="text-white/70 text-center text-base"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              发现附近有{nearbyUserCount}位小伙伴
              <br />
              也在这里打卡~
            </motion.p>
          )}
        </AnimatePresence>

        {/* 加载指示器 */}
        <motion.div
          className="absolute bottom-20 left-1/2 -translate-x-1/2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <motion.div
            className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white/60"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
        </motion.div>
      </div>

      {/* ========== 底部渐变遮罩 ========== */}
      <div
        className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
        style={{
          background: "linear-gradient(to top, rgba(30, 27, 56, 0.5), transparent)",
        }}
      />
    </div>
  );
}
