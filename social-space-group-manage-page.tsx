'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ChevronRight,
  UserPlus,
  Megaphone,
  ClipboardList,
  Trash2,
  AlertTriangle,
  Clock,
  Crown,
  Shield,
  User,
  X,
  UserPlus as AddFriendIcon,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
export interface GroupManagePageProps {
  onBack?: () => void;
  groupData?: {
    id: string;
    name: string; // 群名称
    avatar?: string; // 群头像
    isTemp: boolean; // 是否临时群
    dismissAt: Date; // 预计解散时间
    type: 'dada' | 'activity'; // 群类型
    memberCount: number; // 成员数量
  };
  members?: Array<{
    id: string;
    nickname: string;
    avatar?: string;
    role: 'owner' | 'admin' | 'member';
    joinTime: Date;
  }>;
  currentUserId: string; // 当前用户ID
  currentUserRole: 'owner' | 'admin' | 'member'; // 当前用户角色

  // 回调函数
  onAddMember?: () => void; // 添加成员
  onEditAnnouncement?: () => void; // 编辑公告
  onEditRules?: () => void; // 编辑规则
  onDismissGroup?: () => void; // 解散群聊
  onViewMemberProfile?: (userId: string) => void; // 查看成员资料
  onSetAdmin?: (userId: string) => void; // 设置管理员
  onRemoveMember?: (userId: string) => void; // 移除成员
  onAddFriend?: () => void; // 添加好友
}

/* ------------------------------------------------------------------ */
/*  Mock 数据                                                          */
/* ------------------------------------------------------------------ */
const mockGroupData = {
  id: 'group-001',
  name: '周末户外徒步-群聊',
  avatar: '',
  isTemp: true,
  dismissAt: new Date(Date.now() + 1.5 * 60 * 60 * 1000), // 1.5小时后解散（用于测试倒计时横幅）
  type: 'activity' as const,
  memberCount: 8,
};

const mockMembers: Array<{
  id: string;
  nickname: string;
  avatar?: string;
  role: 'owner' | 'admin' | 'member';
  joinTime: Date;
}> = [
  {
    id: 'user-001',
    nickname: '户外达人小王',
    avatar: '',
    role: 'owner',
    joinTime: new Date('2026-04-10T10:00:00'),
  },
  {
    id: 'user-002',
    nickname: '徒步爱好者小李',
    avatar: '',
    role: 'admin',
    joinTime: new Date('2026-04-10T11:30:00'),
  },
  {
    id: 'user-003',
    nickname: '自然探索者',
    avatar: '',
    role: 'member',
    joinTime: new Date('2026-04-11T09:15:00'),
  },
  {
    id: 'user-004',
    nickname: '山间行者',
    avatar: '',
    role: 'member',
    joinTime: new Date('2026-04-11T14:20:00'),
  },
  {
    id: 'user-005',
    nickname: '风景摄影师',
    avatar: '',
    role: 'member',
    joinTime: new Date('2026-04-12T08:45:00'),
  },
  {
    id: 'user-006',
    nickname: '背包客阿杰',
    avatar: '',
    role: 'member',
    joinTime: new Date('2026-04-12T16:00:00'),
  },
  {
    id: 'user-007',
    nickname: '晨跑爱好者',
    avatar: '',
    role: 'member',
    joinTime: new Date('2026-04-13T07:30:00'),
  },
  {
    id: 'user-008',
    nickname: '新手小白',
    avatar: '',
    role: 'member',
    joinTime: new Date('2026-04-14T12:00:00'),
  },
];

/* ------------------------------------------------------------------ */
/*  工具函数：格式化时间                                               */
/* ------------------------------------------------------------------ */
function formatJoinTime(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${month}-${day} ${hours}:${minutes}`;
}

function formatDismissTime(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

function getTimeUntilDismiss(dismissAt: Date): { hours: number; minutes: number; totalMinutes: number } {
  const now = new Date();
  const diff = dismissAt.getTime() - now.getTime();
  const totalMinutes = Math.max(0, Math.floor(diff / (1000 * 60)));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return { hours, minutes, totalMinutes };
}

/* ------------------------------------------------------------------ */
/*  二次确认弹窗（解散群聊）                                           */
/* ------------------------------------------------------------------ */
function DismissConfirmModal({
  open,
  onClose,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="mx-4 w-full max-w-sm rounded-2xl bg-[#2A2647] p-6 shadow-2xl"
        >
          {/* 标题 */}
          <div className="mb-4 flex items-center justify-center gap-2">
            <AlertTriangle size={22} className="text-red-400" />
            <h3 className="text-lg font-semibold text-white">解散群聊</h3>
          </div>

          {/* 确认文字 */}
          <p className="mb-6 text-center text-base text-white/80">
            确定解散群聊吗？所有成员将退出
          </p>

          {/* 按钮 */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-white/15 py-2.5 text-sm font-medium text-white/70 hover:bg-white/5 active:scale-[0.98] transition-all"
            >
              取消
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className="flex-1 rounded-xl bg-red-500/90 py-2.5 text-sm font-semibold text-white shadow-lg shadow-red-500/20 hover:bg-red-500 active:scale-[0.98] transition-all"
            >
              确认解散
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  长按弹出菜单                                                       */
/* ------------------------------------------------------------------ */
interface LongPressMenuProps {
  open: boolean;
  memberNickname: string;
  memberRole: 'owner' | 'admin' | 'member';
  currentUserRole: 'owner' | 'admin' | 'member';
  onClose: () => void;
  onViewProfile: () => void;
  onSetAdmin: () => void;
  onRemoveMember: () => void;
}

function LongPressMenu({
  open,
  memberNickname,
  memberRole,
  currentUserRole,
  onClose,
  onViewProfile,
  onSetAdmin,
  onRemoveMember,
}: LongPressMenuProps) {
  if (!open) return null;

  const isAdminOrOwner = currentUserRole === 'owner' || currentUserRole === 'admin';

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* 蒙层 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/40"
            onClick={onClose}
          />

          {/* 菜单面板 */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }} // ease-decelerate
            className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl bg-[#2A2647] p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]"
          >
            {/* 标题 */}
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-white/50">操作：{memberNickname}</p>
              <button
                onClick={onClose}
                className="rounded-full p-1 hover:bg-white/10 transition-colors"
              >
                <X size={18} className="text-white/50" />
              </button>
            </div>

            {/* 操作列表 */}
            <div className="space-y-1">
              {/* 查看资料 */}
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  onViewProfile();
                  onClose();
                }}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-left text-white hover:bg-white/5 active:bg-white/8 transition-colors"
              >
                <User size={20} />
                <span>查看资料</span>
              </motion.button>

              {/* 设为管理员 - 仅群主可见，且不能对群主和管理员操作 */}
              {currentUserRole === 'owner' && memberRole === 'member' && (
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    onSetAdmin();
                    onClose();
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-left text-blue-400 hover:bg-blue-500/8 active:bg-blue-500/12 transition-colors"
                >
                  <Shield size={20} />
                  <span>设为管理员</span>
                </motion.button>
              )}

              {/* 移除成员 - 不能移除自己、群主 */}
              {isAdminOrOwner && memberRole !== 'owner' && (
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    onRemoveMember();
                    onClose();
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-left text-red-400 hover:bg-red-500/8 active:bg-red-500/12 transition-colors"
                >
                  <Trash2 size={20} />
                  <span>移除成员</span>
                </motion.button>
              )}
            </div>

            {/* 取消按钮 */}
            <button
              onClick={onClose}
              className="mt-3 w-full rounded-xl border border-white/10 py-3 text-sm font-medium text-white/70 hover:bg-white/5 active:scale-[0.98] transition-all"
            >
              取消
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  成员列表项                                                         */
/* ------------------------------------------------------------------ */
interface MemberItemProps {
  member: {
    id: string;
    nickname: string;
    avatar?: string;
    role: 'owner' | 'admin' | 'member';
    joinTime: Date;
  };
  currentUserId: string;
  currentUserRole: 'owner' | 'admin' | 'member';
  onLongPress: (memberId: string, memberNickname: string, memberRole: 'owner' | 'admin' | 'member') => void;
}

function MemberItem({ member, currentUserId, currentUserRole, onLongPress }: MemberItemProps) {
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isPressed, setIsPressed] = useState(false);

  const handleTouchStart = () => {
    setIsPressed(true);
    longPressTimer.current = setTimeout(() => {
      onLongPress(member.id, member.nickname, member.role);
      setIsPressed(false);
    }, 500); // 500ms 触发长按
  };

  const handleTouchEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
    setIsPressed(false);
  };

  // 渲染角色标签
  const renderRoleBadge = () => {
    switch (member.role) {
      case 'owner':
        return (
          <span className="inline-flex items-center gap-0.5 text-xs font-medium text-yellow-400">
            <Crown size={12} />
            群主
          </span>
        );
      case 'admin':
        return (
          <span className="inline-flex items-center gap-0.5 text-xs font-medium text-blue-400">
            <Shield size={12} />
            管理员
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <motion.div
      whileTap={{ scale: isPressed ? 0.98 : 1 }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleTouchStart}
      onMouseUp={handleTouchEnd}
      onMouseLeave={handleTouchEnd}
      className={`flex items-center gap-3 rounded-xl px-4 py-3 transition-colors ${
        member.role !== 'owner' && member.id !== currentUserId && (currentUserRole === 'owner' || currentUserRole === 'admin')
          ? 'active:bg-white/5 cursor-pointer'
          : ''
      }`}
    >
      {/* 头像 */}
      <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] flex items-center justify-center">
        {member.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={member.avatar} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="text-sm font-bold text-white">{member.nickname[0]}</span>
        )}
      </div>

      {/* 信息区 */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-white">{member.nickname}</span>
          {renderRoleBadge()}
        </div>
        <p className="mt-0.5 text-xs text-white/40">
          加入时间: {formatJoinTime(member.joinTime)}
        </p>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  管理操作项                                                         */
/* ------------------------------------------------------------------ */
interface ManageActionItemProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
  showChevron?: boolean;
}

function ManageActionItem({
  icon,
  label,
  onClick,
  danger = false,
  showChevron = true,
}: ManageActionItemProps) {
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
      {showChevron && (
        <ChevronRight
          size={18}
          className={danger ? 'text-red-400/50' : 'text-white/30'}
        />
      )}
    </motion.button>
  );
}

/* ------------------------------------------------------------------ */
/*  解散倒计时横幅                                                     */
/* ------------------------------------------------------------------ */
interface DismissBannerProps {
  dismissAt: Date;
  visible: boolean;
  onDismiss: () => void;
  onAddFriend: () => void;
}

function DismissBanner({
  dismissAt,
  visible,
  onDismiss,
  onAddFriend,
}: DismissBannerProps) {
  const timeLeft = getTimeUntilDismiss(dismissAt);
  const isUrgent = timeLeft.totalMinutes <= 10; // 第三级提醒：<10分钟

  let timeText = '';
  if (timeLeft.hours > 0 && timeLeft.minutes > 0) {
    timeText = `${timeLeft.hours}小时${timeLeft.minutes}分`;
  } else if (timeLeft.hours > 0) {
    timeText = `${timeLeft.hours}小时`;
  } else if (timeLeft.totalMinutes > 0) {
    timeText = `${timeLeft.minutes}分钟`;
  } else {
    timeText = '即将';
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: '-100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }} // ease-decelerate
          style={
            isUrgent
              ? {
                  animation: 'pulse-opacity 1s ease-in-out infinite',
                }
              : undefined
          }
          className="fixed top-0 left-0 right-0 z-[60] bg-gradient-to-r from-[#FF4444] to-[#CC0000] px-4 py-3 shadow-lg"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle size={18} className="shrink-0 text-white" />
              <span className="text-sm font-medium text-white">
                群聊将在{timeText}后自动解散
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={onAddFriend}
                className="rounded-lg bg-white/20 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/30 active:scale-95 transition-all"
              >
                添加好友
              </button>
              <button
                onClick={onDismiss}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-white/80 hover:text-white active:scale-95 transition-all"
              >
                忽略
              </button>
            </div>
          </div>

          {/* 内联闪烁动画样式 */}
          <style>{`
            @keyframes pulse-opacity {
              0%, 100% { opacity: 1; }
              50% { opacity: 0.6; }
            }
          `}</style>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  主组件                                                             */
/* ------------------------------------------------------------------ */
export default function SocialSpaceGroupManagePage({
  onBack,
  groupData = mockGroupData,
  members = mockMembers,
  currentUserId = 'user-001', // 默认当前用户是群主
  currentUserRole = 'owner', // 默认当前用户角色是群主
  onAddMember,
  onEditAnnouncement,
  onEditRules,
  onDismissGroup,
  onViewMemberProfile,
  onSetAdmin,
  onRemoveMember,
  onAddFriend,
}: GroupManagePageProps) {
  /* ---------- 状态 ---------- */
  const [showDismissModal, setShowDismissModal] = useState(false);
  const [longPressMenuState, setLongPressMenuState] = useState<{
    open: boolean;
    memberId: string;
    memberNickname: string;
    memberRole: 'owner' | 'admin' | 'member';
  }>({
    open: false,
    memberId: '',
    memberNickname: '',
    memberRole: 'member',
  });
  const [showDismissBanner, setShowDismissBanner] = useState(false);

  /* ---------- 计算是否显示倒计时横幅 ---------- */
  useEffect(() => {
    const checkDismissBanner = () => {
      const timeLeft = getTimeUntilDismiss(groupData.dismissAt);
      // 距解散时间 < 2小时 时显示
      if (timeLeft.totalMinutes > 0 && timeLeft.totalMinutes < 120) {
        setShowDismissBanner(true);
      } else {
        setShowDismissBanner(false);
      }
    };

    checkDismissBanner();

    // 每30秒检查一次
    const interval = setInterval(checkDismissBanner, 30000);
    return () => clearInterval(interval);
  }, [groupData.dismissAt]);

  /* ---------- 自动收起倒计时横幅（5秒后） ---------- */
  useEffect(() => {
    if (!showDismissBanner) return;

    const timer = setTimeout(() => {
      setShowDismissBanner(false);
    }, 5000); // 停留5秒后自动收起

    return () => clearTimeout(timer);
  }, [showDismissBanner]);

  /* ---------- 长按处理 ---------- */
  const handleLongPress = useCallback(
    (memberId: string, memberNickname: string, memberRole: 'owner' | 'admin' | 'member') => {
      setLongPressMenuState({
        open: true,
        memberId,
        memberNickname,
        memberRole,
      });
    },
    []
  );

  /* ---------- 关闭长按菜单 ---------- */
  const closeLongPressMenu = useCallback(() => {
    setLongPressMenuState((prev) => ({ ...prev, open: false }));
  }, []);

  /* ---------- 判断是否显示管理操作区 ---------- */
  const canManage = currentUserRole === 'owner' || currentUserRole === 'admin';

  /* ---------- 判断是否显示"添加成员"选项 ---------- */
  const canAddMember = groupData.type === 'activity'; // 仅活动群聊支持

  return (
    <div className="relative min-h-screen bg-[#1E1B38] text-white">
      <AnimatePresence mode="wait">
        <motion.div
          key="group-manage-page"
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -60 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
        >
          {/* ========== 解散倒计时横幅（固定顶部） ========== */}
          <DismissBanner
            dismissAt={groupData.dismissAt}
            visible={showDismissBanner}
            onDismiss={() => setShowDismissBanner(false)}
            onAddFriend={() => onAddFriend?.()}
          />

          {/* ========== 顶部导航栏 ========== */}
          <header
            className={`sticky top-0 z-20 flex items-center gap-3 border-b border-white/10 bg-[#1E1B38]/90 px-4 py-3 backdrop-blur-md ${
              showDismissBanner ? 'pt-14' : ''
            }`}
          >
            <button
              type="button"
              onClick={onBack}
              className="rounded-full p-1.5 hover:bg-white/10 active:scale-95 transition-colors"
            >
              <ArrowLeft size={22} />
            </button>
            <h1 className="text-lg font-semibold">群聊管理</h1>
          </header>

          {/* ========== 内容区域 ========== */}
          <main className="space-y-4 p-4 pb-[calc(1rem+34pt)]">
            {/* ---- 群聊信息卡片 ---- */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 }}
              className="overflow-hidden rounded-2xl bg-white/[0.07] backdrop-blur-sm p-4"
            >
              <div className="flex items-center gap-4">
                {/* 群头像 */}
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-[#B39EEB]/30 to-[#F1A7C5]/30 flex items-center justify-center">
                  {groupData.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={groupData.avatar}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-2xl font-bold text-white/60">
                      {groupData.name[0]}
                    </span>
                  )}
                </div>

                {/* 群信息 */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="truncate text-lg font-semibold text-white">
                      {groupData.name}
                    </h2>
                    {groupData.isTemp && (
                      <span className="shrink-0 rounded-md bg-white/10 px-2 py-0.5 text-xs text-white/50">
                        [临时群聊]
                      </span>
                    )}
                  </div>
                  {groupData.isTemp && (
                    <div className="mt-1.5 flex items-center gap-1.5 text-xs text-white/40">
                      <Clock size={13} />
                      <span>预计解散: {formatDismissTime(groupData.dismissAt)}</span>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>

            {/* ---- 群成员列表区域 ---- */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 }}
              className="overflow-hidden rounded-2xl bg-white/[0.07] backdrop-blur-sm"
            >
              {/* 标题 */}
              <div className="border-b border-white/[0.06] px-4 py-3">
                <h3 className="text-sm font-medium text-white/80">
                  群成员 ({members.length}人)
                </h3>
              </div>

              {/* 成员列表 */}
              <div className="divide-y divide-white/[0.04]">
                {members.map((member, index) => (
                  <motion.div
                    key={member.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.16 + index * 0.04 }}
                  >
                    <MemberItem
                      member={member}
                      currentUserId={currentUserId}
                      currentUserRole={currentUserRole}
                      onLongPress={handleLongPress}
                    />
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* ---- 分隔线 ---- */}
            <div className="h-px bg-white/[0.06]" />

            {/* ---- 管理操作区（仅创建者/管理员可见） ---- */}
            {canManage && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="space-y-2"
              >
                <h3 className="px-1 text-sm font-medium text-white/60">管理操作</h3>

                <div className="overflow-hidden rounded-2xl bg-white/[0.07] backdrop-blur-sm divide-y divide-white/[0.06]">
                  {/* 添加成员 - 仅活动群聊显示 */}
                  {canAddMember && (
                    <ManageActionItem
                      icon={<UserPlus size={20} />}
                      label="添加成员"
                      onClick={() => onAddMember?.()}
                    />
                  )}

                  {/* 群公告 */}
                  <ManageActionItem
                    icon={<Megaphone size={20} />}
                    label="群公告"
                    onClick={() => onEditAnnouncement?.()}
                  />

                  {/* 群规则 */}
                  <ManageActionItem
                    icon={<ClipboardList size={20} />}
                    label="群规则"
                    onClick={() => onEditRules?.()}
                  />

                  {/* 解散群聊 */}
                  <ManageActionItem
                    icon={<Trash2 size={20} />}
                    label="解散群聊"
                    onClick={() => setShowDismissModal(true)}
                    danger
                  />
                </div>
              </motion.div>
            )}
          </main>
        </motion.div>
      </AnimatePresence>

      {/* ========== 长按操作菜单 ========== */}
      <LongPressMenu
        open={longPressMenuState.open}
        memberNickname={longPressMenuState.memberNickname}
        memberRole={longPressMenuState.memberRole}
        currentUserRole={currentUserRole}
        onClose={closeLongPressMenu}
        onViewProfile={() =>
          onViewMemberProfile?.(longPressMenuState.memberId)
        }
        onSetAdmin={() => onSetAdmin?.(longPressMenuState.memberId)}
        onRemoveMember={() => onRemoveMember?.(longPressMenuState.memberId)}
      />

      {/* ========== 解散确认弹窗 ========== */}
      <DismissConfirmModal
        open={showDismissModal}
        onClose={() => setShowDismissModal(false)}
        onConfirm={() => onDismissGroup?.()}
      />
    </div>
  );
}
