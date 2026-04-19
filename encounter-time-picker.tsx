"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X } from "lucide-react";

// ============ 类型定义 ============

export interface TimeRangeValue {
  type: "30min" | "1hour" | "today" | "custom";
  startTime?: Date;
  endTime?: Date;
}

interface EncounterTimePickerProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (timeRange: TimeRangeValue) => void;
  initialValue?: TimeRangeValue;
}

// ============ 辅助函数 ============

function getToday(): Date {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

function getDaysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(0, 0, 0, 0);
  return date;
}

function formatDate(date: Date): string {
  return `${date.getFullYear()}年${String(date.getMonth() + 1).padStart(2, "0")}月${String(date.getDate()).padStart(2, "0")}日`;
}

function getYearOptions(): number[] {
  const currentYear = new Date().getFullYear();
  return [currentYear - 1, currentYear, currentYear + 1];
}

function getMonthOptions(): number[] {
  return Array.from({ length: 12 }, (_, i) => i + 1);
}

function getDayOptions(year: number, month: number): number[] {
  const daysInMonth = new Date(year, month, 0).getDate();
  return Array.from({ length: daysInMonth }, (_, i) => i + 1);
}

// ============ 组件 ============

export default function EncounterTimePicker({
  isOpen,
  onClose,
  onConfirm,
  initialValue,
}: EncounterTimePickerProps) {
  // ========== 状态 ==========
  const [startTime, setStartTime] = useState<Date>(getDaysAgo(0));
  const [endTime, setEndTime] = useState<Date>(new Date());
  const [activeTab, setActiveTab] = useState<"start" | "end">("start");
  const [error, setError] = useState<string | null>(null);

  // ========== 初始化 ==========
  useEffect(() => {
    if (initialValue?.startTime && initialValue?.endTime) {
      setStartTime(initialValue.startTime);
      setEndTime(initialValue.endTime);
    }
  }, [initialValue]);

  // ========== 快捷选项 ==========
  const handleQuickSelect = (type: "today" | "3days" | "7days") => {
    const now = new Date();
    let start: Date;

    switch (type) {
      case "today":
        start = getToday();
        break;
      case "3days":
        start = getDaysAgo(3);
        break;
      case "7days":
        start = getDaysAgo(7);
        break;
      default:
        start = getToday();
    }

    setStartTime(start);
    setEndTime(now);
    setError(null);
  };

  // ========== 更新日期 ==========
  const updateDate = (type: "start" | "end", field: "year" | "month" | "day", value: number) => {
    const currentTime = type === "start" ? startTime : endTime;
    const newTime = new Date(currentTime);

    switch (field) {
      case "year":
        newTime.setFullYear(value);
        break;
      case "month":
        newTime.setMonth(value - 1);
        break;
      case "day":
        newTime.setDate(value);
        break;
    }

    if (type === "start") {
      setStartTime(newTime);
    } else {
      setEndTime(newTime);
    }
    setError(null);
  };

  // ========== 确认选择 ==========
  const handleConfirm = () => {
    // 验证时间范围
    if (startTime > endTime) {
      setError("开始时间不能晚于结束时间");
      return;
    }

    // 验证是否在7天内
    const maxRange = 7 * 24 * 60 * 60 * 1000; // 7天毫秒数
    if (endTime.getTime() - startTime.getTime() > maxRange) {
      setError("时间范围不能超过7天");
      return;
    }

    onConfirm({
      type: "custom",
      startTime,
      endTime,
    });
    onClose();
  };

  // ========== 滚轮选择器组件 ==========
  const DateWheel = ({
    value,
    options,
    onChange,
    label,
  }: {
    value: number;
    options: number[];
    onChange: (value: number) => void;
    label: string;
  }) => (
    <div className="flex flex-col items-center">
      <span className="text-white/40 text-xs mb-2">{label}</span>
      <div className="relative h-40 w-16 overflow-hidden">
        {/* 选中高亮 */}
        <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-10 bg-white/10 rounded-lg" />
        
        {/* 选项列表 */}
        <div className="absolute inset-0 overflow-y-auto scrollbar-hide">
          <div className="h-16" /> {/* 顶部占位 */}
          {options.map((option) => (
            <button
              key={option}
              onClick={() => onChange(option)}
              className={`w-full h-10 flex items-center justify-center text-sm transition-all duration-200 ${
                option === value
                  ? "text-white font-medium scale-110"
                  : "text-white/40"
              }`}
            >
              {option}
            </button>
          ))}
          <div className="h-16" /> {/* 底部占位 */}
        </div>
      </div>
    </div>
  );

  if (!isOpen) return null;

  const currentTime = activeTab === "start" ? startTime : endTime;
  const yearOptions = getYearOptions();
  const monthOptions = getMonthOptions();
  const dayOptions = getDayOptions(currentTime.getFullYear(), currentTime.getMonth() + 1);

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-end"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* 蒙层 */}
        <motion.div
          className="absolute inset-0 bg-black/60"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        />

        {/* 弹窗内容 */}
        <motion.div
          className="relative w-full bg-[#1E1B38] rounded-t-3xl overflow-hidden"
          style={{ maxHeight: "80vh" }}
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
        >
          {/* 标题栏 */}
          <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
            <h3 className="text-lg font-bold text-white">选择时间范围</h3>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-white/5"
            >
              <X size={18} className="text-white/60" />
            </button>
          </div>

          {/* 快捷选项 */}
          <div className="px-4 py-4">
            <div className="text-sm text-white/40 mb-3">快捷选项</div>
            <div className="flex gap-2">
              {[
                { key: "today", label: "今天" },
                { key: "3days", label: "最近3天" },
                { key: "7days", label: "最近7天" },
              ].map((option) => (
                <button
                  key={option.key}
                  onClick={() => handleQuickSelect(option.key as any)}
                  className="px-4 py-2 rounded-lg bg-white/5 text-white/70 text-sm hover:bg-white/10 transition-colors"
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* 时间切换标签 */}
          <div className="flex px-4 mb-4">
            <button
              onClick={() => setActiveTab("start")}
              className={`flex-1 py-3 text-center text-sm font-medium transition-all duration-200 ${
                activeTab === "start"
                  ? "text-white border-b-2 border-[#FF6B9D]"
                  : "text-white/40 border-b border-white/10"
              }`}
            >
              开始时间
            </button>
            <button
              onClick={() => setActiveTab("end")}
              className={`flex-1 py-3 text-center text-sm font-medium transition-all duration-200 ${
                activeTab === "end"
                  ? "text-white border-b-2 border-[#FF6B9D]"
                  : "text-white/40 border-b border-white/10"
              }`}
            >
              结束时间
            </button>
          </div>

          {/* 日期选择器 */}
          <div className="px-4 py-4">
            <div className="text-sm text-white/40 mb-3">
              {activeTab === "start" ? "选择开始日期" : "选择结束日期"}
            </div>
            <div className="flex justify-center gap-4">
              <DateWheel
                label="年"
                value={currentTime.getFullYear()}
                options={yearOptions}
                onChange={(value) => updateDate(activeTab, "year", value)}
              />
              <DateWheel
                label="月"
                value={currentTime.getMonth() + 1}
                options={monthOptions}
                onChange={(value) => updateDate(activeTab, "month", value)}
              />
              <DateWheel
                label="日"
                value={currentTime.getDate()}
                options={dayOptions}
                onChange={(value) => updateDate(activeTab, "day", value)}
              />
            </div>
          </div>

          {/* 当前选择显示 */}
          <div className="px-4 py-3 bg-white/5">
            <div className="text-sm text-white/40 mb-1">已选择</div>
            <div className="text-white">
              {formatDate(startTime)} - {formatDate(endTime)}
            </div>
          </div>

          {/* 错误提示 */}
          {error && (
            <motion.div
              className="px-4 py-2 text-center text-sm text-red-400"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {error}
            </motion.div>
          )}

          {/* 底部按钮 */}
          <div className="flex gap-3 px-4 py-4">
            <button
              onClick={onClose}
              className="flex-1 py-3.5 rounded-xl border border-white/20 text-white/70 font-medium"
            >
              取消
            </button>
            <button
              onClick={handleConfirm}
              className="flex-1 py-3.5 rounded-xl font-medium text-white"
              style={{ background: "linear-gradient(135deg, #FF6B9D 0%, #F1A7C5 100%)" }}
            >
              确认
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
