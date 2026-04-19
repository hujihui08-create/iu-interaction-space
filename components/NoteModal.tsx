"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Send } from "lucide-react";
import { MAX_NOTE_LENGTH } from "../types/nearby";

// ============ 动画配置常量 ============
const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };

// ============ 组件属性 ============
interface NoteModalProps {
  /** 是否显示 */
  isOpen: boolean;
  /** 接收者用户名 */
  receiverName: string;
  /** 关闭回调 */
  onClose: () => void;
  /** 发送回调 */
  onSend: (content: string) => void;
}

// ============ 组件 ============

/**
 * 传纸条弹窗组件
 * 
 * 功能特性：
 * - 从底部弹入（高度占屏幕60%，时长350ms）
 * - 信封纹理背景
 * - 信纸样式文本输入区（横线背景）
 * - 字数限制200字，实时统计
 * - 键盘弹出时弹窗自动上移
 * - 纸条飞行抛物线动画
 */
export default function NoteModal({
  isOpen,
  receiverName,
  onClose,
  onSend,
}: NoteModalProps) {
  const [content, setContent] = useState("");
  const [isSending, setIsSending] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 重置内容当弹窗打开
  useEffect(() => {
    if (isOpen) {
      setContent("");
      setIsSending(false);
      // 自动聚焦
      setTimeout(() => {
        textareaRef.current?.focus();
      }, 350);
    }
  }, [isOpen]);

  // 处理内容变化
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    if (newContent.length <= MAX_NOTE_LENGTH) {
      setContent(newContent);
    }
  };

  // 处理发送
  const handleSend = () => {
    if (!content.trim() || isSending) return;
    
    setIsSending(true);
    
    // 模拟纸条飞行动画
    setTimeout(() => {
      onSend(content.trim());
      setContent("");
      setIsSending(false);
    }, 500);
  };

  // 字数统计
  const charCount = content.length;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 蒙层 */}
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          {/* 弹窗 */}
          <motion.div
            className="fixed bottom-0 left-0 right-0 z-50 bg-[#2A2645] rounded-t-[32px] overflow-hidden"
            style={{ height: "60vh" }}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
          >
            {/* 信封纹理背景 */}
            <div 
              className="absolute inset-0 opacity-30"
              style={{
                backgroundImage: `
                  repeating-linear-gradient(
                    0deg,
                    transparent,
                    transparent 2px,
                    rgba(179,158,235,0.03) 2px,
                    rgba(179,158,235,0.03) 4px
                  )
                `,
              }}
            />

            {/* 顶部栏 */}
            <div className="relative flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <span className="text-xl">✉️</span>
                <h3 className="text-white font-semibold">
                  给{receiverName}传纸条
                </h3>
              </div>
              <motion.button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/[0.06] flex items-center justify-center text-white/60 hover:bg-white/[0.1] hover:text-white/80 transition-colors"
                whileTap={{ scale: 0.9 }}
              >
                <X size={18} />
              </motion.button>
            </div>

            {/* 信纸输入区 */}
            <div className="relative flex-1 px-5 py-4">
              {/* 信纸背景 */}
              <div className="relative rounded-2xl bg-[#FDF8F0] overflow-hidden">
                {/* 横线背景 */}
                <div 
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    backgroundImage: `
                      repeating-linear-gradient(
                        0deg,
                        transparent,
                        transparent 31px,
                        #E8E0D5 31px,
                        #E8E0D5 32px
                      )
                    `,
                    backgroundSize: "100% 32px",
                    backgroundPosition: "0 16px",
                  }}
                />

                {/* 文本输入 */}
                <textarea
                  ref={textareaRef}
                  value={content}
                  onChange={handleContentChange}
                  placeholder="写下你想说的话..."
                  className="relative w-full h-48 bg-transparent text-[#4A4A4A] placeholder-[#B8B0A5] text-base leading-8 resize-none outline-none px-4 py-4"
                  style={{
                    lineHeight: "32px",
                  }}
                />
              </div>

              {/* 字数统计 */}
              <div className="flex justify-end mt-2">
                <span className={`text-xs ${
                  charCount >= MAX_NOTE_LENGTH ? "text-[#F1A7C5]" : "text-white/40"
                }`}>
                  已输入 {charCount}/{MAX_NOTE_LENGTH}字
                </span>
              </div>
            </div>

            {/* 底部操作栏 */}
            <div className="relative px-5 pb-8 pt-2">
              {/* 发送按钮 */}
              <motion.button
                onClick={handleSend}
                disabled={!content.trim() || isSending}
                className={`w-full py-4 rounded-full flex items-center justify-center gap-2 text-base font-semibold transition-all duration-300 ${
                  content.trim() && !isSending
                    ? "bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white shadow-[0_8px_32px_rgba(179,158,235,0.4)]"
                    : "bg-white/10 text-white/40 cursor-not-allowed"
                }`}
                whileTap={content.trim() && !isSending ? { scale: 0.97 } : {}}
              >
                {isSending ? (
                  <>
                    {/* 纸条飞行动画 */}
                    <motion.div
                      className="absolute"
                      initial={{ x: 0, y: 0, opacity: 1 }}
                      animate={{ 
                        x: [0, 50, 100], 
                        y: [0, -80, -200],
                        opacity: [1, 0.8, 0],
                        rotate: [0, -15, -30],
                      }}
                      transition={{ duration: 0.5, ease: "easeOut" }}
                    >
                      <span className="text-2xl">✉️</span>
                    </motion.div>
                    <span className="opacity-0">发送纸条</span>
                  </>
                ) : (
                  <>
                    <Send size={18} />
                    <span>发送纸条</span>
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
