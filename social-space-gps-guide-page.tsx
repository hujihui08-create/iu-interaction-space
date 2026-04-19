'use client';

import React, { useCallback } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  MapPin,
  AlertTriangle,
  Navigation,
  QrCode,
  Smartphone,
} from 'lucide-react';

// ============ 接口定义 ============
interface GPSGuidePageProps {
  onBack?: () => void;
  accuracy?: number; // 当前精度值（米）
  onRetryLocation?: () => void; // 重新定位
  onUseQrCheckin?: () => void; // 使用二维码打卡
}

// ============ 模拟数据 ============
const mockAccuracy = 156; // 模拟精度值：156米

// ============ GPS信号弱插画组件 ============
function GPSWeakIllustration() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, type: 'spring' }}
      className="relative w-64 h-64 mx-auto"
    >
      {/* 光晕效果背景 */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          className="absolute w-48 h-48 bg-[#FF9500]/10 rounded-full blur-3xl"
          animate={{
            opacity: [0.3, 0.5, 0.3],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute w-32 h-32 bg-[#B39EEB]/10 rounded-full blur-2xl"
          animate={{
            opacity: [0.4, 0.6, 0.4],
            scale: [1, 1.15, 1],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 0.3,
          }}
        />
      </div>

      {/* 手机图标 */}
      <motion.div
        className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10"
        initial={{ y: 20 }}
        animate={{ y: [20, 0, 20] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Smartphone size={80} className="text-white/80" strokeWidth={1.5} />
      </motion.div>

      {/* GPS信号波纹（虚线） */}
      {[...Array(3)].map((_, i) => (
        <motion.div
          key={`signal-${i}`}
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 border border-dashed rounded-full"
          style={{
            width: 120 + i * 40,
            height: 120 + i * 40,
            borderColor: `rgba(255, 149, 0, ${0.4 - i * 0.12})`,
          }}
          animate={{
            scale: [1, 1.05, 1],
            opacity: [0.6, 0.8, 0.6],
          }}
          transition={{
            duration: 2 + i * 0.3,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: i * 0.2,
          }}
        />
      ))}

      {/* 警告图标 */}
      <motion.div
        className="absolute bottom-8 right-8 z-20"
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{
          delay: 0.3,
          type: 'spring',
          stiffness: 200,
          damping: 15,
        }}
      >
        <div className="relative">
          <AlertTriangle
            size={40}
            className="text-[#FF9500]"
            fill="#FF9500"
            strokeWidth={2}
          />

          {/* 警告动画光晕 */}
          <motion.div
            className="absolute inset-0 w-10 h-10 bg-[#FF9500]/30 rounded-full blur-lg -z-10"
            animate={{
              opacity: [0.3, 0.7, 0.3],
              scale: [1, 1.3, 1],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        </div>
      </motion.div>

      {/* 定位图标（小） */}
      <motion.div
        className="absolute top-12 left-12 z-10"
        animate={{
          y: [-5, 5, -5],
          x: [-3, 3, -3],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        <MapPin size={24} className="text-[#FF9500]/60" />
      </motion.div>

      {/* 导航图标（小） */}
      <motion.div
        className="absolute bottom-16 left-10 z-10"
        animate={{
          y: [5, -5, 5],
          x: [3, -3, 3],
        }}
        transition={{
          duration: 2.5,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 0.5,
        }}
      >
        <Navigation size={22} className="text-[#B39EEB]/50" />
      </motion.div>
    </motion.div>
  );
}

// ============ 主组件 ============
export default function SocialSpaceGPSGuidePage({
  onBack,
  accuracy = mockAccuracy,
  onRetryLocation,
  onUseQrCheckin,
}: GPSGuidePageProps) {
  // 处理返回
  const handleBack = useCallback(() => {
    if (onBack) {
      onBack();
    } else if (typeof window !== 'undefined') {
      window.history.back();
    }
  }, [onBack]);

  // 处理重新定位
  const handleRetryLocation = useCallback(() => {
    onRetryLocation?.();
  }, [onRetryLocation]);

  // 处理使用二维码打卡
  const handleUseQrCheckin = useCallback(() => {
    onUseQrCheckin?.();
  }, [onUseQrCheckin]);

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-[#1E1B38] overflow-hidden">
      {/* 页面入场动画容器 */}
      <motion.div
        className="flex-1 flex flex-col"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
      >
        {/* ========== 顶部导航栏 ========== */}
        <header className="flex items-center justify-between px-4 py-3 pt-4 shrink-0">
          {/* 左侧返回按钮 */}
          <motion.button
            whileTap={{ scale: 0.95, opacity: 0.8 }}
            transition={{ duration: 0.1 }}
            onClick={handleBack}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 transition-colors"
          >
            <ArrowLeft size={20} />
          </motion.button>

          {/* 中间标题 */}
          <h1 className="text-base font-semibold text-white">活动打卡</h1>

          {/* 右侧占位 */}
          <div className="w-9" />
        </header>

        {/* ========== 主内容区域 ========== */}
        <main className="flex-1 flex flex-col items-center justify-center px-6 pb-24 space-y-8">
          {/* 居中插画区域 */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <GPSWeakIllustration />
          </motion.section>

          {/* 文案区（居中） */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.5 }}
            className="text-center space-y-3 max-w-sm"
          >
            {/* 主标题 */}
            <h2 className="text-[18pt] font-medium text-white leading-tight">
              当前定位精度较低
            </h2>

            {/* 建议文字 */}
            <p className="text-[14pt] text-white/70 leading-relaxed">
              请移动到开阔区域或靠近窗户
            </p>

            {/* 补充说明 */}
            <p className="text-[13pt] text-white/50 leading-relaxed">
              以获得更准确的定位
            </p>

            {/* 精度值显示（可选） */}
            {accuracy > 100 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-xs text-[#FF9500]/80 mt-2"
              >
                当前精度：约{accuracy}米（建议 &lt; 50米）
              </motion.p>
            )}
          </motion.section>

          {/* 操作按钮区 */}
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.5 }}
            className="w-full max-w-sm space-y-3 mt-4"
          >
            {/* 重新定位按钮（主题色渐变，全宽，56pt高） */}
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleRetryLocation}
              className="w-full h-14 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white text-base font-semibold shadow-lg shadow-purple-500/25 active:scale-[0.97] transition-all"
            >
              <Navigation size={18} />
              重新定位
            </motion.button>

            {/* 使用二维码打卡按钮（次要样式，全宽，48pt高） */}
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleUseQrCheckin}
              className="w-full h-12 flex items-center justify-center gap-2 rounded-xl border-2 border-gray-600 text-white/70 text-base font-medium hover:bg-white/5 hover:border-gray-500 hover:text-white/90 active:scale-[0.97] transition-all"
            >
              <QrCode size={18} />
              使用二维码打卡
            </motion.button>
          </motion.section>
        </main>

        {/* ========== 底部安全区域适配 ========== */}
        <div
          className="shrink-0 safe-area-bottom"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 34px)' }}
        />
      </motion.div>
    </div>
  );
}
