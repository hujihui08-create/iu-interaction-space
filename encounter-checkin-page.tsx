"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, MapPin, ChevronRight, X, Plus, Image as ImageIcon } from "lucide-react";

// ============ 类型定义 ============

interface POI {
  id: string;
  name: string;
  distance: number;
  icon?: string;
}

interface Location {
  lat: number;
  lng: number;
  address: string;
}

interface CheckInData {
  content: string;
  images: string[];
  location: Location | null;
  poi: POI | null;
}

interface EncounterCheckInPageProps {
  onBack?: () => void;
  onPublish?: (data: CheckInData) => void;
  onChangeLocation?: () => void;
  onChangePOI?: () => void;
  initialLocation?: Location;
}

// ============ 常量配置 ============

const MAX_CONTENT_LENGTH = 500;
const MAX_IMAGES = 9;
const MAX_IMAGE_SIZE_MB = 10;
const COOLDOWN_MINUTES = 5;
const DAILY_LIMIT = 10;

const MOCK_POI: POI = {
  id: "1",
  name: "瑞幸咖啡",
  distance: 50,
};

const MOCK_LOCATION: Location = {
  lat: 22.5431,
  lng: 114.0579,
  address: "凯德广场1号",
};

// ============ 辅助函数 ============

function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${meters}米`;
  }
  return `${(meters / 1000).toFixed(1)}公里`;
}

function getTodayKey(): string {
  const today = new Date();
  return `checkin_count_${today.getFullYear()}_${today.getMonth()}_${today.getDate()}`;
}

function getLastCheckInKey(): string {
  return "last_checkin_time";
}

function getDraftKey(): string {
  return "checkin_draft";
}

// ============ 组件 ============

export default function EncounterCheckInPage({
  onBack,
  onPublish,
  onChangeLocation,
  onChangePOI,
  initialLocation = MOCK_LOCATION,
}: EncounterCheckInPageProps) {
  // ========== 状态 ==========
  const [content, setContent] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [location, setLocation] = useState<Location | null>(initialLocation);
  const [poi, setPoi] = useState<POI | null>(MOCK_POI);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [showRetry, setShowRetry] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ========== 频率限制检查 ==========
  const checkFrequencyLimit = useCallback((): { allowed: boolean; message?: string } => {
    // 检查每日上限
    const todayCount = parseInt(localStorage.getItem(getTodayKey()) || "0");
    if (todayCount >= DAILY_LIMIT) {
      return { allowed: false, message: "今日打卡次数已达上限，明天再来吧~" };
    }

    // 检查冷却时间
    const lastCheckIn = localStorage.getItem(getLastCheckInKey());
    if (lastCheckIn) {
      const lastTime = new Date(lastCheckIn).getTime();
      const now = Date.now();
      const diffMinutes = (now - lastTime) / (1000 * 60);
      if (diffMinutes < COOLDOWN_MINUTES) {
        const remaining = Math.ceil(COOLDOWN_MINUTES - diffMinutes);
        return { allowed: false, message: `打卡太频繁啦，请${remaining}分钟后再试~` };
      }
    }

    return { allowed: true };
  }, []);

  // ========== 草稿管理 ==========
  useEffect(() => {
    // 恢复草稿
    const draft = localStorage.getItem(getDraftKey());
    if (draft) {
      try {
        const draftData = JSON.parse(draft);
        setContent(draftData.content || "");
        setImages(draftData.images || []);
        if (draftData.location) setLocation(draftData.location);
        if (draftData.poi) setPoi(draftData.poi);
      } catch {
        // 草稿解析失败，忽略
      }
    }
  }, []);

  useEffect(() => {
    // 自动保存草稿
    const draftData = { content, images, location, poi };
    localStorage.setItem(getDraftKey(), JSON.stringify(draftData));
  }, [content, images, location, poi]);

  // ========== 内容输入 ==========
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (value.length <= MAX_CONTENT_LENGTH) {
      setContent(value);
      setPublishError(null);
    }
  };

  // ========== 图片管理 ==========
  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const remainingSlots = MAX_IMAGES - images.length;
    const filesToProcess = Array.from(files).slice(0, remainingSlots);

    filesToProcess.forEach((file) => {
      // 检查文件大小
      if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
        alert(`图片大小不能超过${MAX_IMAGE_SIZE_MB}MB`);
        return;
      }

      // 读取文件为DataURL
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setImages((prev) => [...prev, event.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });

    // 重置input
    e.target.value = "";
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  // ========== 获取图片布局 ==========
  const getImageGridClass = (count: number): string => {
    if (count === 1) return "grid-cols-1";
    if (count === 2) return "grid-cols-2";
    if (count === 3) return "grid-cols-3";
    if (count === 4) return "grid-cols-2";
    return "grid-cols-3";
  };

  // ========== 发布 ==========
  const handlePublish = async () => {
    // 检查频率限制
    const limitCheck = checkFrequencyLimit();
    if (!limitCheck.allowed) {
      setPublishError(limitCheck.message || "发布受限");
      return;
    }

    // 检查位置信息
    if (!location) {
      setPublishError("请选择打卡位置");
      return;
    }

    setIsPublishing(true);
    setPublishError(null);
    setShowRetry(false);

    try {
      // 模拟发布请求
      await new Promise((resolve, reject) => {
        setTimeout(() => {
          // 模拟90%成功率
          if (Math.random() > 0.1) {
            resolve(true);
          } else {
            reject(new Error("网络异常，请重试"));
          }
        }, 1500);
      });

      // 更新频率限制记录
      localStorage.setItem(getLastCheckInKey(), new Date().toISOString());
      const todayCount = parseInt(localStorage.getItem(getTodayKey()) || "0");
      localStorage.setItem(getTodayKey(), (todayCount + 1).toString());

      // 清除草稿
      localStorage.removeItem(getDraftKey());

      // 调用发布成功回调
      onPublish?.({
        content,
        images,
        location,
        poi,
      });
    } catch (error) {
      setPublishError(error instanceof Error ? error.message : "发布失败");
      setShowRetry(true);
    } finally {
      setIsPublishing(false);
    }
  };

  // ========== 重试/稍后 ==========
  const handleRetry = () => {
    handlePublish();
  };

  const handleLater = () => {
    // 草稿已自动保存，直接返回
    onBack?.();
  };

  // ========== 判断是否可以发布 ==========
  const canPublish = location !== null && !isPublishing;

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

      {/* ========== 可滚动内容区域 ========== */}
      <div className="px-4 pb-40 overflow-y-auto">
        {/* ========== 文字输入区 ========== */}
        <motion.div
          className="mb-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <textarea
            value={content}
            onChange={handleContentChange}
            placeholder="输入此刻的想法"
            className="w-full h-32 bg-transparent text-white placeholder-white/40 resize-none focus:outline-none text-base leading-relaxed"
            style={{
              borderBottom: "1px solid rgba(255,255,255,0.2)",
            }}
          />
          <div className="flex justify-end mt-2">
            <span className={`text-xs ${content.length >= MAX_CONTENT_LENGTH ? "text-[#FF6B9D]" : "text-white/40"}`}>
              {content.length}/{MAX_CONTENT_LENGTH}
            </span>
          </div>
        </motion.div>

        {/* ========== 图片添加区 ========== */}
        <motion.div
          className="mb-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <div className={`grid gap-1 ${getImageGridClass(images.length)}`}>
            {/* 图片列表 */}
            {images.map((image, index) => (
              <motion.div
                key={index}
                className="relative aspect-square rounded-lg overflow-hidden bg-white/5"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <img
                  src={image}
                  alt={`图片 ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => handleRemoveImage(index)}
                  className="absolute top-1 right-1 w-6 h-6 flex items-center justify-center rounded-full bg-black/50 text-white"
                >
                  <X size={14} />
                </button>
              </motion.div>
            ))}
            {/* 添加按钮 */}
            {images.length < MAX_IMAGES && (
              <motion.button
                onClick={handleImageClick}
                className="aspect-square rounded-lg border-2 border-dashed border-white/20 flex flex-col items-center justify-center bg-white/5"
                whileHover={{ scale: 1.02, borderColor: "rgba(255,255,255,0.3)" }}
                whileTap={{ scale: 0.98 }}
              >
                <Plus size={24} className="text-white/40 mb-1" />
                <span className="text-xs text-white/40">{images.length}/{MAX_IMAGES}</span>
              </motion.button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleImageSelect}
          />
        </motion.div>

        {/* ========== 位置信息区 ========== */}
        <motion.div
          className="mb-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="text-xs text-white/40 mb-2">📍 我的位置</div>
          <button
            onClick={onChangeLocation}
            className="w-full flex items-center justify-between py-3"
          >
            <span className="text-white/90">{location?.address || "选择位置"}</span>
            <div className="flex items-center text-[#FF6B9D]">
              <span className="text-sm mr-1">更换</span>
              <ChevronRight size={16} />
            </div>
          </button>
        </motion.div>

        {/* ========== POI关联区 ========== */}
        {poi && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
          >
            <button
              onClick={onChangePOI}
              className="w-full flex items-center gap-3 p-4 rounded-2xl bg-white/5 border border-white/10"
            >
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FF6B9D] to-[#F1A7C5] flex items-center justify-center">
                <MapPin size={20} className="text-white" />
              </div>
              <div className="flex-1 text-left">
                <div className="text-white font-medium">{poi.name}</div>
                <div className="text-xs text-white/40">距您{formatDistance(poi.distance)}</div>
              </div>
              <ChevronRight size={20} className="text-white/40" />
            </button>
          </motion.div>
        )}
      </div>

      {/* ========== 底部发布按钮区 ========== */}
      <motion.div
        className="fixed bottom-0 left-0 right-0 z-30 px-4 pb-8 pt-4 bg-gradient-to-t from-[#1E1B38] via-[#1E1B38]/95 to-transparent"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        {/* 错误提示 */}
        <AnimatePresence>
          {publishError && (
            <motion.div
              className="mb-3 px-4 py-2 rounded-lg bg-red-500/20 text-red-400 text-sm text-center"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {publishError}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 发布按钮 */}
        {showRetry ? (
          <div className="flex gap-3">
            <motion.button
              onClick={handleLater}
              className="flex-1 py-3.5 rounded-xl text-white/60 font-medium text-base"
            >
              稍后再试
            </motion.button>
            <motion.button
              onClick={handleRetry}
              className="flex-[1.5] py-3.5 rounded-xl font-medium text-base border-2 border-[#FF6B9D] text-[#FF6B9D]"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              重试发布
            </motion.button>
          </div>
        ) : (
          <motion.button
            onClick={handlePublish}
            disabled={!canPublish}
            className={`w-full py-3.5 rounded-xl font-medium text-base transition-all duration-200 ${
              isPublishing
                ? "bg-[#FF6B9D]/50 text-white/80"
                : canPublish
                ? "text-white"
                : "bg-white/10 text-white/40 cursor-not-allowed"
            }`}
            style={
              canPublish && !isPublishing
                ? { background: "linear-gradient(135deg, #FF6B9D 0%, #F1A7C5 100%)" }
                : undefined
            }
            whileHover={canPublish && !isPublishing ? { scale: 1.02 } : undefined}
            whileTap={canPublish && !isPublishing ? { scale: 0.98 } : undefined}
          >
            {isPublishing ? (
              <span className="flex items-center justify-center gap-2">
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                />
                发布中
              </span>
            ) : (
              "发布"
            )}
          </motion.button>
        )}
      </motion.div>
    </div>
  );
}
