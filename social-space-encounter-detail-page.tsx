'use client';

import React, { useState, useCallback } from 'react';
import { SocialSpaceAvatar } from './social-space-avatar-fallback';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  MapPin,
  Heart,
  MessageCircle,
  X,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
} from 'lucide-react';

// ==================== Types ====================
export interface EncounterDetailPageProps {
  checkInId?: string;
  onBack?: () => void;
  onLike?: () => void;
  onComment?: () => void;
}

interface CheckInDetail {
  id: string;
  user: {
    avatar: string;
    nickname: string;
  };
  location: string;
  latitude: number;
  longitude: number;
  content: string;
  photos: string[];
  createdAt: string;
  likeCount: number;
  commentCount: number;
  isLiked: boolean;
}

// ==================== Mock Data ====================
/** 外链图片失败时的占位（避免空白裂图） */
const BROKEN_IMAGE_PLACEHOLDER =
  'data:image/svg+xml,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect fill="#2a2645" width="400" height="400"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#6b6b80" font-size="13">暂无图片</text></svg>'
  );

const MOCK_CHECKIN_DETAIL: CheckInDetail = {
  id: 'checkin_001',
  user: {
    avatar: './assets/local-images/img_fc25c3efb7f09c5db568.jpg',
    nickname: '星野樱',
  },
  location: '朝阳区三里屯太古里',
  latitude: 39.9369,
  longitude: 116.4551,
  content:
    '今天在三里屯逛了好久，发现了一家超棒的咖啡店！环境很棒，咖啡也很香浓。下次一定要再来~',
  photos: [
    './assets/local-images/img_adc03b28459f4c5d685d.jpg',
    './assets/local-images/img_63ba7fb987687973fb0c.jpg',
    './assets/local-images/img_c063452c5a4785e5eecc.jpg',
    './assets/local-images/img_8bb617de8f96f792a55b.jpg',
    './assets/local-images/img_b3d247b48560d4532415.jpg',
    './assets/local-images/img_aaa6f4994179e0b8a10c.jpg',
  ],
  createdAt: '2026-04-10 15:30',
  likeCount: 12,
  commentCount: 5,
  isLiked: false,
};

// ==================== Photo Lightbox Component ====================
function PhotoLightbox({
  photos,
  initialIndex,
  onClose,
}: {
  photos: string[];
  initialIndex: number;
  onClose: () => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [scale, setScale] = useState(1);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : photos.length - 1));
    setScale(1);
  }, [photos.length]);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev < photos.length - 1 ? prev + 1 : 0));
    setScale(1);
  }, [photos.length]);

  const handleWheel = (e: React.WheelEvent) => {
    if (e.deltaY < 0) {
      setScale((s) => Math.min(s + 0.2, 3));
    } else {
      setScale((s) => Math.max(s - 0.2, 1));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
      onClick={onClose}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-10 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
      >
        <X className="w-5 h-5 text-white" />
      </button>

      {/* Navigation arrows */}
      {photos.length > 1 && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            className="absolute left-4 z-10 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
          >
            <ChevronLeft className="w-6 h-6 text-white" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            className="absolute right-4 z-10 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
          >
            <ChevronRight className="w-6 h-6 text-white" />
          </button>
        </>
      )}

      {/* Image */}
      <motion.img
        key={currentIndex}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
        src={photos[currentIndex]}
        alt={`照片 ${currentIndex + 1}`}
        onError={(e) => {
          e.currentTarget.src = BROKEN_IMAGE_PLACEHOLDER;
        }}
        onWheel={handleWheel}
        onClick={(e) => e.stopPropagation()}
        style={{
          transform: `scale(${scale})`,
          maxWidth: scale > 1 ? 'none' : '90vw',
          maxHeight: scale > 1 ? 'none' : '85vh',
          objectFit: 'contain',
          cursor: scale > 1 ? 'grab' : 'default',
          transition: 'transform 0.15s ease-out',
        }}
        className="rounded-lg"
      />

      {/* Zoom indicator */}
      {scale > 1 && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex items-center gap-2 text-white/60 text-sm">
          <ZoomIn className="w-4 h-4" />
          {Math.round(scale * 100)}%
        </div>
      )}

      {/* Photo counter */}
      {photos.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/60 text-sm">
          {currentIndex + 1} / {photos.length}
        </div>
      )}
    </motion.div>
  );
}

// ==================== Adaptive Photo Grid Component ====================
function PhotoGrid({ photos }: { photos: string[] }) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState(0);

  const openLightbox = (index: number) => {
    setSelectedPhotoIndex(index);
    setLightboxOpen(true);
  };

  // Determine layout based on photo count
  const getGridClass = () => {
    const count = photos.length;
    if (count === 1) return 'flex justify-center';
    if (count === 2 || count === 3) return 'grid grid-cols-3 gap-1.5';
    if (count === 4) return 'grid grid-cols-2 gap-1.5';
    if (count <= 6) return 'grid grid-cols-3 gap-1.5';
    return 'grid grid-cols-3 gap-1.5'; // 7-9 photos
  };

  const getItemClass = (index: number) => {
    const count = photos.length;

    // Single photo: large centered image (80% width)
    if (count === 1) {
      return 'w-4/5 rounded-xl overflow-hidden cursor-pointer';
    }

    // 2 photos: each takes half width
    if (count === 2) {
      return 'aspect-square rounded-lg overflow-hidden cursor-pointer col-span-1.5';
    }

    // 3 photos: equal width in a row
    if (count === 3) {
      return 'aspect-square rounded-lg overflow-hidden cursor-pointer';
    }

    // 4 photos: 2x2 grid
    if (count === 4) {
      return 'aspect-square rounded-lg overflow-hidden cursor-pointer';
    }

    // 5 photos: first row 3, second row 2 centered
    if (count === 5) {
      if (index < 3) {
        return 'aspect-square rounded-lg overflow-hidden cursor-pointer';
      } else {
        return 'aspect-square rounded-lg overflow-hidden cursor-pointer col-start-1.5';
      }
    }

    // 6 photos: 3x2 grid
    if (count === 6) {
      return 'aspect-square rounded-lg overflow-hidden cursor-pointer';
    }

    // 7-9 photos: 3x3 grid
    return 'aspect-square rounded-lg overflow-hidden cursor-pointer';
  };

  return (
    <>
      <div className={getGridClass()}>
        {photos.map((photo, index) => (
          <motion.div
            key={index}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className={getItemClass(index)}
            onClick={() => openLightbox(index)}
          >
            <img
              src={photo}
              alt={`打卡照片 ${index + 1}`}
              className="h-full w-full object-cover"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.src = BROKEN_IMAGE_PLACEHOLDER;
              }}
            />
          </motion.div>
        ))}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <PhotoLightbox
            photos={photos}
            initialIndex={selectedPhotoIndex}
            onClose={() => setLightboxOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

// ==================== Main Component ====================
export default function SocialSpaceEncounterDetailPage({
  checkInId,
  onBack,
  onLike,
  onComment,
}: EncounterDetailPageProps) {
  const [detail, setDetail] = useState<CheckInDetail>(MOCK_CHECKIN_DETAIL);
  const [isLiked, setIsLiked] = useState(detail.isLiked);
  const [likeCount, setLikeCount] = useState(detail.likeCount);

  const handleLike = () => {
    const newIsLiked = !isLiked;
    setIsLiked(newIsLiked);
    setLikeCount((prev) => (newIsLiked ? prev + 1 : prev - 1));
    onLike?.();
  };

  const handleComment = () => {
    onComment?.();
  };

  const handleLocationClick = () => {
    // In real app, this would open a map view or external map app
    console.log('Opening location:', detail.location, detail.latitude, detail.longitude);
  };

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (typeof window !== 'undefined') {
      window.history.back();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1a0a2e] via-[#16082b] to-[#0d0518] text-white pb-20">
      {/* ========== Top Navigation ========== */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-0 z-50 flex items-center justify-between px-4 py-3 bg-[#1a0a2e]/80 backdrop-blur-xl border-b border-white/5"
      >
        <button
          type="button"
          onClick={handleBack}
          className="flex items-center gap-1 text-white/80 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm">返回</span>
        </button>

        <h1 className="text-lg font-semibold">迹遇详情</h1>

        <div className="w-16" /> {/* Spacer for centering */}
      </motion.header>

      {/* ========== Main Content ========== */}
      <main className="px-4 space-y-5">
        {/* ---- User Info Section ---- */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="flex items-center gap-3 py-4"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, type: 'spring' }}
            className="ring-2 ring-purple-500/30 rounded-full overflow-hidden shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => window.location.href = `other-user-profile-preview.html?userId=checkin_user_${detail.id}`}
          >
            <SocialSpaceAvatar
              src={detail.user.avatar}
              name={detail.user.nickname}
              className="h-12 w-12 rounded-full object-cover text-base"
            />
          </motion.div>

          <div className="flex-1">
            <p className="text-base font-medium">{detail.user.nickname}</p>
            <p className="text-xs text-white/40 mt-0.5">打卡于 {detail.createdAt}</p>
          </div>
        </motion.section>

        {/* ---- Location Info ---- */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <motion.button
            whileHover={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
            whileTap={{ scale: 0.99 }}
            onClick={handleLocationClick}
            className="w-full flex items-center gap-2 py-3 px-4 rounded-xl text-left hover:bg-white/5 transition-colors"
          >
            <MapPin className="w-4 h-4 text-purple-400 flex-shrink-0" />
            <span className="text-sm text-white/80">{detail.location}</span>
            <span className="text-xs text-white/30 ml-auto">(点击查看地图)</span>
          </motion.button>
        </motion.section>

        {/* ---- Check-in Content ---- */}
        {detail.content && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-white/5 rounded-2xl p-4 border border-white/10"
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="w-5 h-5 rounded bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center text-xs">
                📝
              </div>
            </div>

            <p className="text-base leading-relaxed text-white/90 whitespace-pre-wrap">
              {detail.content}
            </p>
          </motion.section>
        )}

        {/* ---- Photos Section ---- */}
        {detail.photos.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white/5 rounded-2xl p-3 border border-white/10"
          >
            <PhotoGrid photos={detail.photos} />
          </motion.section>
        )}
      </main>

      {/* ========== Bottom Action Bar ========== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="fixed bottom-0 left-0 right-0 px-4 pb-6 pt-3 bg-gradient-to-t from-[#0d0518] via-[#0d0518]/98 to-transparent"
      >
        <div className="flex items-center gap-3">
          {/* Like Button */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleLike}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl border transition-all ${
              isLiked
                ? 'bg-red-500/10 border-red-500/30 text-red-400'
                : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'
            }`}
          >
            <motion.div
              animate={isLiked ? { scale: [1, 1.3, 1] } : {}}
              transition={{ duration: 0.3 }}
            >
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
            </motion.div>
            <span className="text-sm font-medium">点赞 {likeCount > 0 ? likeCount : ''}</span>
          </motion.button>

          {/* Comment Button */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleComment}
            className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl border bg-white/5 border-white/10 text-white/70 hover:bg-white/10 transition-all"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="text-sm font-medium">评论</span>
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
