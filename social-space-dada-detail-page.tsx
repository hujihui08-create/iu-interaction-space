'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Share2,
  MoreHorizontal,
  AlertTriangle,
  MapPin,
  Clock,
  FileText,
  Heart,
  Send,
  Users,
  ChevronRight,
  X,
  Maximize2,
  Image as ImageIcon,
  UserPlus,
} from 'lucide-react';
import { Dada, DadaStatus } from './types/social-space';
import { SocialSpaceAvatar } from './social-space-avatar-fallback';
import NotePanel from './components/NotePanel';
import { getAvatarUrl } from './avatar-data';

// ============ 接口定义 ============
interface DadaDetailPageProps {
  dadaId?: string;
  isCreator?: boolean;
  onBack?: () => void;
  onSendNote?: (userId: string) => void;
  onJoin?: () => void;
  onManage?: () => void;
  onShare?: () => void;
  onViewParticipants?: () => void;
  onCollect?: () => void;
  onFollowCreator?: () => void; // 关注创建者
}

// ============ 模拟数据 ============
const mockDada: Dada = {
  id: 'dada_001',
  creatorId: 'user_001',
  coverImage: undefined,
  purpose: 'dining',
  name: '一起吃火锅呀！',
  time: new Date(Date.now() + 3 * 60 * 60 * 1000), // 3小时后
  introduction: '想找人一起吃火锅，\n三里屯附近都可以~\n\n期待和你一起！',
  address: '朝阳区三里屯太古里',
  latitude: 39.9386,
  longitude: 116.4558,
  pointsCost: 10,
  status: DadaStatus.RECRUITING, // 可修改为 FULL 测试已满状态
  participantCount: 2, // 已满员（2人）
  maxParticipants: 2,
  createdAt: new Date('2025-04-17T10:00:00Z'),
  updatedAt: new Date('2025-04-17T12:00:00Z'),
};

const mockCreator = {
  userId: 'user_001',
  userName: '星野樱',
  userAvatar: getAvatarUrl('user_001'),
  matchScore: 98,
};

const mockParticipants: Array<{
  userId: string;
  userName: string;
  userAvatar: string;
}> = [
  { userId: 'user_002', userName: '小橘', userAvatar: '' },
  { userId: 'user_003', userName: '小明', userAvatar: '' }, // 第二位参与者
];

// ============ 状态标签配置 ============
interface StatusConfig {
  label: string;
  bgColor: string;
  textColor: string;
}

const statusConfigMap: Record<DadaStatus, StatusConfig> = {
  [DadaStatus.PENDING_REVIEW]: {
    label: '待审核',
    bgColor: 'bg-[#FF9500]',
    textColor: 'text-white',
  },
  [DadaStatus.RECRUITING]: {
    label: '报名中',
    bgColor: 'bg-[#34C759]',
    textColor: 'text-white',
  },
  [DadaStatus.FULL]: {
    label: '已满员',
    bgColor: 'bg-[#999999]',
    textColor: 'text-white',
  },
  [DadaStatus.WAITING_APPOINTMENT]: {
    label: '待赴约',
    bgColor: 'bg-[#FF9500]',
    textColor: 'text-white',
  },
  [DadaStatus.IN_PROGRESS]: {
    label: '进行中',
    bgColor: 'bg-[#4A90D9]',
    textColor: 'text-white',
  },
  [DadaStatus.COMPLETED]: {
    label: '已完成',
    bgColor: 'bg-[#CCCCCC]',
    textColor: 'text-white',
  },
  [DadaStatus.CANCELLED]: {
    label: '已取消',
    bgColor: 'bg-[#FF3B30]',
    textColor: 'text-white',
  },
  [DadaStatus.EXPIRED]: {
    label: '已过期',
    bgColor: 'bg-[#CCCCCC]',
    textColor: 'text-white',
  },
};

// ============ 目的类型映射 ============
const purposeLabelMap: Record<string, string> = {
  dining: '吃饭',
  movie: '看电影',
  sports: '运动',
  shopping: '逛街',
  study: '学习',
  travel: '旅行',
  other: '其他',
};

// ============ 默认封面颜色（按目的类型） ============
const purposeColorMap: Record<string, { bg: string; icon: string }> = {
  dining: { bg: 'from-orange-400 to-red-500', icon: '\u{1F35C}' },       // 🍜
  movie: { bg: 'from-purple-400 to-indigo-500', icon: '\u{1F3AC}' },      // 🎬
  sports: { bg: 'from-green-400 to-emerald-500', icon: '\u{1F3CB}\uFE0F' }, // 🏋
  shopping: { bg: 'from-pink-400 to-rose-500', icon: '\u{1F6CD}' },       // 🛍
  study: { bg: 'from-blue-400 to-cyan-500', icon: '\u{1F4DA}' },          // 📚
  travel: { bg: 'from-teal-400 to-cyan-500', icon: '\u{2708}\uFE0F' },   // ✈
  other: { bg: 'from-gray-400 to-slate-500', icon: '\u{2753}' },         // ❓
};

// ============ 时间格式化工具函数 ============
function formatTime(date: Date): string {
  const now = new Date();
  const target = new Date(date);
  const diffMs = target.getTime() - now.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 0) return '已过期';
  if (diffHours < 24 && diffHours >= 0) {
    const hours = target.getHours().toString().padStart(2, '0');
    const minutes = target.getMinutes().toString().padStart(2, '0');
    return `今天 ${hours}:${minutes}`;
  }
  if (diffDays === 1) {
    const hours = target.getHours().toString().padStart(2, '0');
    const minutes = target.getMinutes().toString().padStart(2, '0');
    return `明天 ${hours}:${minutes}`;
  }

  const month = (target.getMonth() + 1).toString().padStart(2, '0');
  const day = target.getDate().toString().padStart(2, '0');
  const hours = target.getHours().toString().padStart(2, '0');
  const minutes = target.getMinutes().toString().padStart(2, '0');
  return `${month}月${day}日 ${hours}:${minutes}`;
}

// ============ 封面预览弹窗组件 ============
function CoverPreviewModal({
  coverImage,
  purpose,
  onClose,
}: {
  coverImage?: string;
  purpose: string;
  onClose: () => void;
}) {
  const colorConfig = purposeColorMap[purpose] || purposeColorMap.other;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="relative w-full max-w-lg px-4"
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          className="absolute -top-12 right-4 z-10 text-white/80 hover:text-white transition-colors"
        >
          <X size={28} />
        </button>

        {/* 封面图片 */}
        {coverImage ? (
          <img
            src={coverImage}
            alt="封面图"
            className="w-full rounded-xl shadow-2xl"
          />
        ) : (
          <div
            className={`w-full aspect-[16/9] rounded-xl shadow-2xl bg-gradient-to-br ${colorConfig.bg} flex items-center justify-center`}
          >
            <span className="text-7xl">{colorConfig.icon}</span>
          </div>
        )}

        {/* 提示文字 */}
        <p className="text-center text-white/50 text-sm mt-4">点击任意处关闭</p>
      </motion.div>
    </motion.div>
  );
}

// ============ 更多菜单组件 ============
function MoreMenu({
  isOpen,
  onClose,
  onReport,
  onShare,
}: {
  isOpen: boolean;
  onClose: () => void;
  onReport: () => void;
  onShare: () => void;
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 遮罩层 */}
          <motion.div
            className="fixed inset-0 z-40 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* 菜单面板 */}
          <motion.div
            className="absolute right-4 top-14 z-50 w-36 bg-white rounded-xl shadow-xl overflow-hidden border border-gray-100"
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
          >
            <button
              onClick={() => {
                onReport();
                onClose();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left"
            >
              <AlertTriangle size={18} className="text-[#FF3B30]" />
              <span className="text-sm text-gray-700">举报</span>
            </button>

            <div className="h-px bg-gray-100" />

            <button
              onClick={() => {
                onShare();
                onClose();
              }}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left"
            >
              <Share2 size={18} className="text-gray-600" />
              <span className="text-sm text-gray-700">分享</span>
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ============ 主组件 ============
export default function SocialSpaceDadaDetailPage({
  dadaId,
  isCreator = false,
  onBack,
  onSendNote,
  onJoin,
  onManage,
  onShare,
  onViewParticipants,
  onCollect,
  onFollowCreator,
}: DadaDetailPageProps) {
  const dada = mockDada; // 使用模拟数据
  const statusInfo = statusConfigMap[dada.status];
  const purposeLabel = purposeLabelMap[dada.purpose] || '其他';
  const colorConfig = purposeColorMap[dada.purpose] || purposeColorMap.other;

  // 内部状态
  const [showCoverPreview, setShowCoverPreview] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [isCollected, setIsCollected] = useState(false);
  const [showNotePanel, setShowNotePanel] = useState(false);

  // 判断是否可以报名
  const canJoin =
    !isCreator &&
    dada.status === DadaStatus.RECRUITING &&
    dada.participantCount < dada.maxParticipants;

  // 判断是否满员
  const isFull = dada.status === DadaStatus.FULL ||
    dada.participantCount >= dada.maxParticipants;

  // 判断是否显示报名按钮（未取消且未过期）
  const showJoinButton =
    !isCreator &&
    dada.status !== DadaStatus.CANCELLED &&
    dada.status !== DadaStatus.EXPIRED;

  // 处理返回（路由无历史时由 router 兜底回地图；此处再兜底 history.back）
  const handleBack = useCallback(() => {
    if (onBack) {
      onBack();
    } else if (typeof window !== 'undefined') {
      window.history.back();
    }
  }, [onBack]);

  // 处理传纸条
  const handleSendNote = useCallback(() => {
    setShowNotePanel(true);
  }, []);

  // 处理纸条发送回调
  const handleNoteSend = useCallback((content: string) => {
    console.log('发送纸条:', content, '给:', mockCreator.userId);
    onSendNote?.(mockCreator.userId);
  }, [onSendNote]);

  // 处理参与报名
  const handleJoin = useCallback(() => {
    onJoin?.();
  }, [onJoin]);

  // 处理管理
  const handleManage = useCallback(() => {
    onManage?.();
  }, [onManage]);

  // 处理分享
  const handleShare = useCallback(() => {
    onShare?.();
  }, [onShare]);

  // 处理查看报名者
  const handleViewParticipants = useCallback(() => {
    onViewParticipants?.();
  }, [onViewParticipants]);

  // 处理收藏
  const handleCollect = useCallback(() => {
    setIsCollected((prev) => !prev);
    onCollect?.();
  }, [onCollect]);

  // 处理关注创建者
  const handleFollowCreator = useCallback(() => {
    onFollowCreator?.();
  }, [onFollowCreator]);

  // 处理举报
  const handleReport = useCallback(() => {
    console.log('举报搭搭:', dada.id);
    // 实际项目中这里会打开举报弹窗或跳转举报页面
  }, [dada.id]);

  // 处理地点点击
  const handleLocationClick = useCallback(() => {
    console.log('查看地图位置:', dada.address);
    // 实际项目中这里会跳转地图页面或调用系统地图
  }, [dada.address]);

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
          <h1 className="text-base font-semibold text-white">搭搭详情</h1>

          {/* 右侧操作按钮组 */}
          <div className="flex items-center gap-2">
            {/* 分享按钮 */}
            <motion.button
              whileTap={{ scale: 0.95, opacity: 0.8 }}
              transition={{ duration: 0.1 }}
              onClick={handleShare}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 transition-colors"
            >
              <Share2 size={18} />
            </motion.button>

            {/* 更多菜单按钮 */}
            <div className="relative">
              <motion.button
                whileTap={{ scale: 0.95, opacity: 0.8 }}
                transition={{ duration: 0.1 }}
                onClick={() => setShowMoreMenu(true)}
                className="w-9 h-9 flex items-center justify-center rounded-full bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 transition-colors"
              >
                <MoreHorizontal size={18} />
              </motion.button>

              {/* 更多菜单弹出层 */}
              <MoreMenu
                isOpen={showMoreMenu}
                onClose={() => setShowMoreMenu(false)}
                onReport={handleReport}
                onShare={handleShare}
              />
            </div>
          </div>
        </header>

        {/* ========== 封面图区域 ========== */}
        <div className="relative mx-4 mt-2 rounded-t-xl overflow-hidden cursor-pointer group" style={{ height: '160px' }}>
          {dada.coverImage ? (
            <img
              src={dada.coverImage}
              alt={dada.name}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              onClick={() => setShowCoverPreview(true)}
            />
          ) : (
            <div
              className={`w-full h-full bg-gradient-to-br ${colorConfig.bg} flex items-center justify-center relative`}
              onClick={() => setShowCoverPreview(true)}
            >
              <span className="text-6xl opacity-90">{colorConfig.icon}</span>

              {/* 全屏提示图标 */}
              <div className="absolute bottom-2 right-2 bg-black/30 backdrop-blur-sm rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 size={14} className="text-white" />
              </div>
            </div>
          )}

          {/* 全屏查看按钮（始终可见在右下角） */}
          {!dada.coverImage && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowCoverPreview(true);
              }}
              className="absolute bottom-2 right-2 bg-black/40 backdrop-blur-sm rounded-full p-1.5 text-white/80 hover:text-white transition-all hover:bg-black/50"
            >
              <Maximize2 size={14} />
            </button>
          )}
        </div>

        {/* ========== 信息卡片区域 ========== */}
        <div className="mx-4 bg-white rounded-b-xl rounded-tr-xl px-4 pb-4 space-y-4">
          {/* 第一行：名称 + 状态标签 */}
          <div className="pt-4">
            <div className="flex items-start gap-2 flex-wrap">
              <h2 className="text-xl font-semibold text-gray-900 leading-relaxed">
                {dada.name}
              </h2>

              {/* 状态标签 - 带淡入动画 */}
              <AnimatePresence mode="wait">
                <motion.span
                  key={dada.status}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  className={`${statusInfo.bgColor} ${statusInfo.textColor} text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap`}
                >
                  {statusInfo.label}
                </motion.span>
              </AnimatePresence>

              {/* 目的标签 */}
              <span className="bg-purple-50 text-purple-600 text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap">
                [{purposeLabel}]
              </span>

              {/* 搭搭标识标签 */}
              <span className="bg-indigo-50 text-indigo-600 text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap">
                [搭搭]
              </span>
            </div>
          </div>

          {/* 第二行：时间信息 */}
          <div className="flex items-start gap-2.5">
            <Clock size={16} className="text-gray-400 mt-0.5 shrink-0" />
            <div>
              <span className="text-sm text-gray-500">时间:</span>
              <span className="text-sm text-gray-800 ml-1.5 font-medium">
                {formatTime(dada.time)}
              </span>
            </div>
          </div>

          {/* 第三行：地点信息 */}
          <div
            className="flex items-start gap-2.5 cursor-pointer active:opacity-70 transition-opacity"
            onClick={handleLocationClick}
          >
            <MapPin size={16} className="text-gray-400 mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <span className="text-sm text-gray-500">地点:</span>
              <span className="text-sm text-gray-800 ml-1.5">{dada.address}</span>
              <span className="text-xs text-indigo-500 ml-1.5">(点击查看)</span>
            </div>
            <ChevronRight size={16} className="text-gray-300 mt-0.5 shrink-0" />
          </div>

          {/* 第四行：介绍内容 */}
          <div className="flex items-start gap-2.5">
            <FileText size={16} className="text-gray-400 mt-0.5 shrink-0" />
            <div className="flex-1 min-w-0">
              <span className="text-sm text-gray-500 block mb-1">介绍:</span>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap break-words">
                {dada.introduction}
              </p>
            </div>
          </div>
        </div>

        {/* ========== 参与信息区块 ========== */}
        <div className="mx-4 mt-4 mb-24 bg-white rounded-xl px-4 py-4 space-y-4">
          <h3 className="text-base font-semibold text-gray-800">参与信息</h3>

          <div className="h-px bg-gray-100" />

          {/* 创建者信息 */}
          <div>
            <p className="text-xs text-gray-500 mb-2.5">创建者:</p>
            <div className="flex items-center gap-3">
              {/* 头像 - 可点击跳转 */}
              <div
                className="cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => window.location.href = `other-user-profile-preview.html?userId=${mockCreator.userId}`}
              >
                <SocialSpaceAvatar
                  src={mockCreator.userAvatar}
                  name={mockCreator.userName}
                  className="h-10 w-10 shrink-0 rounded-full text-sm"
                />
              </div>

              {/* 昵称和匹配度 */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {mockCreator.userName}
                </p>
                <p className="text-xs text-[#34C759] font-medium">
                  Match {mockCreator.matchScore}%
                </p>
              </div>

              {/* 非创建者视角显示传纸条按钮 */}
              {!isCreator && (
                <motion.button
                  whileTap={{ scale: 0.95, opacity: 0.8 }}
                  transition={{ duration: 0.1 }}
                  onClick={handleSendNote}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-full border border-indigo-300 text-indigo-600 text-xs font-medium hover:bg-indigo-50 transition-colors shrink-0"
                >
                  <Send size={12} />
                  传纸条
                </motion.button>
              )}
            </div>
          </div>

          {/* 已报名用户 */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <p className="text-xs text-gray-500">
                  已报名: {dada.participantCount}/{dada.maxParticipants}人
                </p>

                {/* 满员状态标签 */}
                {isFull && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="px-2 py-0.5 bg-red-50 text-red-500 text-xs font-medium rounded-full"
                  >
                    已满
                  </motion.span>
                )}
              </div>

              {/* 创建者视角：查看全部报名者链接 */}
              {isCreator && dada.participantCount > 0 && (
                <button
                  onClick={handleViewParticipants}
                  className="flex items-center gap-0.5 text-xs text-indigo-500 font-medium hover:text-indigo-600 transition-colors"
                >
                  查看全部报名者
                  <ChevronRight size={14} />
                </button>
              )}
            </div>

            {/* 头像横排展示 */}
            <div className="flex items-center gap-2">
              {mockParticipants.map((participant) => (
                <div key={participant.userId} title={participant.userName}>
                  <SocialSpaceAvatar
                    src={participant.userAvatar}
                    name={participant.userName}
                    className="h-8 w-8 rounded-full text-xs"
                  />
                </div>
              ))}

              {/* 空位占位符 */}
              {Array.from({
                length: Math.max(0, dada.maxParticipants - dada.participantCount),
              }).map((_, index) => (
                <div
                  key={`empty-${index}`}
                  className="w-8 h-8 rounded-full border-2 border-dashed border-gray-200 flex items-center justify-center shrink-0"
                >
                  <Users size={14} className="text-gray-300" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ========== 底部操作栏（固定定位） ========== */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-100 px-4 py-3 safe-area-bottom">
        {/* 其他用户视角 - 已满状态 */}
        {!isCreator && isFull && (
          <div className="flex items-center gap-3 max-w-lg mx-auto">
            {/* 已满标签 + 已满按钮 */}
            <div className="flex-1 flex flex-col gap-2">
              <div className="flex items-center justify-center">
                <span className="text-xs text-gray-500 bg-gray-50 px-3 py-1 rounded-full">
                  该搭搭已有2人参与
                </span>
              </div>
              <motion.button
                whileTap={{ scale: 0.95, opacity: 0.8 }}
                transition={{ duration: 0.1 }}
                disabled={true}
                className="w-full flex items-center justify-center gap-1.5 py-3 rounded-xl bg-gray-200 text-gray-400 text-sm font-semibold cursor-not-allowed"
              >
                [ 已满 ]
              </motion.button>
            </div>

            {/* 关注创建者按钮（描边样式） */}
            <motion.button
              whileTap={{ scale: 0.95, opacity: 0.8 }}
              transition={{ duration: 0.1 }}
              onClick={handleFollowCreator}
              className="shrink-0 w-auto px-4 h-[52px] flex items-center justify-center gap-1.5 rounded-xl border-2 border-indigo-300 text-indigo-600 text-sm font-semibold hover:bg-indigo-50 transition-colors"
            >
              <UserPlus size={16} />
              关注创建者
            </motion.button>
          </div>
        )}

        {/* 其他用户视角 - 正常状态（未满员） */}
        {!isCreator && !isFull && (
          <div className="flex items-center gap-3 max-w-lg mx-auto">
            {/* 传纸条按钮 */}
            <motion.button
              whileTap={{ scale: 0.95, opacity: 0.8 }}
              transition={{ duration: 0.1 }}
              onClick={handleSendNote}
              className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl border-2 border-indigo-200 text-indigo-600 text-sm font-semibold hover:bg-indigo-50 transition-colors"
            >
              <Send size={16} />
              传纸条
            </motion.button>

            {/* 参与报名 / 名额已满 按钮 */}
            {showJoinButton && (
              <motion.button
                whileTap={{ scale: 0.95, opacity: 0.8 }}
                transition={{ duration: 0.1 }}
                onClick={canJoin ? handleJoin : undefined}
                disabled={!canJoin}
                className={`flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-semibold transition-all ${
                  canJoin
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-200 active:scale-[0.97]'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                {isFull ? '名额已满' : '参与报名'}
              </motion.button>
            )}

            {/* 满员时显示收藏按钮 */}
            {isFull && showJoinButton && (
              <motion.button
                whileTap={{ scale: 0.95, opacity: 0.8 }}
                transition={{ duration: 0.1 }}
                onClick={handleCollect}
                className="shrink-0 w-12 h-12 flex items-center justify-center rounded-xl border-2 border-gray-200 hover:border-red-200 hover:bg-red-50 transition-all"
              >
                <Heart
                  size={20}
                  className={
                    isCollected
                      ? 'fill-red-500 text-red-500'
                      : 'text-gray-400'
                  }
                />
              </motion.button>
            )}
          </div>
        )}

        {/* 创建者视角 */}
        {isCreator && (
          <div className="flex items-center gap-3 max-w-lg mx-auto">
            {/* 管理按钮 */}
            <motion.button
              whileTap={{ scale: 0.95, opacity: 0.8 }}
              transition={{ duration: 0.1 }}
              onClick={handleManage}
              className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl border-2 border-gray-200 text-gray-700 text-sm font-semibold hover:bg-gray-50 transition-colors"
            >
              管理 (编辑/取消)
            </motion.button>

            {/* 分享按钮 */}
            <motion.button
              whileTap={{ scale: 0.95, opacity: 0.8 }}
              transition={{ duration: 0.1 }}
              onClick={handleShare}
              className="flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-sm font-semibold shadow-lg shadow-indigo-200 active:scale-[0.97]"
            >
              <Share2 size={16} />
              分享
            </motion.button>
          </div>
        )}
      </div>

      {/* ========== 封面预览弹窗 ========== */}
      <AnimatePresence>
        {showCoverPreview && (
          <CoverPreviewModal
            coverImage={dada.coverImage}
            purpose={dada.purpose}
            onClose={() => setShowCoverPreview(false)}
          />
        )}
      </AnimatePresence>

      {/* ========== 传纸条面板 ========== */}
      <NotePanel
        visible={showNotePanel}
        onClose={() => setShowNotePanel(false)}
        targetUserId={mockCreator.userId}
        targetUserName={mockCreator.userName}
        targetUserAvatar={mockCreator.userAvatar}
        onSend={handleNoteSend}
      />
    </div>
  );
}
