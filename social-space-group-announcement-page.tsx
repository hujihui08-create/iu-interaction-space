'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Megaphone } from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
export interface GroupAnnouncementPageProps {
  onBack?: () => void;
  initialContent?: string;
  onPublish?: (content: string) => void;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */
const MAX_LENGTH = 500;
const MAX_ROWS = 5;

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
export default function SocialSpaceGroupAnnouncementPage({
  onBack,
  initialContent = '',
  onPublish,
}: GroupAnnouncementPageProps) {
  const [content, setContent] = useState(initialContent);
  const [showError, setShowError] = useState(false);

  const charCount = content.length;
  const isNearLimit = charCount >= MAX_LENGTH * 0.9; // 接近上限（90%）
  const isOverLimit = charCount > MAX_LENGTH;
  const canPublish = content.trim().length > 0 && !isOverLimit;

  /* ---- 输入处理（限制字数） ---- */
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const val = e.target.value;
      if (val.length <= MAX_LENGTH) {
        setContent(val);
        if (showError) setShowError(false);
      } else {
        // 超出时截断并显示错误
        setContent(val.slice(0, MAX_LENGTH));
        setShowError(true);
      }
    },
    [showError]
  );

  /* ---- 发布 ---- */
  const handlePublish = () => {
    if (!canPublish) return;
    onPublish?.(content.trim());
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#1E1B38] text-white">
      <AnimatePresence mode="wait">
        <motion.div
          key="group-announcement-page"
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -60 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="flex flex-1 flex-col"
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
            <h1 className="text-lg font-semibold">编辑群公告</h1>
          </header>

          {/* ========== 内容区域 ========== */}
          <div className="flex-1 space-y-5 px-4 pt-5 pb-28 overflow-y-auto">
            {/* ---- 输入区域 ---- */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 }}
              className="relative"
            >
              <textarea
                value={content}
                onChange={handleChange}
                placeholder="请输入群公告内容..."
                rows={3}
                maxLength={MAX_LENGTH + 1}
                className={`w-full resize-none rounded-2xl bg-white/[0.07] px-4 py-3.5 text-sm leading-relaxed text-white outline-none placeholder:text-white/30 transition-all ${
                  isOverLimit || showError
                    ? 'border border-red-500/50 focus:border-red-500 focus:ring-1 focus:ring-red-500/30'
                    : 'border border-transparent focus:border-[#B39EEB]/50 focus:ring-1 focus:ring-[#B39EEB]/30'
                }`}
                style={{
                  minHeight: '100px',
                  maxHeight: `${MAX_ROWS * 1.75 + 2}rem`,
                }}
              />

              {/* 字数统计 */}
              <div className="mt-1.5 flex justify-end">
                <span
                  className={`text-xs transition-colors ${
                    isOverLimit || showError
                      ? 'font-medium text-red-400'
                      : isNearLimit
                        ? 'text-yellow-400'
                        : 'text-white/30'
                  }`}
                >
                  {charCount}/{MAX_LENGTH}字
                </span>
              </div>

              {/* 超出提示 */}
              <AnimatePresence>
                {(isOverLimit || showError) && (
                  <motion.p
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="mt-1 text-xs text-red-400"
                  >
                    已达到最大字数限制，无法继续输入
                  </motion.p>
                )}
              </AnimatePresence>
            </motion.div>

            {/* ---- 预览区域 ---- */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 }}
            >
              <p className="mb-2.5 text-xs font-medium uppercase tracking-wider text-white/40">
                预览效果
              </p>
              <div className="overflow-hidden rounded-2xl bg-gradient-to-b from-[#B39EEB]/8 to-[#F1A7C5]/8 border border-white/[0.06]">
                {/* 预览标题栏 */}
                <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-3 bg-white/[0.03]">
                  <Megaphone size={16} className="shrink-0 text-[#B39EEB]" />
                  <span className="text-sm font-semibold text-[#B39EEB]">
                    群公告
                  </span>
                </div>

                {/* 预览内容 */}
                <div className="min-h-[80px] px-4 py-3.5">
                  {content.trim() ? (
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-white/85">
                      {content}
                    </p>
                  ) : (
                    <p className="text-sm leading-relaxed text-white/20 italic">
                      暂无内容...
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </div>

          {/* ========== 底部发布按钮 ========== */}
          <div
            className="fixed bottom-0 left-0 right-0 border-t border-white/[0.06] bg-[#1E1B38]/95 px-4 pb-[env(safe-area-inset-bottom)] pt-3 backdrop-blur-lg"
            style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
          >
            <button
              type="button"
              onClick={handlePublish}
              disabled={!canPublish}
              className={`flex w-full items-center justify-center rounded-xl py-3.5 text-base font-semibold shadow-lg transition-all active:scale-[0.98] ${
                canPublish
                  ? 'bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white shadow-[#B39EEB]/25'
                  : 'cursor-not-allowed bg-white/10 text-white/35'
              }`}
            >
              发布
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
