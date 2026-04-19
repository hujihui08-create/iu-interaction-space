"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChevronLeft, Smartphone, Shield } from "lucide-react";

// ============ 动画配置常量 ============
const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };
const DURATION_SLOW = 0.7;
const DURATION_FAST = 0.25;
const PAGE_SLIDE_DURATION = 0.35; // 350ms 页面滑入

// ============ 主组件 ============
export default function PhoneBindPage() {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [countdown, setCountdown] = useState(0);

  // 获取验证码
  const handleGetCode = () => {
    if (countdown > 0 || !phone) return;
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // 提交绑定
  const handleSubmit = () => {
    if (phone.length !== 11) {
      alert("请输入正确的手机号");
      return;
    }
    if (code.length !== 6) {
      alert("请输入6位验证码");
      return;
    }
    alert("手机号绑定成功！");
    // 绑定成功后返回登录页或跳转到首页
    window.location.href = "login-preview.html";
  };

  // 返回登录页
  const handleBack = () => {
    window.location.href = "login-preview.html";
  };

  // 判断是否可以提交
  const canSubmit = phone && code;

  return (
    <motion.div
      className="relative w-full min-h-screen bg-[#1E1B38] text-white flex overflow-hidden"
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      transition={{ duration: PAGE_SLIDE_DURATION, ease: "easeOut" }}
    >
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
        <motion.header
          className="flex items-center px-6 pt-12 pb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION_SLOW }}
        >
          <motion.button
            onClick={handleBack}
            className="flex items-center gap-1 text-white/70 hover:text-white transition-colors"
            whileTap={{ scale: 0.95 }}
          >
            <ChevronLeft size={24} />
            <span className="text-sm">返回</span>
          </motion.button>
          <h1 className="flex-1 text-center text-lg font-bold text-white">绑定手机号</h1>
          <div className="w-16" />
        </motion.header>

        {/* 提示文字 */}
        <motion.div
          className="px-6 pt-4 pb-8"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION_SLOW, delay: 0.1 }}
        >
          <p className="text-white/50 text-sm text-center">
            绑定手机号以保障账号安全
          </p>
        </motion.div>

        {/* 表单内容 */}
        <div className="flex-1 px-6">
          {/* 手机号输入 */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.2 }}
          >
            <div className="flex items-center gap-3 rounded-[24px] px-5 py-4 border border-white/[0.06] bg-white/[0.02] transition-all duration-300 focus-within:border-[#B39EEB]/50 focus-within:bg-white/[0.06] focus-within:shadow-[0_0_24px_rgba(179,158,235,0.15)]">
              <Smartphone size={20} className="text-[#B39EEB]/70 shrink-0" />
              <input
                type="tel"
                placeholder="请输入手机号"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="flex-1 bg-transparent text-white placeholder-white/25 outline-none font-medium text-base"
                maxLength={11}
              />
            </div>
          </motion.div>

          {/* 验证码输入 */}
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.3 }}
          >
            <div className="flex items-center gap-3 rounded-[24px] px-5 py-4 border border-white/[0.06] bg-white/[0.02] transition-all duration-300 focus-within:border-[#B39EEB]/50 focus-within:bg-white/[0.06] focus-within:shadow-[0_0_24px_rgba(179,158,235,0.15)]">
              <Shield size={20} className="text-[#B39EEB]/70 shrink-0" />
              <input
                type="text"
                placeholder="请输入验证码"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="flex-1 bg-transparent text-white placeholder-white/25 outline-none font-medium text-base"
                maxLength={6}
              />
              <button
                onClick={handleGetCode}
                disabled={countdown > 0 || !phone}
                className={`text-xs font-medium whitespace-nowrap transition-colors duration-200 ${
                  countdown > 0 || !phone
                    ? "text-white/30"
                    : "text-[#B39EEB] hover:text-[#B39EEB]/80"
                }`}
              >
                {countdown > 0 ? `${countdown}s` : "获取验证码"}
              </button>
            </div>
          </motion.div>

          {/* 绑定按钮 */}
          <motion.button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className={`w-full py-4 rounded-full font-bold text-base transition-all duration-200 ${
              canSubmit
                ? "bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white shadow-[0_8px_32px_rgba(179,158,235,0.4)]"
                : "bg-white/10 text-white/40 cursor-not-allowed"
            }`}
            whileHover={canSubmit ? { scale: 1.02, y: -2 } : {}}
            whileTap={canSubmit ? { scale: 0.98 } : {}}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.4 }}
          >
            绑定手机号
          </motion.button>

          {/* 底部提示 */}
          <motion.div
            className="mt-8 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: DURATION_SLOW, delay: 0.5 }}
          >
            <p className="text-xs text-white/30">
              绑定即表示您同意我们的服务条款
            </p>
          </motion.div>
        </div>
      </main>
    </motion.div>
  );
}
