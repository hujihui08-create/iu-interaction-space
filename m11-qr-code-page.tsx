"use client";

import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { useNavigation, ROUTES } from "./navigation-context";
import { ChevronLeft, RefreshCw, AlertTriangle } from "lucide-react";

interface QRCodePageProps {
  onBack: () => void;
}

export default function QRCodePage({ onBack }: QRCodePageProps) {
  const [timeLeft, setTimeLeft] = useState(86400); // 24小时秒数
  const [refreshCount, setRefreshCount] = useState(1);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const maxRefresh = 5;

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleRefresh = () => {
    if (refreshCount >= maxRefresh) return;
    setIsRefreshing(true);
    setTimeout(() => {
      setRefreshCount(prev => prev + 1);
      setTimeLeft(86400);
      setIsRefreshing(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#1E1B38] text-white">
      {/* 导航栏 */}
      <div className="flex items-center px-4 py-3 border-b border-white/10">
        <button onClick={onBack} className="p-2 -ml-2">
          <ChevronLeft size={24} className="text-white" />
        </button>
        <h1 className="flex-1 text-center text-lg font-bold">核销码</h1>
        <div className="w-10" />
      </div>

      <div className="flex flex-col items-center px-4 py-8">
        {/* 二维码区域 */}
        <motion.div
          className="w-64 h-64 rounded-2xl bg-white p-4 flex items-center justify-center relative overflow-hidden"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3, type: "spring", stiffness: 300, damping: 25 }}
          animate={isRefreshing ? { rotate: [0, 5, -5, 0], scale: [1, 0.9, 1] } : undefined}
        >
          {/* 模拟二维码 */}
          <div className="grid grid-cols-7 gap-1 w-52 h-52">
            {Array.from({ length: 49 }).map((_, i) => (
              <div
                key={i}
                className={`rounded-sm ${
                  Math.random() > 0.4 ? "bg-[#1E1B38]" : "bg-transparent"
                }`}
              />
            ))}
          </div>
          {isRefreshing && (
            <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
              <RefreshCw size={32} className="text-[#B39EEB] animate-spin" />
            </div>
          )}
        </motion.div>

        <p className="text-sm text-white/50 mt-3">动态核销码</p>

        {/* 订单号 */}
        <div className="mt-6 text-sm text-white/60">
          订单号: <span className="font-mono">GF20260415001</span>
        </div>

        {/* 倒计时 */}
        <div className="mt-4 text-center">
          <div className="text-2xl font-bold text-[#B39EEB] font-mono">
            {formatTime(timeLeft)}
          </div>
          <p className="text-xs text-white/40 mt-1">有效期剩余</p>
        </div>

        {/* 刷新按钮 */}
        <motion.button
          className={`mt-6 px-6 py-2 rounded-full flex items-center gap-2 ${
            refreshCount >= maxRefresh
              ? "bg-white/10 text-white/30"
              : "bg-white/10 text-white/70 hover:bg-white/15"
          }`}
          disabled={refreshCount >= maxRefresh}
          whileTap={refreshCount < maxRefresh ? { scale: 0.95 } : undefined}
          onClick={handleRefresh}
        >
          <RefreshCw size={16} className={isRefreshing ? "animate-spin" : ""} />
          <span className="text-sm">刷新二维码</span>
        </motion.button>
        <p className="text-xs text-white/40 mt-2">
          今日已刷新 {refreshCount}/{maxRefresh}
        </p>

        {/* 使用说明 */}
        <div className="mt-8 w-full p-4 rounded-2xl bg-white/5 border border-white/10">
          <h3 className="text-sm font-medium text-white/60 mb-3">使用说明</h3>
          <ol className="text-sm text-white/50 space-y-2">
            <li className="flex gap-2">
              <span className="text-[#B39EEB] font-medium">1.</span>
              <span>请在有效期内到店出示此二维码</span>
            </li>
            <li className="flex gap-2">
              <span className="text-[#B39EEB] font-medium">2.</span>
              <span>商家扫码后即完成核销</span>
            </li>
            <li className="flex gap-2">
              <span className="text-[#B39EEB] font-medium">3.</span>
              <span>二维码过期后请点击刷新</span>
            </li>
          </ol>
        </div>

        {/* 风险提示 */}
        <div className="mt-4 w-full p-3 rounded-xl bg-[#FF9500]/10 border border-[#FF9500]/20 flex items-center gap-2">
          <AlertTriangle size={16} className="text-[#FF9500] flex-shrink-0" />
          <p className="text-xs text-[#FF9500]/80">请勿将此二维码分享给他人，以免造成损失</p>
        </div>
      </div>

      {/* 底部返回按钮 */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-[#1E1B38]/90 backdrop-blur-xl border-t border-white/10">
        <motion.button
          className="w-full py-3 rounded-full bg-white/10 text-white font-medium"
          whileTap={{ scale: 0.97 }}
          onClick={onBack}
        >
          返回订单
        </motion.button>
      </div>
    </div>
  );
}