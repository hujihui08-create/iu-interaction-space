"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, Search, SlidersHorizontal, X, Briefcase, Wallet, MapPin, Sparkles } from "lucide-react";
import StarBackground from "./components/StarBackground";
import BottomSelectPanel, { SelectType } from "./components/BottomSelectPanel";

// ============ 动画配置常量 ============
const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };
const SPRING_BOUNCY = { type: "spring" as const, stiffness: 400, damping: 20 };
const EASE_OUT_BACK = [0.175, 0.885, 0.32, 1.275];
const EASE_DECELERATE = [0.0, 0.0, 0.2, 1];

const DURATION_INSTANT = 0.2;
const DURATION_FAST = 0.25;
const DURATION_STANDARD = 0.3;
const DURATION_SLOW = 0.7;

// ============ 类型定义 ============
interface ConditionMatchSearchPageProps {
  onNavigate?: (path: string) => void;
}

interface SearchConditions {
  nickname: string;
  ageRange: [number, number];
  gender: "all" | "male" | "female";
  occupation: string;
  occupationLabel: string;
  salary: string;
  salaryLabel: string;
  location: string;
  locationLabel: string;
  zodiac: string;
  zodiacLabel: string;
}

// ============ 组件 ============

export default function ConditionMatchSearchPage({ onNavigate }: ConditionMatchSearchPageProps) {
  // 搜索条件状态
  const [conditions, setConditions] = useState<SearchConditions>({
    nickname: "",
    ageRange: [18, 35],
    gender: "all",
    occupation: "",
    occupationLabel: "",
    salary: "",
    salaryLabel: "",
    location: "",
    locationLabel: "",
    zodiac: "",
    zodiacLabel: "",
  });

  // UI 状态
  const [isFocused, setIsFocused] = useState(false);
  const [showAgeBubble, setShowAgeBubble] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [panelType, setPanelType] = useState<SelectType>("occupation");
  const [showToast, setShowToast] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const ageTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 自动获取焦点
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (ageTimeoutRef.current) {
        clearTimeout(ageTimeoutRef.current);
      }
    };
  }, []);

  // 处理返回
  const handleBack = () => {
    if (onNavigate) {
      onNavigate("home-preview.html");
    } else {
      window.location.href = "home-preview.html";
    }
  };

  // 处理搜索输入
  const handleNicknameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setConditions(prev => ({ ...prev, nickname: e.target.value }));
  };

  // 清除搜索
  const handleClearNickname = () => {
    setConditions(prev => ({ ...prev, nickname: "" }));
    inputRef.current?.focus();
  };

  // 处理性别选择
  const handleGenderChange = (gender: "all" | "male" | "female") => {
    setConditions(prev => ({ ...prev, gender }));
  };

  // 处理年龄范围变化
  const handleAgeChange = (type: "min" | "max", value: number) => {
    setConditions(prev => {
      const newRange: [number, number] = [...prev.ageRange] as [number, number];
      if (type === "min") {
        newRange[0] = Math.min(value, newRange[1] - 1);
      } else {
        newRange[1] = Math.max(value, newRange[0] + 1);
      }
      return { ...prev, ageRange: newRange };
    });
    
    // 显示数值气泡
    setShowAgeBubble(true);
    if (ageTimeoutRef.current) {
      clearTimeout(ageTimeoutRef.current);
    }
    ageTimeoutRef.current = setTimeout(() => {
      setShowAgeBubble(false);
    }, 1500);
  };

  // 打开选择面板
  const openSelectPanel = (type: SelectType) => {
    setPanelType(type);
    setPanelOpen(true);
  };

  // 关闭选择面板
  const closeSelectPanel = () => {
    setPanelOpen(false);
  };

  // 处理选择完成
  const handleSelect = (type: SelectType, value: string, label: string) => {
    setConditions(prev => ({
      ...prev,
      [type]: value,
      [`${type}Label`]: label,
    }));
  };

  // 检查是否有设置任何条件
  const hasAnyCondition = useCallback(() => {
    return (
      conditions.nickname.trim() !== "" ||
      conditions.gender !== "all" ||
      conditions.occupation !== "" ||
      conditions.salary !== "" ||
      conditions.location !== "" ||
      conditions.zodiac !== "" ||
      conditions.ageRange[0] !== 18 ||
      conditions.ageRange[1] !== 35
    );
  }, [conditions]);

  // 处理开始搜索
  const handleStartSearch = () => {
    if (!hasAnyCondition()) {
      setShowToast(true);
      setTimeout(() => setShowToast(false), 2000);
      return;
    }

    if (onNavigate) {
      onNavigate("condition-match-result-preview.html");
    } else {
      window.location.href = "condition-match-result-preview.html";
    }
  };

  // 获取条件项的显示文本
  const getConditionDisplay = (type: SelectType) => {
    switch (type) {
      case "occupation":
        return conditions.occupationLabel || "选择职业";
      case "salary":
        return conditions.salaryLabel || "选择年薪";
      case "location":
        return conditions.locationLabel || "选择地区";
      case "zodiac":
        return conditions.zodiacLabel || "选择星座";
      default:
        return "请选择";
    }
  };

  // 获取条件项的图标
  const getConditionIcon = (type: SelectType) => {
    switch (type) {
      case "occupation":
        return <Briefcase size={18} className="text-[#B39EEB]" />;
      case "salary":
        return <Wallet size={18} className="text-[#F1A7C5]" />;
      case "location":
        return <MapPin size={18} className="text-[#A3D9E8]" />;
      case "zodiac":
        return <Sparkles size={18} className="text-[#FDE0A6]" />;
      default:
        return null;
    }
  };

  // 判断是否已设置某条件
  const isConditionSet = (type: SelectType) => {
    switch (type) {
      case "occupation":
        return conditions.occupation !== "";
      case "salary":
        return conditions.salary !== "";
      case "location":
        return conditions.location !== "";
      case "zodiac":
        return conditions.zodiac !== "";
      default:
        return false;
    }
  };

  return (
    <div className="relative w-full min-h-screen bg-[#1E1B38] text-white flex overflow-hidden">
      {/* ========== 星空背景 ========== */}
      <StarBackground starCount={50} showMeteors={true} />

      {/* ========== 主内容区域 ========== */}
      <motion.main
        className="relative z-10 flex-1 flex flex-col"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        transition={{ duration: 0.3, ease: EASE_DECELERATE }}
      >
        {/* 顶部导航栏 */}
        <motion.header
          className="flex items-center gap-4 px-4 pt-12 pb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION_SLOW, delay: 0.1 }}
        >
          {/* 返回按钮 */}
          <motion.button
            onClick={handleBack}
            className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white/70 hover:bg-white/[0.1] hover:text-white transition-colors"
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
          >
            <ChevronLeft size={24} />
          </motion.button>

          {/* 标题 */}
          <h1 className="text-lg font-bold text-white">条件匹配</h1>
        </motion.header>

        {/* 可滚动内容区域 */}
        <div className="flex-1 overflow-y-auto px-4 pb-8">
          {/* 昵称/ID搜索框 */}
          <motion.div
            className="mt-4 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.15 }}
          >
            <motion.div
              className={`relative flex items-center gap-3 rounded-[28px] px-5 py-4 border transition-all duration-300 ${
                isFocused
                  ? "border-[#B39EEB]/50 bg-white/[0.06] shadow-[0_0_24px_rgba(179,158,235,0.15)]"
                  : "border-white/[0.06] bg-white/[0.02]"
              }`}
            >
              <Search
                size={22}
                className={`shrink-0 transition-colors duration-300 ${
                  isFocused ? "text-[#B39EEB]" : "text-white/40"
                }`}
              />
              <input
                ref={inputRef}
                type="text"
                placeholder="搜索昵称或ID..."
                value={conditions.nickname}
                onChange={handleNicknameChange}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                className="flex-1 bg-transparent text-white placeholder-white/30 outline-none font-medium text-base"
              />

              {/* 清除按钮 */}
              <AnimatePresence>
                {conditions.nickname && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: DURATION_INSTANT }}
                    onClick={handleClearNickname}
                    className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-white/50 hover:bg-white/20 hover:text-white/70 transition-colors"
                  >
                    <X size={14} />
                  </motion.button>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>

          {/* 年龄范围选择 */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.2 }}
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-white/60 text-sm font-medium">年龄范围</span>
              <motion.span
                className="text-[#B39EEB] text-sm font-bold"
                animate={{ scale: showAgeBubble ? 1.1 : 1 }}
                transition={{ duration: 0.2 }}
              >
                {conditions.ageRange[0]} - {conditions.ageRange[1]} 岁
              </motion.span>
            </div>

            {/* 双滑块年龄选择器 */}
            <div className="relative px-2">
              {/* 轨道背景 */}
              <div className="relative h-2 bg-white/[0.06] rounded-full">
                {/* 选中范围高亮 */}
                <motion.div
                  className="absolute h-full rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5]"
                  style={{
                    left: `${((conditions.ageRange[0] - 18) / (50 - 18)) * 100}%`,
                    right: `${100 - ((conditions.ageRange[1] - 18) / (50 - 18)) * 100}%`,
                  }}
                  layoutId="ageRangeHighlight"
                />
              </div>

              {/* 最小值滑块 */}
              <motion.div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 cursor-pointer"
                style={{ left: `${((conditions.ageRange[0] - 18) / (50 - 18)) * 100}%` }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <input
                  type="range"
                  min={18}
                  max={50}
                  value={conditions.ageRange[0]}
                  onChange={(e) => handleAgeChange("min", parseInt(e.target.value))}
                  className="absolute inset-0 w-20 h-20 -translate-x-1/2 -translate-y-1/2 opacity-0 cursor-pointer"
                  style={{ left: "50%", top: "50%" }}
                />
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] border-2 border-white shadow-[0_2px_8px_rgba(179,158,235,0.5)] flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-white" />
                </div>
              </motion.div>

              {/* 最大值滑块 */}
              <motion.div
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 cursor-pointer"
                style={{ left: `${((conditions.ageRange[1] - 18) / (50 - 18)) * 100}%` }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <input
                  type="range"
                  min={18}
                  max={50}
                  value={conditions.ageRange[1]}
                  onChange={(e) => handleAgeChange("max", parseInt(e.target.value))}
                  className="absolute inset-0 w-20 h-20 -translate-x-1/2 -translate-y-1/2 opacity-0 cursor-pointer"
                  style={{ left: "50%", top: "50%" }}
                />
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] border-2 border-white shadow-[0_2px_8px_rgba(179,158,235,0.5)] flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-white" />
                </div>
              </motion.div>

              {/* 数值气泡 */}
              <AnimatePresence>
                {showAgeBubble && (
                  <motion.div
                    className="absolute -top-10 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white text-xs font-bold"
                    initial={{ opacity: 0, y: 10, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.8 }}
                    transition={{ duration: 0.2 }}
                  >
                    {conditions.ageRange[0]} - {conditions.ageRange[1]} 岁
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#B39EEB] rotate-45" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 刻度标记 */}
            <div className="flex justify-between mt-3 px-1">
              <span className="text-white/30 text-xs">18</span>
              <span className="text-white/30 text-xs">50</span>
            </div>
          </motion.div>

          {/* 性别选择 */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.25 }}
          >
            <span className="text-white/60 text-sm font-medium mb-4 block">性别</span>
            <div className="relative flex bg-white/[0.03] rounded-[20px] p-1.5 border border-white/[0.06]">
              {/* 滑动下划线指示器 */}
              <motion.div
                className="absolute bottom-1.5 h-0.5 bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] rounded-full"
                layoutId="genderIndicator"
                initial={false}
                animate={{
                  left: conditions.gender === "all" ? "4px" : conditions.gender === "male" ? "33.33%" : "66.66%",
                  width: "calc(33.33% - 8px)",
                }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              />

              {[
                { value: "all", label: "全部" },
                { value: "male", label: "男" },
                { value: "female", label: "女" },
              ].map((item) => (
                <motion.button
                  key={item.value}
                  onClick={() => handleGenderChange(item.value as "all" | "male" | "female")}
                  className={`flex-1 py-3 text-sm font-medium transition-colors duration-200 ${
                    conditions.gender === item.value ? "text-white" : "text-white/50"
                  }`}
                  whileTap={{ scale: 0.95 }}
                >
                  {item.label}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* 其他条件 */}
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.3 }}
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-white/60 text-sm font-medium">其他条件</span>
              <span className="text-white/30 text-xs">点击选择</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {([
                { type: "occupation" as SelectType, label: "职业", icon: Briefcase, color: "#B39EEB" },
                { type: "salary" as SelectType, label: "年薪", icon: Wallet, color: "#F1A7C5" },
                { type: "location" as SelectType, label: "地区", icon: MapPin, color: "#A3D9E8" },
                { type: "zodiac" as SelectType, label: "星座", icon: Sparkles, color: "#FDE0A6" },
              ] as const).map((item, index) => {
                const Icon = item.icon;
                const isSet = isConditionSet(item.type);
                const displayText = getConditionDisplay(item.type);

                return (
                  <motion.button
                    key={item.type}
                    onClick={() => openSelectPanel(item.type)}
                    className={`relative flex items-center gap-3 p-4 rounded-[20px] border transition-all duration-200 ${
                      isSet
                        ? "border-[#B39EEB]/30 bg-[#B39EEB]/5"
                        : "border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]"
                    }`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 + index * 0.05 }}
                    whileTap={{ scale: 0.95 }}
                    whileHover={{ y: -2 }}
                  >
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                      style={{
                        background: isSet ? `${item.color}20` : "rgba(255,255,255,0.05)",
                      }}
                    >
                      <Icon size={18} style={{ color: isSet ? item.color : "rgba(255,255,255,0.5)" }} />
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <p className="text-white/40 text-xs mb-0.5">{item.label}</p>
                      <p className={`text-sm font-medium truncate ${isSet ? "text-white" : "text-white/50"}`}>
                        {displayText}
                      </p>
                    </div>

                    {/* 已设置标记 */}
                    {isSet && (
                      <motion.div
                        className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                        style={{ background: item.color }}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 500, damping: 25 }}
                      >
                        <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                          <path
                            d="M1 4L3.5 6.5L9 1"
                            stroke="white"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </motion.div>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>

          {/* 开始搜索按钮 */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.4 }}
          >
            <motion.button
              onClick={handleStartSearch}
              className="w-full py-4 rounded-full text-base font-bold text-white bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] shadow-[0_8px_32px_rgba(179,158,235,0.4)]"
              whileTap={{ scale: 0.97 }}
              whileHover={{ scale: 1.02, y: -2 }}
            >
              <span className="flex items-center justify-center gap-2">
                <SlidersHorizontal size={18} />
                开始搜索
              </span>
            </motion.button>

            {/* 提示文字 */}
            <p className="text-center text-white/30 text-xs mt-4">
              设置条件，寻找与你最契合的那个TA
            </p>
          </motion.div>
        </div>
      </motion.main>

      {/* ========== 底部选择面板 ========== */}
      <BottomSelectPanel
        isOpen={panelOpen}
        type={panelType}
        selectedValue={conditions[panelType]}
        onClose={closeSelectPanel}
        onSelect={(value, label) => handleSelect(panelType, value, label)}
      />

      {/* ========== 提示 Toast ========== */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[60] px-6 py-4 rounded-[20px] bg-[#1E1B38]/95 backdrop-blur-xl border border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#F1A7C5]/20 flex items-center justify-center">
                <SlidersHorizontal size={20} className="text-[#F1A7C5]" />
              </div>
              <p className="text-white font-medium">请至少设置一个搜索条件</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
