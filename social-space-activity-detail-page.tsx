"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  MoreHorizontal,
  Calendar,
  MapPin,
  Users,
  MessageCircle,
  CheckCircle2,
  Clock,
  X,
} from "lucide-react";
import NotePanel from "./components/NotePanel";
import { getAvatarUrl } from "./avatar-data";

// ============ 接口定义 ============

/**
 * 完整版活动详情页 Props 接口
 * 符合 M08 文档 V3.0 规范
 */
interface ActivityDetailFullProps {
  onBack?: () => void;
  activityData?: {
    id: string;
    name: string;
    type: 'dada' | 'activity';
    category?: string;           // 活动类型（户外运动/吃饭等）
    coverImage?: string;         // 封面图URL
    startTime: Date;
    endTime: Date;
    location: {
      address: string;
      latitude: number;
      longitude: number;
    };
    description: string;         // 活动介绍
    maxParticipants: number;     // 最大参与人数
    creatorId: string;           // 创建者ID
    isCreator: boolean;          // 当前用户是否是创建者
    isParticipant: boolean;       // 当前用户是否是参与者
    status: string;               // 活动状态（CREATED/ONGOING等）
  };
  participants?: Array<{
    id: string;
    nickname: string;
    avatar?: string;
    hasCheckedIn: boolean;        // 是否已打卡
    joinTime?: Date;             // 加入时间
    role?: 'creator' | 'participant';
  }>;

  // 回调函数
  onJoin?: () => void;            // 参与活动
  onManage?: () => void;          // 进入管理页
  onCancel?: () => void;          // 取消活动
  onEdit?: () => void;            // 编辑活动
  onCheckIn?: () => void;         // 去打卡
  onOpenGroupChat?: () => void;   // 打开群聊
  onViewParticipants?: () => void;// 查看参与者列表
  onShare?: () => void;           // 分享
  onCollect?: () => void;         // 收藏
  onSendNote?: (userId: string) => void;  // 传纸条给用户
}

// ============ Mock 数据 ============

const mockActivityData: ActivityDetailFullProps['activityData'] = {
  id: 'act_001',
  name: '周末户外徒步',
  type: 'activity',
  category: '户外运动',
  coverImage: '.figma/image/screenshot_2055_2.png',
  startTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2天后
  endTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000),
  location: {
    address: '北京市海淀区香山公园北门',
    latitude: 39.9948,
    longitude: 116.2093,
  },
  description:
    '周末一起去香山徒步，欣赏红叶，全程约10公里。\n\n适合有一定徒步经验的朋友，请穿舒适的运动鞋，带好水和零食。\n\n我们将在上午9点在香山公园北门集合，预计下午5点结束。途中会安排休息和拍照时间。',
  maxParticipants: 8,
  creatorId: 'user_001',
  isCreator: false,
  isParticipant: true,
  status: 'CREATED',
};

const mockParticipants: ActivityDetailFullProps['participants'] = [
  {
    id: 'user_001',
    nickname: '小明',
    avatar: '.figma/image/04a3a7e6-cc24-4afd-a527-6a4ecadf26eb.png',
    hasCheckedIn: false,
    joinTime: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    role: 'creator',
  },
  {
    id: 'user_002',
    nickname: '小红',
    avatar: '.figma/image/091a1ca8-ceb7-4e72-a951-fb10cc1faf3b.png',
    hasCheckedIn: true,
    joinTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    role: 'participant',
  },
  {
    id: 'user_003',
    nickname: '阿杰',
    avatar: '.figma/image/1b64165a-ad0d-4f8a-a85c-e688fd445098.png',
    hasCheckedIn: false,
    joinTime: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    role: 'participant',
  },
  {
    id: 'user_004',
    nickname: '小美',
    avatar: '.figma/image/2c700058-26d2-4de6-8132-990550fa1131.png',
    hasCheckedIn: false,
    joinTime: new Date(Date.now() - 12 * 60 * 60 * 1000),
    role: 'participant',
  },
  {
    id: 'user_005',
    nickname: '大强',
    avatar: '.figma/image/53f40e22-b587-4156-b17a-7c9a23062dbe.png',
    hasCheckedIn: true,
    joinTime: new Date(Date.now() - 6 * 60 * 60 * 1000),
    role: 'participant',
  },
  {
    id: 'user_006',
    nickname: '小李',
    avatar: '.figma/image/7594ab68-2fab-4482-9c56-ed5f212e6db7.png',
    hasCheckedIn: false,
    joinTime: new Date(Date.now() - 3 * 60 * 60 * 1000),
    role: 'participant',
  },
  {
    id: 'user_007',
    nickname: '阿花',
    avatar: '.figma/image/7be9e803-488f-4d59-a951-e074a4ac0194.png',
    hasCheckedIn: false,
    joinTime: new Date(Date.now() - 2 * 60 * 60 * 1000),
    role: 'participant',
  },
  {
    id: 'user_008',
    nickname: '老王',
    avatar: '.figma/image/84770f77-39e7-4b74-8b56-6acb912302b2.png',
    hasCheckedIn: false,
    joinTime: new Date(Date.now() - 1 * 60 * 60 * 1000),
    role: 'participant',
  },
];

// ============ 工具函数 ============

/** 格式化日期时间为完整字符串 */
const formatDateTimeRange = (start: Date, end: Date): string => {
  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const formatTime = (date: Date) => {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  return `${formatDate(start)} ${formatTime(start)} ~ ${formatTime(end)}`;
};

/** 格式化加入时间 */
const formatJoinTime = (date?: Date): string | null => {
  if (!date) return null;

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffDays > 0) return `${diffDays}天前加入`;
  if (diffHours > 0) return `${diffHours}小时前加入`;
  return '刚刚加入';
};

// ============ 子组件 ============

/**
 * 用户头像组件
 * 支持图片加载失败时显示首字母
 */
function UserAvatar({
  src,
  name,
  size = 32,
  className = '',
}: {
  src?: string;
  name: string;
  size?: number;
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);

  if (!src || imgError) {
    return (
      <div
        className={`flex items-center justify-center rounded-full bg-gradient-to-br from-[#B39EEB]/40 to-[#F1A7C5]/40 text-white font-medium ${className}`}
        style={{ width: size, height: size, fontSize: size * 0.4 }}
      >
        {name.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      className={`rounded-full object-cover ${className}`}
      style={{ width: size, height: size }}
      onError={() => setImgError(true)}
    />
  );
}

// ============ 主组件 ============
export default function SocialSpaceActivityDetailPage({
  onBack,
  activityData = mockActivityData,
  participants = mockParticipants,
  onManage,
  onCancel,
  onEdit,
  onCheckIn,
  onOpenGroupChat,
  onViewParticipants,
  onShare,
  onCollect,
}: ActivityDetailFullProps) {
  // ============ 状态管理 ============
  const [showMenu, setShowMenu] = useState(false);
  const [coverLoadFailed, setCoverLoadFailed] = useState(false);
  const bottomBarRef = useRef<HTMLDivElement>(null);
  const [showNotePanel, setShowNotePanel] = useState(false);
  const [noteTarget, setNoteTarget] = useState<{ userId: string; userName: string }>({ userId: '', userName: '' });

  // 重置封面加载状态
  useEffect(() => {
    setCoverLoadFailed(false);
  }, [activityData?.id]);

  // ============ 计算属性 ============
  const currentParticipantsCount = participants.length;
  const checkedInCount = participants.filter((p) => p.hasCheckedIn).length;

  /** 获取活动类型标签文本 */
  const getCategoryLabel = (): string => {
    const categoryMap: Record<string, string> = {
      outdoor_sports: '户外运动',
      culture_art: '文化艺术',
      food_party: '美食聚会',
      game_entertainment: '游戏娱乐',
      business: '商务交流',
    };
    return categoryMap[activityData.category || ''] || activityData.category || '其他';
  };

  // ============ 事件处理 ============
  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (typeof window !== 'undefined') {
      window.history.back();
    }
  };

  // 处理传纸条
  const handleSendNote = (userId: string, userName: string) => {
    setNoteTarget({ userId, userName });
    setShowNotePanel(true);
  };

  const handleNoteSend = (content: string) => {
    console.log('发送纸条:', content, '给:', noteTarget.userId);
    onSendNote?.(noteTarget.userId);
  };

  // ============ 底部操作栏渲染 ============
  const renderBottomActionBar = () => {
    if (activityData.isCreator) {
      // 创建者视角按钮
      return (
        <div className="flex items-center gap-3 px-4 py-3">
          {/* 群聊按钮 */}
          <button
            type="button"
            onClick={onOpenGroupChat}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 active:scale-[0.98]"
          >
            <MessageCircle size={16} />
            <span>群聊</span>
          </button>

          {/* 编辑活动按钮 */}
          <button
            type="button"
            onClick={onEdit}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-300 active:scale-[0.98]"
          >
            <span>编辑活动</span>
          </button>

          {/* 取消活动按钮 */}
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-red-600 active:scale-[0.98]"
          >
            <span>取消活动</span>
          </button>
        </div>
      );
    }

    // 参与者视角按钮
    return (
      <div className="flex items-center gap-3 px-4 py-3">
        {/* 群聊按钮 */}
        <button
          type="button"
          onClick={onOpenGroupChat}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 active:scale-[0.98]"
        >
          <MessageCircle size={16} />
          <span>群聊</span>
        </button>

        {/* 去打卡按钮（主题色渐变，全宽） */}
        <button
          type="button"
          onClick={onCheckIn}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] px-4 py-3 text-base font-semibold text-white shadow-lg shadow-[#B39EEB]/30 transition-all hover:opacity-90 active:scale-[0.98]"
        >
          <CheckCircle2 size={18} />
          <span>去打卡</span>
        </button>
      </div>
    );
  };

  // ============ 渲染 ============
  return (
    <>
      <div className="fixed inset-0 z-50 flex min-h-0 flex-col bg-[#1E1B38]">
        {/* 页面入场动画容器 */}
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          {/* ========== 1. 顶部导航栏 ========== */}
          <header className="flex shrink-0 items-center justify-between bg-[#1E1B38] px-4 py-3 pt-[max(0.75rem, env(safe-area-inset-top))] text-white">
            {/* 返回按钮 */}
            <button
              type="button"
              onClick={handleBack}
              className="flex items-center gap-1 text-white/90 transition-colors hover:text-white active:scale-95"
            >
              <ArrowLeft size={20} />
            </button>

            {/* 标题 */}
            <h1 className="text-lg font-semibold">活动详情</h1>

            {/* 更多按钮 */}
            <button
              type="button"
              onClick={() => setShowMenu(true)}
              className="p-2 text-white/90 hover:bg-white/10 rounded-full transition-colors active:scale-95"
            >
              <MoreHorizontal size={20} />
            </button>
          </header>

          {/* ========== 可滚动内容区域 ========== */}
          <div className="min-h-0 flex-1 overflow-y-auto pb-[calc(5rem+env(safe-area-inset-bottom))]">
            {/* ========== 2. 活动封面大图区域 ========== */}
            <div className="relative h-[200px] w-full overflow-hidden bg-gray-800">
              {activityData.coverImage && !coverLoadFailed ? (
                <>
                  <img
                    src={activityData.coverImage}
                    alt={activityData.name}
                    className="h-full w-full object-cover"
                    onError={() => setCoverLoadFailed(true)}
                  />
                  {/* 底部渐变遮罩 */}
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#1E1B38] to-transparent" />
                </>
              ) : (
                /* 无封面图时的默认展示 */
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#B39EEB]/40 via-[#9b7ec8]/30 to-[#F1A7C5]/40">
                  <Users size={64} className="text-white/40" />
                </div>
              )}
            </div>

            {/* ========== 3. 基本信息区 ========== */}
            <div className="space-y-3 px-4 pt-4">
              {/* 活动名称 */}
              <motion.h2
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="text-[15px] font-medium leading-snug text-white"
              >
                {activityData.name}
              </motion.h2>

              {/* 类型标签组 */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="flex flex-wrap items-center gap-2"
              >
                {/* [活动] 标签 - 绿色背景 #4CAF50 */}
                <span className="inline-flex items-center rounded-md bg-[#4CAF50] px-2.5 py-1 text-xs font-medium text-white">
                  活动
                </span>

                {/* [活动类型] 标签 - 灰色背景 */}
                <span className="inline-flex items-center rounded-md bg-white/15 px-2.5 py-1 text-xs font-medium text-white/80">
                  {getCategoryLabel()}
                </span>
              </motion.div>

              {/* 时间信息 */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="flex items-start gap-2.5"
              >
                <Calendar size={16} className="mt-0.5 shrink-0 text-white/60" />
                <span className="text-sm leading-relaxed text-white/80">
                  {formatDateTimeRange(activityData.startTime, activityData.endTime)}
                </span>
              </motion.div>

              {/* 地址信息 */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex items-start gap-2.5"
              >
                <MapPin size={16} className="mt-0.5 shrink-0 text-white/60" />
                <span className="text-sm leading-relaxed text-white/80">
                  {activityData.location.address}
                </span>
              </motion.div>
            </div>

            {/* ========== 4. 参与人数区域 ========== */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="mt-6 px-4"
            >
              <div className="flex items-center gap-2 mb-3">
                <Users size={16} className="text-white/70" />
                <span className="text-sm font-medium text-white/90">参与人数</span>
              </div>

              {/* 头像列表（重叠显示） */}
              <div className="flex items-center">
                <div className="flex items-center">
                  {participants.slice(0, 5).map((participant, index) => (
                    <div
                      key={participant.id}
                      className="relative cursor-pointer hover:opacity-80 transition-opacity"
                      style={{ marginLeft: index > 0 ? '-10px' : '0' }}
                      onClick={() => window.location.href = `other-user-profile-preview.html?userId=${participant.id}`}
                    >
                      <UserAvatar
                        src={participant.avatar}
                        name={participant.nickname}
                        size={32}
                        className="border-2 border-[#1E1B38]"
                      />
                    </div>
                  ))}

                  {/* 超出5人时的计数提示 */}
                  {currentParticipantsCount > 5 && (
                    <div
                      className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#1E1B38] bg-white/15 text-xs font-medium text-white/90"
                      style={{ marginLeft: '-10px' }}
                    >
                      +{currentParticipantsCount - 5}
                    </div>
                  )}
                </div>

                {/* 人数统计文字 */}
                <span className="ml-3 text-sm text-white/70">
                  / 共{activityData.maxParticipants}人
                </span>
              </div>
            </motion.div>

            {/* ========== 5. 分隔线 ========== */}
            <div className="mx-4 my-6 h-px bg-white/10" />

            {/* ========== 6. 活动介绍区域 ========== */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="px-4 pb-4"
            >
              <h3 className="mb-3 text-sm font-semibold text-white/95">活动介绍</h3>
              <p className="whitespace-pre-line text-[14px] leading-relaxed text-white/80">
                {activityData.description}
              </p>
            </motion.div>

            {/* ========== 7. 分隔线 ========== */}
            <div className="mx-4 my-6 h-px bg-white/10" />

            {/* ========== 8. 参与人员列表区域 ========== */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="px-4 pb-8"
            >
              {/* 列表标题 */}
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white/95">
                  参与人员 ({currentParticipantsCount}人)
                </h3>
                {onViewParticipants && (
                  <button
                    type="button"
                    onClick={onViewParticipants}
                    className="text-xs text-[#B39EEB] hover:text-[#F1A7C5] transition-colors"
                  >
                    查看全部
                  </button>
                )}
              </div>

              {/* 参与者列表 */}
              <div className="space-y-3">
                {participants.map((participant) => (
                  <div
                    key={participant.id}
                    className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-3 backdrop-blur-sm"
                  >
                    {/* 用户头像 - 可点击跳转 */}
                    <div
                      className="cursor-pointer hover:opacity-80 transition-opacity"
                      onClick={() => window.location.href = `other-user-profile-preview.html?userId=${participant.id}`}
                    >
                      <UserAvatar
                        src={participant.avatar}
                        name={participant.nickname}
                        size={40}
                      />
                    </div>

                    {/* 用户信息 */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[14px] font-medium text-white truncate">
                          {participant.nickname}
                        </span>

                        {/* 角色标签 */}
                        {participant.role === 'creator' && (
                          <span className="shrink-0 rounded bg-[#B39EEB]/25 px-1.5 py-0.5 text-[10px] font-medium text-[#B39EEB]">
                            创建者
                          </span>
                        )}
                      </div>

                      {/* 加入时间（可选显示） */}
                      {participant.joinTime && (
                        <p className="mt-0.5 text-[12px] text-white/50">
                          {formatJoinTime(participant.joinTime)}
                        </p>
                      )}
                    </div>

                    {/* 打卡状态标签 */}
                    <div className="shrink-0">
                      {participant.hasCheckedIn ? (
                        /* 已打卡 - 绿色文字 */
                        <div className="flex items-center gap-1 text-green-400">
                          <CheckCircle2 size={14} />
                          <span className="text-xs font-medium">已打卡</span>
                        </div>
                      ) : (
                        /* 未打卡 - 橙色文字 */
                        <div className="flex items-center gap-1 text-orange-400">
                          <Clock size={14} />
                          <span className="text-xs font-medium">未打卡</span>
                        </div>
                      )}
                    </div>

                    {/* 传纸条按钮（非创建者可见） */}
                    {!activityData.isCreator && participant.id !== activityData.creatorId && (
                      <button
                        type="button"
                        onClick={() => handleSendNote(participant.id, participant.nickname)}
                        className="shrink-0 ml-2 flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#B39EEB]/40 text-[#B39EEB] text-xs font-medium hover:bg-[#B39EEB]/10 transition-colors"
                      >
                        <MessageCircle size={12} />
                        纸条
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* ========== 更多菜单弹窗 ========== */}
        <AnimatePresence>
          {showMenu && (
            <>
              {/* 遮罩层 */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 z-[120] bg-black/50"
                onClick={() => setShowMenu(false)}
              />

              {/* 菜单面板 */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="absolute bottom-24 right-4 z-[121] min-w-[150px] overflow-hidden rounded-2xl bg-[#2D2947] py-2 shadow-xl backdrop-blur-md"
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowMenu(false);
                    onShare?.();
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-white/90 transition-colors hover:bg-white/10"
                >
                  <span>分享活动</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowMenu(false);
                    onCollect?.();
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-white/90 transition-colors hover:bg-white/10"
                >
                  <span>收藏活动</span>
                </button>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      {/* ========== 9. 底部操作栏（Portal 到 body）========== */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={bottomBarRef}
            className="fixed bottom-0 left-0 right-0 z-[9999] border-t border-white/10 bg-[#1E1B38] pb-[max(0.75rem, env(safe-area-inset-bottom))] shadow-[0_-4px_24px_rgba(0,0,0,0.4)]"
            style={{
              maxWidth: 430,
              marginInline: 'auto',
              width: '100%',
            }}
          >
            {renderBottomActionBar()}
          </div>,
          document.body
        )}

      {/* ========== 传纸条面板 ========== */}
      <NotePanel
        visible={showNotePanel}
        onClose={() => setShowNotePanel(false)}
        targetUserId={noteTarget.userId}
        targetUserName={noteTarget.userName}
        onSend={handleNoteSend}
      />
    </>
  );
}
