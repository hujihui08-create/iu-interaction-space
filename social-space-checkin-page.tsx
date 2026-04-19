'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  MapPin,
  Camera,
  X,
  Plus,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
} from 'lucide-react';

// ==================== Types ====================
export interface CheckInData {
  location: string;
  latitude: number;
  longitude: number;
  content?: string;
  photos?: string[];
}

export interface CheckInPageProps {
  onBack?: () => void;
  onPublish?: (data: CheckInData) => void;
  onChangeLocation?: () => void;
}

interface LocationStatus {
  loading: boolean;
  error: string | null;
  accuracy: number | null;
  timeout: boolean;
}

// ==================== Mock Data ====================
const MOCK_LOCATION = {
  address: '朝阳区三里屯太古里',
  latitude: 39.9369,
  longitude: 116.4551,
};

const MOCK_PHOTOS = [
  './assets/local-images/img_ee76f5bc98ea61c267a9.jpg',
  './assets/local-images/img_31a9e488fde618a9d96a.jpg',
  './assets/local-images/img_9afb3265e51fda4d62f5.jpg',
];

// ==================== Main Component ====================
export default function SocialSpaceCheckInPage({
  onBack,
  onPublish,
  onChangeLocation,
}: CheckInPageProps) {
  // State
  const [location, setLocation] = useState(MOCK_LOCATION);
  const [content, setContent] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>({
    loading: false,
    error: null,
    accuracy: null,
    timeout: false,
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Simulate location acquisition
  useEffect(() => {
    simulateLocationFetch();
  }, []);

  const simulateLocationFetch = () => {
    setLocationStatus({ loading: true, error: null, accuracy: null, timeout: false });

    // Simulate GPS fetch with random accuracy
    setTimeout(() => {
      const accuracy = Math.random() * 150; // 0-150 meters
      let error: string | null = null;

      if (accuracy > 100) {
        error = 'GPS信号较弱，定位精度较低';
      }

      setLocationStatus({
        loading: false,
        error,
        accuracy: Math.round(accuracy),
        timeout: false,
      });
    }, 1500);
  };

  // Handlers
  const handleRetryLocation = () => {
    simulateLocationFetch();
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (value.length <= 100) {
      setContent(value);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newPhotos: string[] = [];
    Array.from(files).forEach((file) => {
      if (photos.length + newPhotos.length < 9) {
        // Create object URL for preview
        newPhotos.push(URL.createObjectURL(file));
      }
    });

    setPhotos([...photos, ...newPhotos]);
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const handlePublish = () => {
    const data: CheckInData = {
      location: location.address,
      latitude: location.latitude,
      longitude: location.longitude,
      content: content || undefined,
      photos: photos.length > 0 ? photos : undefined,
    };

    onPublish?.(data);
  };

  const canPublish = location.address.length > 0 && !locationStatus.loading;

  // Render helpers
  const renderLocationWarning = () => {
    if (locationStatus.error || (locationStatus.accuracy && locationStatus.accuracy > 100)) {
      return (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/30 rounded-lg px-3 py-2 mt-2"
        >
          <AlertCircle className="w-4 h-4 text-yellow-400 flex-shrink-0" />
          <span className="text-yellow-300 text-xs flex-1">
            {locationStatus.error || `定位精度约${locationStatus.accuracy}米，可能不够准确`}
          </span>
          <button
            onClick={handleRetryLocation}
            className="flex items-center gap-1 text-yellow-400 text-xs hover:text-yellow-300 transition-colors"
          >
            <RefreshCw className="w-3 h-3" />
            重新定位
          </button>
        </motion.div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1a0a2e] via-[#16082b] to-[#0d0518] text-white">
      {/* ========== Top Navigation ========== */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-0 z-50 flex items-center justify-between px-4 py-3 bg-[#1a0a2e]/80 backdrop-blur-xl border-b border-white/5"
      >
        <button
          onClick={onBack}
          className="flex items-center gap-1 text-white/80 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm">返回</span>
        </button>

        <h1 className="text-lg font-semibold">打卡</h1>

        <div className="w-16" /> {/* Spacer for centering */}
      </motion.header>

      {/* ========== Main Content ========== */}
      <main className="px-4 pb-24 space-y-6">
        {/* ---- Location Section ---- */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/5 rounded-2xl p-4 border border-white/10"
        >
          <div className="flex items-center gap-2 mb-3">
            <MapPin className="w-5 h-5 text-purple-400" />
            <h2 className="text-base font-medium">位置信息</h2>
          </div>

          {locationStatus.loading ? (
            <div className="flex flex-col items-center justify-center py-8">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                className="w-10 h-10 border-2 border-purple-400 border-t-transparent rounded-full mb-3"
              />
              <p className="text-white/60 text-sm">正在获取位置...</p>
            </div>
          ) : (
            <>
              <p className="text-xl font-medium mb-3">{location.address}</p>

              {/* Map Thumbnail */}
              <div className="relative w-full h-40 rounded-xl overflow-hidden bg-[#0d0518]/50 mb-2">
                {/* Static map placeholder with gradient to simulate map */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-900/30 via-indigo-900/20 to-blue-900/30">
                  {/* Grid lines to simulate map */}
                  <svg className="absolute inset-0 w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid)" />
                  </svg>

                  {/* Location marker */}
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.3, type: 'spring' }}
                    className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
                  >
                    <div className="relative">
                      <MapPin className="w-10 h-10 text-purple-400 drop-shadow-lg" />
                      <motion.div
                        animate={{ scale: [1, 1.5, 1], opacity: [0.6, 0, 0.6] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="absolute inset-0 w-10 h-10 bg-purple-400/30 rounded-full blur-md"
                      />
                    </div>
                  </motion.div>

                  {/* Roads simulation */}
                  <div className="absolute top-1/3 left-0 right-0 h-[2px] bg-white/10" />
                  <div className="absolute top-2/3 left-0 right-0 h-[3px] bg-white/15" />
                  <div className="absolute left-1/3 top-0 bottom-0 w-[2px] bg-white/10" />
                  <div className="absolute left-2/3 top-0 bottom-0 w-[3px] bg-white/15" />
                </div>
              </div>

              <p className="text-white/40 text-xs text-center flex items-center justify-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                位置已自动获取
              </p>

              {renderLocationWarning()}
            </>
          )}
        </motion.section>

        {/* ---- Text Input Section ---- */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/5 rounded-2xl p-4 border border-white/10"
        >
          <label className="block text-sm text-white/70 mb-2">
            打卡文字{' '}
            <span className="text-white/40">(选填，最多100字)</span>
          </label>

          <textarea
            value={content}
            onChange={handleContentChange}
            placeholder="分享你的打卡感受..."
            maxLength={100}
            rows={4}
            className="w-full bg-transparent resize-none outline-none text-white/90 placeholder:text-white/30 text-base leading-relaxed"
          />

          <div className={`text-right text-sm ${content.length >= 90 ? 'text-orange-400' : content.length === 100 ? 'text-red-400' : 'text-white/40'}`}>
            {content.length}/100字
          </div>
        </motion.section>

        {/* ---- Photo Upload Section ---- */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/5 rounded-2xl p-4 border border-white/10"
        >
          <label className="block text-sm text-white/70 mb-3">
            打卡照片{' '}
            <span className="text-white/40">(选填，最多9张)</span>
          </label>

          {/* Photo Grid - 3 columns */}
          <div className="grid grid-cols-3 gap-2">
            {/* Add Photo Button */}
            {photos.length < 9 && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => fileInputRef.current?.click()}
                className="aspect-square rounded-xl border-2 border-dashed border-white/20 flex flex-col items-center justify-center gap-1 hover:border-purple-400/50 hover:bg-white/5 transition-all cursor-pointer"
              >
                <Plus className="w-8 h-8 text-white/40" />
                <span className="text-xs text-white/40">添加照片</span>
              </motion.button>
            )}

            {/* Photo Thumbnails */}
            <AnimatePresence mode="popLayout">
              {photos.map((photo, index) => (
                <motion.div
                  key={index}
                  layout
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.2 }}
                  className="relative aspect-square rounded-xl overflow-hidden group"
                >
                  <img
                    src={photo}
                    alt={`打卡照片 ${index + 1}`}
                    className="w-full h-full object-cover"
                  />

                  {/* Remove button */}
                  <button
                    onClick={() => handleRemovePhoto(index)}
                    className="absolute top-1 right-1 w-6 h-6 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3.5 h-3.5 text-white" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handlePhotoUpload}
            className="hidden"
          />
        </motion.section>
      </main>

      {/* ========== Bottom Publish Button ========== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="fixed bottom-0 left-0 right-0 p-4 pb-6 bg-gradient-to-t from-[#0d0518] via-[#0d0518]/95 to-transparent"
      >
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={handlePublish}
          disabled={!canPublish}
          className={`w-full py-3.5 rounded-2xl text-base font-semibold transition-all ${
            canPublish
              ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-lg shadow-purple-500/25 text-white'
              : 'bg-white/10 text-white/40 cursor-not-allowed'
          }`}
        >
          发布打卡
        </motion.button>
      </motion.div>
    </div>
  );
}
