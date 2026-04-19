'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ChevronRight,
  Pencil,
  Users,
  XCircle,
  AlertTriangle,
  Info,
  UtensilsCrossed,
  Lock,
  Timer,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
export interface ManagePageProps {
  itemType?: 'dada' | 'activity';
  itemId?: string;
  itemName?: string;
  itemCover?: string;
  itemStatus?: string;
  onBack?: () => void;
  onEdit?: () => void;
  onCancel?: () => void;
  onViewParticipants?: () => void;
}

/* ------------------------------------------------------------------ */
/*  Toast 通知组件                                                      */
/* ------------------------------------------------------------------ */
interface ToastProps {
  message: string;
  type: 'success' | 'error' | 'warning';
  visible: boolean;
}

function Toast({ message, type, visible }: ToastProps) {
  const bgColor = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    warning: 'bg-orange-500',
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className={`fixed top-4 left-1/2 z-[100] -translate-x-1/2 ${bgColor[type]} px-6 py-3 rounded-xl shadow-lg shadow-black/20`}
        >
          <p className="text-sm font-medium text-white whitespace-nowrap">{message}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  Cancel confirmation modal (V3.0 规范增强版)                         */
/* ------------------------------------------------------------------ */
interface CancelConfirmModalProps {
  itemType: 'dada' | 'activity';
  itemName: string;
  open: boolean;
  onClose: () => void;
  onConfirmCancel: (reason?: string) => void;
  hasPayingOrders?: boolean; // 是否有支付中订单
}

function CancelConfirmModal({
  itemType,
  itemName,
  open,
  onClose,
  onConfirmCancel,
  hasPayingOrders = false,
}: CancelConfirmModalProps) {
  const [reason, setReason] = useState('');
  const [isCancelling, setIsCancelling] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'warning'; visible: boolean }>({
    message: '',
    type: 'success',
    visible: false,
  });

  // 显示Toast
  const showToast = useCallback((message: string, type: 'success' | 'error' | 'warning', duration: number = 3000) => {
    setToast({ message, type, visible: true });
    setTimeout(() => {
      setToast(prev => ({ ...prev, visible: false }));
    }, duration);
  }, []);

  if (!open) return null;

  const handleConfirm = async () => {
    // 支付中订单拦截
    if (hasPayingOrders) {
      showToast('有用户正在支付中，请稍后再试', 'warning', 3000);
      return;
    }

    setIsCancelling(true);

    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // 成功：关闭弹窗 + 显示成功toast
      onConfirmCancel(reason.trim() || undefined);
      setReason('');
      setIsCancelling(false);
      showToast('活动已取消', 'success', 2000);
      onClose();
    } catch (error) {
      // 失败：弹窗不关闭 + 显示错误toast
      setIsCancelling(false);
      showToast('取消失败，请重试', 'error', 3000);
    }
  };

  const handleBack = () => {
    setReason('');
    onClose();
  };

  const typeLabel = itemType === 'dada' ? '搭搭' : '活动';

  return (
    <>
      {/* Toast通知 */}
      <Toast {...toast} />

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 sm:items-center"
            // 蒙层不可点击关闭（防止误操作）
          >
            <motion.div
              initial={{ opacity: 0, y: 80, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 80, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              className="mx-4 mb-6 w-full max-w-sm rounded-2xl bg-[#2A2647] p-6 shadow-2xl sm:mb-0"
            >
              {/* 标题 - V3.0规范 */}
              <div className="mb-4 flex items-center justify-center gap-2">
                <AlertTriangle size={22} className="text-yellow-400" />
                <h3 className="text-lg font-semibold text-white">确认取消{typeLabel}</h3>
              </div>

              {/* 确认文字 - V3.0文案更新 */}
              <div className="mb-4 text-center">
                <p className="text-base font-medium text-white">
                  确定取消"{itemName}"吗？
                </p>
                <p className="mt-2 text-sm leading-relaxed text-white/70">
                  已支付的用户将自动退款，
                  <br />
                  群聊将标记为"活动已取消"。
                </p>
              </div>

              {/* 取消原因（选填） */}
              <div className="mb-4">
                <label className="mb-1.5 block text-sm font-medium text-white/70">
                  取消原因（选填）
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="请输入取消原因..."
                  rows={3}
                  maxLength={200}
                  disabled={isCancelling}
                  className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#B39EEB]/50 focus:ring-1 focus:ring-[#B39EEB]/30 transition-colors disabled:opacity-50"
                />
                <p className="mt-1 text-right text-xs text-white/30">
                  {reason.length}/200
                </p>
              </div>

              {/* 退款说明信息 - V3.0新增 */}
              <div className="space-y-2 mb-5">
                <div className="flex items-start gap-2 rounded-lg bg-blue-500/10 p-2.5">
                  <Info size={15} className="mt-0.5 shrink-0 text-blue-400" />
                  <p className="text-xs leading-relaxed text-blue-300/80">
                    发布积分将自动退还至您的账户
                  </p>
                </div>
                <div className="flex items-start gap-2 rounded-lg bg-blue-500/10 p-2.5">
                  <Info size={15} className="mt-0.5 shrink-0 text-blue-400" />
                  <p className="text-xs leading-relaxed text-blue-300/80">
                    已报名的用户将收到退款通知
                  </p>
                </div>
              </div>

              {/* 按钮 - V3.0样式规范 */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={isCancelling}
                  className="flex-1 rounded-xl border border-white/15 py-2.5 text-sm font-medium text-white/70 hover:bg-white/5 active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  返回
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={isCancelling}
                  className="flex-1 rounded-xl bg-red-500/90 py-2.5 text-sm font-semibold text-white shadow-lg shadow-red-500/20 hover:bg-red-500 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isCancelling ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                      />
                      取消中...
                    </>
                  ) : (
                    '确定取消'
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  编辑活动确认弹窗 (EditConfirmModal) - V3.0新增                    */
/* ------------------------------------------------------------------ */
interface EditConfirmModalProps {
  open: boolean;
  participantCount: number; // 已有参与者数量
  onClose: () => void; // 点击取消
  onConfirm: () => void; // 确认保存
}

function EditConfirmModal({
  open,
  participantCount,
  onClose,
  onConfirm,
}: EditConfirmModalProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error'; visible: boolean }>({
    message: '',
    type: 'success',
    visible: false,
  });

  // 显示Toast
  const showToast = useCallback((message: string, type: 'success' | 'error', duration: number = 3000) => {
    setToast({ message, type, visible: true });
    setTimeout(() => {
      setToast(prev => ({ ...prev, visible: false }));
    }, duration);
  }, []);

  if (!open) return null;

  const handleConfirm = async () => {
    setIsSaving(true);

    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // 成功：关闭弹窗 + 显示成功toast
      onConfirm();
      setIsSaving(false);
      showToast('活动信息已更新，已通知群成员', 'success', 2000);
      onClose();
    } catch (error) {
      // 失败：弹窗不关闭 + 显示错误toast
      setIsSaving(false);
      showToast('保存失败，请重试', 'error', 3000);
    }
  };

  return (
    <>
      {/* Toast通知 */}
      <Toast {...toast} />

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 sm:items-center"
            // 蒙层不可点击关闭（操作确认类弹窗）
          >
            <motion.div
              initial={{ opacity: 0, y: 80 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 80 }}
              transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }} // ease-decelerate
              className="mx-4 mb-6 w-full max-w-sm rounded-2xl bg-[#2A2647] p-6 shadow-2xl sm:mb-0"
            >
              {/* 标题 */}
              <div className="mb-4 flex items-center justify-center gap-2">
                <Pencil size={20} className="text-[#B39EEB]" />
                <h3 className="text-lg font-semibold text-white">确认保存修改？</h3>
              </div>

              {/* 内容文案 */}
              <div className="mb-6 text-center">
                <p className="text-base leading-relaxed text-white/80">
                  活动信息已修改，
                  <br />
                  将通知<span className="font-semibold text-[#B39EEB]">{participantCount}位</span>参与者查看最新详情
                </p>
              </div>

              {/* 按钮 */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSaving}
                  className="flex-1 rounded-xl border border-white/15 py-2.5 text-sm font-medium text-white/70 hover:bg-white/5 active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={isSaving}
                  className="flex-1 rounded-xl bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#B39EEB]/20 hover:shadow-[#B39EEB]/30 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSaving ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                      />
                      保存中...
                    </>
                  ) : (
                    '确认保存'
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  群聊解散倒计时提醒横幅 (DismissCountdownBanner) - V3.0新增         */
/* ------------------------------------------------------------------ */

// 倒计时格式化函数
function formatCountdown(milliseconds: number): string {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

interface DismissCountdownBannerProps {
  dismissAt: Date; // 解散时间
  onAddFriend?: () => void; // 添加好友回调
  onDismiss?: () => void; // 忽略/关闭回调
  visible?: boolean; // 是否可见（由父组件控制）
}

function DismissCountdownBanner({
  dismissAt,
  onAddFriend,
  onDismiss,
  visible = true,
}: DismissCountdownBannerProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [countdown, setCountdown] = useState<string>('10:00');
  const [alertLevel, setAlertLevel] = useState<0 | 1 | 2>(0); // 0=无, 1=第二级(1小时), 2=第三级(10分钟)
  const [isExiting, setIsExiting] = useState(false);

  // 计算剩余时间并确定提醒级别
  useEffect(() => {
    if (!visible) return;

    const calculateAlertLevel = () => {
      const now = new Date().getTime();
      const dismissTime = dismissAt.getTime();
      const remaining = dismissTime - now;

      if (remaining <= 0) {
        setAlertLevel(0);
        setIsVisible(false);
        return;
      }

      const oneHour = 60 * 60 * 1000;
      const tenMinutes = 10 * 60 * 1000;

      if (remaining <= tenMinutes) {
        // 第三级提醒（10分钟内）- 显示横幅 + 倒计时 + 闪烁
        setAlertLevel(2);
        setCountdown(formatCountdown(remaining));
        if (!isVisible && !isExiting) setIsVisible(true);
      } else if (remaining <= oneHour) {
        // 第二级提醒（1小时内）- 显示横幅
        setAlertLevel(1);
        if (!isVisible && !isExiting) setIsVisible(true);
      } else {
        // 第一级提醒（24小时内）- 仅推送通知，不显示横幅
        setAlertLevel(0);
        setIsVisible(false);
      }
    };

    calculateAlertLevel();

    // 每秒更新倒计时（仅在第三级时需要频繁更新）
    let interval: NodeJS.Timeout;
    if (alertLevel === 2) {
      interval = setInterval(() => {
        const now = new Date().getTime();
        const dismissTime = dismissAt.getTime();
        const remaining = dismissTime - now;

        if (remaining <= 0) {
          setCountdown('00:00');
          clearInterval(interval);
          return;
        }

        setCountdown(formatCountdown(remaining));
        
        // 检查是否需要升级/降级提醒级别
        calculateAlertLevel();
      }, 1000);
    } else if (alertLevel === 1) {
      // 第二级每30秒检查一次是否升级到第三级
      interval = setInterval(calculateAlertLevel, 30000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [dismissAt, visible, alertLevel, isVisible, isExiting]);

  // 自动隐藏（5秒后收起）
  useEffect(() => {
    if (isVisible && alertLevel > 0) {
      const timer = setTimeout(() => {
        setIsExiting(true);
        setTimeout(() => {
          setIsVisible(false);
          setIsExiting(false);
        }, 300); // 等待退场动画完成
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [isVisible, alertLevel]);

  // 如果不在可见状态或没有提醒级别，不渲染
  if (!isVisible || alertLevel === 0) return null;

  const isThirdLevel = alertLevel === 2;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -100 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -100 }}
        transition={{
          duration: isExiting ? 0.3 : 0.35,
          ease: isExiting ? 'easeIn' : [0.25, 0.46, 0.45, 0.94], // ease-decelerate
        }}
        className={`fixed top-0 left-0 right-0 z-[90] bg-gradient-to-r from-[#FF4444] to-[#CC0000] shadow-lg ${
          isThirdLevel ? 'animate-pulse-opacity' : ''
        }`}
        style={isThirdLevel ? {
          animation: 'pulse-opacity 1.5s ease-in-out infinite',
        } : undefined}
      >
        {/* 内容区域 */}
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2 flex-1">
            <AlertTriangle size={18} className="text-white shrink-0" />
            <p className="text-sm font-semibold text-white">
              {isThirdLevel ? (
                <>⚠⚠ 活动将在10分钟后结束 ⚠⚠</>
              ) : (
                <>⚠ 活动将在1小时后结束</>
              )}
            </p>
            
            {/* 第三级显示倒计时 */}
            {isThirdLevel && (
              <div className="ml-2 flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5">
                <Timer size={12} className="text-white" />
                <span className="text-xs font-mono font-bold text-white">{countdown}</span>
              </div>
            )}
          </div>

          {/* 操作按钮 */}
          <div className="flex items-center gap-2 ml-3 shrink-0">
            {onAddFriend && (
              <button
                type="button"
                onClick={onAddFriend}
                className="rounded-lg bg-white/20 px-3 py-1 text-xs font-medium text-white hover:bg-white/30 active:scale-95 transition-all"
              >
                添加好友
              </button>
            )}
            {onDismiss && (
              <button
                type="button"
                onClick={() => {
                  setIsExiting(true);
                  setTimeout(() => {
                    setIsVisible(false);
                    setIsExiting(false);
                    onDismiss?.();
                  }, 300);
                }}
                className="rounded-lg px-3 py-1 text-xs font-medium text-white/80 hover:bg-white/10 active:scale-95 transition-all"
              >
                忽略
              </button>
            )}
          </div>
        </div>

        {/* CSS动画定义 - 仅在第三级使用 */}
        {isThirdLevel && (
          <style>{`
            @keyframes pulse-opacity {
              0%, 100% { opacity: 1; }
              50% { opacity: 0.6; }
            }
          `}</style>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  锁定字段组件 (LockedField) - V3.0新增                              */
/* ------------------------------------------------------------------ */

interface LockedFieldProps {
  label: string; // 字段标签（如"活动类型"、"发布积分"）
  value: string; // 显示值（如"[搭搭] [吃饭]"、"50积分"）
  hint?: string; // 提示文字（如"(不可修改)"、"(支付后不可修改)"）
  iconColor?: string; // 锁定图标颜色，默认 text-yellow-500
}

function LockedField({
  label,
  value,
  hint,
  iconColor = 'text-yellow-500',
}: LockedFieldProps) {
  return (
    <div className="space-y-1.5">
      {/* 标签行 - 带锁定图标 */}
      <label className="flex items-center gap-1.5 text-sm font-medium text-white/70">
        <Lock size={14} className={iconColor} />
        <span>{label}</span>
      </label>

      {/* 输入框区域 - 置灰禁用状态 */}
      <div className="relative rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 opacity-60">
        <p className="text-sm text-white/80">{value}</p>
        {hint && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-white/40">
            {hint}
          </span>
        )}
      </div>
      
      {/* 无障碍提示 */}
      <p className="sr-only">{label}字段已锁定，{hint || '不可修改'}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Action list item                                                   */
/* ------------------------------------------------------------------ */
interface ActionItemProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}

function ActionItem({ icon, label, onClick, danger }: ActionItemProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`flex w-full items-center justify-between rounded-xl px-4 py-4 transition-colors ${
        danger
          ? 'hover:bg-red-500/8 active:bg-red-500/12'
          : 'hover:bg-white/5 active:bg-white/8'
      }`}
    >
      <span
        className={`flex items-center gap-3 text-base ${
          danger ? 'text-red-400' : 'text-white'
        }`}
      >
        {icon}
        {label}
      </span>
      <ChevronRight size={18} className={danger ? 'text-red-400/50' : 'text-white/30'} />
    </motion.button>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
export default function SocialSpaceManagePage({
  itemType = 'dada',
  itemId = 'd1',
  itemName = '一起吃火锅呀！',
  itemCover = '',
  itemStatus = '报名中',
  onBack,
  onEdit,
  onCancel,
  onViewParticipants,
}: ManagePageProps) {
  const [showCancelModal, setShowCancelModal] = useState(false);
  // 演示用：模拟是否有支付中订单（实际应从API获取）
  const [hasPayingOrders] = useState(false); // 设为true可测试拦截功能

  const typeLabel = itemType === 'dada' ? '搭搭' : 'activity';
  const categoryLabel = itemType === 'dada' ? '吃饭' : '娱乐';

  const handleCancelConfirm = (reason?: string) => {
    // reason 可用于上报取消原因
    onCancel?.();
  };

  return (
    <div className="min-h-screen bg-[#1E1B38] text-white">
      <AnimatePresence mode="wait">
        <motion.div
          key="manage-page"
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
            <h1 className="text-lg font-semibold">管理</h1>
          </header>

          {/* ========== 内容区域 ========== */}
          <main className="space-y-4 p-4 pb-4">
            {/* ---- 内容卡片（被管理的搭搭/活动信息） ---- */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 }}
              className="overflow-hidden rounded-2xl bg-white/[0.07] backdrop-blur-sm"
            >
              {/* 封面图 */}
              <div className="relative h-36 overflow-hidden bg-gradient-to-br from-[#B39EEB]/20 to-[#F1A7C5]/20">
                {itemCover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={itemCover}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <UtensilsCrossed size={48} className="text-white/20" />
                  </div>
                )}
                {/* 渐变遮罩 */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              </div>

              {/* 信息区 */}
              <div className="p-4">
                <div className="flex items-center gap-2">
                  <UtensilsCrossed size={18} className="shrink-0 text-[#B39EEB]" />
                  <h2 className="truncate text-lg font-semibold text-white">
                    {itemName}
                  </h2>
                </div>

                {/* 标签组 */}
                <div className="mt-2 flex flex-wrap gap-2">
                  <span className="rounded-full bg-[#B39EEB]/20 px-2.5 py-0.5 text-xs text-[#B39EEB]">
                    {categoryLabel}
                  </span>
                  <span className="rounded-full bg-[#F1A7C5]/20 px-2.5 py-0.5 text-xs text-[#F1A7C5]">
                    {typeLabel}
                  </span>
                  <span className="rounded-full bg-green-500/20 px-2.5 py-0.5 text-xs text-green-400">
                    {itemStatus}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* ---- 操作列表 ---- */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.14 }}
              className="overflow-hidden rounded-2xl bg-white/[0.07] backdrop-blur-sm divide-y divide-white/[0.06]"
            >
              {/* 编辑 */}
              <ActionItem
                icon={<Pencil size={20} />}
                label={`编辑${typeLabel}`}
                onClick={() => onEdit?.()}
              />

              {/* 查看报名者 */}
              <ActionItem
                icon={<Users size={20} />}
                label="查看全部报名者"
                onClick={() => onViewParticipants?.()}
              />

              {/* 取消 */}
              <ActionItem
                icon={<XCircle size={20} />}
                label={`取消${typeLabel}`}
                onClick={() => setShowCancelModal(true)}
                danger
              />
            </motion.div>
          </main>
        </motion.div>
      </AnimatePresence>

      {/* ========== 取消确认弹窗 (V3.0增强版) ========== */}
      <CancelConfirmModal
        itemType={itemType}
        itemName={itemName}
        open={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirmCancel={handleCancelConfirm}
        hasPayingOrders={hasPayingOrders}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  导出新组件供其他文件使用                                            */
/* ------------------------------------------------------------------ */

// 导出类型定义
export type { CancelConfirmModalProps, EditConfirmModalProps, DismissCountdownBannerProps, LockedFieldProps };

// 导出组件（命名导出）
export { CancelConfirmModal, EditConfirmModal, DismissCountdownBanner, LockedField };
