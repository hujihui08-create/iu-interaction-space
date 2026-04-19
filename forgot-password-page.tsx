"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { ChevronLeft, Smartphone, Lock, Eye, EyeOff } from "lucide-react";

// ============ 动画配置常量 ============
const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };
const DURATION_SLOW = 0.7;
const DURATION_FAST = 0.25;

// ============ 密码强度检测 ============
const checkPasswordStrength = (password: string): { strength: "weak" | "medium" | "strong"; score: number } => {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  if (score <= 2) return { strength: "weak", score };
  if (score <= 4) return { strength: "medium", score };
  return { strength: "strong", score };
};

// ============ 主组件 ============
export default function ForgotPasswordPage() {
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // 密码强度
  const passwordStrength = checkPasswordStrength(password);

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

  // 提交重置密码
  const handleSubmit = () => {
    if (phone.length !== 11) {
      alert("请输入正确的手机号");
      return;
    }
    if (code.length !== 6) {
      alert("请输入6位验证码");
      return;
    }
    if (password.length < 8 || password.length > 20) {
      alert("密码长度应为8-20位");
      return;
    }
    if (password !== confirmPassword) {
      alert("两次输入的密码不一致");
      return;
    }
    alert("密码重置成功！");
    window.location.href = "login-preview.html";
  };

  // 判断是否可以提交
  const canSubmit = phone && code && password && confirmPassword;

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
        <motion.header
          className="flex items-center px-6 pt-12 pb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION_SLOW }}
        >
          <motion.button
            onClick={() => window.location.href = "login-preview.html"}
            className="flex items-center gap-1 text-white/70 hover:text-white transition-colors"
            whileTap={{ scale: 0.95 }}
          >
            <ChevronLeft size={24} />
            <span className="text-sm">返回</span>
          </motion.button>
          <h1 className="flex-1 text-center text-lg font-bold text-white">找回密码</h1>
          <div className="w-16" />
        </motion.header>

        {/* 表单内容 */}
        <div className="flex-1 px-6 pt-8">
          {/* 手机号输入 */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.1 }}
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
            className="mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.2 }}
          >
            <div className="flex items-center gap-3 rounded-[24px] px-5 py-4 border border-white/[0.06] bg-white/[0.02] transition-all duration-300 focus-within:border-[#B39EEB]/50 focus-within:bg-white/[0.06] focus-within:shadow-[0_0_24px_rgba(179,158,235,0.15)]">
              <Lock size={20} className="text-[#B39EEB]/70 shrink-0" />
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

          {/* 新密码输入 */}
          <motion.div
            className="mb-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.3 }}
          >
            <div className="flex items-center gap-3 rounded-[24px] px-5 py-4 border border-white/[0.06] bg-white/[0.02] transition-all duration-300 focus-within:border-[#B39EEB]/50 focus-within:bg-white/[0.06] focus-within:shadow-[0_0_24px_rgba(179,158,235,0.15)]">
              <Lock size={20} className="text-[#B39EEB]/70 shrink-0" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="请设置新密码(8-20位)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="flex-1 bg-transparent text-white placeholder-white/25 outline-none font-medium text-base"
                maxLength={20}
              />
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="text-white/40 hover:text-white/60 transition-colors"
              >
                <motion.div
                  animate={{ rotate: showPassword ? 180 : 0 }}
                  transition={{ duration: 0.18 }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </motion.div>
              </button>
            </div>
          </motion.div>

          {/* 密码强度指示器 */}
          {password && (
            <motion.div
              className="mb-6 px-2"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs text-white/50">密码强度:</span>
                <span
                  className={`text-xs font-medium ${
                    passwordStrength.strength === "weak"
                      ? "text-red-400"
                      : passwordStrength.strength === "medium"
                      ? "text-yellow-400"
                      : "text-green-400"
                  }`}
                >
                  {passwordStrength.strength === "weak"
                    ? "弱"
                    : passwordStrength.strength === "medium"
                    ? "中"
                    : "强"}
                </span>
              </div>
              <div className="flex gap-1">
                {[1, 2, 3].map((level) => (
                  <div
                    key={level}
                    className={`flex-1 h-1 rounded-full transition-all duration-300 ${
                      level <=
                      (passwordStrength.strength === "weak"
                        ? 1
                        : passwordStrength.strength === "medium"
                        ? 2
                        : 3)
                        ? passwordStrength.strength === "weak"
                          ? "bg-red-400"
                          : passwordStrength.strength === "medium"
                          ? "bg-yellow-400"
                          : "bg-green-400"
                        : "bg-white/10"
                    }`}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* 确认密码输入 */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.4 }}
          >
            <div className="flex items-center gap-3 rounded-[24px] px-5 py-4 border border-white/[0.06] bg-white/[0.02] transition-all duration-300 focus-within:border-[#B39EEB]/50 focus-within:bg-white/[0.06] focus-within:shadow-[0_0_24px_rgba(179,158,235,0.15)]">
              <Lock size={20} className="text-[#B39EEB]/70 shrink-0" />
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="请确认新密码"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="flex-1 bg-transparent text-white placeholder-white/25 outline-none font-medium text-base"
                maxLength={20}
              />
              <button
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="text-white/40 hover:text-white/60 transition-colors"
              >
                <motion.div
                  animate={{ rotate: showConfirmPassword ? 180 : 0 }}
                  transition={{ duration: 0.18 }}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </motion.div>
              </button>
            </div>
            {confirmPassword && password !== confirmPassword && (
              <p className="text-red-400 text-xs mt-2 px-2">两次输入的密码不一致</p>
            )}
          </motion.div>

          {/* 重置密码按钮 */}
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
            transition={{ duration: DURATION_SLOW, delay: 0.5 }}
          >
            重置密码
          </motion.button>
        </div>
      </main>
    </div>
  );
}
