'use client';

import React, { useState, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Search,
  Crown,
  Shield,
  User,
  UserPlus,
  Trash2,
  ShieldPlus,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
export type MemberRole = 'owner' | 'admin' | 'member';

export interface GroupMember {
  id: string;
  nickname: string;
  avatar?: string;
  role: MemberRole;
  joinTime: Date | string;
}

export interface GroupMembersPageProps {
  onBack?: () => void;
  groupId?: string;
  members?: GroupMember[];
  currentUserId?: string;
  currentUserRole?: MemberRole;
  onViewProfile?: (userId: string) => void;
  onSetAdmin?: (userId: string) => void;
  onRemoveMember?: (userId: string) => void;
  onAddMember?: () => void;
}

/* ------------------------------------------------------------------ */
/*  Mock data                                                          */
/* ------------------------------------------------------------------ */
const MOCK_MEMBERS: GroupMember[] = [
  { id: 'm1', nickname: '群主大人', role: 'owner', joinTime: '2026-01-01' },
  { id: 'm2', nickname: '管理员小王', role: 'admin', joinTime: '2026-02-15' },
  { id: 'm3', nickname: '小明', role: 'member', joinTime: '2026-03-10' },
  { id: 'm4', nickname: '小红', role: 'member', joinTime: '2026-03-12' },
  { id: 'm5', nickname: '小华', role: 'member', joinTime: '2026-03-20' },
  { id: 'm6', nickname: '小李', role: 'member', joinTime: '2026-04-01' },
  { id: 'm7', nickname: '阿强', role: 'member', joinTime: '2026-04-05' },
  { id: 'm8', nickname: '美美', role: 'member', joinTime: '2026-04-10' },
];

/* ------------------------------------------------------------------ */
/*  Remove confirm modal                                              */
/* ------------------------------------------------------------------ */
interface RemoveConfirmModalProps {
  open: boolean;
  member: GroupMember | null;
  onClose: () => void;
  onConfirm: () => void;
}

function RemoveConfirmModal({ open, member, onClose, onConfirm }: RemoveConfirmModalProps) {
  if (!open || !member) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/55"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.85 }}
          transition={{
            type: 'spring',
            stiffness: 350,
            damping: 25,
          }}
          className="mx-5 w-full max-w-sm overflow-hidden rounded-2xl bg-[#2A2647] shadow-2xl"
        >
          {/* 标题 */}
          <div className="px-6 pt-6 pb-2 text-center">
            <h3 className="text-lg font-semibold text-white">移除成员</h3>
          </div>

          {/* 被移除成员信息 */}
          <div className="flex flex-col items-center gap-3 px-6 py-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] text-xl font-bold text-white">
              {member.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={member.avatar}
                  alt=""
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                member.nickname[0]
              )}
            </div>
            <span className="text-base font-medium text-white">{member.nickname}</span>
          </div>

          {/* 提示文案 */}
          <div className="space-y-1 px-6 pb-2 text-center">
            <p className="text-sm text-white/80">
              确定将<span className="font-medium text-[#F1A7C5]">「{member.nickname}」</span>移出群聊？
            </p>
            <p className="text-xs text-white/40">
              移除后该成员将无法查看群聊消息。
            </p>
          </div>

          {/* 按钮 */}
          <div className="flex gap-3 px-6 pb-6 pt-3">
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
              确认移除
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  Long press action sheet (bottom menu)                             */
/* ------------------------------------------------------------------ */
interface ActionSheetProps {
  visible: boolean;
  member: GroupMember | null;
  isOwner: boolean;
  onClose: () => void;
  onViewProfile: (userId: string) => void;
  onSetAdmin: (userId: string) => void;
  onRemoveMember: (member: GroupMember) => void;
}

function ActionSheet({
  visible,
  member,
  isOwner,
  onClose,
  onViewProfile,
  onSetAdmin,
  onRemoveMember,
}: ActionSheetProps) {
  if (!visible || !member) return null;

  return (
    <AnimatePresence>
      {/* 蒙层 */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 bg-black/45"
        onClick={onClose}
      />

      {/* 底部面板 */}
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }} // ease-decelerate
        className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl bg-[#2A2647] pt-3 pb-[env(safe-area-inset-bottom)]"
        style={{ paddingBottom: 'max(16px, env(safe-area-inset-bottom))' }}
      >
        {/* 拖拽指示条 */}
        <div className="mb-2 flex justify-center">
          <div className="h-1 w-9 rounded-full bg-white/20" />
        </div>

        {/* 成员信息头部 */}
        <div className="flex items-center gap-3 px-5 pb-3 border-b border-white/[0.06]">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] text-sm font-bold text-white">
            {member.nickname[0]}
          </div>
          <span className="text-sm font-semibold text-white">{member.nickname}</span>
        </div>

        {/* 操作按钮列表 */}
        <div className="py-2">
          {/* 查看资料 */}
          <button
            type="button"
            onClick={() => {
              onViewProfile(member.id);
              onClose();
            }}
            className="flex w-full items-center gap-3 px-5 py-3.5 text-left hover:bg-white/[0.04] active:bg-white/[0.07] transition-colors"
          >
            <User size={18} className="text-white/60" />
            <span className="text-sm font-medium text-white">查看资料</span>
          </button>

          {/* 设为管理员（仅群主可见） */}
          {isOwner && member.role === 'member' && (
            <button
              type="button"
              onClick={() => {
                onSetAdmin(member.id);
                onClose();
              }}
              className="flex w-full items-center gap-3 px-5 py-3.5 text-left hover:bg-white/[0.04] active:bg-white/[0.07] transition-colors"
            >
              <ShieldPlus size={18} className="text-[#B39EEB]" />
              <span className="text-sm font-medium text-white">设为管理员</span>
            </button>
          )}

          {/* 分隔线（在移除前） */}
          {(isOwner || true) && (
            <div className="mx-5 my-1 h-px bg-white/[0.08]" />
          )}

          {/* 移除成员 */}
          <button
            type="button"
            onClick={() => {
              onRemoveMember(member);
              onClose();
            }}
            className="flex w-full items-center gap-3 px-5 py-3.5 text-left hover:bg-red-500/8 active:bg-red-500/12 transition-colors"
          >
            <Trash2 size={18} className="text-red-400" />
            <span className="text-sm font-medium text-red-400">移除成员</span>
          </button>
        </div>

        {/* 取消按钮 */}
        <div className="mx-4 mt-2 mb-1">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-white/[0.07] py-3 text-sm font-medium text-white/70 active:scale-[0.98] transition-all"
          >
            取消
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/*  Role badge component                                               */
/* ------------------------------------------------------------------ */
function RoleBadge({ role }: { role: MemberRole }) {
  if (role === 'owner') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-yellow-500/15 px-2 py-0.5 text-xs font-medium text-yellow-400">
        <Crown size={11} /> 群主
      </span>
    );
  }
  if (role === 'admin') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2 py-0.5 text-xs font-medium text-blue-400">
        <Shield size={11} /> 管理员
      </span>
    );
  }
  return null;
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
export default function SocialSpaceGroupMembersPage({
  onBack,
  groupId = 'g001',
  members = MOCK_MEMBERS,
  currentUserId = 'm1',
  currentUserRole = 'owner',
  onViewProfile,
  onSetAdmin,
  onRemoveMember,
  onAddMember,
}: GroupMembersPageProps) {
  const [searchKeyword, setSearchKeyword] = useState('');
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ---- 弹窗状态 ---- */
  const [actionSheetMember, setActionSheetMember] = useState<GroupMember | null>(null);
  const [showActionSheet, setShowActionSheet] = useState(false);
  const [removeTargetMember, setRemoveTargetMember] = useState<GroupMember | null>(null);
  const [showRemoveModal, setShowRemoveModal] = useState(false);

  /* ---- 权限判断 ---- */
  const canManage = currentUserRole === 'owner' || currentUserRole === 'admin';
  const isOwner = currentUserRole === 'owner';

  /* ---- 按角色分组并过滤 ---- */
  const groupedMembers = useMemo(() => {
    const keyword = searchKeyword.trim().toLowerCase();
    const filtered = keyword
      ? members.filter((m) => m.nickname.toLowerCase().includes(keyword))
      : members;

    const owner = filtered.filter((m) => m.role === 'owner');
    const admins = filtered.filter((m) => m.role === 'admin');
    const normalMembers = filtered.filter((m) => m.role === 'member');

    return { owner, admins, normalMembers };
  }, [members, searchKeyword]);

  /* ---- 长按处理 ---- */
  const handleTouchStart = useCallback(
    (member: GroupMember) => {
      if (!canManage || member.role !== 'member') return;
      // 排除自己
      if (member.id === currentUserId) return;

      longPressTimer.current = setTimeout(() => {
        setActionSheetMember(member);
        setShowActionSheet(true);
      }, 450); // 450ms 触发长按
    },
    [canManage, currentUserId]
  );

  const handleTouchEnd = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  /* ---- 操作回调 ---- */
  const handleRemoveFromSheet = (member: GroupMember) => {
    setRemoveTargetMember(member);
    setShowRemoveModal(true);
  };

  const handleConfirmRemove = () => {
    if (removeTargetMember) {
      onRemoveMember?.(removeTargetMember.id);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#1E1B38] text-white">
      <motion.div
        key="group-members-page"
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
          <h1 className="text-lg font-semibold">群成员({members.length}人)</h1>
        </header>

        {/* ========== 搜索栏 ========== */}
        <div className="px-4 pt-4 pb-2">
          <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.07] px-4 py-2.5">
            <Search size={18} className="shrink-0 text-white/40" />
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="搜索成员"
              className="flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/30"
            />
          </div>
        </div>

        {/* ========== 分组成员列表 ========== */}
        <div className="flex-1 overflow-y-auto px-4 pb-24 space-y-5">
          {/* ---- 群主分组 ---- */}
          {groupedMembers.owner.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 }}
            >
              <div className="mb-2 flex items-center gap-1.5">
                <Crown size={14} className="text-yellow-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-yellow-400/80">
                  群主
                </span>
              </div>
              <div className="space-y-1.5">
                {groupedMembers.owner.map((member) => (
                  <MemberItem
                    key={member.id}
                    member={member}
                    currentUserId={currentUserId}
                    canLongPress={false}
                    onTouchStart={() => {}}
                    onTouchEnd={handleTouchEnd}
                  />
                ))}
              </div>
            </motion.section>
          )}

          {/* ---- 管理员分组 ---- */}
          {groupedMembers.admins.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 }}
            >
              <div className="mb-2 flex items-center gap-1.5">
                <Shield size={14} className="text-blue-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-400/80">
                  管理员 ({groupedMembers.admins.length}人)
                </span>
              </div>
              <div className="space-y-1.5">
                {groupedMembers.admins.map((member) => (
                  <MemberItem
                    key={member.id}
                    member={member}
                    currentUserId={currentUserId}
                    canLongPress={false}
                    onTouchStart={() => {}}
                    onTouchEnd={handleTouchEnd}
                  />
                ))}
              </div>
            </motion.section>
          )}

          {/* ---- 普通成员分组 ---- */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
          >
            <div className="mb-2 flex items-center gap-1.5">
              <User size={14} className="text-white/40" />
              <span className="text-xs font-semibold uppercase tracking-wider text-white/50">
                普通成员 ({groupedMembers.normalMembers.length}人)
              </span>
            </div>
            <div className="space-y-1.5">
              {groupedMembers.normalMembers.map((member) => (
                <MemberItem
                  key={member.id}
                  member={member}
                  currentUserId={currentUserId}
                  canLongPress={canManage && member.id !== currentUserId}
                  onTouchStart={() => handleTouchStart(member)}
                  onTouchEnd={handleTouchEnd}
                />
              ))}
            </div>
          </motion.section>
        </div>

        {/* ========== 底部固定添加成员按钮（仅群主/管理员可见） ========== */}
        {canManage && (
          <div
            className="fixed bottom-0 left-0 right-0 border-t border-white/[0.06] bg-[#1E1B38]/95 px-4 pb-[env(safe-area-inset-bottom)] pt-3 backdrop-blur-lg"
            style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
          >
            <button
              type="button"
              onClick={onAddMember}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] py-3.5 text-base font-semibold text-white shadow-lg shadow-[#B39EEB]/25 active:scale-[0.98] transition-all"
            >
              <UserPlus size={18} />
              添加成员
            </button>
          </div>
        )}
      </motion.div>

      {/* ========== 长按操作底部弹窗 ========== */}
      <ActionSheet
        visible={showActionSheet}
        member={actionSheetMember}
        isOwner={isOwner}
        onClose={() => setShowActionSheet(false)}
        onViewProfile={(uid) => onViewProfile?.(uid)}
        onSetAdmin={(uid) => onSetAdmin?.(uid)}
        onRemoveMember={handleRemoveFromSheet}
      />

      {/* ========== 移除成员确认弹窗 ========== */}
      <RemoveConfirmModal
        open={showRemoveModal}
        member={removeTargetMember}
        onClose={() => setShowRemoveModal(false)}
        onConfirm={handleConfirmRemove}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Member item sub-component                                         */
/* ------------------------------------------------------------------ */
interface MemberItemProps {
  member: GroupMember;
  currentUserId: string;
  canLongPress: boolean;
  onTouchStart: () => void;
  onTouchEnd: () => void;
}

function MemberItem({
  member,
  currentUserId,
  canLongPress,
  onTouchStart,
  onTouchEnd,
}: MemberItemProps) {
  const isSelf = member.id === currentUserId;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      whileTap={!canLongPress ? { scale: 0.985 } : undefined}
      className={`flex items-center gap-3 rounded-xl px-3.5 py-3 transition-colors ${
        canLongPress ? 'cursor-pointer select-none active:bg-white/[0.06]' : ''
      } ${isSelf ? 'bg-white/[0.03]' : ''}`}
      {...(canLongPress
        ? {
            onTouchStart,
            onTouchEnd,
            onMouseDown: onTouchStart,
            onMouseUp: onTouchEnd,
            onMouseLeave: onTouchEnd,
          }
        : {})}
    >
      {/* 头像 - 可点击跳转 */}
      <div
        className="cursor-pointer hover:opacity-80 transition-opacity"
        onClick={() => window.location.href = `other-user-profile-preview.html?userId=${member.id}`}
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] text-base font-bold text-white">
          {member.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={member.avatar}
              alt=""
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            member.nickname[0]
          )}
        </div>
      </div>

      {/* 昵称 + 标签 */}
      <div className="flex flex-1 items-center gap-2 min-w-0">
        <span className="truncate text-sm font-medium text-white">
          {member.nickname}
        </span>
        {isSelf && (
          <span className="shrink-0 rounded-full bg-white/[0.08] px-2 py-0.5 text-[10px] text-white/35">
            我
          </span>
        )}
        <RoleBadge role={member.role} />
      </div>

      {/* 长按提示（仅可管理的普通成员显示） */}
      {canLongPress && (
        <span className="shrink-0 text-[10px] text-white/20">长按操作</span>
      )}
    </motion.div>
  );
}
