"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft } from "lucide-react";
import StarBackground from "./components/StarBackground";
import { LoadingState, LOADING_TIMEOUT } from "./types/nearby";

// ============ 动画配置常量 ============
const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };

// ============ 组件属性 ============
interface NearbySearchPageProps {
  /** 导航回调 */
  onNavigate?: (path: string) => void;
  /** 搜索完成回调 */
  onSearchComplete?: () => void;
}

// ============ 组件 ============

/**
 * 身边人搜索页
 * 
 * 功能特性：
 * - 定位加载过渡页：深紫色宇宙背景 + "正在定位..." + "寻找你附近的灵魂伙伴" + 打字光标动效
 * - 搜索加载过渡页：深紫色宇宙背景 + "正在为你连接灵魂星系..." + "穿越 4.2 光年寻找最契合的 TA" + 打字光标动效
 * - 中央光晕呼吸脉冲效果（2-3秒周期）
 * - 加载超过8秒后底部显示"返回"按钮
 */
export default function NearbySearchPage({ 
  onNavigate, 
  onSearchComplete 
}: NearbySearchPageProps) {
  const [loadingState, setLoadingState] = useState<LoadingState>("idle");
  const [showBackButton, setShowBackButton] = useState(false);
  const [dots, setDots] = useState("");
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 开始定位
  const startLocating = () => {
    setLoadingState("locating");
    setShowBackButton(false);
    
    // 模拟定位过程
    setTimeout(() => {
      setLoadingState("searching");
    }, 2000);

    // 设置超时显示返回按钮
    timeoutRef.current = setTimeout(() => {
      setShowBackButton(true);
    }, LOADING_TIMEOUT);
  };

  // 模拟搜索完成
  useEffect(() => {
    if (loadingState === "searching") {
      const timer = setTimeout(() => {
        setLoadingState("complete");
        onSearchComplete?.();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [loadingState, onSearchComplete]);

  // 省略号动画
  useEffect(() => {
    if (loadingState === "searching") {
      const interval = setInterval(() => {
        setDots(prev => {
          if (prev === "...") return "";
          return prev + ".";
        });
      }, 500);
      return () => clearInterval(interval);
    }
  }, [loadingState]);

  // 清理超时定时器
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // 处理返回
  const handleBack = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (onNavigate) {
      onNavigate("nearby-preview.html");
    } else {
      window.location.href = "nearby-preview.html";
    }
  };

  // 处理返回按钮点击（超时后）
  const handleTimeoutBack = () => {
    setLoadingState("idle");
    setShowBackButton(false);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  };

  // 获取加载页面配置
  const getLoadingConfig = () => {
    switch (loadingState) {
      case "locating":
        return {
          title: "正在定位...",
          subtitle: "寻找你附近的灵魂伙伴",
          showCursor: true,
        };
      case "searching":
        return {
          title: `正在为你连接灵魂星系${dots}`,
          subtitle: "穿越 4.2 光年寻找最契合的 TA",
          showCursor: true,
        };
      default:
        return null;
    }
  };

  const config = getLoadingConfig();

  // 开始搜索按钮（初始状态）
  if (loadingState === "idle") {
    return (
      <div className="relative w-full min-h-screen bg-[#1E1B38] text-white flex overflow-hidden">
        {/* 星空背景 */}
        <StarBackground starCount={60} showMeteors={true} />

        {/* 主内容区域 */}
        <main className="relative z-10 flex-1 flex flex-col">
          {/* 顶部导航栏 */}
          <motion.header
            className="flex items-center gap-4 px-4 pt-12 pb-4"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.button
              onClick={handleBack}
              className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white/70 hover:bg-white/[0.1] hover:text-white transition-colors"
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.05 }}
            >
              <ChevronLeft size={24} />
            </motion.button>
            <h1 className="text-lg font-bold text-white">身边人</h1>
          </motion.header>

          {/* 中央内容 */}
          <div className="flex-1 flex flex-col items-center justify-center px-8">
            {/* 立即匹配按钮 */}
            <motion.button
              onClick={startLocating}
              className="relative w-40 h-40 rounded-full flex flex-col items-center justify-center gap-2"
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
                className="absolute inset-2 rounded-full flex flex-col items-center justify-center gap-2"
                style={{
                  background: "linear-gradient(135deg, rgba(179,158,235,0.2) 0%, rgba(241,167,197,0.2) 100%)",
                  border: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                {/* 闪电图标 */}
                <motion.svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="white"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                </motion.svg>
                
                {/* 文字 */}
                <span className="text-white font-bold text-sm">立即匹配</span>
              </div>
            </motion.button>

            {/* 提示文字 */}
            <motion.p
              className="text-white/40 text-sm mt-8 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              点击按钮，发现身边的灵魂伙伴
            </motion.p>
          </div>
        </main>
      </div>
    );
  }

  // 加载状态
  return (
    <div className="relative w-full min-h-screen bg-[#1E1B38] text-white flex overflow-hidden">
      {/* 星空背景 */}
      <StarBackground 
        starCount={80} 
        showMeteors={false} 
        isAccelerated={loadingState === "searching"}
      />

      {/* 主内容区域 */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center">
        {/* 中央光晕 */}
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(179,158,235,0.3) 0%, rgba(241,167,197,0.2) 40%, transparent 70%)",
          }}
          animate={{ 
            scale: [0.9, 1.1, 0.9],
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{ duration: 2.5, repeat: Infinity }}
        />

        {/* 标题区域 */}
        <div className="text-center z-10">
          {/* 主标题 */}
          <motion.h2
            className="text-2xl font-bold text-white mb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            {config?.title}
            {config?.showCursor && (
              <motion.span
                className="inline-block w-0.5 h-6 bg-white ml-1 align-middle"
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 0.8, repeat: Infinity }}
              />
            )}
          </motion.h2>

          {/* 副标题 */}
          <motion.p
            className="text-white/50 text-base"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {config?.subtitle}
            {config?.showCursor && loadingState === "locating" && (
              <motion.span
                className="inline-block w-0.5 h-4 bg-white/50 ml-1 align-middle"
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 0.8, repeat: Infinity }}
              />
            )}
          </motion.p>
        </div>

        {/* 进度指示器 */}
        <motion.div
          className="absolute bottom-32 left-1/2 -translate-x-1/2 flex gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full bg-[#B39EEB]"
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

        {/* 超时返回按钮 */}
        <AnimatePresence>
          {showBackButton && (
            <motion.button
              className="absolute bottom-20 left-1/2 -translate-x-1/2 px-6 py-2 text-white/60 hover:text-white transition-colors"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              onClick={handleTimeoutBack}
            >
              返回
            </motion.button>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
