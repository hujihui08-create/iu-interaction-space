'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  PlusCircle,
  Clock,
  CheckCircle2,
  ClockAlert,
  Pencil,
  XCircle,
  MapPin,
  Users,
  CalendarDays,
  ChevronRight,
  Loader2,
  Sparkles,
  FileEdit,
  Search,
  PartyPopper,
  ClipboardCheck,
} from 'lucide-react';

/* ================================================================== */
/*  类型定义                                                           */
/* ================================================================== */

/** Tab 类型枚举 */
export type RecordsTab = 'created' | 'pending' | 'completed';

/** 记录项基础类型 */
export interface RecordItemBase {
  id: string;
  type: 'dada' | 'activity';       // 搭搭 或 活动
  coverImage?: string;
  name: string;                     // 名称（最多20字）
  time: string;                     // 时间显示文本
  location: string;                 // 地点
  participantCount: number;
}

/** "我创建的" 记录项 */
export interface CreatedRecord extends RecordItemBase {
  tabType: 'created';
  status: 'recruiting' | 'full' | 'waiting_appointment' | 'in_progress';
}

/** "待赴约" 记录项 */
export interface PendingRecord extends RecordItemBase {
  tabType: 'pending';
  checkInDeadline: string;          // 打卡截止时间
  remainingTime: string;            // 距打卡截止倒计时（如 "2小时30分"）
  isExpiredWindow: boolean;         // 是否已过打卡窗口期
}

/** "已完成" 记录项 - 已完成 */
export interface CompletedRecord {
  id: string;
  type: 'dada' | 'activity';
  tabType: 'completed';
  status: 'done';                   // 已完成
  name: string;
  completedAt: string;              // 完成时间
  participantCount?: number;
  coverImage?: string;
  /** 搭搭特有字段 */
  partnerAvatar?: string;
  partnerName?: string;
  topic?: string;
  /** 活动特有字段 */
  activityType?: string;
}

/** "已完成" 记录项 - 已过期 */
export interface ExpiredRecord {
  id: string;
  type: 'dada' | 'activity';
  tabType: 'completed';
  status: 'expired';                // 已过期
  name: string;
  expiredAt: string;                // 过期时间
  participantCount?: number;
  coverImage?: string;
  partnerAvatar?: string;
  partnerName?: string;
  topic?: string;
  activityType?: string;
}

/** 统一记录类型 */
export type RecordItem = CreatedRecord | PendingRecord | CompletedRecord | ExpiredRecord;

/** 页面 Props 接口 */
export interface SocialSpaceRecordsPageProps {
  /** 返回上一页回调 */
  onBack?: () => void;
  /** 页面导航回调（用于跳转到详情、发布等页面） */
  onNavigate?: (page: string, params?: Record<string, unknown>) => void;
  /** 打卡回调 */
  onCheckIn?: (itemId: string) => void;
  /** 查看详情回调 */
  onViewDetail?: (itemId: string, itemType: string) => void;
  /** 管理操作回调（编辑/取消） */
  onManage?: (action: 'edit' | 'cancel', itemId: string) => void;
  /** 发布新活动/搭搭回调 */
  onPublish?: (type: 'dada' | 'activity') => void;
}

/** 底部弹出菜单选项 */
interface ActionSheetOption {
  label: string;
  icon: React.ReactNode;
  danger?: boolean;
  onClick: () => void;
}

/* ================================================================== */
/*  常量配置                                                          */
/* ================================================================== */

/** 每页加载数量 */
const PAGE_SIZE = 20;

/** Tab 配置 */
const TAB_CONFIG: Record<RecordsTab, { label: string }> = {
  created: { label: '我创建的' },
  pending: { label: '待赴约' },
  completed: { label: '已完成' },
};

/** 动画弹簧参数 */
const SPRING_STANDARD = { type: 'spring' as const, stiffness: 300, damping: 25 };
const SPRING_SOFT = { type: 'spring' as const, stiffness: 300, damping: 30 };

/** 主题色 */
const THEME_PRIMARY = '#B39EEB';
const THEME_SECONDARY = '#F1A7C5';

/* ================================================================== */
/*  Mock 数据                                                          */
/* ================================================================== */

/** 生成 "我创建的" Mock 数据 */
function generateCreatedMockData(): CreatedRecord[] {
  return [
    {
      id: 'c1',
      type: 'dada',
      tabType: 'created',
      status: 'recruiting',
      coverImage: '',
      name: '周末一起去吃火锅呀！',
      time: '2026-04-20 18:00',
      location: '西安市雁塔区小寨赛格',
      participantCount: 3,
    },
    {
      id: 'c2',
      type: 'activity',
      tabType: 'created',
      status: 'waiting_appointment',
      coverImage: '',
      name: '城市骑行探索之旅',
      time: '2026-04-19 09:00',
      location: '西安城墙南门广场',
      participantCount: 12,
    },
    {
      id: 'c3',
      type: 'dada',
      tabType: 'created',
      status: 'full',
      coverImage: '',
      name: '看电影搭子招募中',
      time: '2026-04-21 14:30',
      location: '万达影城（高新店）',
      participantCount: 2,
    },
    {
      id: 'c4',
      type: 'activity',
      tabType: 'created',
      status: 'recruiting',
      coverImage: '',
      name: '桌游之夜 - 剧本杀专场',
      time: '2026-04-22 19:00',
      location: '未央区熙地港',
      participantCount: 8,
    },
    {
      id: 'c5',
      type: 'dada',
      tabType: 'created',
      status: 'in_progress',
      coverImage: '',
      name: '图书馆自习搭子',
      time: '2026-04-18 10:00',
      location: '陕西省图书馆',
      participantCount: 1,
    },
  ];
}

/** 生成 "待赴约" Mock 数据 */
function generatePendingMockData(): PendingRecord[] {
  return [
    {
      id: 'p1',
      type: 'dada',
      tabType: 'pending',
      coverImage: '',
      name: '一起逛大唐不夜城',
      time: '2026-04-19 16:00',
      location: '曲江新区大唐不夜城',
      participantCount: 4,
      checkInDeadline: '2026-04-19 20:00',
      remainingTime: '2小时30分',
      isExpiredWindow: false,
    },
    {
      id: 'p2',
      type: 'activity',
      tabType: 'pending',
      coverImage: '',
      name: '户外徒步 - 南五台',
      time: '2026-04-20 07:30',
      location: '长安区南五台山景区',
      participantCount: 15,
      checkInDeadline: '2026-04-20 12:00',
      remainingTime: '1天15小时',
      isExpiredWindow: false,
    },
    {
      id: 'p3',
      type: 'dada',
      tabType: 'pending',
      coverImage: '',
      name: '密室逃脱组队',
      time: '2026-04-18 15:00',
      location: 'X-Mystery 密室逃脱（钟楼店）',
      participantCount: 6,
      checkInDeadline: '2026-04-18 17:00',
      remainingTime: '30分钟',
      isExpiredWindow: false,
    },
  ];
}

/** 生成 "已完成" Mock 数据 */
function generateCompletedMockData(): (CompletedRecord | ExpiredRecord)[] {
  return [
    // --- 已完成的搭搭 ---
    {
      id: 'comp1',
      type: 'dada',
      tabType: 'completed',
      status: 'done',
      name: '',
      partnerAvatar: '',
      partnerName: '小明',
      topic: '一起吃日料',
      completedAt: '2026-04-15 13:30',
    },
    {
      id: 'comp2',
      type: 'dada',
      tabType: 'completed',
      status: 'done',
      name: '',
      partnerAvatar: '',
      partnerName: '小红',
      topic: '看展搭子',
      completedAt: '2026-04-10 10:00',
    },
    // --- 已完成的活动 ---
    {
      id: 'comp3',
      type: 'activity',
      tabType: 'completed',
      status: 'done',
      name: '春日野餐派对',
      coverImage: '',
      completedAt: '2026-04-08 15:00',
      participantCount: 24,
      activityType: '美食聚会',
    },
    {
      id: 'comp4',
      type: 'activity',
      tabType: 'completed',
      status: 'done',
      name: '摄影外拍活动 - 古城光影',
      coverImage: '',
      completedAt: '2026-04-03 17:30',
      participantCount: 18,
      activityType: '文化艺术',
    },
    // --- 已过期 ---
    {
      id: 'exp1',
      type: 'dada',
      tabType: 'completed',
      status: 'expired',
      name: '',
      partnerAvatar: '',
      partnerName: '阿杰',
      topic: '打篮球',
      expiredAt: '2026-04-01 09:00',
    },
    {
      id: 'exp2',
      type: 'activity',
      tabType: 'completed',
      status: 'expired',
      name: '读书分享会 - 三月主题',
      coverImage: '',
      expiredAt: '2026-03-28 14:00',
      participantCount: 10,
      activityType: '其他',
    },
  ];
}

/* ================================================================== */
/*  子组件：骨架屏                                                    */
/* ================================================================== */

/**
 * 骨架屏加载动画 - 透明度渐变 1500ms 循环
 * 使用 CSS animation 实现 shimmer 效果
 */
function SkeletonCard({ variant = 'standard' }: { variant?: 'standard' | 'compact' }) {
  if (variant === 'compact') {
    // 搭搭紧凑布局骨架屏 (60pt)
    return (
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="w-9 h-9 rounded-full bg-white/[0.06] animate-[shimmer_1.5s_ease-in-out_infinite]" />
        <div className="w-9 h-9 rounded-full bg-white/[0.06] animate-[shimmer_1.5s_ease-in-out_infinite] [animation-delay:200ms]" />
        <div className="flex-1 space-y-1.5 ml-2">
          <div className="h-3.5 w-2/3 rounded bg-white/[0.06] animate-[shimmer_1.5s_ease-in-out_infinite]" />
          <div className="h-3 w-1/2 rounded bg-white/[0.05] animate-[shimmer_1.5s_ease-in-out_infinite] [animation-delay:150ms]" />
        </div>
        <div className="h-5 w-14 rounded-full bg-white/[0.06] animate-[shimmer_1.5s_ease-in-out_infinite] [animation-delay:300ms]" />
      </div>
    );
  }

  // 标准卡片骨架屏
  return (
    <div className="mx-4 mb-3 overflow-hidden rounded-2xl bg-white/[0.05] p-4">
      {/* 封面图骨架 */}
      <div className="mb-3 h-28 rounded-xl bg-white/[0.06] animate-[shimmer_1.5s_ease-in-out_infinite]" />

      {/* 内容区骨架 */}
      <div className="space-y-2.5">
        {/* 名称 */}
        <div className="flex items-center gap-2">
          <div className="h-5 w-12 rounded-full bg-white/[0.06] animate-[shimmer_1.5s_ease-in-out_infinite]" />
          <div className="h-4 w-3/4 rounded bg-white/[0.06] animate-[shimmer_1.5s_ease-in-out_infinite] [animation-delay:100ms]" />
        </div>

        {/* 时间/地点/人数 */}
        <div className="flex gap-3">
          <div className="h-3 w-20 rounded bg-white/[0.05] animate-[shimmer_1.5s_ease-in-out_infinite] [animation-delay:200ms]" />
          <div className="h-3 w-24 rounded bg-white/[0.05] animate-[shimmer_1.5s_ease-in-out_infinite] [animation-delay:250ms]" />
          <div className="h-3 w-14 rounded bg-white/[0.05] animate-[shimmer_1.5s_ease-in-out_infinite] [animation-delay:300ms]" />
        </div>

        {/* 状态标签 + 操作按钮 */}
        <div className="flex items-center justify-between pt-1">
          <div className="h-5 w-20 rounded-full bg-white/[0.06] animate-[shimmer_1.5s_ease-in-out_infinite] [animation-delay:350ms]" />
          <div className="h-8 w-16 rounded-lg bg-white/[0.06] animate-[shimmer_1.5s_ease-in-out_infinite] [animation-delay:400ms]" />
        </div>
      </div>
    </div>
  );
}

/** 骨架屏列表 */
function SkeletonList({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-3 pt-2 pb-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

/* ================================================================== */
/*  子组件：空状态                                                    */
/* ================================================================== */

/** 空状态配置 */
const EMPTY_STATE_CONFIG = {
  created: {
    icon: FileEdit,
    title: '还没有发布活动，去发布一个吧',
    actionLabel: '去发布',
    color: '#4ADE80', // 绿色
  },
  pending: {
    icon: Search,
    title: '暂无待赴约活动，去发现有趣的活动吧',
    actionLabel: '去发现',
    color: '#FB923C', // 橙色
  },
  completed: {
    icon: ClipboardCheck,
    title: '还没有完成的活动记录',
    actionLabel: '去参与',
    color: '#60A5FA', // 蓝色
  },
};

interface EmptyStateProps {
  tab: RecordsTab;
  onAction?: () => void;
  /** 仅已完成Tab使用：已过期数量 */
  expiredCount?: number;
}

function EmptyState({ tab, onAction, expiredCount }: EmptyStateProps) {
  const config = EMPTY_STATE_CONFIG[tab];

  // 特殊情况：已完成Tab仅有已过期记录
  if (tab === 'completed' && expiredCount && expiredCount > 0) {
    return (
      <motion.div
        className="flex flex-col items-center justify-center px-6 py-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        {/* 图标区域 */}
        <motion.div
          className="relative mb-6"
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.45, ...SPRING_SOFT }}
        >
          <div className="absolute inset-0 rounded-full blur-3xl opacity-10"
            style={{ background: `radial-gradient(circle, #94A3B8 0%, transparent 70%)`, width: '120px', height: '120px', left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}
          />
          <div className="relative w-20 h-20 rounded-2xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #94A3B820 0%, #94A3B808 100%)', border: '1px solid #94A3B825' }}
          >
            <ClockAlert size={36} className="text-gray-400" />
          </div>
        </motion.div>

        {/* 文字说明 */}
        <motion.p
          className="text-base font-medium text-white/60 text-center mb-1"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.35 }}
        >
          暂无已完成记录
        </motion.p>
        <motion.p
          className="text-sm text-white/40 text-center mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.38, duration: 0.35 }}
        >
          但有 {expiredCount} 条已过期的活动记录
        </motion.p>

        {/* 查看过期记录按钮 */}
        <motion.button
          onClick={() => {}}
          className="px-6 py-2.5 rounded-xl text-sm font-medium text-gray-300 border border-gray-500/30 hover:bg-white/[0.04] active:scale-[0.98] transition-all"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.35 }}
        >
          查看过期记录
        </motion.button>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="flex flex-col items-center justify-center px-6 py-20"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      {/* 图标区域 - 带光晕效果 */}
      <motion.div
        className="relative mb-6"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.45, ...SPRING_SOFT }}
      >
        {/* 背景光晕 */}
        <div
          className="absolute inset-0 rounded-full blur-3xl opacity-15"
          style={{
            background: `radial-gradient(circle, ${config.color} 0%, transparent 70%)`,
            width: '120px',
            height: '120px',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        />
        {/* 图标容器 */}
        <div
          className="relative w-20 h-20 rounded-2xl flex items-center justify-center"
          style={{
            background: `linear-gradient(135deg, ${config.color}20 0%, ${config.color}08 100%)`,
            border: `1px solid ${config.color}25`,
          }}
        >
          <config.icon size={36} style={{ color: config.color }} />
        </div>
      </motion.div>

      {/* 主文字 */}
      <motion.p
        className="text-base font-medium text-white/70 text-center mb-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.35 }}
      >
        {config.title}
      </motion.p>

      {/* 操作按钮 */}
      {onAction && (
        <motion.button
          onClick={onAction}
          className="px-8 py-2.5 rounded-xl text-sm font-semibold text-white shadow-lg shadow-[#B39EEB]/15 hover:shadow-[#B39EEB]/25 active:scale-[0.98] transition-all"
          style={{
            background: `linear-gradient(135deg, ${THEME_PRIMARY} 0%, ${THEME_SECONDARY} 100%)`,
          }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.42, duration: 0.35 }}
        >
          {config.actionLabel}
        </motion.button>
      )}
    </motion.div>
  );
}

/* ================================================================== */
/*  子组件：底部操作弹窗（管理菜单）                                   */
/* ================================================================== */

interface ActionSheetProps {
  open: boolean;
  options: ActionSheetOption[];
  onClose: () => void;
  title?: string;
}

function ActionSheet({ open, options, onClose, title }: ActionSheetProps) {
  if (!open) return null;

  return (
    <AnimatePresence>
      {/* 遮罩层 */}
      <motion.div
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
      />

      {/* 弹出面板 */}
      <motion.div
        className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl bg-[#2A2647] p-4 pb-8 max-h-[60vh] overflow-y-auto"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        {/* 拖拽指示条 */}
        <div className="flex justify-center mb-4">
          <div className="w-10 h-1 rounded-full bg-white/20" />
        </div>

        {/* 标题 */}
        {title && (
          <h3 className="text-base font-semibold text-white/90 text-center mb-3 px-4">
            {title}
          </h3>
        )}

        {/* 选项列表 */}
        <div className="divide-y divide-white/[0.06]">
          {options.map((option, index) => (
            <motion.button
              key={index}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                option.onClick();
                onClose();
              }}
              className={`flex w-full items-center gap-3 px-4 py-3.5 transition-colors ${
                option.danger
                  ? 'hover:bg-red-500/8'
                  : 'hover:bg-white/5'
              }`}
            >
              <span className={option.danger ? 'text-red-400' : 'text-white'}>
                {option.icon}
              </span>
              <span className={`text-base ${
                option.danger ? 'text-red-400' : 'text-white/90'
              }`}>
                {option.label}
              </span>
            </motion.button>
          ))}
        </div>

        {/* 取消按钮 */}
        <button
          onClick={onClose}
          className="mt-3 w-full rounded-xl py-3 text-base font-medium text-white/60 bg-white/[0.05] hover:bg-white/[0.08] active:scale-[0.98] transition-all"
        >
          取消
        </button>
      </motion.div>
    </AnimatePresence>
  );
}

/* ================================================================== */
/*  子组件："我创建的" 卡片                                           */
/* ================================================================== */

interface CreatedCardProps {
  item: CreatedRecord;
  index: number;
  onManage: (action: 'edit' | 'cancel', itemId: string) => void;
  onSwipeEdit?: (itemId: string) => void;
  onSwipeCancel?: (itemId: string) => void;
}

function CreatedCard({ item, index, onManage, onSwipeEdit, onSwipeCancel }: CreatedCardProps) {
  const [showActions, setShowActions] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  /** 状态映射 */
  const STATUS_MAP: Record<string, { label: string; colorClass: string }> = {
    recruiting: { label: '报名中', colorClass: 'bg-green-500/20 text-green-400' },
    full: { label: '已满员', colorClass: 'bg-yellow-500/20 text-yellow-400' },
    waiting_appointment: { label: '待赴约', colorClass: 'bg-orange-500/20 text-orange-400' },
    in_progress: { label: '进行中', colorClass: 'bg-blue-500/20 text-blue-400' },
  };

  const statusInfo = STATUS_MAP[item.status] || STATUS_MAP.recruiting;
  const typeLabel = item.type === 'dada' ? '搭搭' : '活动';
  const typeColor = item.type === 'dada'
    ? 'bg-[#FFC107]/20 text-[#FFC107]'
    : 'bg-[#2196F3]/20 text-[#2196F3]';

  /** 打开管理弹窗 */
  const handleManage = () => {
    setSheetOpen(true);
  };

  /** 管理弹窗选项 */
  const sheetOptions: ActionSheetOption[] = [
    {
      label: `编辑${typeLabel}`,
      icon: <Pencil size={20} />,
      onClick: () => onManage('edit', item.id),
    },
    {
      label: `取消${typeLabel}`,
      icon: <XCircle size={20} />,
      danger: true,
      onClick: () => onManage('cancel', item.id),
    },
  ];

  return (
    <>
      <motion.div
        className="mx-4 mb-3 overflow-hidden rounded-2xl bg-white/[0.06] backdrop-blur-sm"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: Math.min(index * 0.06, 0.36),
          duration: 0.3,
          ease: 'easeOut',
        }}
      >
        {/* 左滑操作区域容器 */}
        <div className="relative overflow-hidden">
          {/* 卡片主体 */}
          <motion.div
            className="relative z-10 bg-white/[0.06]"
            animate={{ x: showActions ? -160 : 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            drag="x"
            dragConstraints={{ left: -160, right: 0 }}
            dragElastic={0.1}
            onDragEnd={(_, info) => {
              if (info.offset.x < -80) setShowActions(true);
              else if (info.offset.x > 40) setShowActions(false);
            }}
          >
            {/* ---- 封面图区域 ---- */}
            <div className="relative h-32 overflow-hidden bg-gradient-to-br from-[#B39EEB]/15 to-[#F1A7C5]/15">
              {item.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.coverImage} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <PartyPopper size={40} className="text-white/15" />
                </div>
              )}
              {/* 渐变遮罩 */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
              {/* 类型标签 */}
              <div className="absolute top-3 left-3">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${typeColor}`}>
                  {typeLabel}
                </span>
              </div>
            </div>

            {/* ---- 信息区域 ---- */}
            <div className="p-4">
              {/* 名称 */}
              <h3 className="text-base font-semibold text-white/95 truncate mb-2.5">
                {item.name.length > 20 ? item.name.slice(0, 20) + '...' : item.name}
              </h3>

              {/* 元信息行 */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-white/45 mb-3">
                <span className="flex items-center gap-1">
                  <CalendarDays size={12} />
                  {item.time}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin size={12} />
                  {item.location.length > 12 ? item.location.slice(0, 12) + '...' : item.location}
                </span>
                <span className="flex items-center gap-1">
                  <Users size={12} />
                  {item.participantCount}人参与
                </span>
              </div>

              {/* 底部：状态标签 + 操作按钮 */}
              <div className="flex items-center justify-between">
                {/* 绿色"我创建的"标签 */}
                <span className="inline-flex items-center gap-1 rounded-full bg-green-500/15 px-2.5 py-1 text-xs font-medium text-green-400">
                  <PlusCircle size={13} />
                  我创建的
                </span>

                {/* 管理按钮 */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleManage();
                  }}
                  className="rounded-lg px-3.5 py-1.5 text-xs font-medium text-white/70 bg-white/[0.07] hover:bg-white/[0.11] active:scale-[0.97] transition-all"
                >
                  管理
                </button>
              </div>
            </div>
          </motion.div>

          {/* ---- 左滑操作按钮 ---- */}
          <AnimatePresence>
            {showActions && (
              <motion.div
                className="absolute inset-y-0 right-0 flex items-center z-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {/* 编辑按钮（灰色） */}
                <button
                  onClick={() => {
                    onSwipeEdit?.(item.id);
                    setShowActions(false);
                  }}
                  className="flex h-full items-center justify-center px-5 bg-gray-500/90 text-white text-sm font-medium"
                >
                  编辑
                </button>
                {/* 取消按钮（红色） */}
                <button
                  onClick={() => {
                    onSwipeCancel?.(item.id);
                    setShowActions(false);
                  }}
                  className="flex h-full items-center justify-center px-5 bg-red-500/90 text-white text-sm font-medium"
                >
                  取消
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* 管理底部弹窗 */}
      <ActionSheet
        open={sheetOpen}
        options={sheetOptions}
        onClose={() => setSheetOpen(false)}
        title={`管理${typeLabel}`}
      />
    </>
  );
}

/* ================================================================== */
/*  子组件："待赴约" 卡片                                             */
/* ================================================================== */

interface PendingCardProps {
  item: PendingRecord;
  index: number;
  onCheckIn: (itemId: string) => void;
}

function PendingCard({ item, index, onCheckIn }: PendingCardProps) {
  const typeLabel = item.type === 'dada' ? '搭搭' : '活动';
  const typeColor = item.type === 'dada'
    ? 'bg-[#FFC107]/20 text-[#FFC107]'
    : 'bg-[#2196F3]/20 text-[#2196F3]';

  return (
    <motion.div
      className="mx-4 mb-3 overflow-hidden rounded-2xl bg-white/[0.06] backdrop-blur-sm"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: Math.min(index * 0.06, 0.36),
        duration: 0.3,
        ease: 'easeOut',
      }}
    >
      {/* 封面图 */}
      <div className="relative h-32 overflow-hidden bg-gradient-to-br from-orange-500/10 to-amber-500/10">
        {item.coverImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.coverImage} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Clock size={40} className="text-white/15" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        {/* 类型标签 */}
        <div className="absolute top-3 left-3">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${typeColor}`}>
            {typeLabel}
          </span>
        </div>
      </div>

      {/* 信息区 */}
      <div className="p-4">
        {/* 名称 */}
        <h3 className="text-base font-semibold text-white/95 truncate mb-2.5">
          {item.name.length > 20 ? item.name.slice(0, 20) + '...' : item.name}
        </h3>

        {/* 元信息 */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-white/45 mb-3">
          <span className="flex items-center gap-1">
            <CalendarDays size={12} />
            {item.time}
          </span>
          <span className="flex items-center gap-1">
            <MapPin size={12} />
            {item.location.length > 12 ? item.location.slice(0, 12) + '...' : item.location}
          </span>
          <span className="flex items-center gap-1">
            <Users size={12} />
            {item.participantCount}人参与
          </span>
        </div>

        {/* 底部：标签 + 倒计时 + 操作 */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {/* 橙色"待赴约"标签 */}
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-orange-500/15 px-2.5 py-1 text-xs font-medium text-orange-400">
              <Clock size={13} />
              待赴约
            </span>
            {/* 倒计时 */}
            <span className={`truncate text-xs ${
              item.isExpiredWindow ? 'text-red-400' : 'text-white/50'
            }`}>
              距打卡截止还有{item.remainingTime}
            </span>
          </div>

          {/* 去打卡按钮 - 窗口外置灰 */}
          <button
            onClick={() => !item.isExpiredWindow && onCheckIn(item.id)}
            disabled={item.isExpiredWindow}
            className={`shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all active:scale-[0.97] ${
              item.isExpiredWindow
                ? 'bg-white/[0.05] text-white/25 cursor-not-allowed'
                : 'text-white shadow-md shadow-[#B39EEB]/15 hover:shadow-[#B39EEB]/25'
            }`}
            style={
              !item.isExpiredWindow
                ? { background: `linear-gradient(135deg, ${THEME_PRIMARY} 0%, ${THEME_SECONDARY} 100%)` }
                : {}
            }
          >
            去打卡
          </button>
        </div>
      </div>
    </motion.div>
  );
}

/* ================================================================== */
/*  子组件：已完成 - 搭搭紧凑卡片（横向布局，60pt高）               */
/* ================================================================== */

interface CompletedDadaCompactProps {
  item: CompletedRecord | ExpiredRecord;
  index: number;
  isExpired: boolean;
  onViewDetail: (id: string, type: string) => void;
}

function CompletedDadaCompact({ item, index, isExpired, onViewDetail }: CompletedDadaCompactProps) {
  const isDone = !isExpired;
  const tagConfig = isDone
    ? { bg: 'bg-blue-500/15', text: 'text-blue-400', icon: CheckCircle2 }
    : { bg: 'bg-gray-500/15', text: 'text-gray-400', icon: ClockAlert };

  const TagIcon = tagConfig.icon;
  const timeLabel = isDone ? '完成时间' : '过期时间';
  const timeValue = isDone ? (item as CompletedRecord).completedAt : (item as ExpiredRecord).expiredAt;

  return (
    <motion.div
      className="mx-4 mb-2 overflow-hidden rounded-xl bg-white/[0.05]"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: Math.min(index * 0.05, 0.3),
        duration: 0.3,
        ease: 'easeOut',
      }}
    >
      <button
        onClick={() => onViewDetail(item.id, item.type)}
        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/[0.03] active:bg-white/[0.06] transition-colors"
        style={{ minHeight: '60px' }}
      >
        {/* 双方头像并排 */}
        <div className="flex -space-x-2 shrink-0">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#B39EEB]/30 to-[#F1A7C5]/30 flex items-center justify-center ring-2 ring-[#1E1B38] overflow-hidden">
            {item.partnerAvatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.partnerAvatar} alt="" className="w-full h-full object-cover" />
            ) : (
              <Users size={16} className="text-white/40" />
            )}
          </div>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#F1A7C5]/30 to-[#B39EEB]/30 flex items-center justify-center ring-2 ring-[#1E1B38] overflow-hidden">
            <Sparkles size={16} className="text-white/40" />
          </div>
        </div>

        {/* 中间信息 */}
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium truncate ${isDone ? 'text-white/85' : 'text-white/55'}`}>
            {item.topic || '搭搭'}
          </p>
          <p className={`text-xs mt-0.5 truncate ${isDone ? 'text-white/40' : 'text-white/30'}`}>
            {timeLabel}: {timeValue}
          </p>
        </div>

        {/* 右侧：状态标签 + 箭头 */}
        <div className="flex items-center gap-2 shrink-0">
          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${tagConfig.bg} ${tagConfig.text}`}>
            <TagIcon size={11} />
            {isDone ? '已完成' : '已过期'}
          </span>
          <ChevronRight size={16} className={isDone ? 'text-white/25' : 'text-white/15'} />
        </div>
      </button>
    </motion.div>
  );
}

/* ================================================================== */
/*  子组件：已完成 - 活动纵向卡片（图文布局，160pt高）               */
/* ================================================================== */

interface CompletedActivityCardProps {
  item: CompletedRecord | ExpiredRecord;
  index: number;
  isExpired: boolean;
  onViewDetail: (id: string, type: string) => void;
}

function CompletedActivityCard({ item, index, isExpired, onViewDetail }: CompletedActivityCardProps) {
  const isDone = !isExpired;
  const tagConfig = isDone
    ? { bg: 'bg-blue-500/15', text: 'text-blue-400', icon: CheckCircle2 }
    : { bg: 'bg-gray-500/15', text: 'text-gray-400', icon: ClockAlert };

  const TagIcon = tagConfig.icon;
  const timeLabel = isDone ? '完成时间' : '过期时间';
  const timeValue = isDone ? (item as CompletedRecord).completedAt : (item as ExpiredRecord).expiredAt;

  return (
    <motion.div
      className="mx-4 mb-3 overflow-hidden rounded-2xl bg-white/[0.05] backdrop-blur-sm"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: Math.min(index * 0.06, 0.36),
        duration: 0.3,
        ease: 'easeOut',
      }}
    >
      <button
        onClick={() => onViewDetail(item.id, item.type)}
        className="w-full text-left"
      >
        {/* 封面缩略图 + 信息横向排列 */}
        <div className="flex p-3 gap-3" style={{ minHeight: '100px' }}>
          {/* 缩略图 */}
          <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-white/[0.06]">
            {item.coverImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.coverImage} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <PartyPopper size={24} className="text-white/15" />
              </div>
            )}
          </div>

          {/* 右侧信息 */}
          <div className="flex-1 flex flex-col justify-between min-w-0 py-0.5">
            {/* 名称 */}
            <h3 className={`text-sm font-semibold truncate leading-snug ${isDone ? 'text-white/85' : 'text-white/55'}`}>
              {item.name}
            </h3>

            {/* 元信息 */}
            <div className="space-y-1 mt-auto">
              <p className={`text-xs truncate ${isDone ? 'text-white/40' : 'text-white/30'}`}>
                {timeLabel}: {timeValue}
              </p>
              {item.participantCount !== undefined && (
                <span className={`inline-flex items-center gap-1 text-xs ${isDone ? 'text-white/40' : 'text-white/30'}`}>
                  <Users size={11} />
                  {item.participantCount}人参与
                </span>
              )}
            </div>

            {/* 状态标签 */}
            <span className={`inline-flex self-start items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium mt-1 ${tagConfig.bg} ${tagConfig.text}`}>
              <TagIcon size={11} />
              {isDone ? '已完成' : '已过期'}
            </span>
          </div>
        </div>

        {/* 分割线 + 查看详情按钮 */}
        <div className="flex items-center justify-between px-4 py-2.5 border-t border-white/[0.05]">
          <span className={`text-xs ${isDone ? 'text-white/30' : 'text-white/20'}`}>点击查看完整信息</span>
          <span className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
            isDone
              ? 'text-white/50 bg-white/[0.05] hover:bg-white/[0.08]'
              : 'text-white/25 bg-white/[0.03]'
          }`}>
            查看详情
            <ChevronRight size={13} />
          </span>
        </div>
      </button>
    </motion.div>
  );
}

/* ================================================================== */
/*  子组件：已完成分段标题                                            */
/* ================================================================== */

interface SectionHeaderProps {
  title: string;
  count: number;
  color: string;
}

function SectionHeader({ title, count, color }: SectionHeaderProps) {
  return (
    <div className="sticky top-[108px] z-10 mx-4 mt-4 mb-2 flex items-center gap-2 bg-[#1E1B38]/95 backdrop-blur-sm py-1">
      <div className="w-1 h-4 rounded-full" style={{ background: color }} />
      <span className="text-sm font-semibold text-white/75">{title}</span>
      <span className="text-xs text-white/35">({count})</span>
    </div>
  );
}

/* ================================================================== */
/*  主组件：SocialSpaceRecordsPage                                    */
/* ================================================================== */

export default function SocialSpaceRecordsPage({
  onBack,
  onNavigate,
  onCheckIn,
  onViewDetail,
  onManage,
  onPublish,
}: SocialSpaceRecordsPageProps) {
  /* ---------- 状态 ---------- */
  const [activeTab, setActiveTab] = useState<RecordsTab>('created');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // 各Tab数据
  const [createdList, setCreatedList] = useState<CreatedRecord[]>([]);
  const [pendingList, setPendingList] = useState<PendingRecord[]>([]);
  const [completedList, setCompletedList] = useState<(CompletedRecord | ExpiredRecord)[]>([]);

  // 加载更多状态
  const loadMoreState = useRef<'idle' | 'loading' | 'done' | 'error'>('idle');

  // 待赴约数量角标
  const pendingBadgeCount = 3;

  // 滚动容器引用
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // 减少动画偏好
  const reducedMotion = useReducedMotion();

  /* ---------- 数据加载模拟 ---------- */

  /** 初始化加载数据 */
  const loadData = useCallback((tab: RecordsTab) => {
    setIsLoading(true);
    // 模拟网络延迟
    setTimeout(() => {
      switch (tab) {
        case 'created':
          setCreatedList(generateCreatedMockData());
          break;
        case 'pending':
          setPendingList(generatePendingMockData());
          break;
        case 'completed':
          setCompletedList(generateCompletedMockData());
          break;
      }
      setIsLoading(false);
      loadMoreState.current = 'done'; // Mock数据有限，直接标记为加载完毕
    }, 800);
  }, []);

  /** 首次加载 */
  useEffect(() => {
    loadData(activeTab);
  }, [activeTab, loadData]);

  /** 下拉刷新 */
  const handleRefresh = useCallback(async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    loadData(activeTab);
    setTimeout(() => setIsRefreshing(false), 300);
  }, [activeTab, isRefreshing, loadData]);

  /** 加载更多 */
  const handleLoadMore = useCallback(() => {
    if (loadMoreState.current !== 'idle') return;
    loadMoreState.current = 'loading';
    // 模拟加载更多
    setTimeout(() => {
      loadMoreState.current = 'done';
    }, 800);
  }, []);

  /** 滚动监听 - 无限滚动 */
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          if (!container) return;
          const { scrollTop, scrollHeight, clientHeight } = container;
          if (scrollHeight - scrollTop - clientHeight < 120) {
            handleLoadMore();
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    container.addEventListener('scroll', onScroll, { passive: true });
    return () => container.removeEventListener('scroll', onScroll);
  }, [handleLoadMore]);

  /* ---------- Tab 切换相关 ---------- */

  const tabs: { key: RecordsTab; badge?: number }[] = [
    { key: 'created' },
    { key: 'pending', badge: pendingBadgeCount },
    { key: 'completed' },
  ];

  /** 当前激活Tab在tabs数组中的索引位置（用于下划线定位） */
  const activeTabIndex = tabs.findIndex((t) => t.key === activeTab);

  /* ---------- 渲染辅助函数 ---------- */

  /** 渲染当前Tab的内容列表 */
  const renderTabContent = () => {
    // 加载态 -> 骨架屏
    if (isLoading) {
      return <SkeletonList count={5} />;
    }

    switch (activeTab) {
      case 'created': {
        if (createdList.length === 0) {
          return (
            <EmptyState
              tab="created"
              onAction={() => onPublish?.('activity')}
            />
          );
        }
        return (
          <div className="py-2 pb-6">
            {createdList.map((item, idx) => (
              <CreatedCard
                key={item.id}
                item={item}
                index={idx}
                onManage={(action, id) => onManage?.(action, id)}
              />
            ))}
          </div>
        );
      }

      case 'pending': {
        if (pendingList.length === 0) {
          return (
            <EmptyState
              tab="pending"
              onAction={() => onNavigate?.('recommend')}
            />
          );
        }
        return (
          <div className="py-2 pb-6">
            {pendingList.map((item, idx) => (
              <PendingCard
                key={item.id}
                item={item}
                index={idx}
                onCheckIn={(id) => onCheckIn?.(id)}
              />
            ))}
          </div>
        );
      }

      case 'completed': {
        const doneItems = completedList.filter((i) => i.status === 'done');
        const expiredItems = completedList.filter((i) => i.status === 'expired');

        // 全部为空
        if (completedList.length === 0) {
          return (
            <EmptyState
              tab="completed"
              onAction={() => onNavigate?.('recommend')}
            />
          );
        }

        // 仅有已过期
        if (doneItems.length === 0 && expiredItems.length > 0) {
          return (
            <EmptyState
              tab="completed"
              expiredCount={expiredItems.length}
            />
          );
        }

        return (
          <div className="py-2 pb-6">
            {/* 已完成分段 */}
            {doneItems.length > 0 && (
              <>
                <SectionHeader title="已完成" count={doneItems.length} color="#60A5FA" />
                {doneItems.map((item, idx) =>
                  item.type === 'dada' ? (
                    <CompletedDadaCompact
                      key={item.id}
                      item={item}
                      index={idx}
                      isExpired={false}
                      onViewDetail={(id, type) => onViewDetail?.(id, type)}
                    />
                  ) : (
                    <CompletedActivityCard
                      key={item.id}
                      item={item}
                      index={idx}
                      isExpired={false}
                      onViewDetail={(id, type) => onViewDetail?.(id, type)}
                    />
                  )
                )}
              </>
            )}

            {/* 已过期分段 */}
            {expiredItems.length > 0 && (
              <>
                <SectionHeader title="已过期" count={expiredItems.length} color="#94A3B8" />
                {expiredItems.map((item, idx) =>
                  item.type === 'dada' ? (
                    <CompletedDadaCompact
                      key={item.id}
                      item={item}
                      index={idx}
                      isExpired={true}
                      onViewDetail={(id, type) => onViewDetail?.(id, type)}
                    />
                  ) : (
                    <CompletedActivityCard
                      key={item.id}
                      item={item}
                      index={idx}
                      isExpired={true}
                      onViewDetail={(id, type) => onViewDetail?.(id, type)}
                    />
                  )
                )}
              </>
            )}

            {/* 加载更多状态 */}
            {loadMoreState.current === 'loading' && (
              <div className="flex items-center justify-center py-4">
                <Loader2 size={18} className="animate-spin text-[#B39EEB]" />
                <span className="ml-2 text-sm text-white/40">加载中...</span>
              </div>
            )}
            {loadMoreState.current === 'done' && (
              <div className="flex items-center justify-center py-4">
                <div className="flex items-center gap-2 text-white/25">
                  <div className="w-6 h-px bg-white/15" />
                  <span className="text-xs">没有更多了</span>
                  <div className="w-6 h-px bg-white/15" />
                </div>
              </div>
            )}
          </div>
        );
      }

      default:
        return null;
    }
  };

  /* ---------- 主渲染 ---------- */

  return (
    <div className="min-h-screen bg-[#1E1B38] text-white flex flex-col">
      {/* ==================== 顶部导航栏 ==================== */}
      <header className="sticky top-0 z-30 flex shrink-0 items-center gap-3 border-b border-white/[0.08] bg-[#1E1B38]/92 px-4 py-3 backdrop-blur-md">
        <button
          type="button"
          onClick={onBack}
          className="rounded-full p-1.5 text-white/80 hover:bg-white/10 hover:text-white active:scale-95 transition-all"
          aria-label="返回"
        >
          <ArrowLeft size={22} />
        </button>
        <h1 className="text-lg font-semibold tracking-wide">相关记录</h1>
      </header>

      {/* ==================== 三Tab导航区 ==================== */}
      <nav
        className="sticky top-[52px] z-20 shrink-0 border-b border-white/[0.06] bg-[#1E1B38]/92 backdrop-blur-md"
        role="tablist"
      >
        <div className="relative flex">
          {/* Tab 按钮 */}
          {tabs.map((tab) => (
            <button
              key={tab.key}
              role="tab"
              aria-selected={activeTab === tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`
                relative flex-1 flex items-center justify-center gap-1.5
                text-sm font-medium transition-colors duration-200
                ${activeTab === tab.key ? 'text-[#B39EEB]' : 'text-white/45 hover:text-white/65'}
              `}
              style={{ height: 44 }}
            >
              {TAB_CONFIG[tab.key].label}
              {/* 数字角标（仅待赴约） */}
              {tab.badge !== undefined && tab.badge > 0 && (
                <span
                  className={`
                    inline-flex items-center justify-center min-w-[18px] h-[18px] px-1
                    rounded-full text-[10px] font-bold leading-none
                    ${activeTab === tab.key
                      ? 'bg-[#B39EEB] text-white'
                      : 'bg-white/15 text-white/60'
                    }
                  `}
                >
                  {tab.badge > 99 ? '99+' : tab.badge}
                </span>
              )}
            </button>
          ))}

          {/* 下划线滑动指示器 - 200ms ease-in-out */}
          {!reducedMotion && (
            <motion.div
              className="absolute bottom-0 h-[2px] rounded-full"
              style={{ background: `linear-gradient(90deg, ${THEME_PRIMARY}, ${THEME_SECONDARY})` }}
              animate={{
                width: `${100 / tabs.length}%`,
                left: `${(activeTabIndex / tabs.length) * 100}%`,
              }}
              transition={{ duration: 0.2, ease: 'easeInOut' }}
            />
          )}
          {/* 减少动画模式下的静态下划线 */}
          {reducedMotion && (
            <div
              className="absolute bottom-0 h-[2px] rounded-full"
              style={{
                background: `linear-gradient(90deg, ${THEME_PRIMARY}, ${THEME_SECONDARY})`,
                width: `${100 / tabs.length}%`,
                left: `${(activeTabIndex / tabs.length) * 100}%`,
              }}
            />
          )}
        </div>
      </nav>

      {/* ==================== 内容滚动区域 ==================== */}
      <main className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: reducedMotion ? 0 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: reducedMotion ? 0 : -20 }}
            transition={{ duration: reducedMotion ? 0.15 : 0.25, ease: 'easeOut' }}
          >
            <div
              ref={scrollContainerRef}
              className="h-full overflow-y-auto overscroll-contain"
              style={{
                WebkitOverflowScrolling: 'touch',
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
              }}
            >
              {/* 下拉刷新指示器 */}
              <PullToRefreshIndicator isRefreshing={isRefreshing} onRefresh={handleRefresh} />

              {/* Tab内容 */}
              {renderTabContent()}
            </div>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* ========== 全局CSS动画样式（骨架屏shimmer）========== */}
      <style>{`
        @keyframes shimmer {
          0% { opacity: 0.4; }
          50% { opacity: 0.8; }
          100% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}

/* ================================================================== */
/*  子组件：下拉刷新指示器                                            */
/* ================================================================== */

interface PullToRefreshIndicatorProps {
  isRefreshing: boolean;
  onRefresh: () => void;
}

function PullToRefreshIndicator({
  isRefreshing,
  onRefresh,
}: PullToRefreshIndicatorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const startY = useRef<number>(0);
  const currentY = useRef<number>(0);
  const pulling = useRef<boolean>(false);
  const shouldRefresh = useRef<boolean>(false);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent | React.MouseEvent) => {
      if (containerRef.current?.scrollTop === 0 || !containerRef.current) {
        pulling.current = true;
        startY.current = 'touches' in e ? e.touches[0].clientY : e.clientY;
        currentY.current = startY.current;
      }
    },
    []
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent | React.MouseEvent) => {
      if (!pulling.current) return;
      currentY.current = 'touches' in e ? e.touches[0].clientY : e.clientY;
      const diff = currentY.current - startY.current;
      const clampedDiff = Math.min(diff * 0.45, 80);
      if (containerRef.current) {
        containerRef.current.style.transform = `translateY(${clampedDiff}px)`;
      }
      if (clampedDiff > 60) {
        shouldRefresh.current = true;
      } else {
        shouldRefresh.current = false;
      }
    },
    []
  );

  const handleTouchEnd = useCallback(() => {
    if (!pulling.current) return;
    pulling.current = false;
    if (shouldRefresh.current && !isRefreshing) {
      onRefresh();
    }
    shouldRefresh.current = false;
    if (containerRef.current) {
      containerRef.current.style.transition = 'transform 0.25s ease-out';
      containerRef.current.style.transform = 'translateY(0)';
      setTimeout(() => {
        if (containerRef.current) {
          containerRef.current.style.transition = '';
        }
      }, 250);
    }
  }, [isRefreshing, onRefresh]);

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleTouchStart}
      onMouseMove={handleTouchMove}
      onMouseUp={handleTouchEnd}
      onMouseLeave={handleTouchEnd}
      className="relative"
    >
      <AnimatePresence>
        {(isRefreshing || currentY.current > startY.current) && (
          <motion.div
            className="flex items-center justify-center py-3"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Loader2
              size={18}
              className={`text-[#B39EEB] ${isRefreshing ? 'animate-spin' : ''}`}
            />
            <span className="ml-2 text-sm text-white/50">
              {isRefreshing ? '正在刷新...' : '下拉刷新'}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
