'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  X,
  Heart,
  MapPin,
  Clock,
  Users,
  Search,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
export interface SearchPageProps {
  keyword?: string;
  onBack?: () => void;
  onItemClick?: (type: 'dada' | 'activity' | 'encounter', id: string) => void;
}

interface DadaOrActivityItem {
  id: string;
  type: 'dada' | 'activity';
  name: string;
  cover: string;
  category: string;
  tagLabel: string;
  time: string;
  distance: string;
  participants: string;
  liked: boolean;
}

interface EncounterItem {
  id: string;
  nickname: string;
  avatar: string;
  location: string;
  checkInTime: string;
  summary: string;
  likes: number;
  liked: boolean;
}

/* ------------------------------------------------------------------ */
/*  Mock data (demo)                                                   */
/* ------------------------------------------------------------------ */
const mockDadaActivityList: DadaOrActivityItem[] = [
  {
    id: 'd1',
    type: 'dada',
    name: '一起吃火锅呀！',
    cover: '',
    category: '吃饭',
    tagLabel: '搭搭',
    time: '今天 19:00',
    distance: '1.2km',
    participants: '1/2人',
    liked: false,
  },
  {
    id: 'a1',
    type: 'activity',
    name: '周末桌游局',
    cover: '',
    category: '娱乐',
    tagLabel: '活动',
    time: '周六 14:00',
    distance: '3.5km',
    participants: '4/8人',
    liked: true,
  },
  {
    id: 'd2',
    type: 'dada',
    name: '晨跑搭子招募',
    cover: '',
    category: '运动',
    tagLabel: '搭搭',
    time: '明天 06:30',
    distance: '0.8km',
    participants: '0/2人',
    liked: false,
  },
];

const mockEncounterList: EncounterItem[] = [
  {
    id: 'e1',
    nickname: '星野樱',
    avatar: '',
    location: '朝阳区三里屯太古里',
    checkInTime: '2026-04-10 15:30',
    summary: '今天在三里屯逛了好久，发现一家超好喝的奶茶店，推荐给大家！',
    likes: 12,
    liked: false,
  },
  {
    id: 'e2',
    nickname: '小北',
    avatar: '',
    location: '海淀区五道口',
    checkInTime: '2026-04-09 18:00',
    summary: '第一次来这边打卡，氛围感拉满～',
    likes: 8,
    liked: true,
  },
];

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

/** 搭搭 / 活动 结果项 */
function ResultCard({
  item,
  onClick,
}: {
  item: DadaOrActivityItem;
  onClick?: () => void;
}) {
  const [liked, setLiked] = useState(item.liked);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      onClick={onClick}
      className="flex items-start gap-3 rounded-xl bg-white/10 p-3 backdrop-blur-sm cursor-pointer active:scale-[0.98] transition-transform"
    >
      {/* 封面缩略图 */}
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-[#B39EEB]/30 to-[#F1A7C5]/30 flex items-center justify-center">
        {item.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.cover} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="text-2xl">
            {item.type === 'dada' ? '\uD83C\uDF7D\uFE0F' : '\uD83C\uDFAE'}
          </span>
        )}
      </div>

      {/* 信息区 */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <h3 className="truncate text-base font-medium text-white">{item.name}</h3>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLiked((v) => !v);
            }}
            className="shrink-0 p-1"
          >
            <Heart
              size={24}
              className={
                liked ? 'fill-red-500 text-red-500' : 'text-white/60'
              }
            />
          </button>
        </div>

        {/* 标签 */}
        <div className="mt-1 flex gap-2">
          <span className="rounded-full bg-[#B39EEB]/20 px-2 py-0.5 text-xs text-[#B39EEB]">
            {item.category}
          </span>
          <span className="rounded-full bg-[#F1A7C5]/20 px-2 py-0.5 text-xs text-[#F1A7C5]">
            {item.tagLabel}
          </span>
        </div>

        {/* 元信息 */}
        <div className="mt-2 space-y-1 text-xs text-white/60">
          <div className="flex items-center gap-1">
            <Clock size={13} />
            <span>{item.time}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <MapPin size={13} />
              {item.distance}
            </span>
            <span className="flex items-center gap-1">
              <Users size={13} />
              {item.participants}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/** 迹遇结果项 */
function EncounterCard({
  item,
  onClick,
}: {
  item: EncounterItem;
  onClick?: () => void;
}) {
  const [liked, setLiked] = useState(item.liked);
  const [likes, setLikes] = useState(item.likes);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      onClick={onClick}
      className="rounded-xl bg-white/10 p-4 backdrop-blur-sm cursor-pointer active:scale-[0.98] transition-transform"
    >
      {/* 头像 + 昵称 */}
      <div className="flex items-center gap-3">
        <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] flex items-center justify-center text-xs font-bold text-white">
          {item.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.avatar} alt="" className="h-full w-full object-cover" />
          ) : (
            item.nickname.charAt(0)
          )}
        </div>
        <span className="text-base font-medium text-white">{item.nickname}</span>
      </div>

      {/* 位置 */}
      <div className="mt-2 flex items-center gap-1 text-xs text-white/60">
        <MapPin size={13} />
        <span>{item.location}</span>
      </div>

      {/* 时间 */}
      <p className="mt-1 text-xs text-white/50">{item.checkInTime}</p>

      {/* 内容摘要 */}
      <p className="mt-2 line-clamp-2 text-sm text-white/80">{item.summary}</p>

      {/* 点赞 */}
      <div className="mt-3 flex items-center justify-end gap-1 text-sm text-white/70">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setLiked((v) => !v);
            setLikes((n) => (liked ? n - 1 : n + 1));
          }}
          className="p-1"
        >
          <Heart size={16} className={liked ? 'fill-red-500 text-red-500' : ''} />
        </button>
        <span>{likes}</span>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Empty state                                                        */
/* ------------------------------------------------------------------ */
function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center py-16 text-center"
    >
      <Search size={56} className="mb-4 text-white/25" />
      <p className="text-base font-medium text-white/60">未找到相关内容</p>
      <p className="mt-1 text-sm text-white/40">换个关键词试试？</p>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
export default function SocialSpaceSearchPage({
  keyword = '火锅',
  onBack,
  onItemClick,
}: SearchPageProps) {
  const [searchValue, setSearchValue] = useState(keyword);
  const [activeTab, setActiveTab] = useState<'all' | 'activity' | 'dada' | 'encounter'>('all');

  /* ---- filtered data ---- */
  const filteredDadaActivity = useMemo(() => {
    if (activeTab === 'encounter') return [];
    const list =
      activeTab === 'all'
        ? mockDadaActivityList
        : mockDadaActivityList.filter((i) =>
            activeTab === 'dada' ? i.type === 'dada' : i.type === 'activity'
          );
    return list.filter((i) => i.name.includes(searchValue));
  }, [activeTab, searchValue]);

  const filteredEncounter = useMemo(() => {
    if (activeTab !== 'all' && activeTab !== 'encounter') return [];
    return mockEncounterList.filter(
      (e) =>
        e.nickname.includes(searchValue) || e.summary.includes(searchValue)
    );
  }, [activeTab, searchValue]);

  const totalCount = filteredDadaActivity.length + filteredEncounter.length;

  /* ---- tabs ---- */
  const tabs: { key: typeof activeTab; label: string }[] = [
    { key: 'all', label: '全部' },
    { key: 'activity', label: '活动' },
    { key: 'dada', label: '搭搭' },
    { key: 'encounter', label: '迹遇' },
  ];

  return (
    <div className="min-h-screen bg-[#1E1B38] text-white">
      <AnimatePresence mode="wait">
        <motion.div
          key="search-page"
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -60 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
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
            <h1 className="text-lg font-semibold">搜索结果</h1>
          </header>

          {/* ========== 搜索框（固定在导航下方） ========== */}
          <div className="sticky top-[52px] z-10 border-b border-white/10 bg-[#1E1B38]/90 px-4 pb-3 pt-2 backdrop-blur-md">
            <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2.5">
              <Search size={18} className="shrink-0 text-white/50" />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="输入关键词搜索..."
                className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-white/40"
              />
              {searchValue && (
                <button
                  type="button"
                  onClick={() => setSearchValue('')}
                  className="shrink-0 rounded-full p-0.5 hover:bg-white/10"
                >
                  <X size={16} className="text-white/50" />
                </button>
              )}
            </div>
          </div>

          {/* ========== 分类筛选 Tab ========== */}
          <div className="flex gap-1 border-b border-white/10 px-4 pt-3">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className="relative px-4 pb-2.5 text-sm font-medium transition-colors"
              >
                <motion.span
                  animate={{
                    color:
                      activeTab === tab.key ? '#fff' : 'rgba(255,255,255,.5)',
                  }}
                  transition={{ duration: 0.2 }}
                >
                  {tab.label}
                </motion.span>
                {activeTab === tab.key && (
                  <motion.div
                    layoutId="search-tab-indicator"
                    className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5]"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* ========== 结果统计 ========== */}
          <div className="px-4 pt-4 pb-2">
            <p className="text-sm text-white/50">
              找到 <span className="font-semibold text-white">{totalCount}</span> 个结果
            </p>
          </div>

          {/* ========== 结果列表 ========== */}
          <main className="space-y-3 px-4 pb-8">
            <AnimatePresence mode="popLayout">
              {totalCount === 0 ? (
                <EmptyState key="empty" />
              ) : (
                <>
                  {filteredDadaActivity.map((item, idx) => (
                    <ResultCard
                      key={item.id}
                      item={item}
                      onClick={() =>
                        onItemClick?.(item.type, item.id)
                      }
                      transition={{ delay: idx * 0.08 }}
                    />
                  ))}

                  {filteredEncounter.map((item, idx) => (
                    <EncounterCard
                      key={item.id}
                      item={item}
                      onClick={() => onItemClick?.('encounter', item.id)}
                      transition={{
                        delay: (filteredDadaActivity.length + idx) * 0.08,
                      }}
                    />
                  ))}
                </>
              )}
            </AnimatePresence>
          </main>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
