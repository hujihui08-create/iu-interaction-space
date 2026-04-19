'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Search, Check } from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
export interface FriendItem {
  id: string;
  nickname: string;
  avatar?: string;
}

export interface GroupAddMemberPageProps {
  onBack?: () => void;
  friends?: FriendItem[];
  existingMemberIds?: string[];
  onConfirm?: (selectedIds: string[]) => void;
}

/* ------------------------------------------------------------------ */
/*  Mock data                                                          */
/* ------------------------------------------------------------------ */
const MOCK_FRIENDS: FriendItem[] = [
  { id: 'f1', nickname: '小明' },
  { id: 'f2', nickname: '小红' },
  { id: 'f3', nickname: '小华' },
  { id: 'f4', nickname: '小李' },
  { id: 'f5', nickname: '阿强' },
  { id: 'f6', nickname: '美美' },
  { id: 'f7', nickname: '大伟' },
  { id: 'f8', nickname: '小芳' },
  { id: 'f9', nickname: '老王' },
  { id: 'f10', nickname: '阿杰' },
];

const MOCK_EXISTING_IDS = ['f3', 'f5'];

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
export default function SocialSpaceGroupAddMemberPage({
  onBack,
  friends = MOCK_FRIENDS,
  existingMemberIds = MOCK_EXISTING_IDS,
  onConfirm,
}: GroupAddMemberPageProps) {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  /* ---- 过滤好友列表（排除已在群中的成员） ---- */
  const filteredFriends = useMemo(() => {
    const keyword = searchKeyword.trim().toLowerCase();
    return friends.filter((friend) => {
      if (existingMemberIds.includes(friend.id)) return false;
      if (!keyword) return true;
      return friend.nickname.toLowerCase().includes(keyword);
    });
  }, [friends, existingMemberIds, searchKeyword]);

  /* ---- 切换选中状态 ---- */
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  /* ---- 确认添加 ---- */
  const handleConfirm = () => {
    if (selectedIds.size === 0) return;
    onConfirm?.(Array.from(selectedIds));
  };

  const canConfirm = selectedIds.size > 0;

  return (
    <div className="flex min-h-screen flex-col bg-[#1E1B38] text-white">
      <AnimatePresence mode="wait">
        <motion.div
          key="group-add-member-page"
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
            <h1 className="text-lg font-semibold">添加成员</h1>
          </header>

          {/* ========== 搜索栏 ========== */}
          <div className="px-4 pt-4 pb-2">
            <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.07] px-4 py-2.5">
              <Search size={18} className="shrink-0 text-white/40" />
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="搜索好友昵称/手机号"
                className="flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/30"
              />
            </div>
          </div>

          {/* ========== 好友列表 ========== */}
          <div className="flex-1 overflow-y-auto px-4 pb-28">
            {filteredFriends.length === 0 ? (
              <div className="mt-16 flex flex-col items-center justify-center gap-2">
                <Search size={40} className="text-white/15" />
                <p className="text-sm text-white/30">
                  {searchKeyword ? '未找到匹配的好友' : '没有可添加的好友'}
                </p>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.08 }}
                className="space-y-1.5"
              >
                {filteredFriends.map((friend, index) => {
                  const isSelected = selectedIds.has(friend.id);
                  return (
                    <motion.button
                      key={friend.id}
                      type="button"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.04 + index * 0.03 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => toggleSelect(friend.id)}
                      className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 transition-colors ${
                        isSelected
                          ? 'bg-gradient-to-r from-[#B39EEB]/15 to-[#F1A7C5]/15'
                          : 'hover:bg-white/[0.05] active:bg-white/[0.08]'
                      }`}
                    >
                      {/* 头像 - 可点击跳转 */}
                      <div
                        className="cursor-pointer hover:opacity-80 transition-opacity"
                        onClick={(e) => {
                          e.stopPropagation();
                          window.location.href = `other-user-profile-preview.html?userId=${friend.id}`;
                        }}
                      >
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] text-base font-bold text-white">
                          {friend.avatar ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={friend.avatar}
                              alt=""
                              className="h-full w-full rounded-full object-cover"
                            />
                          ) : (
                            friend.nickname[0]
                          )}
                        </div>
                      </div>

                      {/* 昵称 */}
                      <span className="flex-1 text-left text-sm font-medium">
                        {friend.nickname}
                      </span>

                      {/* 选中状态：绿色对勾标签 */}
                      <AnimatePresence>
                        {isSelected && (
                          <motion.span
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-green-500 shadow-md shadow-green-500/30"
                          >
                            <Check size={14} strokeWidth={3} className="text-white" />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  );
                })}
              </motion.div>
            )}
          </div>

          {/* ========== 底部固定确认按钮 ========== */}
          <div
            className="fixed bottom-0 left-0 right-0 border-t border-white/[0.06] bg-[#1E1B38]/95 px-4 pb-[env(safe-area-inset-bottom)] pt-3 backdrop-blur-lg"
            style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
          >
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!canConfirm}
              className={`flex w-full items-center justify-center rounded-xl py-3.5 text-base font-semibold shadow-lg transition-all active:scale-[0.98] ${
                canConfirm
                  ? 'bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white shadow-[#B39EEB]/25'
                  : 'cursor-not-allowed bg-white/10 text-white/35'
              }`}
            >
              确认添加 ({selectedIds.size}人)
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
