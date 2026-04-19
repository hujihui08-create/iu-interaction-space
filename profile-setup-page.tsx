"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ChevronLeft,
  Camera,
  Image as ImageIcon,
  Check,
  Plus,
  X,
  ChevronRight,
} from "lucide-react";
import { getAvatarUrl } from "./avatar-data";

// ============ 动画配置常量 ============
const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };
const SPRING_BOUNCY = { type: "spring" as const, stiffness: 400, damping: 20 };
const DURATION_SLOW = 0.7;

// ============ 预设标签 ============
const presetTags = [
  "音乐",
  "美食",
  "运动",
  "摄影",
  "旅行",
  "电影",
  "阅读",
  "游戏",
  "科技",
  "健身",
  "美妆",
  "萌宠",
];

// ============ 星座计算 ============
const getZodiacSign = (month: number, day: number): string => {
  const zodiacSigns = [
    { name: "摩羯座", start: [1, 1], end: [1, 19] },
    { name: "水瓶座", start: [1, 20], end: [2, 18] },
    { name: "双鱼座", start: [2, 19], end: [3, 20] },
    { name: "白羊座", start: [3, 21], end: [4, 19] },
    { name: "金牛座", start: [4, 20], end: [5, 20] },
    { name: "双子座", start: [5, 21], end: [6, 21] },
    { name: "巨蟹座", start: [6, 22], end: [7, 22] },
    { name: "狮子座", start: [7, 23], end: [8, 22] },
    { name: "处女座", start: [8, 23], end: [9, 22] },
    { name: "天秤座", start: [9, 23], end: [10, 23] },
    { name: "天蝎座", start: [10, 24], end: [11, 22] },
    { name: "射手座", start: [11, 23], end: [12, 21] },
    { name: "摩羯座", start: [12, 22], end: [12, 31] },
  ];

  for (const sign of zodiacSigns) {
    const [startMonth, startDay] = sign.start;
    const [endMonth, endDay] = sign.end;

    if (
      (month === startMonth && day >= startDay) ||
      (month === endMonth && day <= endDay)
    ) {
      return sign.name;
    }
  }
  return "";
};

// ============ 日期选择器组件 ============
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

  // 生成年份列表（1900-当前年份）
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: currentYear - 1900 + 1 }, (_, i) => currentYear - i);
  
  // 生成月份列表
  const months = Array.from({ length: 12 }, (_, i) => i + 1);
  
  // 生成日期列表（根据年月动态计算）
  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const handleConfirm = () => {
    onConfirm(selectedYear, selectedMonth, selectedDay);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/50 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed bottom-0 left-0 right-0 bg-[#2B2455] rounded-t-3xl p-6 z-50"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
          >
            <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-6" />
            
            <h3 className="text-lg font-bold text-white mb-6 text-center">选择生日</h3>
            
            {/* 三列选择器 */}
            <div className="flex gap-4 mb-6 h-48">
              {/* 年份 */}
              <div className="flex-1 flex flex-col">
                <span className="text-xs text-white/50 text-center mb-2">年</span>
                <div className="flex-1 overflow-y-auto scrollbar-hide">
                  {years.map((year) => (
                    <motion.button
                      key={year}
                      onClick={() => setSelectedYear(year)}
                      className={`w-full py-2 text-center text-sm transition-colors ${
                        selectedYear === year
                          ? "text-white font-bold bg-white/10 rounded-lg"
                          : "text-white/50"
                      }`}
                      whileTap={{ scale: 0.95 }}
                    >
                      {year}
                    </motion.button>
                  ))}
                </div>
              </div>
              
              {/* 月份 */}
              <div className="flex-1 flex flex-col">
                <span className="text-xs text-white/50 text-center mb-2">月</span>
                <div className="flex-1 overflow-y-auto scrollbar-hide">
                  {months.map((month) => (
                    <motion.button
                      key={month}
                      onClick={() => setSelectedMonth(month)}
                      className={`w-full py-2 text-center text-sm transition-colors ${
                        selectedMonth === month
                          ? "text-white font-bold bg-white/10 rounded-lg"
                          : "text-white/50"
                      }`}
                      whileTap={{ scale: 0.95 }}
                    >
                      {month}月
                    </motion.button>
                  ))}
                </div>
              </div>
              
              {/* 日期 */}
              <div className="flex-1 flex flex-col">
                <span className="text-xs text-white/50 text-center mb-2">日</span>
                <div className="flex-1 overflow-y-auto scrollbar-hide">
                  {days.map((day) => (
                    <motion.button
                      key={day}
                      onClick={() => setSelectedDay(day)}
                      className={`w-full py-2 text-center text-sm transition-colors ${
                        selectedDay === day
                          ? "text-white font-bold bg-white/10 rounded-lg"
                          : "text-white/50"
                      }`}
                      whileTap={{ scale: 0.95 }}
                    >
                      {day}日
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>
            
            {/* 按钮 */}
            <div className="flex gap-3">
              <motion.button
                onClick={onClose}
                className="flex-1 py-3 rounded-xl bg-white/10 text-white/70 font-medium"
                whileTap={{ scale: 0.98 }}
              >
                取消
              </motion.button>
              <motion.button
                onClick={handleConfirm}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white font-bold"
                whileTap={{ scale: 0.98 }}
              >
                确认
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ============ 主组件 ============
interface ProfileSetupPageProps {
  onComplete?: (profile: any) => void;
  onBack?: () => void;
  thirdPartyInfo?: {
    platform?: string;
    avatar?: string;
    nickname?: string;
  } | null;
}

export default function ProfileSetupPage({
  onComplete,
  onBack,
  thirdPartyInfo,
}: ProfileSetupPageProps) {
  // 如果有第三方登录信息，预填充
  const [avatar, setAvatar] = useState<string | null>(thirdPartyInfo?.avatar || null);
  const [nickname, setNickname] = useState(thirdPartyInfo?.nickname || "");
  const [gender, setGender] = useState<"male" | "female" | "secret">("male");
  const [birthday, setBirthday] = useState<{ year: number; month: number; day: number } | null>(null);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState("");
  const [showAvatarMenu, setShowAvatarMenu] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // 计算星座
  const zodiacSign = useMemo(() => {
    if (!birthday) return "";
    return getZodiacSign(birthday.month, birthday.day);
  }, [birthday]);

  // 格式化生日显示
  const formatBirthday = () => {
    if (!birthday) return "";
    return `${birthday.year}年${birthday.month}月${birthday.day}日`;
  };

  // 验证是否可以提交
  const canSubmit = avatar && nickname.trim().length >= 2 && gender;

  // 处理标签选择
  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else if (selectedTags.length < 10) {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  // 添加自定义标签
  const addCustomTag = () => {
    if (
      customTag.trim() &&
      !selectedTags.includes(customTag.trim()) &&
      selectedTags.length < 10
    ) {
      setSelectedTags([...selectedTags, customTag.trim()]);
      setCustomTag("");
    }
  };

  // 处理提交
  const handleSubmit = () => {
    if (canSubmit) {
      const profile = {
        avatar,
        nickname,
        gender,
        birthday,
        tags: selectedTags,
      };
      
      if (onComplete) {
        onComplete(profile);
      } else {
        // 默认跳转到首页
        window.location.href = "home-preview.html";
      }
    }
  };

  // 处理返回
  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      window.location.href = "onboarding-preview.html";
    }
  };

  // 处理日期选择确认
  const handleDateConfirm = (year: number, month: number, day: number) => {
    setBirthday({ year, month, day });
  };

  return (
    <div className="relative w-full min-h-screen bg-[#1E1B38] text-white flex overflow-hidden">
      {/* 全局背景 */}
      <div className="fixed inset-0 bg-gradient-to-br from-[#1C1936] via-[#2B2455] to-[#16142E] pointer-events-none z-0" />

      {/* 装饰光晕 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-[#B39EEB]/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 -left-32 w-[400px] h-[400px] bg-[#F1A7C5]/10 rounded-full blur-[100px]" />
      </div>

      {/* 主内容 */}
      <main className="relative z-10 flex-1 flex flex-col">
        {/* 顶部导航 */}
        <header className="flex items-center justify-between px-6 pt-12 pb-4">
          <motion.button
            onClick={handleBack}
            className="flex items-center gap-1 text-white/70 hover:text-white transition-colors"
            whileTap={{ scale: 0.95 }}
          >
            <ChevronLeft size={24} />
            <span className="text-sm">返回</span>
          </motion.button>

          <div className="flex items-center gap-2">
            <span className="text-sm text-white/50">完善资料</span>
            <span className="text-sm text-white/30">(1/2)</span>
          </div>

          <div className="w-16" />
        </header>

        {/* 可滚动内容 */}
        <div className="flex-1 overflow-y-auto px-6 pb-32">
          {/* 头像上传 */}
          <motion.div
            className="flex flex-col items-center mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW }}
          >
            <div className="relative">
              <motion.div
                className="w-24 h-24 rounded-full overflow-hidden border-2 border-dashed border-white/30 flex items-center justify-center cursor-pointer bg-white/5"
                onClick={() => setShowAvatarMenu(true)}
                whileHover={{ scale: 1.05, borderColor: "rgba(179,158,235,0.5)" }}
                whileTap={{ scale: 0.95 }}
              >
                {avatar ? (
                  <img
                    src={avatar}
                    alt="Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Camera size={32} className="text-white/40" />
                )}
              </motion.div>

              {/* 上传提示 */}
              <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] flex items-center justify-center">
                <Plus size={16} className="text-white" />
              </div>
            </div>

            <p className="text-white/50 text-sm mt-3">点击上传头像</p>
          </motion.div>

          {/* 昵称输入 */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.1 }}
          >
            <label className="block text-sm text-white/70 mb-2">
              昵称 <span className="text-[#F1A7C5]">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="给自己取个名字吧..."
                maxLength={20}
                className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-white placeholder-white/30 outline-none focus:border-[#B39EEB]/50 transition-colors"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 text-xs">
                {nickname.length}/20
              </span>
            </div>
            <p className="text-white/30 text-xs mt-1">2-20字，支持中英文及数字</p>
          </motion.div>

          {/* 性别选择 */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.2 }}
          >
            <label className="block text-sm text-white/70 mb-2">
              性别 <span className="text-[#F1A7C5]">*</span>
            </label>
            <div className="flex gap-3">
              {[
                { id: "male", label: "男" },
                { id: "female", label: "女" },
                { id: "secret", label: "保密" },
              ].map((option) => (
                <motion.button
                  key={option.id}
                  onClick={() => setGender(option.id as typeof gender)}
                  className={`flex-1 py-3 rounded-xl border transition-all duration-200 ${
                    gender === option.id
                      ? "bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] border-transparent text-white"
                      : "bg-white/5 border-white/10 text-white/50 hover:border-white/30"
                  }`}
                  whileTap={{ scale: 0.95 }}
                >
                  {option.label}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* 生日选择 */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.3 }}
          >
            <label className="block text-sm text-white/70 mb-2">生日 (选填)</label>
            <motion.div
              className="w-full px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-white flex items-center justify-between cursor-pointer"
              onClick={() => setShowDatePicker(true)}
              whileHover={{ borderColor: "rgba(179,158,235,0.5)" }}
              whileTap={{ scale: 0.98 }}
            >
              <span className={birthday ? "text-white" : "text-white/30"}>
                {birthday ? formatBirthday() : "选择你的生日..."}
              </span>
              <ChevronRight size={18} className="text-white/30" />
            </motion.div>
            {zodiacSign && (
              <p className="text-[#B39EEB] text-sm mt-2">星座: {zodiacSign}</p>
            )}
          </motion.div>

          {/* 兴趣标签 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.4 }}
          >
            <label className="block text-sm text-white/70 mb-2">
              兴趣标签 (选填)
            </label>

            {/* 预设标签 */}
            <div className="flex flex-wrap gap-2 mb-4">
              {presetTags.map((tag) => (
                <motion.button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`px-4 py-2 rounded-full text-sm transition-all duration-200 ${
                    selectedTags.includes(tag)
                      ? "bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white"
                      : "bg-white/5 text-white/50 border border-white/10 hover:border-white/30"
                  }`}
                  whileTap={{ scale: 0.9 }}
                  animate={
                    selectedTags.includes(tag)
                      ? { scale: [1, 1.1, 1] }
                      : {}
                  }
                  transition={{ duration: 0.2 }}
                >
                  {tag}
                </motion.button>
              ))}
            </div>

            {/* 自定义标签 */}
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && addCustomTag()}
                placeholder="自定义标签..."
                maxLength={10}
                className="flex-1 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 outline-none focus:border-[#B39EEB]/50 transition-colors text-sm"
              />
              <motion.button
                onClick={addCustomTag}
                disabled={!customTag.trim() || selectedTags.length >= 10}
                className="px-4 py-2 rounded-xl bg-white/10 text-white/70 disabled:opacity-30 disabled:cursor-not-allowed"
                whileTap={{ scale: 0.95 }}
              >
                <Plus size={18} />
              </motion.button>
            </div>

            {/* 已选标签展示 */}
            {selectedTags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {selectedTags.map((tag) => (
                  <motion.span
                    key={tag}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white text-sm"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    layout
                  >
                    {tag}
                    <button
                      onClick={() => toggleTag(tag)}
                      className="hover:bg-white/20 rounded-full p-0.5"
                    >
                      <X size={12} />
                    </button>
                  </motion.span>
                ))}
              </div>
            )}

            <p className="text-white/30 text-xs mt-2">
              已选择 {selectedTags.length}/10 个标签
            </p>
          </motion.div>
        </div>

        {/* 底部按钮 */}
        <div className="fixed bottom-0 left-0 right-0 px-6 pb-8 pt-4 bg-gradient-to-t from-[#1E1B38] via-[#1E1B38] to-transparent">
          <motion.button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className={`w-full py-4 rounded-full font-bold text-base transition-all duration-200 ${
              canSubmit
                ? "bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white shadow-[0_8px_32px_rgba(179,158,235,0.4)]"
                : "bg-white/10 text-white/40 cursor-not-allowed"
            }`}
            whileHover={canSubmit ? { scale: 1.02, y: -2 } : {}}
            whileTap={canSubmit ? { scale: 0.98 } : {}}
          >
            完成
          </motion.button>
        </div>
      </main>

      {/* 头像选择菜单弹窗 */}
      <AnimatePresence>
        {showAvatarMenu && (
          <>
            <motion.div
              className="fixed inset-0 bg-black/50 z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAvatarMenu(false)}
            />
            <motion.div
              className="fixed bottom-0 left-0 right-0 bg-[#2B2455] rounded-t-3xl p-6 z-50"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
            >
              <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-6" />

              <h3 className="text-lg font-bold text-white mb-4">选择头像</h3>

              <div className="space-y-3">
                <motion.button
                  className="w-full flex items-center gap-3 p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    // 使用真实头像服务生成随机头像
                    const randomId = Math.floor(Math.random() * 70) + 1;
                    setAvatar(`./assets/local-images/pravatar-${randomId}.jpg`);
                    setShowAvatarMenu(false);
                  }}
                >
                  <div className="w-10 h-10 rounded-full bg-[#B39EEB]/20 flex items-center justify-center">
                    <Camera size={20} className="text-[#B39EEB]" />
                  </div>
                  <span className="text-white">拍照</span>
                </motion.button>

                <motion.button
                  className="w-full flex items-center gap-3 p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    // 使用真实头像服务从预设头像中选择
                    const randomId = Math.floor(Math.random() * 70) + 1;
                    setAvatar(`./assets/local-images/pravatar-${randomId}.jpg`);
                    setShowAvatarMenu(false);
                  }}
                >
                  <div className="w-10 h-10 rounded-full bg-[#F1A7C5]/20 flex items-center justify-center">
                    <ImageIcon size={20} className="text-[#F1A7C5]" />
                  </div>
                  <span className="text-white">从相册选择</span>
                </motion.button>
              </div>

              <motion.button
                className="w-full py-4 mt-4 rounded-2xl bg-white/10 text-white/70 font-medium"
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowAvatarMenu(false)}
              >
                取消
              </motion.button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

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
