"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, MapPin, Mail, X, Heart } from "lucide-react";
import NotePanel from "./components/NotePanel";
import { getAvatarUrl } from "./avatar-data";

// ============ 类型定义 ============

type TimeRangeType = "30min" | "1hour" | "today" | "custom";

interface TimeRange {
  type: TimeRangeType;
  label: string;
}

interface CheckIn {
  id: string;
  userId: string;
  userAvatar: string;
  userNickname: string;
  content?: string;
  images?: string[];
  createdAt: Date;
  likes: number;
  poi?: string;
}

interface EncounterFeedPageProps {
  onBack?: () => void;
  onViewProfile?: (userId: string) => void;
  onSendNote?: (userId: string, checkInId: string) => void;
  onChangeLocation?: () => void;
  currentLocation?: string;
  currentPOI?: string;
}

// ============ 常量配置 ============

const TIME_RANGES: TimeRange[] = [
  { type: "30min", label: "30分钟" },
  { type: "1hour", label: "1小时" },
  { type: "today", label: "今天" },
  { type: "custom", label: "自定义" },
];

const NOTE_MESSAGES = [
  "嗨，我们也在这里打过卡，交个朋友吧！",
  "缘分让我们在这里相遇，打个招呼吧~",
  "同一个地方，同一个时间，你好呀！",
];

const DAILY_NOTE_LIMIT = 10;

// ============ 模拟数据 ============

const MOCK_FEED: CheckIn[] = [
  {
    id: "1",
    userId: "u1",
    userAvatar: getAvatarUrl("u1"),
    userNickname: "Daniel",
    content: "今天天气真好，来这里喝杯咖啡放松一下~",
    images: ["./assets/local-images/img_b3f80857bdd1238da03d.jpg"],
    createdAt: new Date(Date.now() - 11 * 60 * 1000),
    likes: 12,
    poi: "瑞幸咖啡",
  },
  {
    id: "2",
    userId: "u2",
    userAvatar: getAvatarUrl("u2"),
    userNickname: "Maria",
    content: "这里的氛围真的很棒，适合工作和阅读。推荐给大家！",
    images: [
      "./assets/local-images/img_06a5e202fc926e98afbe.jpg",
      "./assets/local-images/img_aa315896f772fd429994.jpg",
    ],
    createdAt: new Date(Date.now() - 25 * 60 * 1000),
    likes: 8,
    poi: "星巴克",
  },
  {
    id: "3",
    userId: "u3",
    userAvatar: getAvatarUrl("u3"),
    userNickname: "吴彦祖",
    content: "想法1232456789890123456789...",
    images: [
      "./assets/local-images/img_45c326f68c94128038ac.jpg",
      "./assets/local-images/img_11a0b3c0d7a3311503cb.jpg",
      "./assets/local-images/img_f24e1f906bcf66dea409.jpg",
    ],
    createdAt: new Date(Date.now() - 45 * 60 * 1000),
    likes: 520,
    poi: "瑞幸咖啡",
  },
  {
    id: "4",
    userId: "u4",
    userAvatar: getAvatarUrl("u4"),
    userNickname: "范范范",
    content: "今天天气真好~",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    likes: 5,
  },
  {
    id: "5",
    userId: "u5",
    userAvatar: getAvatarUrl("u5"),
    userNickname: "Verno",
    content: "",
    images: [
      "./assets/local-images/img_b3f80857bdd1238da03d.jpg",
      "./assets/local-images/img_06a5e202fc926e98afbe.jpg",
      "./assets/local-images/img_aa315896f772fd429994.jpg",
      "./assets/local-images/img_45c326f68c94128038ac.jpg",
    ],
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    likes: 15,
    poi: "喜茶",
  },
];

// ============ 辅助函数 ============

function formatTimeAgo(date: Date, timeRange: TimeRangeType): string {
  const minutes = Math.floor((Date.now() - date.getTime()) / (1000 * 60));
  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes}分钟前`;
  
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    if (timeRange === "today" || timeRange === "custom") {
      const timeStr = date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
      return `${hours}小时前 · ${timeStr}`;
    }
    return `${hours}小时前`;
  }
  
  return `${Math.floor(hours / 24)}天前`;
}

function getNoteSentKey(userId: string): string {
  const today = new Date();
  return `note_sent_${userId}_${today.getFullYear()}_${today.getMonth()}_${today.getDate()}`;
}

function getDailyNoteCountKey(): string {
  const today = new Date();
  return `daily_note_count_${today.getFullYear()}_${today.getMonth()}_${today.getDate()}`;
}

// ============ 组件 ============

export default function EncounterFeedPage({
  onBack,
  onViewProfile,
  onSendNote,
  onChangeLocation,
  currentLocation = "科苑地铁站",
  currentPOI = "瑞幸咖啡",
}: EncounterFeedPageProps) {
  // ========== 状态 ==========
  const [selectedTimeRange, setSelectedTimeRange] = useState<TimeRangeType>("30min");
  const [feed, setFeed] = useState<CheckIn[]>(MOCK_FEED);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [sentNotes, setSentNotes] = useState<Set<string>>(new Set());
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [showNotePanel, setShowNotePanel] = useState(false);
  const [noteTarget, setNoteTarget] = useState<{ userId: string; userName: string }>({ userId: '', userName: '' });

  // ========== 加载已发送纸条记录 ==========
  useEffect(() => {
    const sentSet = new Set<string>();
    MOCK_FEED.forEach((item) => {
      if (localStorage.getItem(getNoteSentKey(item.userId)) === "true") {
        sentSet.add(item.id);
      }
    });
    setSentNotes(sentSet);
  }, []);

  // ========== 根据时间范围筛选动态 ==========
  const filteredFeed = useMemo(() => {
    const now = Date.now();
    let timeLimit: number;

    switch (selectedTimeRange) {
      case "30min":
        timeLimit = 30 * 60 * 1000;
        break;
      case "1hour":
        timeLimit = 60 * 60 * 1000;
        break;
      case "today":
        timeLimit = 24 * 60 * 60 * 1000;
        break;
      default:
        timeLimit = 30 * 60 * 1000;
    }

    return feed.filter((item) => now - item.createdAt.getTime() <= timeLimit);
  }, [feed, selectedTimeRange]);

  // ========== 切换时间范围 ==========
  const handleTimeRangeChange = (type: TimeRangeType) => {
    if (type === "custom") {
      return;
    }
    setIsLoading(true);
    setSelectedTimeRange(type);
    setTimeout(() => setIsLoading(false), 500);
  };

  // ========== 下拉刷新 ==========
  const handleRefresh = async () => {
    setIsRefreshing(true);
    // 模拟刷新
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsRefreshing(false);
  };

  // ========== 发送纸条 ==========
  const handleSendNote = (checkIn: CheckIn) => {
    // 检查每日上限
    const dailyCount = parseInt(localStorage.getItem(getDailyNoteCountKey()) || "0");
    if (dailyCount >= DAILY_NOTE_LIMIT) {
      alert("今日纸条已发完，明天再来吧~");
      return;
    }

    // 检查是否已发送
    if (sentNotes.has(checkIn.id)) {
      return;
    }

    // 打开 NotePanel
    setNoteTarget({ userId: checkIn.userId, userName: checkIn.userNickname });
    setShowNotePanel(true);
  };

  // ========== 纸条发送回调 ==========
  const handleNoteSend = useCallback((content: string) => {
    console.log("发送纸条:", content, "给:", noteTarget.userId);

    // 更新已发送状态
    const checkIn = MOCK_FEED.find((item) => item.userId === noteTarget.userId);
    if (checkIn) {
      const newSentNotes = new Set(sentNotes);
      newSentNotes.add(checkIn.id);
      setSentNotes(newSentNotes);

      // 保存到本地存储
      localStorage.setItem(getNoteSentKey(checkIn.userId), "true");
      const dailyCount = parseInt(localStorage.getItem(getDailyNoteCountKey()) || "0");
      localStorage.setItem(getDailyNoteCountKey(), (dailyCount + 1).toString());
    }

    // 回调
    onSendNote?.(noteTarget.userId, noteTarget.userId);
  }, [noteTarget, sentNotes, onSendNote]);

  // ========== 图片预览 ==========
  const handleImageClick = (images: string[], index: number) => {
    setPreviewImages(images);
    setPreviewIndex(index);
    setPreviewImage(images[index]);
  };

  const handleClosePreview = () => {
    setPreviewImage(null);
    setPreviewImages([]);
    setPreviewIndex(0);
  };

  const handlePrevImage = () => {
    if (previewIndex > 0) {
      const newIndex = previewIndex - 1;
      setPreviewIndex(newIndex);
      setPreviewImage(previewImages[newIndex]);
    }
  };

  const handleNextImage = () => {
    if (previewIndex < previewImages.length - 1) {
      const newIndex = previewIndex + 1;
      setPreviewIndex(newIndex);
      setPreviewImage(previewImages[newIndex]);
    }
  };

  // ========== 获取图片布局 ==========
  const getImageGridClass = (count: number): string => {
    if (count === 1) return "grid-cols-1";
    if (count === 2) return "grid-cols-2";
    if (count === 3) return "grid-cols-3";
    if (count === 4) return "grid-cols-2";
    return "grid-cols-3";
  };

  const getImageAspectClass = (count: number, index: number): string => {
    if (count === 1) return "aspect-[4/3]";
    return "aspect-square";
  };

  return (
    <div className="relative w-full min-h-screen bg-[#1E1B38] text-white">
      {/* ========== 导航栏 ========== */}
      <motion.header
        className="relative z-20 flex items-center px-4 pt-12 pb-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <button
          onClick={onBack}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 backdrop-blur-sm"
        >
          <ChevronLeft size={24} className="text-white" />
        </button>
        <h1 className="ml-4 text-lg font-bold text-white">迹遇</h1>
      </motion.header>

      {/* ========== 位置和时间信息 ========== */}
      <motion.div
        className="px-4 mb-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        {/* 位置卡片 */}
        <button
          onClick={onChangeLocation}
          className="w-full flex items-center gap-2 p-4 rounded-2xl bg-white/5 border border-white/10 mb-3"
        >
          <MapPin size={18} className="text-[#FF6B9D]" />
          <span className="text-white/90">此刻在 {currentPOI}</span>
        </button>

        {/* 时间选择器 */}
        <div className="flex gap-2">
          {TIME_RANGES.map((range) => (
            <button
              key={range.type}
              onClick={() => handleTimeRangeChange(range.type)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                selectedTimeRange === range.type
                  ? "bg-[#FF6B9D] text-white"
                  : "bg-white/10 text-white/60 hover:bg-white/15"
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* ========== 刷新指示器 ========== */}
      <AnimatePresence>
        {isRefreshing && (
          <motion.div
            className="flex justify-center py-2"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-5 h-5 border-2 border-[#FF6B9D]/30 border-t-[#FF6B9D] rounded-full"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========== 动态列表 ========== */}
      <div className="px-4 pb-8">
        <AnimatePresence mode="wait">
          {isLoading ? (
            // 骨架屏
            <motion.div
              key="loading"
              className="space-y-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {[...Array(3)].map((_, i) => (
                <div key={i} className="p-4 rounded-2xl bg-white/5 animate-pulse">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-white/10" />
                    <div className="flex-1">
                      <div className="w-20 h-4 bg-white/10 rounded mb-1" />
                      <div className="w-16 h-3 bg-white/5 rounded" />
                    </div>
                  </div>
                  <div className="w-full h-20 bg-white/10 rounded-lg" />
                </div>
              ))}
            </motion.div>
          ) : filteredFeed.length > 0 ? (
            // 动态列表
            <motion.div
              key="feed"
              className="space-y-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {filteredFeed.map((item, index) => (
                <motion.div
                  key={item.id}
                  className="p-4 rounded-2xl bg-white/5 border border-white/10"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  {/* 用户信息 */}
                  <div className="flex items-center gap-3 mb-3">
                    <button
                      onClick={() => onViewProfile?.(item.userId)}
                      className="relative"
                    >
                      <img
                        src={item.userAvatar}
                        alt={item.userNickname}
                        className="w-10 h-10 rounded-full object-cover border border-white/10"
                      />
                    </button>
                    <div className="flex-1">
                      <div className="text-white font-medium text-[15px]">
                        {item.userNickname}
                      </div>
                      <div className="text-white/40 text-[13px]">
                        {formatTimeAgo(item.createdAt, selectedTimeRange)}
                      </div>
                    </div>
                  </div>

                  {/* 文字内容 */}
                  {item.content && (
                    <p className="text-white/90 text-[15px] leading-relaxed mb-3">
                      {item.content}
                    </p>
                  )}

                  {/* 图片内容 */}
                  {item.images && item.images.length > 0 && (
                    <div className={`grid gap-1 ${getImageGridClass(item.images.length)} mb-3`}>
                      {item.images.map((image, imgIndex) => (
                        <button
                          key={imgIndex}
                          onClick={() => handleImageClick(item.images!, imgIndex)}
                          className={`relative overflow-hidden rounded-lg ${getImageAspectClass(
                            item.images!.length,
                            imgIndex
                          )}`}
                        >
                          <img
                            src={image}
                            alt={`图片 ${imgIndex + 1}`}
                            className="w-full h-full object-cover"
                          />
                          {/* 更多图片遮罩 */}
                          {item.images!.length > 9 && imgIndex === 8 && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                              <span className="text-white font-medium">
                                +{item.images!.length - 9}
                              </span>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* 传纸条按钮 */}
                  <div className="flex justify-end">
                    <button
                      onClick={() => handleSendNote(item)}
                      disabled={sentNotes.has(item.id)}
                      className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                        sentNotes.has(item.id)
                          ? "bg-white/5 text-white/40 cursor-not-allowed"
                          : "border border-[#FF6B9D] text-[#FF6B9D] hover:bg-[#FF6B9D]/10"
                      }`}
                    >
                      <Mail size={16} />
                      <span>{sentNotes.has(item.id) ? "已发送" : "传纸条"}</span>
                    </button>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            // 空状态
            <motion.div
              key="empty"
              className="flex flex-col items-center justify-center py-20"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-4">
                <Mail size={40} className="text-white/30" />
              </div>
              <p className="text-white/60 text-base">暂无其他人的动态，快去打卡吧~</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ========== 图片预览弹窗 ========== */}
      <AnimatePresence>
        {previewImage && (
          <motion.div
            className="fixed inset-0 z-50 bg-black flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClosePreview}
          >
            {/* 关闭按钮 */}
            <button
              className="absolute top-12 left-4 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 text-white z-10"
              onClick={handleClosePreview}
            >
              <X size={24} />
            </button>

            {/* 图片计数器 */}
            <div className="absolute top-12 right-4 text-white/80 text-sm">
              {previewIndex + 1} / {previewImages.length}
            </div>

            {/* 图片 */}
            <motion.img
              key={previewImage}
              src={previewImage}
              alt="预览"
              className="max-w-full max-h-full object-contain"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
            />

            {/* 左右切换按钮 */}
            {previewImages.length > 1 && (
              <>
                {previewIndex > 0 && (
                  <button
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 text-white"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePrevImage();
                    }}
                  >
                    <ChevronLeft size={24} />
                  </button>
                )}
                {previewIndex < previewImages.length - 1 && (
                  <button
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full bg-white/10 text-white"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNextImage();
                    }}
                  >
                    <ChevronLeft size={24} className="rotate-180" />
                  </button>
                )}
              </>
            )}

            {/* 底部指示器 */}
            {previewImages.length > 1 && (
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
                {previewImages.map((_, index) => (
                  <button
                    key={index}
                    onClick={(e) => {
                      e.stopPropagation();
                      setPreviewIndex(index);
                      setPreviewImage(previewImages[index]);
                    }}
                    className={`w-2 h-2 rounded-full transition-all duration-200 ${
                      index === previewIndex ? "bg-white w-4" : "bg-white/40"
                    }`}
                  />
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      )}

      {/* ========== 传纸条面板 ========== */}
      <NotePanel
        visible={showNotePanel}
        onClose={() => setShowNotePanel(false)}
        targetUserId={noteTarget.userId}
        targetUserName={noteTarget.userName}
        onSend={handleNoteSend}
      />
    </div>
  );
}
