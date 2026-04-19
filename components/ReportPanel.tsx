import React, { useState, useEffect, useCallback } from 'react';
import type { ReportReason, ReportData } from '../types/social-circle';

// ============ Props 接口 ============

interface ReportPanelProps {
  visible: boolean;
  onClose: () => void;
  targetId: string;
  targetType?: 'post' | 'comment' | 'user';
}

interface BlockConfirmModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  userName?: string;
}

// ============ 常量定义 ============

/** 举报原因选项 */
const REPORT_OPTIONS: Array<{ value: ReportReason; label: string }> = [
  { value: 'spam', label: '垃圾广告' },
  { value: 'pornographic', label: '色情低俗' },
  { value: 'fake', label: '虚假信息' },
  { value: 'harassment', label: '人身攻击' },
  { value: 'copyright', label: '侵权' },
];

const MAX_DESCRIPTION_LENGTH = 200;

// ============ Toast 组件 ============

interface ToastState {
  visible: boolean;
  message: string;
}

function Toast({ state }: { state: ToastState }) {
  if (!state.visible) return null;
  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] animate-fade-in-down">
      <div className="bg-black/80 text-white rounded-lg px-4 py-2.5 text-sm shadow-lg backdrop-blur-sm">
        {state.message}
      </div>
    </div>
  );
}

// ============ Part A: 举报面板 ============

export function ReportPanel({
  visible,
  onClose,
  targetId,
  targetType = 'post',
}: ReportPanelProps) {
  const [selectedReason, setSelectedReason] = useState<ReportReason | null>(null);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isDuplicate, setIsDuplicate] = useState(false);

  // 提交状态模拟 (0=正常 | 1=成功 | 2=失败 | 3=重复)
  const [debugMode, setDebugMode] = useState(0);

  // Toast 状态
  const [toast, setToast] = useState<ToastState>({ visible: false, message: '' });

  // 面板可见性动画状态
  const [panelVisible, setPanelVisible] = useState(false);

  useEffect(() => {
    if (visible) {
      setPanelVisible(true);
      // 重置状态
      setSelectedReason(null);
      setDescription('');
      setError(null);
      setIsDuplicate(false);
      setSubmitting(false);
      setDebugMode(0);
    } else {
      // 延迟关闭以播放退出动画
      const timer = setTimeout(() => setPanelVisible(false), 350);
      return () => clearTimeout(timer);
    }
  }, [visible]);

  /** 显示 Toast */
  const showToast = useCallback((message: string) => {
    setToast({ visible: true, message });
    setTimeout(() => setToast((prev) => ({ ...prev, visible: false })), 2000);
  }, []);

  /** 处理提交 */
  const handleSubmit = async () => {
    if (!selectedReason || submitting || isDuplicate) return;

    setSubmitting(true);
    setError(null);

    // 模拟异步提交
    await new Promise((resolve) => setTimeout(resolve, 800));

    switch (debugMode) {
      case 1: // 成功
        onClose();
        showToast('举报已提交，我们将尽快处理');
        break;
      case 2: // 失败
        setError('提交失败，请重试');
        break;
      case 3: // 重复
        setIsDuplicate(true);
        showToast('您已举报过该内容');
        break;
      default: // 默认成功
        onClose();
        showToast('举报已提交，我们将尽快处理');
        break;
    }

    setSubmitting(false);
  };

  /** 处理蒙层点击 */
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!panelVisible && !visible) return null;

  const charCount = description.length;
  const isOverLimit = charCount > MAX_DESCRIPTION_LENGTH;
  const canSubmit = selectedReason !== null && !submitting && !isOverLimit && !isDuplicate;

  return (
    <>
      {/* 蒙层 */}
      <div
        className={`fixed inset-0 bg-black/40 z-50 transition-opacity duration-300 ${
          visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={handleOverlayClick}
      />

      {/* 面板主体 */}
      <div
        className={`fixed bottom-0 left-0 right-0 rounded-t-2xl bg-[#2A2545] z-50 transition-transform duration-[350ms] ease-out ${
          visible ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        {/* 标题区 */}
        <div className="flex items-center justify-center relative px-4 py-4 border-b border-white/5">
          <h3 className="font-semibold text-white text-lg">举报原因</h3>
          <button
            onClick={onClose}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* 举报类型选择 */}
        <div className="py-2">
          {REPORT_OPTIONS.map((option) => {
            const isSelected = selectedReason === option.value;
            return (
              <label
                key={option.value}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-all duration-200 mx-2 ${
                  isSelected ? 'bg-white/5' : 'hover:bg-white/5'
                }`}
              >
                {/* 自定义 Radio */}
                <span className="relative flex-shrink-0">
                  <span
                    className={`block w-5 h-5 rounded-full border-2 transition-colors duration-200 ${
                      isSelected ? 'border-[#B39EEB]' : 'border-white/20'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute inset-1.5 rounded-full bg-[#B39EEB] scale-100 animate-scale-in" />
                    )}
                  </span>
                  <input
                    type="radio"
                    name="report-reason"
                    value={option.value}
                    checked={isSelected}
                    onChange={() => setSelectedReason(option.value)}
                    className="sr-only"
                  />
                </span>
                <span
                  className={`text-sm transition-colors duration-200 ${
                    isSelected ? 'text-white font-medium' : 'text-white/70'
                  }`}
                >
                  {option.label}
                </span>
              </label>
            );
          })}
        </div>

        {/* 补充说明输入 */}
        <div className="px-4 mt-2">
          <div className="relative">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value.slice(0, MAX_DESCRIPTION_LENGTH + 50))}
              placeholder="补充说明（选填）…"
              maxLength={MAX_DESCRIPTION_LENGTH + 50}
              className="w-full bg-[#1E1B38] rounded-xl px-4 py-3 text-sm min-h-[80px] resize-none text-white/90 placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-[#B39EEB]/30 transition-shadow"
            />
            {/* 字数统计 */}
            <div
              className={`absolute bottom-3 right-3 text-xs transition-colors ${
                isOverLimit ? 'text-[#FF3B30]' : 'text-white/30'
              }`}
            >
              {charCount}/{MAX_DESCRIPTION_LENGTH}
            </div>
          </div>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="px-4 mt-2">
            <p className="text-[#FF3B30] text-sm text-center">{error}</p>
          </div>
        )}

        {/* 提交按钮 */}
        <button
          onClick={handleSubmit}
          disabled={!canSubmit}
          className={`w-full mx-4 mb-4 mt-4 py-3 rounded-xl font-medium text-sm transition-all duration-300 flex items-center justify-center gap-2 ${
            isDuplicate || !selectedReason
              ? 'bg-[#E0E0E0] text-[#999999] cursor-not-allowed'
              : submitting
                ? 'bg-gradient-to-r from-[#B39EEB]/70 to-[#F1A7C5]/70 text-white cursor-wait opacity-70'
                : 'bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white hover:shadow-lg hover:shadow-purple-500/25 active:scale-[0.98]'
          }`}
        >
          {submitting && (
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
              <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          )}
          {isDuplicate ? '已举报' : submitting ? '提交中...' : '提交举报'}
        </button>

        {/* 调试模式切换（开发用） */}
        <div className="px-4 pb-4">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-white/30">调试模式:</span>
            {['默认(成功)', '强制成功', '强制失败', '重复举报'].map((label, idx) => (
              <button
                key={idx}
                onClick={() => setDebugMode(idx)}
                className={`text-xs px-2 py-1 rounded-md transition-colors ${
                  debugMode === idx
                    ? 'bg-[#B39EEB]/20 text-[#B39EEB]'
                    : 'bg-white/5 text-white/40 hover:text-white/60'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Toast */}
      <Toast state={toast} />
    </>
  );
}

// ============ Part B: 屏蔽用户确认弹窗 ============

export function BlockConfirmModal({
  visible,
  onClose,
  onConfirm,
  userName = '该用户',
}: BlockConfirmModalProps) {
  const [animating, setAnimating] = useState(visible);

  useEffect(() => {
    if (visible) {
      setAnimating(true);
    } else {
      // 等待动画结束后再隐藏
      const timer = setTimeout(() => setAnimating(false), 250);
      return () => clearTimeout(timer);
    }
  }, [visible]);

  /** 处理确认 */
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  if (!visible && !animating) return null;

  return (
    <div
      className={`fixed inset-0 bg-black/60 z-[70] flex items-center justify-center transition-opacity duration-250 ${
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* 弹窗卡片 */}
      <div
        className={`bg-[#2A2545] rounded-2xl p-6 mx-6 max-w-sm w-full transition-transform duration-250 ease-spring ${
          visible ? 'scale-100 opacity-100' : 'scale-90 opacity-0'
        }`}
      >
        {/* ShieldOff 图标 */}
        <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-red-500/10 flex items-center justify-center">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#FF3B30"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
          </svg>
        </div>

        {/* 标题 */}
        <h3 className="font-semibold text-white text-lg text-center">
          确定屏蔽{userName}？
        </h3>

        {/* 描述 */}
        <p className="text-sm text-white/50 text-center mt-2">
          屏蔽后将不再看到其动态
        </p>

        {/* 按钮组 */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-white/10 text-white text-sm font-medium hover:bg-white/15 transition-colors active:scale-[0.97]"
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 py-2.5 rounded-xl bg-red-500/20 text-red-400 text-sm font-medium hover:bg-red-500/30 transition-colors active:scale-[0.97]"
          >
            确定屏蔽
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReportPanel;
