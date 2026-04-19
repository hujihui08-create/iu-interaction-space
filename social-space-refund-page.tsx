'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ChevronDown,
  Clock,
  MapPin,
  Coins,
  Calendar,
} from 'lucide-react';

// ============ 接口定义 ============
interface RefundPageProps {
  onBack?: () => void;
  activityInfo?: {
    id: string;
    name: string;
    type: 'dada' | 'activity';
    startTime: Date;
    endTime: Date;
    location: { address: string };
    pointsCost: number; // 支付的积分
    costAmount?: number; // 支付的费用（人民币）
  };
  onSubmit?: (data: { reason: string; description: string }) => void;
}

// ============ 退款原因选项 ============
const refundReasons = [
  '活动时间冲突',
  '活动内容与描述不符',
  '个人原因无法参加',
  '其他原因',
];

// ============ 模拟数据 ============
const mockActivityInfo = {
  id: 'activity_001',
  name: '周末火锅聚会',
  type: 'dada' as const,
  startTime: new Date('2026-04-18T14:00:00'),
  endTime: new Date('2026-04-18T17:00:00'),
  location: { address: '朝阳区三里屯太古里' },
  pointsCost: 50,
  costAmount: undefined,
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

function formatTimeRange(startTime: Date, endTime: Date): string {
  return `${formatDateTime(startTime)} ~ ${formatDateTime(endTime)}`;
}

// ============ 活动信息摘要卡片组件 ============
function ActivitySummaryCard({
  activityInfo,
}: {
  activityInfo: NonNullable<RefundPageProps['activityInfo']>;
}) {
  // 根据类型获取默认封面颜色
  const getCoverColor = () => {
    if (activityInfo.type === 'dada') {
      return 'from-orange-400 to-red-500';
    }
    return 'from-purple-400 to-indigo-500';
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-white/5 backdrop-blur-sm rounded-2xl p-4 border border-white/10 space-y-3"
    >
      {/* 第一行：封面缩略图 + 活动名称 + 类型标签 */}
      <div className="flex items-start gap-3">
        {/* 封面缩略图 */}
        <div
          className={`w-16 h-16 rounded-lg bg-gradient-to-br ${getCoverColor()} flex items-center justify-center shrink-0`}
        >
          <span className="text-2xl">
            {activityInfo.type === 'dada' ? '\u{1F35C}' : '\u{1F389}'}
          </span>
        </div>

        {/* 名称和标签 */}
        <div className="flex-1 min-w-0">
          <h3 className="text-base font-semibold text-white leading-tight mb-1 truncate">
            {activityInfo.name}
          </h3>
          <span
            className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${
              activityInfo.type === 'dada'
                ? 'bg-indigo-500/20 text-indigo-300'
                : 'bg-purple-500/20 text-purple-300'
            }`}
          >
            [{activityInfo.type === 'dada' ? '搭搭' : '活动'}]
          </span>
        </div>
      </div>

      <div className="h-px bg-white/10" />

      {/* 第二行：时间信息 */}
      <div className="flex items-start gap-2.5">
        <Calendar size={16} className="text-gray-400 mt-0.5 shrink-0" />
        <span className="text-sm text-white/70 flex-1">
          {formatTimeRange(activityInfo.startTime, activityInfo.endTime)}
        </span>
      </div>

      {/* 第三行：地址信息 */}
      <div className="flex items-start gap-2.5">
        <MapPin size={16} className="text-gray-400 mt-0.5 shrink-0" />
        <span className="text-sm text-white/70 flex-1">
          {activityInfo.location.address}
        </span>
      </div>

      {/* 第四行：支付积分 */}
      <div className="flex items-start gap-2.5">
        <Coins size={16} className="text-yellow-400 mt-0.5 shrink-0" />
        <span className="text-sm text-white/70 flex-1">
          支付积分：
          <span className="text-yellow-400 font-semibold ml-1">
            {activityInfo.pointsCost}积分
          </span>
        </span>

        {/* 费用显示（如果有） */}
        {activityInfo.costAmount && (
          <span className="text-xs text-white/50">
            (约 ¥{activityInfo.costAmount})
          </span>
        )}
      </div>
    </motion.section>
  );
}

// ============ 退款原因选择组件 ============
function ReasonSelector({
  selectedReason,
  onSelectReason,
}: {
  selectedReason: string | null;
  onSelectReason: (reason: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="space-y-3"
    >
      {/* 标题 */}
      <label className="block text-sm font-medium text-white/90">退款原因</label>

      {/* 下拉选择框容器 */}
      <div className="relative">
        {/* 选择框按钮 */}
        <motion.button
          whileTap={{ scale: 0.99 }}
          onClick={() => setIsOpen(!isOpen)}
          className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${
            isOpen || selectedReason
              ? 'border-[#B39EEB]/50 bg-white/5 text-white'
              : 'border-white/20 bg-transparent text-white/40 hover:border-white/30'
          }`}
        >
          <span className={selectedReason ? 'text-left' : ''}>
            {selectedReason || '请选择退款原因'}
          </span>
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <ChevronDown size={18} className={selectedReason ? 'text-[#B39EEB]' : ''} />
          </motion.div>
        </motion.button>

        {/* 下拉选项列表 */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute z-20 w-full mt-2 bg-[#2A2548] rounded-xl border border-white/10 overflow-hidden shadow-xl"
            >
              {refundReasons.map((reason) => (
                <motion.button
                  key={reason}
                  whileHover={{ backgroundColor: 'rgba(179, 158, 235, 0.1)' }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    onSelectReason(reason);
                    setIsOpen(false);
                  }}
                  className={`w-full px-4 py-3 text-left text-sm transition-colors ${
                    selectedReason === reason
                      ? 'text-[#B39EEB] font-medium bg-[#B39EEB]/10'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  {reason}
                  {selectedReason === reason && (
                    <span className="float-right text-[#B39EEB]">✓</span>
                  )}
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.section>
  );
}

// ============ 退款说明输入组件 ============
function DescriptionInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const MAX_LENGTH = 200;

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="space-y-3"
    >
      {/* 标题 */}
      <label className="block text-sm font-medium text-white/90">
        退款说明（选填）
      </label>

      {/* 文本输入框容器 */}
      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => {
            if (e.target.value.length <= MAX_LENGTH) {
              onChange(e.target.value);
            }
          }}
          placeholder="请输入退款说明..."
          rows={4}
          maxLength={MAX_LENGTH}
          style={{
            minHeight: '100px',
            maxHeight: '160px',
            resize: 'none',
            overflowY: 'auto',
          }}
          className="w-full px-4 py-3 rounded-xl border border-white/20 bg-transparent text-white/90 placeholder:text-white/30 text-sm leading-relaxed focus:border-[#B39EEB]/50 focus:outline-none focus:bg-white/5 transition-all"
        />

        {/* 字数统计（右下角） */}
        <div className="absolute bottom-2 right-3 text-xs text-white/40">
          <span className={value.length >= MAX_LENGTH * 0.9 ? 'text-yellow-400' : ''}>
            {value.length}
          </span>
          /{MAX_LENGTH}字
        </div>
      </div>
    </motion.section>
  );
}

// ============ 主组件 ============
export default function SocialSpaceRefundPage({
  onBack,
  activityInfo = mockActivityInfo,
  onSubmit,
}: RefundPageProps) {
  // 内部状态
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [description, setDescription] = useState('');

  // 判断是否可以提交
  const canSubmit = selectedReason !== null && selectedReason.trim().length > 0;

  // 处理返回
  const handleBack = useCallback(() => {
    if (onBack) {
      onBack();
    } else if (typeof window !== 'undefined') {
      window.history.back();
    }
  }, [onBack]);

  // 处理提交申请
  const handleSubmit = useCallback(() => {
    if (!canSubmit) return;

    onSubmit?.({
      reason: selectedReason!,
      description: description.trim(),
    });
  }, [canSubmit, selectedReason, description, onSubmit]);

  return (
    <div className="fixed inset-0 z-30 flex flex-col bg-[#1E1B38] overflow-hidden">
      {/* 页面入场动画容器 */}
      <motion.div
        className="flex-1 flex flex-col overflow-y-auto"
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
          <h1 className="text-base font-semibold text-white">申请退款</h1>

          {/* 右侧占位 */}
          <div className="w-9" />
        </header>

        {/* ========== 主内容区域 ========== */}
        <main className="flex-1 px-4 pb-28 space-y-6">
          {/* 活动信息摘要卡片（自动填充，不可编辑） */}
          <ActivitySummaryCard activityInfo={activityInfo} />

          {/* 退款原因选择 */}
          <ReasonSelector
            selectedReason={selectedReason}
            onSelectReason={setSelectedReason}
          />

          {/* 退款说明输入 */}
          <DescriptionInput value={description} onChange={setDescription} />
        </main>

        {/* ========== 底部提交按钮（固定定位） ========== */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="fixed bottom-0 left-0 right-0 z-40 p-4 pb-6 bg-gradient-to-t from-[#1E1B38] via-[#1E1B38]/95 to-transparent"
        >
          <motion.button
            whileHover={canSubmit ? { scale: 1.01 } : {}}
            whileTap={canSubmit ? { scale: 0.98 } : {}}
            onClick={handleSubmit}
            disabled={!canSubmit}
            className={`w-full h-14 rounded-xl text-base font-semibold transition-all ${
              canSubmit
                ? 'bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white shadow-lg shadow-purple-500/25 active:scale-[0.97]'
                : 'bg-white/10 text-white/40 cursor-not-allowed'
            }`}
          >
            提交申请
          </motion.button>
        </motion.div>

        {/* ========== 底部安全区域适配 ========== */}
        <div
          className="shrink-0 safe-area-bottom"
          style={{ paddingBottom: 'env(safe-area-inset-bottom, 34px)' }}
        />
      </motion.div>
    </div>
  );
}
