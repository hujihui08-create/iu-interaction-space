"use client";

import React, { useState, useRef, useEffect, useCallback, createContext, useContext } from "react";
import { useNavigation, ROUTES } from "./navigation-context";
import type {
  PostVisibility,
  TopicMention,
  UserMention,
  SocialPost,
} from "./types/social-circle";
import { mockPosts, mockTopics, mockUsers } from "./data/social-circle-mock-data";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Camera,
  ImagePlus,
  PenLine,
  MapPin,
  Hash,
  Check,
  Loader2,
  Globe,
  Users,
  Lock,
  AlertCircle,
  Heart,
  ImageOff,
  Play,
  RefreshCw,
  ZoomIn,
  ZoomOut,
  Wifi,
  WifiOff,
  Clock,
  AlertTriangle,
} from "lucide-react";

// ============ 甯搁噺 ============

const MAX_CONTENT_LENGTH = 500;
const MAX_IMAGES = 9;
const EDIT_TIME_LIMIT_HOURS = 24;

// ============ 绫诲瀷瀹氫箟 ============

interface SocialCircleEditPageProps {
  onBack?: () => void;
  onSaveSuccess?: (data: {
    content: string;
    images: string[];
    topics: TopicMention[];
    mentions: UserMention[];
    visibility: PostVisibility;
    location?: string;
    editedAt: string;
    postId: string;
  }) => void;
  postId?: string;
  [key: string]: any;
}

// ============ 缃戠粶鐘舵€?Context ============

interface NetworkContextType {
  isOnline: boolean;
  simulateOffline: () => void;
  simulateOnline: () => void;
}

const NetworkContext = createContext<NetworkContextType>({
  isOnline: true,
  simulateOffline: () => {},
  simulateOnline: () => {},
});

function useNetwork() {
  return useContext(NetworkContext);
}

// ============ Part C: 缃戠粶寮傚父鐘舵€佹潯 ============

function NetworkStatusBar() {
  const { isOnline, simulateOnline } = useNetwork();

  if (isOnline) return null;

  return (
    <div className="fixed top-0 left-0 right-0 bg-yellow-500/90 text-black text-center py-2 text-sm z-[100] flex items-center justify-center gap-2">
      <WifiOff size={14} className="shrink-0" />
      <span>缃戠粶杩炴帴寮傚父锛岃妫€鏌ョ綉缁?/span>
      <button
        onClick={simulateOnline}
        className="ml-2 px-3 py-0.5 bg-black/10 hover:bg-black/20 rounded-full text-xs font-medium transition-colors"
      >
        閲嶈瘯
      </button>
    </div>
  );
}

// ============ Part B: 鍥剧墖鍏ㄥ睆娴忚鍣?ImageViewer ============

interface ImageViewerProps {
  images: string[];
  initialIndex: number;
  visible: boolean;
  onClose: () => void;
}

export function ImageViewer({ images, initialIndex, visible, onClose }: ImageViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);
  const [translateX, setTranslateX] = useState(0);
  const [translateY, setTranslateY] = useState(0);
  const [showUI, setShowUI] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartY, setDragStartY] = useState(0);
  const [currentDragY, setCurrentDragY] = useState(0);
  const [imageError, setImageError] = useState<Record<number, boolean>>({});
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const pinchStartRef = useRef<number | null>(null);

  useEffect(() => {
    if (visible) {
      setCurrentIndex(initialIndex);
      setScale(1);
      setTranslateX(0);
      setTranslateY(0);
      setShowUI(true);
      setImageError({});
    }
  }, [visible, initialIndex]);

  // 閿洏瀵艰埅
  useEffect(() => {
    if (!visible) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") handlePrev();
      else if (e.key === "ArrowRight") handleNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [visible, currentIndex]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      resetTransform();
    }
  }, [currentIndex]);

  const handleNext = useCallback(() => {
    if (currentIndex < images.length - 1) {
      setCurrentIndex(currentIndex + 1);
      resetTransform();
    }
  }, [currentIndex, images.length]);

  const resetTransform = () => {
    setScale(1);
    setTranslateX(0);
    setTranslateY(0);
  };

  // 鍗曞嚮鍒囨崲 UI 鏄鹃殣
  const handleClick = useCallback(() => {
    setShowUI((prev) => !prev);
  }, []);

  // 瑙︽懜婊戝姩鍒囨崲鍥剧墖
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      setIsDragging(true);
      setDragStartY(e.touches[0].clientY);
      setCurrentDragY(0);
    } else if (e.touches.length === 2) {
      // 鍙屾寚鎹忓悎寮€濮?      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartRef.current = Math.sqrt(dx * dx + dy * dy);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current || e.touches.length !== 1) return;

    const deltaX = e.touches[0].clientX - touchStartRef.current.x;
    const deltaY = e.touches[0].clientY - touchStartRef.current.y;

    // 涓嬫粦妫€娴?dismiss
    if (deltaY > 30) {
      setCurrentDragY(deltaY);
    }

    // 宸﹀彸婊戝姩鍒囨崲锛堜粎鍦?scale=1 鏃讹級
    if (scale === 1 && Math.abs(deltaX) > 30) {
      // 涓嶅湪杩欓噷澶勭悊锛屽湪 touchEnd 涓鐞?    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;

    const deltaX = e.changedTouches[0].clientX - touchStartRef.current.x;
    const deltaY = e.changedTouches[0].clientY - touchStartRef.current.y;

    // 涓嬫粦 dismiss锛氳秴杩囧睆骞曢珮搴?30%
    if (deltaY > window.innerHeight * 0.3) {
      onClose();
      touchStartRef.current = null;
      setIsDragging(false);
      setCurrentDragY(0);
      return;
    }

    // 宸﹀彸婊戝姩鍒囨崲
    if (scale === 1 && Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX > 0 && currentIndex > 0) handlePrev();
      else if (deltaX < 0 && currentIndex < images.length - 1) handleNext();
    }

    touchStartRef.current = null;
    setIsDragging(false);
    setCurrentDragY(0);
  };

  // 缂╂斁澶勭悊
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setScale((prev) => Math.min(3, Math.max(1, prev + delta)));
  };

  const handleZoomIn = () => setScale((prev) => Math.min(3, prev + 0.5));
  const handleZoomOut = () => setScale((prev) => Math.max(1, prev - 0.5));

  // 鍥剧墖鍔犺浇澶辫触澶勭悊
  const handleImageError = (idx: number) => {
    setImageError((prev) => ({ ...prev, [idx]: true }));
  };

  const handleRetryImage = (idx: number) => {
    setImageError((prev) => ({ ...prev, [idx]: false }));
  };

  if (!visible || images.length === 0) return null;

  const currentSrc = images[currentIndex];

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 bg-black z-[60] flex items-center justify-center"
      style={{
        animation: "viewerFadeIn 0.25s ease-out",
        transform: currentDragY > 0 ? `translateY(${currentDragY}px)` : undefined,
        transition: currentDragY === 0 ? "transform 0.15s ease-out" : "none",
      }}
      onClick={handleClick}
    >
      {/* 椤堕儴瀵艰埅鏍?*/}
      <div
        className={`absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 h-12 bg-gradient-to-b from-black/60 to-transparent transition-opacity duration-200 ${
          showUI ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        <button
          onClick={(e) => { e.stopPropagation(); onClose(); }}
          className="w-9 h-9 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors"
        >
          <X size={20} className="text-white" />
        </button>
        <span className="text-white/80 text-sm font-medium">
          {currentIndex + 1} / {images.length}
        </span>
        <div className="w-9" />
      </div>

      {/* 鍥剧墖鍖哄煙 */}
      <div
        className="relative w-full h-full flex items-center justify-center overflow-hidden cursor-zoom-in"
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {!imageError[currentIndex] ? (
          <img
            key={currentIndex}
            src={currentSrc}
            alt={`鍥剧墖 ${currentIndex + 1}`}
            onError={() => handleImageError(currentIndex)}
            draggable={false}
            className="max-w-full max-h-full object-contain select-none"
            style={{
              transform: `scale(${scale}) translate(${translateX}px, ${translateY}px)`,
              transition: scale === 1 ? "transform 0.2s ease-out" : "none",
            }}
          />
        ) : (
          /* Part C: 鍥剧墖鍔犺浇澶辫触鍗犱綅 */
          <div className="flex flex-col items-center justify-center gap-4 w-64 h-64 rounded-2xl bg-gradient-to-br from-[#2A2545] to-[#1E1B38] border border-white/10">
            <ImageOff size={48} className="text-white/30" />
            <p className="text-white/40 text-sm">鍥剧墖鍔犺浇澶辫触</p>
            <button
              onClick={(e) => { e.stopPropagation(); handleRetryImage(currentIndex); }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#B39EEB]/20 text-[#B39EEB] text-sm hover:bg-[#B39EEB]/30 transition-colors"
            >
              <RefreshCw size={14} />
              鐐瑰嚮閲嶆柊鍔犺浇
            </button>
          </div>
        )}
      </div>

      {/* 宸︾澶?*/}
      {currentIndex > 0 && showUI && (
        <button
          onClick={(e) => { e.stopPropagation(); handlePrev(); }}
          className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/30 hover:bg-black/50 flex items-center justify-center transition-colors z-10"
        >
          <ChevronLeft size={24} className="text-white" />
        </button>
      )}

      {/* 鍙崇澶?*/}
      {currentIndex < images.length - 1 && showUI && (
        <button
          onClick={(e) => { e.stopPropagation(); handleNext(); }}
          className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/30 hover:bg-black/50 flex items-center justify-center transition-colors z-10"
        >
          <ChevronRight size={24} className="text-white" />
        </button>
      )}

      {/* 搴曢儴鎿嶄綔鏍?*/}
      <div
        className={`absolute bottom-0 left-0 right-0 z-10 flex items-center justify-center gap-6 pb-8 pt-4 bg-gradient-to-t from-black/60 to-transparent transition-opacity duration-200 ${
          showUI ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      >
        {/* 璁℃暟鍣?*/}
        <span className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/70 text-sm font-medium bg-black/40 px-3 py-1 rounded-full">
          {currentIndex + 1} / {images.length}
        </span>

        {/* 缂╂斁鎸夐挳 */}
        <button
          onClick={(e) => { e.stopPropagation(); handleZoomOut(); }}
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          disabled={scale <= 1}
        >
          <ZoomOut size={18} className="text-white" />
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); handleZoomIn(); }}
          className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
          disabled={scale >= 3}
        >
          <ZoomIn size={18} className="text-white" />
        </button>
      </div>

      {/* 鍏ュ満鍔ㄧ敾鏍峰紡 */}
      <style>{`
        @keyframes viewerFadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to   { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

// ============ Part D: 澧炲己鐗堢偣璧炵粍浠?============

interface EnhancedLikeButtonProps {
  initialLiked?: boolean;
  initialCount?: number;
  size?: 'sm' | 'md' | 'lg';
  onChange?: (liked: boolean, count: number) => void;
}

export function EnhancedLikeButton({
  initialLiked = false,
  initialCount = 0,
  size = 'md',
  onChange,
}: EnhancedLikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [animating, setAnimating] = useState(false);
  const [displayCount, setDisplayCount] = useState(initialCount);
  const countRef = useRef(initialCount);

  // 鍔ㄧ敾鍙傛暟閰嶇疆
  const likeAnimation = {
    initial: { scale: 1 },
    animate: { scale: [1, 1.3, 1] },
    transition: { duration: 0.3, type: "spring" as const, stiffness: 400 },
  };

  const sizeClasses = {
    sm: { icon: 16, text: "xs", container: "gap-1" },
    md: { icon: 20, text: "sm", container: "gap-1.5" },
    lg: { icon: 24, text: "base", container: "gap-2" },
  };

  const s = sizeClasses[size];

  const handleToggle = () => {
    const newLiked = !liked;
    setLiked(newLiked);
    setAnimating(true);

    // 鏁板瓧璁℃暟鍣ㄦ粴鍔ㄥ姩鐢?    const targetCount = newLiked ? count + 1 : count - 1;
    animateCount(targetCount);
    setCount(targetCount);

    // 瑙﹁鍙嶉
    try {
      navigator.vibrate?.(10);
    } catch {
      // 璁惧涓嶆敮鎸佽Е瑙夊弽棣堬紝蹇界暐
    }

    onChange?.(newLiked, targetCount);

    setTimeout(() => setAnimating(false), 300);
  };

  // 璁℃暟鍣ㄦ粴鍔ㄥ姩鐢?  const animateCount = (target: number) => {
    const start = countRef.current;
    const diff = target - start;
    const steps = 10;
    let step = 0;

    const interval = setInterval(() => {
      step++;
      const progress = step / steps;
      // easeOutQuad
      const eased = 1 - (1 - progress) * (1 - progress);
      const current = Math.round(start + diff * eased);
      setDisplayCount(current);

      if (step >= steps) {
        clearInterval(interval);
        setDisplayCount(target);
        countRef.current = target;
      }
    }, 25);
  };

  return (
    <button
      onClick={handleToggle}
      className={`inline-flex items-center ${s.container} transition-colors ${
        liked ? "text-[#F1A7C5]" : "text-white/50 hover:text-white/70"
      }`}
    >
      <Heart
        size={s.icon}
        className="transition-all duration-300"
        style={
          animating
            ? {
                animation: "likeBounce 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
                fill: liked ? "#F1A7C5" : "none",
                color: liked ? "#F1A7C5" : undefined,
              }
            : {
                fill: liked ? "#F1A7C5" : "none",
                color: liked ? "#F1A7C5" : undefined,
              }
        }
      />
      <span
        className={`font-medium text-${s.text} transition-all duration-200 ${
          animating ? "transform scale-110" : ""
        }`}
        style={{ display: "inline-block", minWidth: "1ch" }}
      >
        {displayCount}
      </span>

      <style>{`
        @keyframes likeBounce {
          0%   { transform: scale(1); }
          35%  { transform: scale(1.3); }
          100% { transform: scale(1); }
        }
      `}</style>
    </button>
  );
}

// ============ Part E: 瑙嗛鎾斁鍣ㄥ熀纭€鐗?============

interface VideoPlayerProps {
  src: string;
  coverUrl: string;
  duration: number;
  className?: string;
}

export function VideoPlayer({ src, coverUrl, duration, className = "" }: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const formatDuration = (seconds: number): string => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const handlePlay = () => {
    setLoading(true);
    setError(false);

    // 妯℃嫙瑙嗛鍔犺浇
    setTimeout(() => {
      setLoading(false);
      setIsPlaying(true);
      alert(`鎾斁瑙嗛: ${src}\n\n锛堝疄闄呴」鐩腑浣跨敤 <video> 鏍囩鎴栫涓夋柟鎾斁鍣級`);
    }, 800);
  };

  const handleRetry = () => {
    setError(false);
    handlePlay();
  };

  return (
    <div className={`w-full rounded-lg overflow-hidden relative ${className}`}>
      {!isPlaying && !error ? (
        /* 灏侀潰妯″紡 */
        <>
          <img
            src={coverUrl}
            alt="瑙嗛灏侀潰"
            className="w-full aspect-video object-cover"
          />
          {/* 鎾斁鎸夐挳 */}
          <button
            onClick={handlePlay}
            className="absolute inset-0 flex items-center justify-center group"
          >
            <div className="w-14 h-14 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center group-hover:bg-black/55 group-hover:scale-110 transition-all duration-200">
              {loading ? (
                <Loader2 size={28} className="text-white animate-spin" />
              ) : (
                <Play size={28} className="text-white ml-1" />
              )}
            </div>
          </button>
          {/* 鏃堕暱鏍囩 */}
          <div className="absolute bottom-2 right-2 bg-black/60 px-2 py-0.5 rounded text-xs text-white font-medium">
            {formatDuration(duration)}
          </div>
        </>
      ) : error ? (
        /* 澶辫触鐘舵€?*/
        <div className="w-full aspect-video bg-[#2A2545] flex flex-col items-center justify-center gap-3">
          <AlertTriangle size={32} className="text-white/30" />
          <p className="text-white/40 text-sm">鎾斁澶辫触</p>
          <button
            onClick={handleRetry}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#B39EEB]/20 text-[#B39EEB] text-sm hover:bg-[#B39EEB]/30 transition-colors"
          >
            <RefreshCw size={14} />
            鐐瑰嚮閲嶈瘯
          </button>
        </div>
      ) : (
        /* 鎾斁涓崰浣嶏紙瀹為檯浣跨敤 video 鏍囩锛?*/
        <div className="w-full aspect-video bg-black flex items-center justify-center">
          <div className="text-center">
            <Loader2 size={36} className="text-white/50 animate-spin mx-auto mb-2" />
            <p className="text-white/40 text-sm">姝ｅ湪鎾斁...</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ============ 鍙鑼冨洿閫夋嫨闈㈡澘 ============

interface VisibilityPanelProps {
  visible: boolean;
  current: PostVisibility;
  onSelect: (v: PostVisibility) => void;
  onClose: () => void;
  disabled?: boolean;
}

function VisibilityPanel({ visible, current, onSelect, onClose, disabled }: VisibilityPanelProps) {
  if (!visible) return null;

  const options: Array<{ value: PostVisibility; label: string; icon: React.ReactNode; desc: string }> = [
    { value: "public", label: "鍏紑", icon: <Globe size={22} />, desc: "鎵€鏈変汉鍙" },
    { value: "friends", label: "濂藉弸鍙", icon: <Users size={22} />, desc: "浠呭ソ鍙嬪彲瑙? },
    { value: "private", label: "浠呰嚜宸卞彲瑙?, icon: <Lock size={22} />, desc: "鍙湁鑷繁鑳界湅鍒? },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={!disabled ? onClose : undefined} />
      <div
        className="relative w-full max-w-lg rounded-t-2xl bg-[#2A2545] p-6 pb-8"
        style={{ animation: "slideUp 0.35s ease-out" }}
      >
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-5" />
        <h3 className="text-white text-lg font-semibold mb-3">璁剧疆鍙鑼冨洿</h3>
        <div className="space-y-1">
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => {
                if (!disabled) {
                  onSelect(opt.value);
                  onClose();
                }
              }}
              disabled={disabled}
              className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-colors ${
                current === opt.value
                  ? "bg-[#B39EEB]/15 border border-[#B39EEB]/30"
                  : "hover:bg-white/5"
              } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <span className={`${current === opt.value ? "text-[#B39EEB]" : "text-white/50"}`}>
                {opt.icon}
              </span>
              <div className="flex-1 text-left">
                <p className={`font-medium ${current === opt.value ? "text-white" : "text-white/80"}`}>
                  {opt.label}
                </p>
                <p className="text-xs text-white/40 mt-0.5">{opt.desc}</p>
              </div>
              {current === opt.value && (
                <Check size={18} className="text-[#B39EEB]" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============ 璇濋鎺ㄨ崘鍒楄〃 ============

interface TopicSuggestionListProps {
  visible: boolean;
  filter: string;
  topics: typeof mockTopics;
  onSelect: (topic: TopicMention) => void;
  onClose: () => void;
}

function TopicSuggestionList({
  visible,
  filter,
  topics,
  onSelect,
  onClose,
}: TopicSuggestionListProps) {
  if (!visible) return null;

  const filtered = filter
    ? topics.filter((t) => t.name.includes(filter))
    : topics;

  return (
    <div className="bg-[#2A2545] rounded-xl overflow-hidden border border-white/5 shadow-xl">
      <div className="max-h-56 overflow-y-auto">
        {filtered.length > 0 ? (
          filtered.map((t) => (
            <button
              key={t.id}
              onClick={() => onSelect(t)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left"
            >
              <Hash size={16} className="text-[#8BB5FF] shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#8BB5FF]">{t.name}</p>
                <p className="text-xs text-white/30 truncate">{t.description}</p>
              </div>
              <span className="text-xs text-white/30 shrink-0">{t.postCount}鏉″姩鎬?/span>
            </button>
          ))
        ) : (
          <p className="px-4 py-6 text-center text-white/30 text-sm">鏃犲尮閰嶈瘽棰?/p>
        )}
      </div>
    </div>
  );
}

// ============ @鐢ㄦ埛鎺ㄨ崘鍒楄〃 ============

interface UserSuggestionListProps {
  visible: boolean;
  filter: string;
  users: typeof mockUsers;
  onSelect: (user: UserMention) => void;
  onClose: () => void;
}

function UserSuggestionList({
  visible,
  filter,
  users,
  onSelect,
  onClose,
}: UserSuggestionListProps) {
  if (!visible) return null;

  const filtered = filter
    ? users.filter((u) => u.name.includes(filter))
    : users;

  return (
    <div className="bg-[#2A2545] rounded-xl overflow-hidden border border-white/5 shadow-xl">
      <div className="max-h-56 overflow-y-auto">
        {filtered.length > 0 ? (
          filtered.map((u) => (
            <button
              key={u.id}
              onClick={() =>
                onSelect({ id: u.id, name: u.name, avatar: u.avatar })
              }
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left"
            >
              <img
                src={u.avatar}
                alt={u.name}
                className="w-8 h-8 rounded-full object-cover shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#8BB5FF]">
                  @{u.name}
                </p>
                <p className="text-xs text-white/30">
                  {u.tags.join(" / ")}
                </p>
              </div>
            </button>
          ))
        ) : (
          <p className="px-4 py-6 text-center text-white/30 text-sm">
            鏃犲尮閰嶅ソ鍙?          </p>
        )}
      </div>
    </div>
  );
}

// ============ 涓荤紪杈戦〉闈㈢粍浠?============

export default function SocialCircleEditPage({
  onBack,
  onSaveSuccess,
  postId: propPostId,
}: SocialCircleEditPageProps) {
  const { goBack, navigate, history } = useNavigation();
  const { isOnline } = useNetwork();

  // 浠庤矾鐢卞弬鏁拌幏鍙?postId
  const postId = propPostId || (history[history.length - 1]?.state?.postId as string) || "post-001";

  // ---- 鏌ユ壘鍘熷鍔ㄦ€佹暟鎹?----
  const originalPost = mockPosts.find((p) => p.id === postId);

  // ---- 24灏忔椂闄愬埗妫€鏌?----
  const isWithinEditWindow = (() => {
    if (!originalPost) return false;
    const createdAt = new Date(originalPost.createdAt).getTime();
    const now = Date.now();
    const hoursDiff = (now - createdAt) / (1000 * 60 * 60);
    return hoursDiff <= EDIT_TIME_LIMIT_HOURS;
  })();

  // ---- 鐘舵€佸垵濮嬪寲锛堥濉厖鍘熸暟鎹級----
  const [content, setContent] = useState(originalPost?.content ?? "");
  const [images, setImages] = useState<string[]>(originalPost?.images ?? []);
  const [topics, setTopics] = useState<TopicMention[]>(originalPost?.topics ?? []);
  const [mentions, setMentions] = useState<UserMention[]>(originalPost?.mentions ?? []);
  const [visibility, setVisibility] = useState<PostVisibility>(originalPost?.visibility ?? "public");
  const [location, setLocation] = useState<string | undefined>(originalPost?.location);

  // 闈㈡澘鐘舵€?  const [showVisibilityPanel, setShowVisibilityPanel] = useState(false);

  // 杈撳叆杈呭姪鐘舵€?  const [showTopicSuggestions, setShowTopicSuggestions] = useState(false);
  const [showUserSuggestions, setShowUserSuggestions] = useState(false);
  const [topicFilter, setTopicFilter] = useState("");
  const [userFilter, setUserFilter] = useState("");
  const [mentionInputPos, setMentionInputPos] = useState(-1);

  // 淇濆瓨鐘舵€?  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // 鍥剧墖鏌ョ湅鍣ㄧ姸鎬?  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerInitialIndex, setViewerInitialIndex] = useState(0);

  // 鍥剧墖鍒犻櫎鎶栧姩
  const [shakingImageIndex, setShakingImageIndex] = useState<number | null>(null);

  // 缃戠粶妯℃嫙鐘舵€?  const [networkOnline, setNetworkOnline] = useState(true);

  // 鍥剧墖鍔犺浇閿欒鐘舵€?  const [imageLoadErrors, setImageLoadErrors] = useState<Record<number, boolean>>({});

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // ---- 鏂囧瓧杈撳叆澶勭悊锛堣瘽棰?& @鎻愬強锛?----
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (!isWithinEditWindow) return;
    const val = e.target.value;
    setContent(val);

    const cursorPos = e.target.selectionStart;
    const beforeCursor = val.substring(0, cursorPos);

    // 妫€娴?# 瑙﹀彂
    const lastHashIndex = beforeCursor.lastIndexOf("#");
    if (
      lastHashIndex !== -1 &&
      (lastHashIndex === 0 || beforeCursor[lastHashIndex - 1] !== "#")
    ) {
      const afterHash = beforeCursor.substring(lastHashIndex + 1);
      if (
        afterHash.length >= 0 &&
        !afterHash.includes(" ") &&
        !afterHash.includes("#")
      ) {
        setTopicFilter(afterHash);
        setShowTopicSuggestions(true);
        setShowUserSuggestions(false);
        setMentionInputPos(lastHashIndex);
      } else {
        setShowTopicSuggestions(false);
      }
    } else {
      setShowTopicSuggestions(false);
    }

    // 妫€娴?@ 瑙﹀彂
    const lastAtIndex = beforeCursor.lastIndexOf("@");
    if (
      lastAtIndex !== -1 &&
      (lastAtIndex === 0 || beforeCursor[lastAtIndex - 1] !== "@")
    ) {
      const afterAt = beforeCursor.substring(lastAtIndex + 1);
      if (
        afterAt.length >= 0 &&
        !afterAt.includes(" ") &&
        !afterAt.includes("@")
      ) {
        setUserFilter(afterAt);
        setShowUserSuggestions(true);
        setShowTopicSuggestions(false);
        setMentionInputPos(lastAtIndex);
      } else {
        setShowUserSuggestions(false);
      }
    } else {
      setShowUserSuggestions(false);
    }
  };

  // ---- 閫夋嫨璇濋 ----
  const handleSelectTopic = (topic: TopicMention) => {
    if (!isWithinEditWindow) return;
    if (topics.find((t) => t.id === topic.id)) return;

    const beforeCursor = content.substring(0, mentionInputPos);
    const newContent =
      beforeCursor +
      `#${topic.name}#` +
      content.substring(textareaRef.current?.selectionStart ?? content.length).replace(/^#[^#\s]*|#.*$/, "");

    setContent(newContent);
    setTopics([...topics, topic]);
    setShowTopicSuggestions(false);
    setTopicFilter("");

    requestAnimationFrame(() => {
      if (textareaRef.current) {
        const newPos = beforeCursor.length + topic.name.length + 2;
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(newPos, newPos);
      }
    });
  };

  // ---- 閫夋嫨@鐢ㄦ埛 ----
  const handleSelectUser = (user: UserMention) => {
    if (!isWithinEditWindow) return;
    if (mentions.find((m) => m.id === user.id)) return;

    const beforeCursor = content.substring(0, mentionInputPos);
    const newContent =
      beforeCursor +
      `@${user.name}` +
      content.substring(textareaRef.current?.selectionStart ?? content.length).replace(/^@[^@\s]*|@.*$/, "");

    setContent(newContent);
    setMentions([...mentions, user]);
    setShowUserSuggestions(false);
    setUserFilter("");

    requestAnimationFrame(() => {
      if (textareaRef.current) {
        const newPos = beforeCursor.length + user.name.length + 1;
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(newPos, newPos);
      }
    });
  };

  // ---- 鍒犻櫎宸查€夎瘽棰?----
  const handleRemoveTopic = (topicId: string) => {
    if (!isWithinEditWindow) return;
    const topic = topics.find((t) => t.id === topicId);
    if (!topic) return;
    setTopics(topics.filter((t) => t.id !== topicId));
    setContent((prev) => prev.replace(`#${topic.name}#`, ""));
  };

  // ---- 鍒犻櫎宸查€堾鐢ㄦ埛 ----
  const handleRemoveMention = (userId: string) => {
    if (!isWithinEditWindow) return;
    const user = mentions.find((m) => m.id === userId);
    if (!user) return;
    setMentions(mentions.filter((m) => m.id !== userId));
    setContent((prev) => prev.replace(`@${user.name}`, ""));
  };

  // ---- 娣诲姞鍥剧墖锛堟ā鎷燂級 ----
  const handleAddImage = () => {
    if (!isWithinEditWindow) return;
    if (images.length >= MAX_IMAGES) return;
    const url = './assets/local-images/cover-default.jpg';
    setImages([...images, url]);
  };

  // ---- 鍒犻櫎鍥剧墖 ----
  const handleRemoveImage = (index: number) => {
    if (!isWithinEditWindow) return;
    setShakingImageIndex(index);
    setTimeout(() => {
      setImages(images.filter((_, i) => i !== index));
      setShakingImageIndex(null);
    }, 300);
  };

  // ---- 鎵撳紑鍥剧墖鍏ㄥ睆鏌ョ湅鍣?----
  const handleOpenViewer = (index: number) => {
    setViewerInitialIndex(index);
    setViewerVisible(true);
  };

  // ---- 鍥剧墖鍔犺浇澶辫触澶勭悊 ----
  const handleImageError = (index: number) => {
    setImageLoadErrors((prev) => ({ ...prev, [index]: true }));
  };

  const handleRetryImage = (index: number) => {
    setImageLoadErrors((prev) => ({ ...prev, [index]: false }));
  };

  // ---- 娓叉煋甯﹂珮浜殑鏂囨湰鍐呭 ----
  const renderContentPreview = () => {
    if (!content) return null;

    let parts: React.ReactNode[] = [];
    const topicRegex = /#[^#\s]+#/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = topicRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        parts.push(
          <span key={`txt-${lastIndex}`}>{content.slice(lastIndex, match.index)}</span>
        );
      }
      parts.push(
        <span key={`topic-${match.index}`} className="text-[#8BB5FF] font-medium">
          {match[0]}
        </span>
      );
      lastIndex = match.lastIndex;
    }

    const atRegex = /@[^\s@]+/g;
    const remaining = content.slice(lastIndex);
    let atLastIndex = 0;
    let atMatch: RegExpExecArray | null;

    while ((atMatch = atRegex.exec(remaining)) !== null) {
      if (atMatch.index > atLastIndex) {
        parts.push(
          <span key={`at-txt-${atLastIndex}`}>{remaining.slice(atLastIndex, atMatch.index)}</span>
        );
      }
      parts.push(
        <span key={`at-${lastIndex + atMatch.index}`} className="text-[#8BB5FF] font-medium">
          {atMatch[0]}
        </span>
      );
      atLastIndex = atMatch.lastIndex;
    }

    if (atLastIndex < remaining.length) {
      parts.push(<span key={`at-txt-final`}>{remaining.slice(atLastIndex)}</span>);
    }
    if (lastIndex < content.length && !remaining) {
      parts.push(<span key={`txt-final`}>{content.slice(lastIndex)}</span>);
    }

    return parts;
  };

  // ---- 淇濆瓨鎸夐挳鐘舵€佹満 ----
  const canSave =
    isWithinEditWindow &&
    isOnline &&
    content.trim().length > 0 &&
    content.length <= MAX_CONTENT_LENGTH &&
    images.length <= MAX_IMAGES;

  const isOverLimit = content.length > MAX_CONTENT_LENGTH;

  // ---- 鎵ц淇濆瓨 ----
  const handleSave = async () => {
    if (!canSave || saving) return;

    setSaving(true);

    // 妯℃嫙淇濆瓨璇锋眰寤惰繜
    await new Promise((resolve) => setTimeout(resolve, 1200));

    const editedAt = new Date().toISOString();

    setSaving(false);
    setSaveSuccess(true);

    onSaveSuccess?.({
      content,
      images,
      topics,
      mentions,
      visibility,
      location,
      editedAt,
      postId,
    });

    // 鎴愬姛鍚庤繑鍥炶鎯呴〉
    setTimeout(() => {
      navigate(ROUTES.SOCIAL_CIRCLE_DETAIL, {
        postId,
        editedAt,
      });
    }, 300);
  };

  // ---- 杩斿洖澶勭悊 ----
  const handleGoBack = useCallback(() => {
    goBack();
  }, [goBack]);

  // ---- 缃戠粶妯℃嫙鎺у埗 ----
  const simulateOffline = () => setNetworkOnline(false);
  const simulateOnline = () => setNetworkOnline(true);

  // ---- 鍙鑼冨洿鏄剧ず鏂囧瓧 ----
  const visibilityLabels: Record<PostVisibility, string> = {
    public: "鍏紑",
    friends: "濂藉弸",
    private: "绉佸瘑",
  };

  const VisibilityIcon =
    visibility === "public"
      ? Globe
      : visibility === "friends"
        ? Users
        : Lock;

  // ==================== 娓叉煋 ====================

  return (
    <NetworkContext.Provider value={{ isOnline: networkOnline, simulateOffline, simulateOnline }}>
      {/* Part C: 缃戠粶鐘舵€佹潯 */}
      <NetworkStatusBar />

      <div className="min-h-screen bg-[#1E1B38] text-white flex flex-col relative">

        {/* ====== 椤堕儴瀵艰埅鏍?====== */}
        <header className="sticky top-0 z-40 flex items-center justify-between px-4 h-12 bg-[#1E1B38]/95 backdrop-blur-md border-b border-white/5">
          {/* 宸︿晶锛氬叧闂?杩斿洖 */}
          <button
            onClick={handleGoBack}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
          >
            <X size={20} className="text-white/70" />
          </button>

          {/* 涓棿锛氭爣棰?*/}
          <h1 className="text-base font-semibold text-white/90">缂栬緫鍔ㄦ€?/h1>

          {/* 鍙充晶锛氫繚瀛樻寜閽?*/}
          {isWithinEditWindow ? (
            <button
              onClick={handleSave}
              disabled={!canSave || saving}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
                saveSuccess
                  ? "bg-green-500/20 text-green-400"
                  : canSave && !isOverLimit
                    ? "bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white shadow-md shadow-[#B39EEB]/20"
                    : "bg-[#E0E0E0] text-[#999999] cursor-not-allowed"
              } ${saving ? "opacity-70 pointer-events-none" : ""}`}
            >
              {saveSuccess ? (
                <span className="flex items-center gap-1">
                  <Check size={16} /> 宸蹭繚瀛?                </span>
              ) : saving ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 size={14} className="animate-spin" /> 淇濆瓨涓?..
                </span>
              ) : (
                "淇濆瓨淇敼"
              )}
            </button>
          ) : (
            <div className="w-16" />
          )}
        </header>

        {/* ====== 24灏忔椂闄愬埗鎻愮ず ====== */}
        {!isWithinEditWindow && originalPost && (
          <div className="mx-4 mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
            <div className="flex items-start gap-3">
              <AlertTriangle size={20} className="text-red-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-red-300 font-medium text-sm">璇ュ姩鎬佸凡瓒呰繃{EDIT_TIME_LIMIT_HOURS}灏忔椂锛屾棤娉曠紪杈?/h3>
                <p className="text-red-300/60 text-xs mt-1">
                  鍔ㄦ€佸彂甯冧簬 {new Date(originalPost.createdAt).toLocaleString("zh-CN")}锛?                  浠呭厑璁稿湪鍙戝竷鍚?{EDIT_TIME_LIMIT_HOURS} 灏忔椂鍐呰繘琛岀紪杈戙€?                </p>
              </div>
            </div>
          </div>
        )}

        {/* ====== 缂栬緫鍏冧俊鎭?====== */}
        {originalPost && (
          <div className="px-4 pt-3 pb-2 flex items-center gap-2 text-xs text-white/30">
            <Clock size={12} />
            <span>缂栬緫鍔ㄦ€?ID: {postId}</span>
            {originalPost.editedAt && (
              <span className="text-[#F1A7C5]/60">(宸茬紪杈戣繃)</span>
            )}
          </div>
        )}

        {/* ====== 涓诲唴瀹瑰尯锛堝彲婊氬姩锛?====== */}
        <main className="flex-1 overflow-y-auto pb-24">
          <div className="px-4 pt-4 space-y-4">

            {/* ====== 鏂囧瓧杈撳叆鍖?====== */}
            <div className="relative">
              <textarea
                ref={textareaRef}
                value={content}
                onChange={handleInputChange}
                placeholder="鍒嗕韩浣犵殑姝ゅ埢..."
                maxLength={MAX_CONTENT_LENGTH + 100}
                disabled={!isWithinEditWindow}
                className={`bg-transparent text-white/90 text-base leading-relaxed resize-none w-full min-h-[120px] outline-none placeholder:text-white/25 ${
                  !isWithinEditWindow ? "opacity-50 cursor-not-allowed" : ""
                }`}
                style={{ caretColor: "#B39EEB" }}
              />

              {/* 瀛楁暟缁熻 */}
              <div className="flex justify-end mt-1">
                <span
                  className={`text-xs ${
                    isOverLimit ? "text-[#FF3B30] font-medium" : "text-white/30"
                  }`}
                >
                  {content.length}/{MAX_CONTENT_LENGTH}
                </span>
              </div>

              {/* 宸查€夎瘽棰樻爣绛惧睍绀?*/}
              {topics.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {topics.map((t) => (
                    <span
                      key={t.id}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#8BB5FF]/10 border border-[#8BB5FF]/20 text-[#8BB5FF] text-xs font-medium"
                    >
                      #{t.name}#
                      {isWithinEditWindow && (
                        <button
                          onClick={() => handleRemoveTopic(t.id)}
                          className="ml-0.5 hover:text-white transition-colors"
                        >
                          <X size={12} />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              )}

              {/* 宸查€堾鐢ㄦ埛灞曠ず */}
              {mentions.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {mentions.map((u) => (
                    <span
                      key={u.id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#8BB5FF]/10 border border-[#8BB5FF]/20 text-[#8BB5FF] text-xs font-medium"
                    >
                      <img
                        src={u.avatar}
                        alt={u.name}
                        className="w-4 h-4 rounded-full object-cover"
                      />
                      @{u.name}
                      {isWithinEditWindow && (
                        <button
                          onClick={() => handleRemoveMention(u.id)}
                          className="hover:text-white transition-colors"
                        >
                          <X size={11} />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              )}

              {/* 璇濋鎺ㄨ崘鍒楄〃 */}
              {showTopicSuggestions && isWithinEditWindow && (
                <div className="mt-2">
                  <TopicSuggestionList
                    visible={showTopicSuggestions}
                    filter={topicFilter}
                    topics={mockTopics}
                    onSelect={handleSelectTopic}
                    onClose={() => setShowTopicSuggestions(false)}
                  />
                </div>
              )}

              {/* @鐢ㄦ埛鎺ㄨ崘鍒楄〃 */}
              {showUserSuggestions && isWithinEditWindow && (
                <div className="mt-2">
                  <UserSuggestionList
                    visible={showUserSuggestions}
                    filter={userFilter}
                    users={mockUsers}
                    onSelect={handleSelectUser}
                    onClose={() => setShowUserSuggestions(false)}
                  />
                </div>
              )}
            </div>

            {/* ====== 鍥剧墖棰勮鍖?====== */}
            {(images.length > 0 || isWithinEditWindow) && (
              <div className="grid grid-cols-3 gap-2">
                {images.map((src, idx) => (
                  <div
                    key={idx}
                    className={`relative aspect-square rounded-xl overflow-hidden ${
                      shakingImageIndex === idx ? "animate-shake" : ""
                    }`}
                    style={
                      shakingImageIndex === idx
                        ? { animation: "shake 0.3s ease-in-out" }
                        : undefined
                    }
                    onContextMenu={(e) => {
                      e.preventDefault();
                      if (isWithinEditWindow) handleRemoveImage(idx);
                    }}
                  >
                    {!imageLoadErrors[idx] ? (
                      <img
                        src={src}
                        alt={`鍥剧墖 ${idx + 1}`}
                        className="w-full h-full object-cover"
                        onClick={() => handleOpenViewer(idx)}
                        onError={() => handleImageError(idx)}
                      />
                    ) : (
                      /* Part C: 鍥剧墖鍔犺浇澶辫触鍗犱綅鍥?*/
                      <div className="w-full h-full bg-gradient-to-br from-[#2A2545] to-[#1E1B38] flex flex-col items-center justify-center gap-2">
                        <ImageOff size={24} className="text-white/30" />
                        <button
                          onClick={(e) => { e.stopPropagation(); handleRetryImage(idx); }}
                          className="text-[10px] text-[#B39EEB]/70 hover:text-[#B39EEB] px-2 py-1 border border-[#B39EEB]/20 rounded-full"
                        >
                          閲嶆柊鍔犺浇
                        </button>
                      </div>
                    )}
                    {/* 鍒犻櫎鎸夐挳 */}
                    {isWithinEditWindow && (
                      <button
                        onClick={() => handleRemoveImage(idx)}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/50 flex items-center justify-center hover:bg-black/70 transition-colors"
                      >
                        <X size={12} className="text-white" />
                      </button>
                    )}
                  </div>
                ))}

                {/* 娣诲姞鍥剧墖鎸夐挳 */}
                {isWithinEditWindow && images.length < MAX_IMAGES && (
                  <button
                    onClick={handleAddImage}
                    className="aspect-square rounded-xl border-2 border-dashed border-white/20 flex flex-col items-center justify-center gap-1 hover:border-white/40 hover:bg-white/5 transition-all"
                  >
                    <ImagePlus size={24} className="text-white/30" />
                    <span className="text-[10px] text-white/30">
                      {images.length}/{MAX_IMAGES}
                    </span>
                  </button>
                )}
              </div>
            )}

            {/* 瑙嗛棰勮锛堝鏋滄湁锛?*/}
            {originalPost?.video && (
              <div className="mt-2">
                <p className="text-xs text-white/40 mb-2">瑙嗛闄勪欢</p>
                <VideoPlayer
                  src={originalPost.video.url}
                  coverUrl={originalPost.video.coverUrl}
                  duration={originalPost.video.duration}
                />
              </div>
            )}

            {/* 鍙鑼冨洿涓庝綅缃俊鎭 */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => isWithinEditWindow && setShowVisibilityPanel(true)}
                disabled={!isWithinEditWindow}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/60 text-xs transition-colors ${
                  isWithinEditWindow ? "hover:bg-white/10" : "opacity-50 cursor-not-allowed"
                }`}
              >
                <VisibilityIcon size={13} />
                {visibilityLabels[visibility]}
              </button>

              {location && (
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/50 text-xs">
                  <MapPin size={13} />
                  {location}
                </span>
              )}
            </div>

            {/* Part D: 鐐硅禐澧炲己婕旂ず鍖?*/}
            {originalPost && (
              <div className="pt-4 border-t border-white/5">
                <p className="text-xs text-white/30 mb-3">鐐硅禐浜や簰婕旂ず</p>
                <div className="flex items-center gap-6">
                  <EnhancedLikeButton
                    initialLiked={originalPost.isLiked ?? false}
                    initialCount={originalPost.likeCount}
                    size="lg"
                  />
                  <div className="text-xs text-white/30">
                    褰撳墠鐐硅禐: {originalPost.likeCount} | 鐘舵€? {originalPost.isLiked ? "宸茶禐" : "鏈禐"}
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>

        {/* ====== 搴曢儴宸ュ叿鏍?====== */}
        <footer className={`fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#1E1B38]/95 backdrop-blur-md border-t border-white/10 flex items-center px-2 ${
          !isWithinEditWindow ? "opacity-50 pointer-events-none" : ""
        }`}>
          <button
            onClick={() => alert("鎷嶇収鍔熻兘锛堣皟鐢ㄧ郴缁熺浉鏈猴級")}
            className="flex-1 flex flex-col items-center justify-center gap-0.5 hover:bg-white/5 rounded-lg transition-colors py-1"
          >
            <Camera size={20} className="text-white/60" />
            <span className="text-[10px] text-white/40">鎷嶇収</span>
          </button>
          <button
            onClick={handleAddImage}
            className="flex-1 flex flex-col items-center justify-center gap-0.5 hover:bg-white/5 rounded-lg transition-colors py-1"
          >
            <ImagePlus size={20} className="text-white/60" />
            <span className="text-[10px] text-white/40">鐩稿唽</span>
          </button>
          <button
            onClick={() => alert("鍦板浘瀹氫綅鍔熻兘锛堣幏鍙栧綋鍓嶄綅缃級")}
            className="flex-1 flex flex-col items-center justify-center gap-0.5 hover:bg-white/5 rounded-lg transition-colors py-1"
          >
            <MapPin size={20} className="text-white/60" />
            <span className="text-[10px] text-white/40">鍦板浘</span>
          </button>
          <button
            onClick={() => {
              if (textareaRef.current && isWithinEditWindow) {
                textareaRef.current.focus();
                const pos = textareaRef.current.selectionStart;
                const newValue = content.slice(0, pos) + "#" + content.slice(pos);
                setContent(newValue);
                setTimeout(() => {
                  if (textareaRef.current) {
                    textareaRef.current.focus();
                    textareaRef.current.setSelectionRange(pos + 1, pos + 1);
                    setTopicFilter("");
                    setShowTopicSuggestions(true);
                    setMentionInputPos(pos);
                  }
                }, 0);
              }
            }}
            className="flex-1 flex flex-col items-center justify-center gap-0.5 hover:bg-white/5 rounded-lg transition-colors py-1"
          >
            <Hash size={20} className="text-white/60" />
            <span className="text-[10px] text-white/40">璇濋</span>
          </button>
        </footer>

        {/* ====== 鍙鑼冨洿閫夋嫨闈㈡澘 ====== */}
        <VisibilityPanel
          visible={showVisibilityPanel}
          current={visibility}
          onSelect={setVisibility}
          onClose={() => setShowVisibilityPanel(false)}
          disabled={!isWithinEditWindow}
        />

        {/* ====== 鍥剧墖鍏ㄥ睆娴忚鍣?====== */}
        <ImageViewer
          images={images}
          initialIndex={viewerInitialIndex}
          visible={viewerVisible}
          onClose={() => setViewerVisible(false)}
        />

        {/* ====== 鍏ㄥ眬鍔ㄧ敾鏍峰紡 ====== */}
        <style>{`
          @keyframes slideUp {
            from { transform: translateY(100%); opacity: 0; }
            to   { transform: translateY(0); opacity: 1; }
          }
          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            20%, 60% { transform: translateX(-6px); }
            40%, 80% { transform: translateX(6px); }
          }
          .animate-shake {
            animation: shake 0.3s ease-in-out;
          }
          textarea::-webkit-scrollbar { display: none; }
          textarea { scrollbar-width: none; -ms-overflow-style: none; }
        `}</style>
      </div>
    </NetworkContext.Provider>
  );
}

