"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronRight, Users, Camera, MapPin, Sparkles } from "lucide-react";

// ============ 动画配置常量 ============
const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };
const SPRING_SOFT = { type: "spring" as const, stiffness: 300, damping: 30 };
const DURATION_SLOW = 0.7;

// ============ 引导页数据 ============
const onboardingSlides = [
  {
    id: 1,
    icon: Users,
    title: "发现志同道合的伙伴",
    description: "通过多维匹配找到最合拍的TA",
    gradient: "from-[#B39EEB] to-[#F1A7C5]",
  },
  {
    id: 2,
    icon: Camera,
    title: "分享生活点滴",
    description: "在社友圈记录美好瞬间",
    gradient: "from-[#F1A7C5] to-[#FDE0A6]",
  },
  {
    id: 3,
    icon: MapPin,
    title: "探索身边精彩",
    description: "发现附近的搭友和活动",
    gradient: "from-[#A3D9E8] to-[#B39EEB]",
  },
  {
    id: 4,
    icon: Sparkles,
    title: "开始你的旅程",
    description: "完善资料，开启社交之旅",
    gradient: "from-[#B39EEB] to-[#22D59C]",
  },
];

// ============ 主组件 ============
interface OnboardingPageProps {
  onComplete?: () => void;
  onSkip?: () => void;
  onBack?: () => void;
}

export default function OnboardingPage({ onComplete, onSkip, onBack }: OnboardingPageProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(0);

  const handleNext = () => {
    if (currentSlide < onboardingSlides.length - 1) {
      setDirection(1);
      setCurrentSlide(currentSlide + 1);
    } else {
      // 完成引导，跳转到完善资料页
      if (onComplete) {
        onComplete();
      } else {
        window.location.href = "profile-setup-preview.html";
      }
    }
  };

  const handleSkip = () => {
    // 跳过引导，跳转到完善资料页
    if (onSkip) {
      onSkip();
    } else {
      window.location.href = "profile-setup-preview.html";
    }
  };

  const handleBack = () => {
    if (currentSlide > 0) {
      setDirection(-1);
      setCurrentSlide(currentSlide - 1);
    } else {
      // 在第一页时返回登录页
      if (onBack) {
        onBack();
      } else {
        window.location.href = "login-preview.html";
      }
    }
  };

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 300 : -300,
      opacity: 0,
    }),
  };

  const currentSlideData = onboardingSlides[currentSlide];
  const Icon = currentSlideData.icon;

  return (
    <div className="relative w-full min-h-screen bg-[#1E1B38] text-white flex overflow-hidden">
      {/* 全局背景 */}
      <div className="fixed inset-0 bg-gradient-to-br from-[#1C1936] via-[#2B2455] to-[#16142E] pointer-events-none z-0" />

      {/* 装饰光晕 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-[#B39EEB]/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 -left-32 w-[400px] h-[400px] bg-[#F1A7C5]/10 rounded-full blur-[100px]" />
      </div>

      {/* 主内容 */}
      <main className="relative z-10 flex-1 flex flex-col">
        {/* 顶部导航 */}
        <header className="flex items-center justify-between px-6 pt-12 pb-4">
          <motion.button
            onClick={handleBack}
            className="text-sm text-white/50 hover:text-white transition-colors px-4 py-2 flex items-center gap-1"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
            返回
          </motion.button>
          <motion.button
            onClick={handleSkip}
            className="text-sm text-white/50 hover:text-white transition-colors px-4 py-2"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            跳过
          </motion.button>
        </header>

        {/* 引导内容区域 */}
        <div className="flex-1 flex flex-col items-center justify-center px-8 relative">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentSlide}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="flex flex-col items-center text-center w-full max-w-sm"
            >
              {/* 插画图标 */}
              <motion.div
                className={`w-40 h-40 rounded-full bg-gradient-to-br ${currentSlideData.gradient} flex items-center justify-center mb-8 shadow-[0_20px_60px_rgba(179,158,235,0.3)]`}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.1 }}
              >
                <Icon size={64} className="text-white" />
              </motion.div>

              {/* 标题 */}
              <motion.h2
                className="text-2xl font-bold text-white mb-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
              >
                {currentSlideData.title}
              </motion.h2>

              {/* 描述 */}
              <motion.p
                className="text-white/60 text-base"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.3 }}
              >
                {currentSlideData.description}
              </motion.p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 底部区域 */}
        <div className="px-8 pb-12">
          {/* 页码指示器 */}
          <div className="flex items-center justify-center gap-2 mb-8">
            {onboardingSlides.map((slide, index) => (
              <motion.div
                key={slide.id}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === currentSlide
                    ? "w-8 bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5]"
                    : "w-2 bg-white/20"
                }`}
                whileTap={{ scale: 0.9 }}
              />
            ))}
          </div>

          {/* 下一步按钮 */}
          <motion.button
            onClick={handleNext}
            className="w-full py-4 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white font-bold text-base shadow-[0_8px_32px_rgba(179,158,235,0.4)] flex items-center justify-center gap-2"
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            {currentSlide === onboardingSlides.length - 1 ? "开始完善资料" : "下一步"}
            <ChevronRight size={20} />
          </motion.button>

          {/* 滑动提示 */}
          <p className="text-center text-white/30 text-xs mt-4">
            左右滑动切换页面
          </p>
        </div>
      </main>
    </div>
  );
}
