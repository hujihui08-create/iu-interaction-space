"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { X, Send, ChevronDown } from "lucide-react";
import { NOTE_PRESET_MESSAGES } from "../types/social-circle";
import { MAX_NOTE_LENGTH } from "../types/nearby";

// ============ 常量定义 ============

/** 每日最大发送次数 */
const DAILY_SEND_LIMIT = 20;

/** 下拉关闭阈值（面板高度百分比） */
const PULL_DOWN_THRESHOLD = 0.2;

// ============ Props 接口 ============

interface NotePanelProps {
  /** 是否显示面板 */
  visible: boolean;
  /** 关闭回调 */
  onClose: () => void;
  /** 目标用户ID */
  targetUserId: string;
  /** 目标用户名（可选，用于副标题） */
  targetUserName?: string;
  /** 目标用户头像（可选） */
  targetUserAvatar?: string;
  /** 今日已发送次数（默认0） */
  sentCount?: number;
  /** 发送回调 */
  onSend?: (content: string) => void;
}

// ============ 组件 ============

/**
 * 传纸条面板组件 (NotePanel)
 *
 * 增强版传纸条面板，在 NoteModal 信封样式基础上增加：
 * - 预设消息快捷选择
 * - 每日发送频率限制展示与控制
 * - 纸条飞行动画（抛物线轨迹）
 * - 手势下拉关闭
 *
 * @example
 * ```tsx
 * <NotePanel
 *   visible={showPanel}
 *   onClose={() => setShowPanel(false)}
 *   targetUserId="user_123"
 *   targetUserName="小明"
 *   onSend={(msg) => console.log(msg)}
 * />
 * ```
 */
export default function NotePanel({
  visible,
  onClose,
  targetUserId,
  targetUserName,
  targetUserAvatar,
  sentCount = 0,
  onSend,
}: NotePanelProps) {
  // ---- 状态 ----
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [customMessage, setCustomMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [showFlightAnimation, setShowFlightAnimation] = useState(false);

  // ---- Refs ----
  const panelRef = useRef<HTMLDivElement>(null);
  const dragStartY = useRef<number | null>(null);
  const dragOffsetY = useRef(0);

  // ---- 派生值 ----
  const remainingCount = Math.max(0, DAILY_SEND_LIMIT - sentCount);
  const isLimitExhausted = remainingCount <= 0;

  // 最终要发送的消息内容：优先使用自定义输入，其次选中预设
  const finalMessage = customMessage.trim() || selectedPreset || "";
  const isSendDisabled =
    !finalMessage.trim() ||
    isSending ||
    isLimitExhausted ||
    (customMessage.length > MAX_NOTE_LENGTH);

  // 字数统计（仅统计自定义输入）
  const charCount = customMessage.length;
  const isOverLimit = charCount > MAX_NOTE_LENGTH;

  // ---- 重置状态 ----
  useEffect(() => {
    if (visible) {
      setSelectedPreset(null);
      setCustomMessage("");
      setIsSending(false);
      setShowFlightAnimation(false);
      dragStartY.current = null;
      dragOffsetY.current = 0;
    }
  }, [visible]);

  // ---- 预设消息选择 ----
  const handleSelectPreset = useCallback((message: string) => {
    setSelectedPreset((prev) => (prev === message ? null : message));
    // 选择预设时清空自定义输入
    setCustomMessage("");
  }, []);

  // ---- 自定义输入变化 ----
  const handleCustomChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setCustomMessage(e.target.value);
      // 输入自定义内容时取消预设选中
      if (selectedPreset) {
        setSelectedPreset(null);
      }
    },
    [selectedPreset]
  );

  // ---- 发送处理 ----
  const handleSend = useCallback(() => {
    if (isSendDisabled) return;

    setIsSending(true);
    setShowFlightAnimation(true);

    // 纸条飞行动画持续 500ms 后关闭面板并回调
    setTimeout(() => {
      if (onSend) {
        onSend(finalMessage);
      }
      setIsSending(false);
      setShowFlightAnimation(false);
      onClose();
    }, 500);
  }, [finalMessage, isSendDisabled, onSend, onClose]);

  // ---- 下拉关闭手势 ----
  const handleDragStart = useCallback(
    (e: React.TouchEvent | React.MouseEvent) => {
      // 只在标题栏区域响应拖拽
      dragStartY.current = "touches" in e ? e.touches[0].clientY : e.clientY;
      dragOffsetY.current = 0;
    },
    []
  );

  const handleDragMove = useCallback(
    (e: React.TouchEvent | React.MouseEvent) => {
      if (dragStartY.current === null) return;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
      const delta = clientY - dragStartY.current;
      if (delta > 0) {
        dragOffsetY.current = delta;
        if (panelRef.current) {
          panelRef.current.style.transform = `translateY(${delta}px)`;
        }
      }
    },
    []
  );

  const handleDragEnd = useCallback(() => {
    if (dragStartY.current === null) return;

    const panelHeight = panelRef.current?.offsetHeight ?? window.innerHeight * 0.7;
    const threshold = panelHeight * PULL_DOWN_THRESHOLD;

    if (dragOffsetY.current >= threshold) {
      // 超过阈值 -> 关闭
      onClose();
    } else {
      // 未超过阈值 -> 弹回原位
      if (panelRef.current) {
        panelRef.current.style.transition = "transform 250ms ease-out";
        panelRef.current.style.transform = "translateY(0)";
        setTimeout(() => {
          if (panelRef.current) {
            panelRef.current.style.transition = "";
          }
        }, 260);
      }
    }

    dragStartY.current = null;
    dragOffsetY.current = 0;
  }, [onClose]);

  // ---- 渲染 ----
  return createPortal(
    <AnimatePresence>
      {visible && (
        <>
          {/* ===== 蒙层 ===== */}
          <motion.div
            className="fixed inset-0 bg-black/40 z-[60]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          {/* ===== 面板主体 ===== */}
          <motion.div
            ref={panelRef}
            className="fixed bottom-0 left-0 right-0 z-[70] rounded-t-2xl bg-[#2A2545] overflow-hidden"
            style={{ maxHeight: "70vh" }}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
          >
            {/* 信封纹理背景 */}
            <div
              className="absolute inset-0 pointer-events-none opacity-25"
              style={{
                backgroundImage: `
                  repeating-linear-gradient(
                    0deg,
                    transparent,
                    transparent 2px,
                    rgba(179,158,235,0.04) 2px,
                    rgba(179,158,235,0.04) 4px
                  )
                `,
              }}
            />

            {/* ========== 标题栏（可下拉关闭） ========== */}
            <div
              className="relative flex flex-col items-center cursor-grab active:cursor-grabbing select-none touch-none"
              onMouseDown={handleDragStart}
              onMouseMove={handleDragMove}
              onMouseUp={handleDragEnd}
              onMouseLeave={handleDragEnd}
              onTouchStart={handleDragStart}
              onTouchMove={handleDragMove}
              onTouchEnd={handleDragEnd}
            >
              {/* 下拉指示器 */}
              <div className="pt-3 pb-1">
                <div className="w-10 h-1 rounded-full bg-white/20" />
              </div>

              {/* 标题文字 */}
              <h3 className="text-center font-semibold text-white text-lg py-3">
                打个招呼
              </h3>

              {/* 可选副标题 */}
              {targetUserName && (
                <p className="text-sm text-white/40 pb-2">
                  给 {targetUserName} 发送一张纸条
                </p>
              )}
            </div>

            {/* 关闭按钮（右上角） */}
            <button
              onClick={onClose}
              className="absolute top-3 right-4 w-8 h-8 rounded-full bg-white/[0.06] flex items-center justify-center text-white/50 hover:bg-white/[0.12] hover:text-white/80 transition-colors z-10"
            >
              <X size={16} />
            </button>

            {/* ========== 内容区（可滚动） ========== */}
            <div className="relative overflow-y-auto px-4 pb-4" style={{ maxHeight: "calc(70vh - 120px)" }}>
              {/* ----- 预设消息列表 ----- */}
              <div className="flex flex-col gap-2 mb-4">
                {NOTE_PRESET_MESSAGES.map((message) => {
                  const isSelected = selectedPreset === message;
                  return (
                    <button
                      key={message}
                      type="button"
                      onClick={() => handleSelectPreset(message)}
                      className={`rounded-xl px-4 py-3 text-sm text-left transition-all duration-200 ${
                        isSelected
                          ? "border-2 border-[#B39EEB] bg-[#B39EEB]/15 text-white"
                          : "border-2 border-transparent bg-white/5 text-white/80 hover:bg-white/[0.12]"
                      }`}
                    >
                      {message}
                    </button>
                  );
                })}
              </div>

              {/* ----- 自定义消息输入 ----- */}
              <div className="relative mb-4">
                <textarea
                  value={customMessage}
                  onChange={handleCustomChange}
                  placeholder="输入自定义消息..."
                  maxLength={MAX_NOTE_LENGTH + 50} // 允许稍微超出以便提示
                  className="w-full bg-[#1E1B38] rounded-xl px-4 py-3 text-white/90 text-sm resize-none min-h-[80px] outline-none placeholder:text-white/30 focus:ring-2 focus:ring-[#B39EEB]/40 transition-shadow"
                />
                {/* 字数统计 */}
                <div className="flex justify-end mt-1.5">
                  <span
                    className={`text-xs ${
                      isOverLimit ? "text-red-400" : "text-white/35"
                    }`}
                  >
                    {charCount}/{MAX_NOTE_LENGTH}
                  </span>
                </div>
                {isOverLimit && (
                  <p className="text-xs text-red-400 mt-1">
                    消息过长，请精简后重试
                  </p>
                )}
              </div>
            </div>

            {/* ========== 底部操作区（固定） ========== */}
            <div className="relative px-4 pb-6 pt-2 bg-gradient-to-t from-[#2A2545] via-[#2A2545]/95 to-transparent">
              {/* ----- 频率限制信息 ----- */}
              <div className="flex items-center justify-center py-2.5">
                {isLimitExhausted ? (
                  <span className="text-xs text-red-400">
                    今日发送次数已用完，明天再来吧
                  </span>
                ) : (
                  <span className="text-xs text-white/40">
                    今日剩余可发送 {remainingCount} 条
                  </span>
                )}
              </div>

              {/* ----- 发送按钮 ----- */}
              <motion.button
                type="button"
                onClick={handleSend}
                disabled={isSendDisabled}
                className={`relative w-full py-3 rounded-xl font-medium text-base transition-all duration-300 ${
                  !isSendDisabled
                    ? "bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white shadow-[0_6px_24px_rgba(179,158,235,0.35)]"
                    : "bg-[#E0E0E0] text-[#999999] cursor-not-allowed"
                }`}
                whileTap={!isSendDisabled ? { scale: 0.97 } : {}}
              >
                {isSending && showFlightAnimation ? (
                  <>
                    {/* 纸条飞行动画元素 */}
                    <motion.div
                      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                      initial={{ x: 0, y: 0, scale: 1, opacity: 1, rotate: 0 }}
                      animate={{
                        x: [0, 30, -20, 40, 0],
                        y: [0, -100, -220, -350, -500],
                        scale: [1, 0.85, 0.65, 0.45, 0.2],
                        opacity: [1, 0.85, 0.6, 0.3, 0],
                        rotate: [0, -8, 12, -18, -30],
                      }}
                      transition={{ duration: 0.5, ease: "easeOut", times: [0, 0.25, 0.5, 0.75, 1] }}
                    >
                      <span className="text-xl">✉️</span>
                    </motion.div>
                    <span className="opacity-0">发送中...</span>
                  </>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Send size={17} />
                    发送纸条
                  </span>
                )}
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
