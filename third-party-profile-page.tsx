"use client";

import React, { useState, useEffect, useRef } from "react";
import { Camera, Image as ImageIcon, ChevronRight, Check, X, Gift, Sparkles } from "lucide-react";
import { getAvatarUrl } from './avatar-data';
import { useSearchParams } from 'next/navigation';
import VirtualGiftPanel from './m11-virtual-gift-panel';
import NoteModal from './components/NoteModal';

// ==================== 类型定义 ====================
interface ProfileData {
  nickname: string;
  avatar: string | null;
  tags: string[];
  gender: "male" | "female" | "secret" | null;
  birthday: string;
  constellation: string;
}

interface Birthday {
  year: number;
  month: number;
  day: number;
}

// ==================== 常量定义 ====================
const PRESET_TAGS = [
  "音乐", "美食", "运动", "摄影",
  "旅行", "电影", "阅读", "游戏",
  "科技", "健身", "美妆", "萌宠"
];

const CONSTELLATIONS = [
  "摩羯座", "水瓶座", "双鱼座", "白羊座",
  "金牛座", "双子座", "巨蟹座", "狮子座",
  "处女座", "天秤座", "天蝎座", "射手座"
];

// ==================== 工具函数 ====================
/**
 * 根据生日计算星座
 */
function getConstellation(birthday: string): string {
  if (!birthday) return "";
  const date = new Date(birthday);
  const month = date.getMonth() + 1;
  const day = date.getDate();

  const constellationDates = [
    { month: 1, day: 20, index: 1 },   // 水瓶座 1.20-2.18
    { month: 2, day: 19, index: 2 },   // 双鱼座 2.19-3.20
    { month: 3, day: 21, index: 3 },   // 白羊座 3.21-4.19
    { month: 4, day: 20, index: 4 },   // 金牛座 4.20-5.20
    { month: 5, day: 21, index: 5 },   // 双子座 5.21-6.21
    { month: 6, day: 22, index: 6 },   // 巨蟹座 6.22-7.22
    { month: 7, day: 23, index: 7 },   // 狮子座 7.23-8.22
    { month: 8, day: 23, index: 8 },   // 处女座 8.23-9.22
    { month: 9, day: 23, index: 9 },   // 天秤座 9.23-10.23
    { month: 10, day: 24, index: 10 }, // 天蝎座 10.24-11.22
    { month: 11, day: 23, index: 11 }, // 射手座 11.23-12.21
    { month: 12, day: 22, index: 0 },  // 摩羯座 12.22-1.19
  ];

  for (const item of constellationDates) {
    if (month === item.month && day >= item.day) {
      return CONSTELLATIONS[item.index];
    }
    if (month === item.month + 1 && day < constellationDates.find(c => c.month === month)?.day!) {
      return CONSTELLATIONS[item.index];
    }
  }

  // 默认返回摩羯座（12月22日-1月19日）
  return CONSTELLATIONS[0];
}

/**
 * 格式化生日显示
 */
function formatBirthdayDisplay(year: number, month: number, day: number): string {
  return `${year}年${month}月${day}日`;
}

/**
 * 将 Birthday 对象转换为 date string (YYYY-MM-DD)
 */
function birthdayToString(birthday: Birthday): string {
  return `${birthday.year}-${String(birthday.month).padStart(2, '0')}-${String(birthday.day).padStart(2, '0')}`;
}

// ==================== 子组件 ====================

/**
 * 进度指示器组件
 */
interface ProgressIndicatorProps {
  currentStep: number;
  totalSteps: number;
}

function ProgressIndicator({ currentStep, totalSteps }: ProgressIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => (
        <React.Fragment key={step}>
          <div
            className={`
              w-3 h-3 rounded-full transition-all duration-300 ease-out
              ${step <= currentStep
                ? "bg-blue-500 scale-100"
                : "bg-gray-300 scale-75"
              }
            `}
          />
          {step < totalSteps && (
            <div
              className={`
                w-8 h-0.5 transition-all duration-300 ease-out
                ${step < currentStep ? "bg-blue-500" : "bg-gray-300"}
              `}
            />
          )}
        </React.Fragment>
      ))}
      <span className="ml-3 text-sm text-gray-500 font-medium">
        {currentStep}/{totalSteps}
      </span>
    </div>
  );
}

/**
 * 日期选择器弹窗组件
 */
interface DatePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (year: number, month: number, day: number) => void;
  initialYear?: number;
  initialMonth?: number;
  initialDay?: number;
}

function DatePickerModal({
  isOpen,
  onClose,
  onConfirm,
  initialYear = 1995,
  initialMonth = 1,
  initialDay = 1,
}: DatePickerModalProps) {
  const [selectedYear, setSelectedYear] = useState(initialYear);
  const [selectedMonth, setSelectedMonth] = useState(initialMonth);
  const [selectedDay, setSelectedDay] = useState(initialDay);

  // 当弹窗打开时，重置选择值
  useEffect(() => {
    if (isOpen) {
      setSelectedYear(initialYear);
      setSelectedMonth(initialMonth);
      setSelectedDay(initialDay);
    }
  }, [isOpen, initialYear, initialMonth, initialDay]);

  // 生成年份列表（1900-当前年份）
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 1900 + 1 }, (_, i) => currentYear - i);

  // 生成月份列表
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  // 生成日期列表（根据年月动态计算）
  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // 当月份改变时，确保日期有效
  useEffect(() => {
    if (selectedDay > daysInMonth) {
      setSelectedDay(daysInMonth);
    }
  }, [selectedMonth, selectedYear, selectedDay, daysInMonth]);

  const handleConfirm = () => {
    onConfirm(selectedYear, selectedMonth, selectedDay);
    onClose();
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end"
      onClick={handleBackdropClick}
    >
      {/* 遮罩层 */}
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      {/* 弹窗内容 */}
      <div className="relative w-full bg-white rounded-t-3xl p-6 animate-slide-up">
        {/* 顶部指示条 */}
        <div className="w-12 h-1 bg-gray-300 rounded-full mx-auto mb-6" />

        <h3 className="text-lg font-bold text-gray-800 mb-6 text-center">选择生日</h3>

        {/* 三列选择器 */}
        <div className="flex gap-4 mb-6 h-48">
          {/* 年份 */}
          <div className="flex-1 flex flex-col">
            <span className="text-xs text-gray-400 text-center mb-2">年</span>
            <div className="flex-1 overflow-y-auto no-scrollbar">
              {years.map((year) => (
                <button
                  key={year}
                  onClick={() => setSelectedYear(year)}
                  className={`w-full py-2 text-center text-sm transition-colors ${
                    selectedYear === year
                      ? "text-blue-500 font-bold bg-blue-50 rounded-lg"
                      : "text-gray-600"
                  }`}
                >
                  {year}
                </button>
              ))}
            </div>
          </div>

          {/* 月份 */}
          <div className="flex-1 flex flex-col">
            <span className="text-xs text-gray-400 text-center mb-2">月</span>
            <div className="flex-1 overflow-y-auto no-scrollbar">
              {months.map((month) => (
                <button
                  key={month}
                  onClick={() => setSelectedMonth(month)}
                  className={`w-full py-2 text-center text-sm transition-colors ${
                    selectedMonth === month
                      ? "text-blue-500 font-bold bg-blue-50 rounded-lg"
                      : "text-gray-600"
                  }`}
                >
                  {month}月
                </button>
              ))}
            </div>
          </div>

          {/* 日期 */}
          <div className="flex-1 flex flex-col">
            <span className="text-xs text-gray-400 text-center mb-2">日</span>
            <div className="flex-1 overflow-y-auto no-scrollbar">
              {days.map((day) => (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`w-full py-2 text-center text-sm transition-colors ${
                    selectedDay === day
                      ? "text-blue-500 font-bold bg-blue-50 rounded-lg"
                      : "text-gray-600"
                  }`}
                >
                  {day}日
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 按钮 */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-600 font-medium hover:bg-gray-200 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 py-3 rounded-xl bg-blue-500 text-white font-bold hover:bg-blue-600 transition-colors"
          >
            确认
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}

/**
 * 步骤1: 填写昵称
 */
interface Step1NicknameProps {
  nickname: string;
  onNicknameChange: (value: string) => void;
  onNext: () => void;
}

function Step1Nickname({ nickname, onNicknameChange, onNext }: Step1NicknameProps) {
  const maxLength = 20;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.slice(0, maxLength);
    onNicknameChange(value);
  };

  return (
    <div className="w-full max-w-md mx-auto px-6">
      <h2 className="text-2xl font-bold text-gray-800 text-center mb-8">填写昵称</h2>

      <div className="relative mb-8">
        <input
          type="text"
          value={nickname}
          onChange={handleChange}
          placeholder="请输入您的昵称"
          className="w-full px-4 py-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
        />
        <div className="absolute right-4 bottom-4 text-sm text-gray-400">
          {nickname.length}/{maxLength}
        </div>
      </div>

      <button
        onClick={onNext}
        disabled={!nickname.trim()}
        className={`
          w-full py-4 rounded-xl font-semibold text-lg transition-all duration-200
          ${nickname.trim()
            ? "bg-blue-500 text-white hover:bg-blue-600 active:scale-95"
            : "bg-gray-200 text-gray-400 cursor-not-allowed"
          }
        `}
      >
        下一步
      </button>
    </div>
  );
}

/**
 * 步骤2: 选择头像
 */
interface Step2AvatarProps {
  avatar: string | null;
  onAvatarChange: (avatar: string | null) => void;
  onNext: () => void;
}

function Step2Avatar({ avatar, onAvatarChange, onNext }: Step2AvatarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        onAvatarChange(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCameraClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="w-full max-w-md mx-auto px-6">
      <h2 className="text-2xl font-bold text-gray-800 text-center mb-8">选择头像</h2>

      {/* 头像预览区域 */}
      <div className="flex justify-center mb-8">
        <div className="relative">
          <div className="w-40 h-40 rounded-full overflow-hidden bg-gray-100 border-4 border-gray-200 flex items-center justify-center">
            {avatar ? (
              <img
                src={avatar}
                alt="头像预览"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-gray-300">
                <ImageIcon size={64} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 选择按钮 */}
      <div className="flex gap-4 mb-8">
        <button
          onClick={handleCameraClick}
          className="flex-1 py-4 px-6 border-2 border-gray-200 rounded-xl flex items-center justify-center gap-2 hover:border-blue-500 hover:text-blue-500 transition-colors"
        >
          <Camera size={20} />
          <span>拍照</span>
        </button>
        <button
          onClick={handleCameraClick}
          className="flex-1 py-4 px-6 border-2 border-gray-200 rounded-xl flex items-center justify-center gap-2 hover:border-blue-500 hover:text-blue-500 transition-colors"
        >
          <ImageIcon size={20} />
          <span>相册</span>
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      <button
        onClick={onNext}
        className="w-full py-4 rounded-xl font-semibold text-lg bg-blue-500 text-white hover:bg-blue-600 active:scale-95 transition-all duration-200"
      >
        下一步
      </button>
    </div>
  );
}

/**
 * 步骤3: 兴趣标签
 */
interface Step3TagsProps {
  selectedTags: string[];
  onTagsChange: (tags: string[]) => void;
  onNext: () => void;
}

function Step3Tags({ selectedTags, onTagsChange, onNext }: Step3TagsProps) {
  const [customTag, setCustomTag] = useState("");
  const maxTags = 10;

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      onTagsChange(selectedTags.filter((t) => t !== tag));
    } else if (selectedTags.length < maxTags) {
      onTagsChange([...selectedTags, tag]);
    }
  };

  const handleAddCustomTag = () => {
    if (customTag.trim() && !selectedTags.includes(customTag.trim()) && selectedTags.length < maxTags) {
      onTagsChange([...selectedTags, customTag.trim()]);
      setCustomTag("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddCustomTag();
    }
  };

  return (
    <div className="w-full max-w-md mx-auto px-6">
      <h2 className="text-2xl font-bold text-gray-800 text-center mb-6">兴趣标签</h2>

      {/* 预设标签网格 */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {PRESET_TAGS.map((tag) => {
          const isSelected = selectedTags.includes(tag);
          return (
            <button
              key={tag}
              onClick={() => toggleTag(tag)}
              className={`
                py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200
                ${isSelected
                  ? "bg-blue-500 text-white scale-105"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }
              `}
              style={{
                animation: isSelected ? "bounce 200ms ease-out" : "none",
              }}
            >
              {tag}
            </button>
          );
        })}
      </div>

      {/* 自定义标签输入 */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={customTag}
          onChange={(e) => setCustomTag(e.target.value.slice(0, 10))}
          onKeyDown={handleKeyDown}
          placeholder="添加自定义标签"
          className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
        />
        <button
          onClick={handleAddCustomTag}
          disabled={!customTag.trim() || selectedTags.length >= maxTags}
          className={`
            px-6 py-3 rounded-xl font-medium transition-all duration-200
            ${customTag.trim() && selectedTags.length < maxTags
              ? "bg-blue-500 text-white hover:bg-blue-600"
              : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }
          `}
        >
          添加
        </button>
      </div>

      {/* 已选数量显示 */}
      <div className="text-center mb-6">
        <span className={`text-sm ${selectedTags.length >= maxTags ? "text-red-500" : "text-gray-500"}`}>
          已选 {selectedTags.length}/{maxTags} 个标签
        </span>
      </div>

      {/* 已选标签展示 */}
      {selectedTags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {selectedTags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-sm"
            >
              {tag}
              <button
                onClick={() => toggleTag(tag)}
                className="hover:text-blue-800"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      <button
        onClick={onNext}
        className="w-full py-4 rounded-xl font-semibold text-lg bg-blue-500 text-white hover:bg-blue-600 active:scale-95 transition-all duration-200"
      >
        下一步
      </button>
    </div>
  );
}

/**
 * 步骤4: 完善资料
 */
interface Step4ProfileProps {
  gender: "male" | "female" | "secret" | null;
  birthday: Birthday | null;
  birthdayString: string;
  constellation: string;
  onGenderChange: (gender: "male" | "female" | "secret") => void;
  onBirthdayChange: (birthday: Birthday | null) => void;
  onComplete: () => void;
}

function Step4Profile({
  gender,
  birthday,
  birthdayString,
  constellation,
  onGenderChange,
  onBirthdayChange,
  onComplete,
}: Step4ProfileProps) {
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleDateConfirm = (year: number, month: number, day: number) => {
    onBirthdayChange({ year, month, day });
  };

  const handleClearBirthday = () => {
    onBirthdayChange(null);
  };

  return (
    <div className="w-full max-w-md mx-auto px-6">
      <h2 className="text-2xl font-bold text-gray-800 text-center mb-8">完善资料</h2>

      {/* 性别选择 */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-600 mb-3">性别</label>
        <div className="flex gap-3">
          {[
            { value: "male", label: "男" },
            { value: "female", label: "女" },
            { value: "secret", label: "保密" },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => onGenderChange(option.value as "male" | "female" | "secret")}
              className={`
                flex-1 py-3 rounded-xl font-medium transition-all duration-200
                ${gender === option.value
                  ? "bg-blue-500 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }
              `}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* 生日选择 */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-600 mb-3">生日</label>
        <div
          onClick={() => setShowDatePicker(true)}
          className={`
            w-full px-4 py-3 border-2 rounded-xl flex items-center justify-between cursor-pointer transition-colors
            ${birthday
              ? "border-blue-500 bg-blue-50"
              : "border-gray-200 hover:border-blue-300"
            }
          `}
        >
          <span className={birthday ? "text-gray-800 font-medium" : "text-gray-400"}>
            {birthday ? formatBirthdayDisplay(birthday.year, birthday.month, birthday.day) : "请选择生日"}
          </span>
          <div className="flex items-center gap-2">
            {birthday && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleClearBirthday();
                }}
                className="p-1 hover:bg-blue-200 rounded-full transition-colors"
              >
                <X size={16} className="text-blue-500" />
              </button>
            )}
            <ChevronRight size={20} className="text-gray-400" />
          </div>
        </div>
      </div>

      {/* 星座自动计算 */}
      {constellation && (
        <div className="mb-8">
          <label className="block text-sm font-medium text-gray-600 mb-3">星座</label>
          <div className="px-4 py-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl text-gray-700 font-medium border border-blue-100">
            {constellation}
          </div>
        </div>
      )}

      <button
        onClick={onComplete}
        disabled={!gender || !birthday}
        className={`
          w-full py-4 rounded-xl font-semibold text-lg transition-all duration-200 flex items-center justify-center gap-2
          ${gender && birthday
            ? "bg-green-500 text-white hover:bg-green-600 active:scale-95"
            : "bg-gray-200 text-gray-400 cursor-not-allowed"
          }
        `}
      >
        <Check size={20} />
        完成
      </button>

      {/* 日期选择器弹窗 */}
      <DatePickerModal
        isOpen={showDatePicker}
        onClose={() => setShowDatePicker(false)}
        onConfirm={handleDateConfirm}
        initialYear={birthday?.year || 1995}
        initialMonth={birthday?.month || 1}
        initialDay={birthday?.day || 1}
      />
    </div>
  );
}

// ==================== 主组件 ====================

export default function ThirdPartyProfilePage() {
  const searchParams = useSearchParams();
  const userIdFromUrl = searchParams.get('userId') || '';

  const [currentStep, setCurrentStep] = useState(1);
  const [profileData, setProfileData] = useState<ProfileData>({
    nickname: "",
    avatar: null,
    tags: [],
    gender: null,
    birthday: "",
    constellation: "",
  });
  const [slideDirection, setSlideDirection] = useState<"left" | "right">("right");

  // Gift-related state (Task 10)
  const [showGiftPanel, setShowGiftPanel] = useState(false);
  const [showSuccessAnimation, setShowSuccessAnimation] = useState(false);
  const [lastSentGift, setLastSentGift] = useState<{ icon: string; name: string } | null>(null);
  const [userPoints, setUserPoints] = useState(128);

  // Note Modal state
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [noteReceiverName, setNoteReceiverName] = useState("TA");
  const [isSendingNote, setIsSendingNote] = useState(false);

  const totalSteps = 4;

  // 如果从 URL 接收到 userId，使用 getAvatarUrl 设置默认头像
  useEffect(() => {
    if (userIdFromUrl && !profileData.avatar) {
      const defaultAvatar = getAvatarUrl(userIdFromUrl);
      setProfileData(prev => ({ ...prev, avatar: defaultAvatar }));
    }
  }, [userIdFromUrl]);

  // 监听生日变化，自动计算星座
  useEffect(() => {
    if (profileData.birthday) {
      const constellation = getConstellation(profileData.birthday);
      setProfileData((prev) => ({ ...prev, constellation }));
    } else {
      setProfileData((prev) => ({ ...prev, constellation: "" }));
    }
  }, [profileData.birthday]);

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setSlideDirection("right");
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleComplete = () => {
    // 提交完整资料
    console.log("Profile completed:", profileData);
    alert("资料完善成功！");
  };

  // Gift-related functions (Task 10)
  const handleOpenGiftPanel = () => {
    setShowGiftPanel(true);
  };

  const handleCloseGiftPanel = () => {
    setShowGiftPanel(false);
  };

  const handleGiftSent = (gift: { id: string; name: string; icon: string; points: number }) => {
    console.log('Gift sent:', gift);

    // Update state for success animation
    setLastSentGift({ icon: gift.icon, name: gift.name });
    setShowSuccessAnimation(true);

    // Deduct points
    setUserPoints(prev => prev - gift.points);

    // Save to localStorage
    const record = {
      giftId: gift.id,
      giftName: gift.name,
      giftIcon: gift.icon,
      points: gift.points,
      recipientId: userIdFromUrl || 'unknown',
      recipientName: profileData.nickname || '用户',
      recipientAvatar: profileData.avatar || '',
      timestamp: new Date().toISOString(),
      type: 'sent' as const
    };

    try {
      const records = JSON.parse(localStorage.getItem('giftRecords') || '[]');
      records.unshift(record);
      if (records.length > 100) records.length = 100;
      localStorage.setItem('giftRecords', JSON.stringify(records));
      console.log('Gift record saved:', record);
    } catch (error) {
      console.error('Failed to save gift record:', error);
    }

    // Close panel
    setShowGiftPanel(false);

    // Hide success animation after 2.5 seconds
    setTimeout(() => {
      setShowSuccessAnimation(false);
      setLastSentGift(null);
    }, 2500);
  };

  // 解析生日字符串为对象
  const parseBirthday = (birthdayStr: string): Birthday | null => {
    if (!birthdayStr) return null;
    const date = new Date(birthdayStr);
    if (isNaN(date.getTime())) return null;
    return {
      year: date.getFullYear(),
      month: date.getMonth() + 1,
      day: date.getDate(),
    };
  };

  const handleBirthdayChange = (birthday: Birthday | null) => {
    if (birthday) {
      const birthdayStr = birthdayToString(birthday);
      setProfileData((prev) => ({ ...prev, birthday: birthdayStr }));
    } else {
      setProfileData((prev) => ({ ...prev, birthday: "", constellation: "" }));
    }
  };

  // Note Modal handlers
  const handleOpenNoteModal = () => {
    const receiverName = profileData.nickname || "TA";
    setNoteReceiverName(receiverName);
    setIsNoteModalOpen(true);
  };

  const handleCloseNoteModal = () => {
    setIsNoteModalOpen(false);
  };

  const handleSendNote = async (content: string) => {
    setIsSendingNote(true);

    // Simulate async send with setTimeout (demo purposes)
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Success - show toast or alert
    console.log('[Note Sent]', {
      receiverName: noteReceiverName,
      content: content,
      timestamp: new Date().toISOString()
    });

    alert('纸条已发送成功！');
    setIsSendingNote(false);
    setIsNoteModalOpen(false);
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <Step1Nickname
            nickname={profileData.nickname}
            onNicknameChange={(nickname) =>
              setProfileData((prev) => ({ ...prev, nickname }))
            }
            onNext={handleNext}
          />
        );
      case 2:
        return (
          <Step2Avatar
            avatar={profileData.avatar}
            onAvatarChange={(avatar) =>
              setProfileData((prev) => ({ ...prev, avatar }))
            }
            onNext={handleNext}
          />
        );
      case 3:
        return (
          <Step3Tags
            selectedTags={profileData.tags}
            onTagsChange={(tags) =>
              setProfileData((prev) => ({ ...prev, tags }))
            }
            onNext={handleNext}
          />
        );
      case 4:
        return (
          <Step4Profile
            gender={profileData.gender}
            birthday={parseBirthday(profileData.birthday)}
            birthdayString={profileData.birthday}
            constellation={profileData.constellation}
            onGenderChange={(gender) =>
              setProfileData((prev) => ({ ...prev, gender }))
            }
            onBirthdayChange={handleBirthdayChange}
            onComplete={handleComplete}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* 添加动画样式 */}
      <style>{`
        @keyframes slideInFromRight {
          from {
            opacity: 0;
            transform: translateX(50px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes slideInFromLeft {
          from {
            opacity: 0;
            transform: translateX(-50px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        @keyframes bounce {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.15);
          }
        }
        .step-content {
          animation: ${slideDirection === "right" ? "slideInFromRight" : "slideInFromLeft"} 400ms ease-out;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      {/* 顶部安全区域 */}
      <div className="h-safe-top" />

      {/* 主内容区域 */}
      <div className="flex-1 flex flex-col justify-center py-8">
        {/* 进度指示器 */}
        <ProgressIndicator currentStep={currentStep} totalSteps={totalSteps} />

        {/* 步骤内容 */}
        <div className="step-content flex-1 flex flex-col justify-center">
          {renderStep()}
        </div>
      </div>

      {/* 底部安全区域 */}
      <div className="h-safe-bottom" />

      {/* 传纸条和送礼物按钮 - 在资料完善流程的最后一步展示 */}
      {currentStep === 4 && (
        <div className="px-6 pb-4 space-y-3">
          <button
            onClick={handleOpenNoteModal}
            className="w-full py-4 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white font-semibold text-base flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-transform"
          >
            <MessageSquare size={20} />
            <span>给TA传纸条</span>
          </button>

          {/* 送礼物按钮 (Task 10) */}
          <button
            onClick={handleOpenGiftPanel}
            className="w-full py-4 rounded-full bg-gradient-to-r from-[#FDE0A6] to-[#F1A7C5] text-white font-semibold text-base flex items-center justify-center gap-2 shadow-lg shadow-[#F1A7C5]/40 active:scale-95 transition-transform hover:shadow-xl hover:shadow-[#F1A7C5]/50"
          >
            <Gift size={20} />
            <span>赠送礼物</span>
          </button>
        </div>
      )}

      {/* Note Modal */}
      <NoteModal
        isOpen={isNoteModalOpen}
        receiverName={noteReceiverName}
        onClose={handleCloseNoteModal}
        onSend={handleSendNote}
      />

      {/* Virtual Gift Panel (Task 10) */}
      {showGiftPanel && (
        <VirtualGiftPanel
          onClose={handleCloseGiftPanel}
          userPoints={userPoints}
          targetUserId={userIdFromUrl || undefined}
          onGiftSent={handleGiftSent}
        />
      )}

      {/* Success Animation Overlay (Task 10) */}
      {showSuccessAnimation && lastSentGift && (
        <div className="fixed inset-0 z-[10001] bg-black/80 backdrop-blur-16 flex items-center justify-center flex-col">
          <style>{`
            @keyframes giftFloat {
              0% { transform: translateY(0) scale(1); opacity: 1; }
              50% { transform: translateY(-80px) scale(1.2); opacity: 0.8; }
              100% { transform: translateY(-150px) scale(0.5); opacity: 0; }
            }
            @keyframes successPulse {
              0%, 100% { transform: scale(1); }
              50% { transform: scale(1.05); }
            }
            @keyframes confettiFall {
              0% { transform: translateY(-10px) rotate(0deg); opacity: 1; }
              100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
            }
            .gift-icon-animate {
              animation: giftFloat 1.5s ease-out forwards;
            }
            .success-content-animate {
              animation: successPulse 0.6s ease-out;
            }
            .confetti-particle {
              position: fixed;
              width: 10px;
              height: 10px;
              pointer-events: none;
              z-index: 10002;
              animation: confettiFall 3s ease-out forwards;
            }
          `}</style>

          <div className="text-center success-content-animate">
            <div className="text-[120px] mb-5 gift-icon-animate">{lastSentGift.icon}</div>
            <h2
              className="text-[28px] font-extrabold mb-3"
              style={{
                background: 'linear-gradient(135deg, #FDE0A6, #F1A7C5, #B39EEB)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}
            >
              礼物已送达！
            </h2>
            <p className="text-[15px] text-white/70">
              您向 {profileData.nickname || '用户'} 赠送了 {lastSentGift.name}
            </p>
          </div>

          {/* Confetti particles will be rendered by a separate component or effect if needed */}
        </div>
      )}
    </div>
  );
}
