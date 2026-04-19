'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  QrCode,
  RefreshCw,
  CheckCircle2,
  ScanLine,
} from 'lucide-react';

// ============ 接口定义 ============
interface QRCheckinPageProps {
  onBack?: () => void;
  mode: 'creator' | 'scanner'; // 创建者/参与者模式
  activityInfo?: {
    id: string;
    name: string;
    type: 'dada' | 'activity';
    checkinWindowEnd: Date; // 打卡窗口结束时间
  };
  onRefreshQR?: () => void; // 刷新二维码回调
  onScanSuccess?: () => void; // 扫码成功回调
  onNavigate?: (path: string) => void;
}

// ============ 模拟数据 ============
const mockActivityInfo = {
  id: 'activity_001',
  name: '周末火锅聚会',
  type: 'dada' as const,
  checkinWindowEnd: new Date('2026-04-12T17:30:00'),
};

// ============ 时间格式化工具函数 ============
function formatDateTime(date: Date): string {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

// ============ 二维码生成组件（模拟） ============
function QRCodeDisplay({ size = 200 }: { size?: number }) {
  return (
    <div
      className="relative bg-white rounded-xl p-4 flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      {/* 模拟二维码图案 */}
      <div className="relative w-full h-full">
        {/* 左上角定位点 */}
        <div className="absolute top-1 left-1 w-8 h-8 border-4 border-gray-900 rounded-sm">
          <div className="absolute top-1 left-1 w-3 h-3 bg-gray-900 rounded-sm" />
        </div>
        {/* 右上角定位点 */}
        <div className="absolute top-1 right-1 w-8 h-8 border-4 border-gray-900 rounded-sm">
          <div className="absolute top-1 right-1 w-3 h-3 bg-gray-900 rounded-sm" />
        </div>
        {/* 左下角定位点 */}
        <div className="absolute bottom-1 left-1 w-8 h-8 border-4 border-gray-900 rounded-sm">
          <div className="absolute bottom-1 left-1 w-3 h-3 bg-gray-900 rounded-sm" />
        </div>
        {/* 中间数据区域（模拟随机黑白块） */}
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0"
          style={{ margin: '36px' }}
        >
          {[...Array(28)].map((_, i) =>
            [...Array(28)].map((_, j) => (
              <rect
                key={`${i}-${j}`}
                x={i * 3.5}
                y={j * 3.5}
                width={3}
                height={3}
                fill={
                  Math.random() > 0.5 ? '#1a1a1a' : '#ffffff'
                }
              />
            ))
          )}
        </svg>
      </div>
    </div>
  );
}

// ============ 扫描框组件 ============
function ScannerFrame() {
  return (
    <div className="relative w-64 h-64 mx-auto">
      {/* 扫描框边框 */}
      <div className="absolute inset-0 border-2 border-white/30 rounded-lg" />

      {/* 四角装饰线 */}
      {/* 左上 */}
      <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-[#B39EEB] rounded-tl-lg" />
      {/* 右上 */}
      <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-[#B39EEB] rounded-tr-lg" />
      {/* 左下 */}
      <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-[#B39EEB] rounded-bl-lg" />
      {/* 右下 */}
      <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-[#B39EEB] rounded-br-lg" />

      {/* 扫描动画线 */}
      <motion.div
        className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-[#B39EEB] to-transparent"
        animate={{ top: ['10%', '90%', '10%'] }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'linear',
        }}
      />

      {/* 提示文字 */}
      <p className="absolute -bottom-10 left-0 right-0 text-center text-sm text-white/60">
        将二维码放入框内自动扫描
      </p>
    </div>
  );
}

// ============ 扫码成功状态组件 ============
function ScanSuccessState({
  activityName,
  onBackToList,
}: {
  activityName: string;
  onBackToList: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', duration: 0.6 }}
      className="flex flex-col items-center justify-center py-16 space-y-6"
    >
      {/* 成功图标 - 带缩放弹跳+粒子效果 */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{
          scale: [0, 1.2, 1],
        }}
        transition={{
          type: 'spring',
          stiffness: 300,
          damping: 15,
          duration: 0.8,
        }}
        className="relative"
      >
        {/* 粒子效果 */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={`particle-${i}`}
            className="absolute w-2 h-2 bg-[#34C759] rounded-full"
            style={{
              top: '50%',
              left: '50%',
            }}
            initial={{ opacity: 1, scale: 0, x: 0, y: 0 }}
            animate={{
              opacity: [1, 0],
              scale: [0, 1],
              x: Math.cos((i * Math.PI * 2) / 8) * 80,
              y: Math.sin((i * Math.PI * 2) / 8) * 80,
            }}
            transition={{
              duration: 0.8,
              delay: 0.2,
              ease: 'easeOut',
            }}
          />
        ))}

        {/* 对勾图标 */}
        <div className="w-24 h-24 bg-[#34C759]/20 rounded-full flex items-center justify-center">
          <CheckCircle2 size={64} className="text-[#34C759]" />
        </div>
      </motion.div>

      {/* 成功文字 */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-2xl font-semibold text-white"
      >
        打卡成功！
      </motion.p>

      {/* 活动名称 */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="text-base text-white/70"
      >
        {activityName}
      </motion.p>

      {/* 打卡时间 */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="text-sm text-white/50"
      >
        打卡时间：{formatDateTime(new Date())}
      </motion.p>

      {/* 返回按钮 */}
      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        whileTap={{ scale: 0.95 }}
        onClick={onBackToList}
        className="mt-4 px-8 py-3 bg-white/10 backdrop-blur-sm text-white rounded-xl hover:bg-white/15 transition-colors"
      >
        [ 返回列表 ]
      </motion.button>
    </motion.div>
  );
}

// ============ 创建者视角组件 ============
function CreatorView({
  activityInfo,
  onRefreshQR,
}: {
  activityInfo: NonNullable<QRCheckinPageProps['activityInfo']>;
  onRefreshQR?: () => void;
}) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    onRefreshQR?.();

    // 模拟刷新动画
    setTimeout(() => {
      setIsRefreshing(false);
    }, 800);
  }, [onRefreshQR]);

  return (
    <main className="flex-1 px-4 pb-24 overflow-y-auto">
      {/* 活动信息卡片 */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 mb-6 border border-white/10"
      >
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-white">
            {activityInfo.name}
          </h2>
          <span className="px-2.5 py-1 bg-purple-500/20 text-purple-300 text-xs font-medium rounded-full whitespace-nowrap">
            [{activityInfo.type === 'dada' ? '搭搭' : '活动'}]
          </span>
        </div>
      </motion.section>

      {/* 二维码展示区 */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-col items-center space-y-4"
      >
        {/* 二维码容器（带装饰边框） */}
        <div className="relative p-6 bg-gradient-to-br from-[#B39EEB]/10 to-[#F1A7C5]/10 rounded-3xl border-2 border-dashed border-white/20">
          <QRCodeDisplay size={220} />
        </div>

        {/* 说明文字 */}
        <p className="text-sm text-white/60 text-center max-w-xs">
          将二维码展示给参与者扫码即可完成打卡
        </p>
      </motion.section>

      {/* 有效期信息 */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-6 text-center"
      >
        <p className="text-sm text-white/50">
          二维码有效期至：
          <span className="text-white/70 font-medium ml-1">
            {formatDateTime(activityInfo.checkinWindowEnd)}
          </span>
        </p>
      </motion.section>

      {/* 刷新按钮 */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-6"
      >
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="w-full flex items-center justify-center gap-2 py-3 bg-white/5 border border-white/10 text-white/60 rounded-xl hover:bg-white/10 transition-colors disabled:opacity-50"
        >
          <motion.div
            animate={isRefreshing ? { rotate: 360 } : {}}
            transition={{
              duration: 0.8,
              ease: 'linear',
              repeat: isRefreshing ? Infinity : 0,
            }}
          >
            <RefreshCw size={18} />
          </motion.div>
          刷新二维码
        </motion.button>
      </motion.section>

      {/* 提示文字 */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-6 text-xs text-white/40 text-center"
      >
        提示：请将二维码展示给参与者扫码即可完成打卡
      </motion.p>
    </main>
  );
}

// ============ 参与者视角组件 ============
function ScannerView({
  activityInfo,
  onScanSuccess,
}: {
  activityInfo: NonNullable<QRCheckinPageProps['activityInfo']>;
  onScanSuccess?: () => void;
}) {
  const [scanStatus, setScanStatus] = useState<'scanning' | 'success'>('scanning');

  // 模拟扫码成功（测试用）
  const handleSimulateScan = useCallback(() => {
    setScanStatus('success');
    setTimeout(() => {
      onScanSuccess?.();
    }, 1500);
  }, [onScanSuccess]);

  return (
    <main className="flex-1 px-4 pb-24 overflow-hidden flex flex-col">
      {/* 活动信息卡片 */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 mb-6 border border-white/10 shrink-0"
      >
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-white">
            {activityInfo.name}
          </h2>
          <span className="px-2.5 py-1 bg-purple-500/20 text-purple-300 text-xs font-medium rounded-full whitespace-nowrap">
            [{activityInfo.type === 'dada' ? '搭搭' : '活动'}]
          </span>
        </div>
      </motion.section>

      {/* 扫码区域 */}
      <AnimatePresence mode="wait">
        {scanStatus === 'scanning' ? (
          <motion.div
            key="scanning"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col items-center justify-center"
          >
            <ScannerFrame />

            {/* 测试按钮（仅开发环境使用） */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleSimulateScan}
              className="mt-16 px-6 py-2 bg-[#B39EEB]/20 text-[#B39EEB] rounded-lg text-sm hover:bg-[#B39EEB]/30 transition-colors"
            >
              模拟扫码成功（测试）
            </motion.button>
          </motion.div>
        ) : (
          <motion.div
            key="success"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1"
          >
            <ScanSuccessState
              activityName={activityInfo.name}
              onBackToList={() => setScanStatus('scanning')}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

// ============ 主组件 ============
export default function SocialSpaceQRCheckinPage({
  onBack,
  mode,
  activityInfo = mockActivityInfo,
  onRefreshQR,
  onScanSuccess,
  onNavigate,
}: QRCheckinPageProps) {
  // 处理返回
  const handleBack = useCallback(() => {
    if (onBack) {
      onBack();
    } else if (typeof window !== 'undefined') {
      window.history.back();
    }
  }, [onBack]);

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
          <h1 className="text-base font-semibold text-white">
            {mode === 'creator' ? '二维码打卡' : '扫码打卡'}
          </h1>

          {/* 右侧占位 */}
          <div className="w-9" />
        </header>

        {/* ========== 内容区域（根据模式渲染不同视图） ========== */}
        {mode === 'creator' ? (
          <CreatorView
            activityInfo={activityInfo}
            onRefreshQR={onRefreshQR}
          />
        ) : (
          <ScannerView
            activityInfo={activityInfo}
            onScanSuccess={onScanSuccess}
          />
        )}

        {/* ========== 底部安全区域适配 ========== */}
        <div className="shrink-0 safe-area-bottom" style={{ paddingBottom: 'env(safe-area-inset-bottom, 34px)' }} />
      </motion.div>
    </div>
  );
}
