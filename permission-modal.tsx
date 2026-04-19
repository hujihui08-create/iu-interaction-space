import React, { useEffect, useState } from 'react';
import { MapPin, Camera, Mic, Image, X } from 'lucide-react';

type PermissionType = 'location' | 'camera' | 'microphone' | 'photos';

interface PermissionModalProps {
  type: PermissionType;
  isOpen: boolean;
  onClose: () => void;
  onAllow: () => void;
  onDeny: () => void;
}

interface PermissionConfig {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const permissionConfigs: Record<PermissionType, PermissionConfig> = {
  location: {
    icon: <MapPin className="w-16 h-16 text-[#6366f1]" />,
    title: '需要获取您的位置权限',
    description: '用于为您推荐附近的搭友和搭搭活动，提升匹配体验。',
  },
  camera: {
    icon: <Camera className="w-16 h-16 text-[#6366f1]" />,
    title: '需要获取您的相机权限',
    description: '用于拍照上传头像、发布动态等功能。',
  },
  microphone: {
    icon: <Mic className="w-16 h-16 text-[#6366f1]" />,
    title: '需要获取您的麦克风权限',
    description: '用于语音消息、语音匹配等功能。',
  },
  photos: {
    icon: <Image className="w-16 h-16 text-[#6366f1]" />,
    title: '需要获取您的相册权限',
    description: '用于从相册选择头像、图片等功能。',
  },
};

export const PermissionModal: React.FC<PermissionModalProps> = ({
  type,
  isOpen,
  onClose,
  onAllow,
  onDeny,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const config = permissionConfigs[type];

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      // Trigger animation after a small delay to ensure DOM is ready
      requestAnimationFrame(() => {
        setIsAnimating(true);
      });
    } else {
      setIsAnimating(false);
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 transition-opacity duration-200"
        style={{
          opacity: isAnimating ? 1 : 0,
        }}
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className="relative bg-white rounded-2xl shadow-2xl w-[320px] mx-4 overflow-hidden transition-all duration-250"
        style={{
          transform: isAnimating ? 'scale(1)' : 'scale(0.9)',
          opacity: isAnimating ? 1 : 0,
          transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)', // spring effect
        }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-full hover:bg-gray-100 transition-colors"
        >
          <X className="w-5 h-5 text-gray-400" />
        </button>

        {/* Content */}
        <div className="flex flex-col items-center p-8 pt-10">
          {/* Icon */}
          <div className="mb-6 p-4 bg-[#6366f1]/10 rounded-full">
            {config.icon}
          </div>

          {/* Title */}
          <h2 className="text-lg font-semibold text-gray-900 text-center mb-3">
            {config.title}
          </h2>

          {/* Description */}
          <p className="text-sm text-gray-500 text-center mb-8 leading-relaxed">
            {config.description}
          </p>

          {/* Buttons */}
          <div className="flex gap-3 w-full">
            <button
              onClick={onDeny}
              className="flex-1 py-3 px-4 rounded-xl border border-gray-300 text-gray-700 font-medium text-sm hover:bg-gray-50 transition-colors"
            >
              拒绝
            </button>
            <button
              onClick={onAllow}
              className="flex-1 py-3 px-4 rounded-xl text-white font-medium text-sm bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] hover:opacity-90 transition-opacity"
            >
              允许
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PermissionModal;
