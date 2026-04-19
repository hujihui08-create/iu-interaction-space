'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Circle,
  CreditCard,
  Sparkles,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
export interface PaymentPageProps {
  itemType?: 'dada' | 'activity';
  itemName?: string;
  pointsCost?: number;
  currentBalance?: number;
  onBack?: () => void;
  onPaySuccess?: () => void;
  onRecharge?: () => void;
}

/* ------------------------------------------------------------------ */
/*  Particle (confetti) for success animation                          */
/* ------------------------------------------------------------------ */
function SuccessParticles() {
  const particles = Array.from({ length: 36 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100 + 20,
    size: Math.random() * 8 + 4,
    delay: Math.random() * 0.3,
    color: ['#B39EEB', '#F1A7C5', '#FFD700', '#34C759'][Math.floor(Math.random() * 4)],
    rotation: Math.random() * 360,
  }));

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          initial={{
            opacity: 1,
            x: `${p.x}vw`,
            y: '-5vh',
            rotate: p.rotation,
            scale: 0,
          }}
          animate={{
            opacity: [1, 1, 0],
            y: ['0vh', '110vh'],
            rotate: p.rotation + 720,
            scale: [0, 1, 0.6],
          }}
          transition={{
            duration: 2,
            delay: p.delay,
            ease: 'easeOut',
          }}
          className="absolute"
          style={{
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: Math.random() > 0.5 ? '50%' : '2px',
          }}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Payment confirmation modal                                        */
/* ------------------------------------------------------------------ */
function PaymentConfirmModal({
  itemName,
  pointsCost,
  open,
  onClose,
  onConfirm,
}: {
  itemName: string;
  pointsCost: number;
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const [method, setMethod] = useState<'biometric' | 'password'>('password');

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 sm:items-center"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 80, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 80, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="mx-4 mb-6 w-full max-w-sm rounded-2xl bg-[#2A2647] p-6 shadow-2xl sm:mb-0"
        >
          {/* 标题 */}
          <div className="mb-4 flex items-center justify-center gap-2">
            <Lock size={22} className="text-[#B39EEB]" />
            <h3 className="text-lg font-semibold text-white">确认支付</h3>
          </div>

          {/* 确认文字 */}
          <p className="mb-1 text-center text-base text-white/80">
            请确认支付{' '}
            <span className="font-bold text-[#F1A7C5]">{pointsCost}</span> 积分
          </p>
          <p className="mb-6 text-center text-sm text-white/50">
            用于发布&quot;{itemName}&quot;
          </p>

          {/* 验证方式 */}
          <div className="space-y-3">
            <p className="text-sm font-medium text-white/70">支持验证方式：</p>

            <label
              className={`flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3 transition-colors ${
                method === 'biometric'
                  ? 'bg-white/10 ring-1 ring-[#B39EEB]/50'
                  : 'hover:bg-white/5'
              }`}
            >
              <input
                type="radio"
                name="pay-method"
                checked={method === 'biometric'}
                onChange={() => setMethod('biometric')}
                className="sr-only"
              />
              <Circle
                size={18}
                className={
                  method === 'biometric'
                    ? 'fill-[#B39EEB] text-[#B39EEB]'
                    : 'text-white/30'
                }
              />
              <CreditCard size={18} className="shrink-0 text-white/60" />
              <span className="text-sm text-white/80">指纹 / 面容识别</span>
            </label>

            <label
              className={`flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3 transition-colors ${
                method === 'password'
                  ? 'bg-white/10 ring-1 ring-[#B39EEB]/50'
                  : 'hover:bg-white/5'
              }`}
            >
              <input
                type="radio"
                name="pay-method"
                checked={method === 'password'}
                onChange={() => setMethod('password')}
                className="sr-only"
              />
              <Circle
                size={18}
                className={
                  method === 'password'
                    ? 'fill-[#B39EEB] text-[#B39EEB]'
                    : 'text-white/30'
                }
              />
              <Lock size={18} className="shrink-0 text-white/60" />
              <span className="text-sm text-white/80">支付密码</span>
            </label>
          </div>

          {/* 按钮 */}
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-white/15 py-2.5 text-sm font-medium text-white/70 hover:bg-white/5 active:scale-[0.98] transition-all"
            >
              取消
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="flex-1 rounded-xl bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#B39EEB]/25 hover:opacity-90 active:scale-[0.98] transition-all"
            >
              确认
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
export default function SocialSpacePaymentPage({
  itemType = 'dada',
  itemName = '一起吃火锅呀！',
  pointsCost = 10,
  currentBalance = 128,
  onBack,
  onPaySuccess,
  onRecharge,
}: PaymentPageProps) {
  const [showModal, setShowModal] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const isSufficient = currentBalance >= pointsCost;

  const handleConfirm = useCallback(() => {
    setShowModal(false);
    setShowSuccess(true);

    // 撒花动画持续 2 秒后跳转
    setTimeout(() => {
      setShowSuccess(false);
      onPaySuccess?.();
    }, 2000);
  }, [onPaySuccess]);

  return (
    <div className="min-h-screen bg-[#1E1B38] text-white relative overflow-hidden">
      {/* 成功粒子效果 */}
      <AnimatePresence>{showSuccess && <SuccessParticles />}</AnimatePresence>

      <AnimatePresence mode="wait">
        {!showSuccess && (
          <motion.div
            key="payment-page"
            initial={{ opacity: 0, x: 60 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -60 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            {/* ========== 顶部导航栏 ========== */}
            <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-white/10 bg-[#1E1B38]/90 px-4 py-3 backdrop-blur-md">
              <button
                type="button"
                onClick={onBack}
                className="rounded-full p-1.5 hover:bg-white/10 active:scale-95 transition-colors"
              >
                <ArrowLeft size={22} />
              </button>
              <h1 className="text-lg font-semibold">确认支付</h1>
            </header>

            {/* ========== 内容区域 ========== */}
            <main className="space-y-4 p-4 pb-28">
              {/* ---- 卡片1：发布信息摘要 ---- */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 }}
                className="rounded-2xl bg-white/[0.07] backdrop-blur-sm p-5"
              >
                <h2 className="mb-3 text-sm font-semibold text-white/80">
                  发布信息摘要
                </h2>
                <div className="h-px w-full bg-white/10" />
                <dl className="mt-3 space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-white/50">类型</dt>
                    <dd className="font-medium text-white">
                      {itemType === 'dada' ? '搭搭' : '活动'}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-white/50">名称</dt>
                    <dd className="max-w-[60%] truncate font-medium text-white">
                      {itemName}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-white/50">时间</dt>
                    <dd className="font-medium text-white">今天 19:00</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-white/50">地点</dt>
                    <dd className="font-medium text-white">朝阳区三里屯</dd>
                  </div>
                </dl>
              </motion.div>

              {/* ---- 卡片2：需支付积分 ---- */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16 }}
                className="rounded-2xl bg-white/[0.09] backdrop-blur-sm py-8 text-center"
              >
                <p className="mb-2 text-sm text-white/60">需支付积分</p>
                <p className="bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] bg-clip-text text-4xl font-bold text-transparent">
                  {pointsCost}
                </p>
                <p className="mt-1 text-sm text-white/50">积分</p>
              </motion.div>

              {/* ---- 卡片3：当前余额 ---- */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.24 }}
                className="rounded-2xl bg-white/[0.07] backdrop-blur-sm p-5 text-center"
              >
                <p className="mb-3 text-sm text-white/60">当前积分余额</p>

                {isSufficient ? (
                  /* 余额充足 */
                  <div className="flex items-center justify-center gap-1.5 text-green-400">
                    <CheckCircle2 size={20} />
                    <span className="text-2xl font-bold">{currentBalance}</span>
                    <span className="text-sm font-medium">积分</span>
                  </div>
                ) : (
                  /* 余额不足 */
                  <div className="space-y-3">
                    <div className="flex items-center justify-center gap-1.5 text-red-500">
                      <AlertTriangle
                        size={20}
                        className="animate-pulse"
                      />
                      <span className="text-2xl font-bold">{currentBalance}</span>
                      <span className="text-sm font-medium">积分</span>
                    </div>
                    <button
                      type="button"
                      onClick={onRecharge}
                      className="rounded-xl border border-red-500/40 bg-red-500/10 px-6 py-2 text-sm font-medium text-red-400 hover:bg-red-500/20 active:scale-[0.98] transition-all"
                    >
                      去充值
                    </button>
                  </div>
                )}
              </motion.div>
            </main>

            {/* ========== 底部按钮（固定） ========== */}
            <div className="fixed bottom-0 left-0 right-0 border-t border-white/10 bg-[#1E1B38]/90 p-4 backdrop-blur-md">
              <button
                type="button"
                disabled={!isSufficient}
                onClick={() => setShowModal(true)}
                className={`w-full rounded-xl py-3.5 text-base font-semibold shadow-lg transition-all active:scale-[0.98] ${
                  isSufficient
                    ? 'cursor-pointer bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white shadow-[#B39EEB]/25 hover:opacity-90'
                    : 'cursor-not-allowed bg-white/10 text-white/30'
                }`}
              >
                {isSufficient ? '确认支付' : '余额不足，请先充值'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========== 支付确认弹窗 ========== */}
      <PaymentConfirmModal
        itemName={itemName}
        pointsCost={pointsCost}
        open={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleConfirm}
      />

      {/* 成功提示覆盖层 */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/60"
          >
            <motion.div
              initial={{ scale: 0, rotate: -12 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              className="flex flex-col items-center gap-3"
            >
              <Sparkles size={56} className="text-yellow-400" />
              <p className="text-2xl font-bold text-white">支付成功！</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
