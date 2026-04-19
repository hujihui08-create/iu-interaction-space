'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, Clock, ChevronLeft, ChevronRight } from 'lucide-react';

function toDatetimeLocalValue(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day}T${h}:${min}`;
}

function clampToMin30Min(candidate: Date): Date {
  const min = new Date(Date.now() + 30 * 60 * 1000);
  let d = new Date(candidate);
  if (d >= min) return d;
  while (d < min) {
    d = new Date(d.getTime() + 15 * 60 * 1000);
  }
  return d;
}

/** 获取月份天数 */
function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/** 获取月份第一天是星期几 */
function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

/** 格式化日期显示 */
function formatDateDisplay(d: Date): string {
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const weekDay = weekDays[d.getDay()];
  return `${year}年${month}月${day}日 ${weekDay}`;
}

/** 格式化时间显示 */
function formatTimeDisplay(d: Date): string {
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export type DateTimeFieldKind = 'start' | 'end' | 'deadline';

interface SocialSpaceDateTimeSheetProps {
  open: boolean;
  onClose: () => void;
  /** 返回选中的本地时间；校验失败时不调用 */
  onConfirm: (d: Date) => void;
  sheetTitle: string;
  fieldKind: DateTimeFieldKind;
  initialValue?: Date;
  /** 活动开始时间（用于结束/截止的快捷项与校验） */
  startTime?: Date;
}

/**
 * 美化版日期时间选择器：日历选择 + 时间选择
 */
export default function SocialSpaceDateTimeSheet({
  open,
  onClose,
  onConfirm,
  sheetTitle,
  fieldKind,
  initialValue,
  startTime,
}: SocialSpaceDateTimeSheetProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedHour, setSelectedHour] = useState<number>(12);
  const [selectedMinute, setSelectedMinute] = useState<number>(0);
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [hint, setHint] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'date' | 'time'>('date');

  // 初始化时间
  useEffect(() => {
    if (!open) return;
    setHint(null);
    setActiveTab('date');
    
    let baseDate: Date;
    if (initialValue && !isNaN(initialValue.getTime())) {
      baseDate = new Date(initialValue);
    } else {
      baseDate = clampToMin30Min(new Date(Date.now() + 60 * 60 * 1000));
    }
    
    setSelectedDate(baseDate);
    setSelectedHour(baseDate.getHours());
    setSelectedMinute(baseDate.getMinutes());
    setCurrentMonth(new Date(baseDate.getFullYear(), baseDate.getMonth(), 1));
  }, [open, initialValue]);

  // 获取日历数据
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    
    const days: { date: number; isCurrentMonth: boolean; fullDate: Date }[] = [];
    
    // 上个月的日期
    const prevMonthDays = getDaysInMonth(year, month - 1);
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({
        date: prevMonthDays - i,
        isCurrentMonth: false,
        fullDate: new Date(year, month - 1, prevMonthDays - i),
      });
    }
    
    // 当前月的日期
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        date: i,
        isCurrentMonth: true,
        fullDate: new Date(year, month, i),
      });
    }
    
    // 下个月的日期（补全到6行）
    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        date: i,
        isCurrentMonth: false,
        fullDate: new Date(year, month + 1, i),
      });
    }
    
    return days;
  }, [currentMonth]);

  // 快捷时间预设
  const applyQuickStart = (preset: 'tomorrow_noon' | 'tomorrow_eve' | 'day_after_morn' | 'weekend') => {
    const base = new Date();
    if (preset === 'tomorrow_noon') {
      base.setDate(base.getDate() + 1);
      base.setHours(12, 0, 0, 0);
    } else if (preset === 'tomorrow_eve') {
      base.setDate(base.getDate() + 1);
      base.setHours(18, 0, 0, 0);
    } else if (preset === 'day_after_morn') {
      base.setDate(base.getDate() + 2);
      base.setHours(10, 0, 0, 0);
    } else {
      // 本周末
      const dayOfWeek = base.getDay();
      const daysUntilWeekend = dayOfWeek === 0 ? 0 : 6 - dayOfWeek;
      base.setDate(base.getDate() + daysUntilWeekend);
      base.setHours(14, 0, 0, 0);
    }
    const clamped = clampToMin30Min(base);
    setSelectedDate(clamped);
    setSelectedHour(clamped.getHours());
    setSelectedMinute(clamped.getMinutes());
    setCurrentMonth(new Date(clamped.getFullYear(), clamped.getMonth(), 1));
    setHint(null);
  };

  // 月份切换
  const changeMonth = (delta: number) => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + delta, 1));
  };

  // 选择日期
  const selectDate = (day: { date: number; isCurrentMonth: boolean; fullDate: Date }) => {
    const newDate = new Date(day.fullDate);
    newDate.setHours(selectedHour, selectedMinute, 0, 0);
    setSelectedDate(newDate);
    if (day.isCurrentMonth) {
      setActiveTab('time');
    } else {
      setCurrentMonth(new Date(newDate.getFullYear(), newDate.getMonth(), 1));
    }
    setHint(null);
  };

  // 选择时间
  const selectTime = (hour: number, minute: number) => {
    setSelectedHour(hour);
    setSelectedMinute(minute);
    const newDate = new Date(selectedDate);
    newDate.setHours(hour, minute, 0, 0);
    setSelectedDate(newDate);
    setHint(null);
  };

  // 确认选择
  const handleConfirm = () => {
    const finalDate = new Date(selectedDate);
    finalDate.setHours(selectedHour, selectedMinute, 0, 0);

    if (isNaN(finalDate.getTime())) {
      setHint('时间无效');
      return;
    }

    if (fieldKind === 'start') {
      const min = new Date(Date.now() + 30 * 60 * 1000);
      if (finalDate < min) {
        setHint('开始时间须晚于当前至少 30 分钟');
        return;
      }
    }

    if (fieldKind === 'end') {
      if (!startTime) {
        setHint('请先选择开始时间');
        return;
      }
      if (finalDate <= startTime) {
        setHint('结束时间须晚于开始时间');
        return;
      }
      const diffH = (finalDate.getTime() - startTime.getTime()) / (1000 * 60 * 60);
      if (diffH < 0.5) {
        setHint('活动时长至少 30 分钟');
        return;
      }
      if (diffH > 24) {
        setHint('活动时长不能超过 24 小时');
        return;
      }
    }

    if (fieldKind === 'deadline') {
      if (!startTime) {
        setHint('请先选择开始时间');
        return;
      }
      if (finalDate >= startTime) {
        setHint('截止时间须早于开始时间');
        return;
      }
      const diffH = (startTime.getTime() - finalDate.getTime()) / (1000 * 60 * 60);
      if (diffH < 1) {
        setHint('截止时间须早于开始时间至少 1 小时');
        return;
      }
    }

    onConfirm(finalDate);
    onClose();
  };

  // 生成时间选项
  const timeOptions = useMemo(() => {
    const options: { hour: number; minute: number; label: string }[] = [];
    for (let h = 0; h < 24; h++) {
      for (let m = 0; m < 60; m += 30) {
        options.push({
          hour: h,
          minute: m,
          label: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
        });
      }
    }
    return options;
  }, []);

  // 快捷选项配置
  const quickOptions = useMemo(() => {
    if (fieldKind === 'start') {
      return [
        { label: '明天中午', action: () => applyQuickStart('tomorrow_noon') },
        { label: '明天晚上', action: () => applyQuickStart('tomorrow_eve') },
        { label: '后天上午', action: () => applyQuickStart('day_after_morn') },
        { label: '本周末', action: () => applyQuickStart('weekend') },
      ];
    }
    if (fieldKind === 'end' && startTime) {
      return [
        { label: '2小时后', action: () => selectTime(startTime.getHours() + 2, startTime.getMinutes()) },
        { label: '3小时后', action: () => selectTime(startTime.getHours() + 3, startTime.getMinutes()) },
        { label: '4小时后', action: () => selectTime(startTime.getHours() + 4, startTime.getMinutes()) },
      ];
    }
    if (fieldKind === 'deadline' && startTime) {
      return [
        { label: '2小时前', action: () => {
          const d = new Date(startTime.getTime() - 2 * 60 * 60 * 1000);
          setSelectedDate(d);
          setSelectedHour(d.getHours());
          setSelectedMinute(d.getMinutes());
        }},
        { label: '12小时前', action: () => {
          const d = new Date(startTime.getTime() - 12 * 60 * 60 * 1000);
          setSelectedDate(d);
          setSelectedHour(d.getHours());
          setSelectedMinute(d.getMinutes());
        }},
        { label: '24小时前', action: () => {
          const d = new Date(startTime.getTime() - 24 * 60 * 60 * 1000);
          setSelectedDate(d);
          setSelectedHour(d.getHours());
          setSelectedMinute(d.getMinutes());
        }},
      ];
    }
    return [];
  }, [fieldKind, startTime]);

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
  const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="dt-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            key="dt-sheet"
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 z-[110] mx-auto max-w-[430px] rounded-t-[32px] bg-gradient-to-b from-[#2d2a4a] to-[#1e1b38] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* 顶部拖动条 */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-10 h-1 bg-white/20 rounded-full" />
            </div>

            {/* 标题区域 */}
            <div className="px-5 pb-4">
              <div className="flex items-center gap-3 mb-1">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] shadow-lg shadow-[#B39EEB]/30">
                  {activeTab === 'date' ? (
                    <Calendar size={22} className="text-white" />
                  ) : (
                    <Clock size={22} className="text-white" />
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{sheetTitle}</h3>
                  <p className="text-xs text-white/50">
                    {fieldKind === 'start' && '须晚于当前时间至少 30 分钟'}
                    {fieldKind === 'end' && startTime && '须晚于开始，时长 30 分钟～24 小时'}
                    {fieldKind === 'deadline' && startTime && '须早于开始时间至少 1 小时'}
                  </p>
                </div>
              </div>
            </div>

            {/* 已选时间预览 */}
            <div className="mx-5 mb-4 p-4 rounded-2xl bg-gradient-to-r from-[#B39EEB]/20 to-[#F1A7C5]/20 border border-[#B39EEB]/30">
              <div className="text-[10px] uppercase tracking-wider text-[#D4BAF5] mb-1">已选择</div>
              <div className="flex items-center gap-2 text-white">
                <span className="text-lg font-semibold">{formatDateDisplay(selectedDate)}</span>
                <span className="text-white/40">|</span>
                <span className="text-xl font-bold text-[#F1A7C5]">{formatTimeDisplay(selectedDate)}</span>
              </div>
            </div>

            {/* 快捷选项 */}
            {quickOptions.length > 0 && (
              <div className="px-5 mb-4">
                <div className="flex flex-wrap gap-2">
                  {quickOptions.map((option, idx) => (
                    <motion.button
                      key={idx}
                      type="button"
                      onClick={option.action}
                      whileTap={{ scale: 0.95 }}
                      className="px-4 py-2 rounded-full bg-white/[0.08] border border-white/10 text-xs font-medium text-white/90 hover:bg-gradient-to-r hover:from-[#B39EEB]/30 hover:to-[#F1A7C5]/30 hover:border-[#B39EEB]/40 transition-all"
                    >
                      {option.label}
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 切换 */}
            <div className="px-5 mb-4">
              <div className="flex p-1 rounded-xl bg-white/[0.06] border border-white/10">
                <button
                  onClick={() => setActiveTab('date')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'date'
                      ? 'bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white shadow-lg'
                      : 'text-white/60 hover:text-white/80'
                  }`}
                >
                  <Calendar size={16} />
                  日期
                </button>
                <button
                  onClick={() => setActiveTab('time')}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === 'time'
                      ? 'bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white shadow-lg'
                      : 'text-white/60 hover:text-white/80'
                  }`}
                >
                  <Clock size={16} />
                  时间
                </button>
              </div>
            </div>

            {/* 日期选择面板 */}
            <AnimatePresence mode="wait">
              {activeTab === 'date' ? (
                <motion.div
                  key="date-panel"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="px-5 pb-4"
                >
                  {/* 月份导航 */}
                  <div className="flex items-center justify-between mb-4">
                    <button
                      onClick={() => changeMonth(-1)}
                      className="p-2 rounded-xl bg-white/[0.06] border border-white/10 text-white/70 hover:bg-white/10 transition-colors"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <div className="text-center">
                      <div className="text-lg font-bold text-white">
                        {currentMonth.getFullYear()}年
                      </div>
                      <div className="text-sm text-[#B39EEB] font-medium">
                        {monthNames[currentMonth.getMonth()]}
                      </div>
                    </div>
                    <button
                      onClick={() => changeMonth(1)}
                      className="p-2 rounded-xl bg-white/[0.06] border border-white/10 text-white/70 hover:bg-white/10 transition-colors"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </div>

                  {/* 星期标题 */}
                  <div className="grid grid-cols-7 mb-2">
                    {weekDays.map((day) => (
                      <div
                        key={day}
                        className="text-center text-xs font-medium text-white/40 py-2"
                      >
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* 日期网格 */}
                  <div className="grid grid-cols-7 gap-1">
                    {calendarDays.map((day, idx) => {
                      const isSelected =
                        selectedDate.getDate() === day.date &&
                        selectedDate.getMonth() === day.fullDate.getMonth() &&
                        selectedDate.getFullYear() === day.fullDate.getFullYear();
                      const isToday =
                        new Date().getDate() === day.date &&
                        new Date().getMonth() === day.fullDate.getMonth() &&
                        new Date().getFullYear() === day.fullDate.getFullYear();

                      return (
                        <motion.button
                          key={idx}
                          onClick={() => selectDate(day)}
                          whileTap={{ scale: 0.9 }}
                          className={`
                            aspect-square flex items-center justify-center rounded-xl text-sm font-medium transition-all
                            ${isSelected
                              ? 'bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] text-white shadow-lg shadow-[#B39EEB]/30'
                              : isToday
                              ? 'bg-[#B39EEB]/20 text-[#B39EEB] border border-[#B39EEB]/40'
                              : day.isCurrentMonth
                              ? 'text-white/90 hover:bg-white/10'
                              : 'text-white/30 hover:bg-white/5'
                            }
                          `}
                        >
                          {day.date}
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="time-panel"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.2 }}
                  className="px-5 pb-4"
                >
                  {/* 时间选择器 */}
                  <div className="grid grid-cols-4 gap-2 max-h-[280px] overflow-y-auto pr-1 custom-scrollbar">
                    {timeOptions.map((time) => {
                      const isSelected = selectedHour === time.hour && selectedMinute === time.minute;
                      return (
                        <motion.button
                          key={time.label}
                          onClick={() => selectTime(time.hour, time.minute)}
                          whileTap={{ scale: 0.95 }}
                          className={`
                            py-3 rounded-xl text-sm font-medium transition-all
                            ${isSelected
                              ? 'bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] text-white shadow-lg shadow-[#B39EEB]/30'
                              : 'bg-white/[0.06] border border-white/10 text-white/80 hover:bg-white/10'
                            }
                          `}
                        >
                          {time.label}
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* 错误提示 */}
            {hint && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mx-5 mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30"
              >
                <p className="text-center text-sm text-red-300">{hint}</p>
              </motion.div>
            )}

            {/* 底部按钮 */}
            <div className="flex gap-3 px-5 pb-6 pt-2">
              <motion.button
                type="button"
                onClick={onClose}
                whileTap={{ scale: 0.98 }}
                className="flex-1 py-3.5 rounded-2xl border border-white/20 text-white/80 text-sm font-semibold hover:bg-white/5 transition-colors"
              >
                取消
              </motion.button>
              <motion.button
                type="button"
                onClick={handleConfirm}
                whileTap={{ scale: 0.98 }}
                className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white text-sm font-bold shadow-lg shadow-[#B39EEB]/30"
              >
                确定
              </motion.button>
            </div>
          </motion.div>

          {/* 自定义滚动条样式 */}
          <style>{`
            .custom-scrollbar::-webkit-scrollbar {
              width: 4px;
            }
            .custom-scrollbar::-webkit-scrollbar-track {
              background: rgba(255, 255, 255, 0.05);
              border-radius: 2px;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb {
              background: rgba(179, 158, 235, 0.5);
              border-radius: 2px;
            }
            .custom-scrollbar::-webkit-scrollbar-thumb:hover {
              background: rgba(179, 158, 235, 0.7);
            }
          `}</style>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
