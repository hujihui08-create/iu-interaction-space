"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Briefcase, Wallet, MapPin, Sparkles } from "lucide-react";

// ============ 类型定义 ============
export type SelectType = "occupation" | "salary" | "location" | "zodiac";

export interface SelectOption {
  /** 选项值 */
  value: string;
  /** 选项显示文本 */
  label: string;
  /** 选项图标（可选） */
  icon?: React.ReactNode;
}

export interface BottomSelectPanelProps {
  /** 是否显示面板 */
  isOpen: boolean;
  /** 选择类型 */
  type: SelectType;
  /** 当前选中的值 */
  selectedValue?: string;
  /** 关闭面板回调 */
  onClose: () => void;
  /** 选择完成回调 */
  onSelect: (value: string, label: string) => void;
  /** 自定义标题 */
  customTitle?: string;
  /** 自定义选项列表 */
  customOptions?: SelectOption[];
}

// ============ 预设选项数据 ============
const OCCUPATION_OPTIONS: SelectOption[] = [
  { value: "it", label: "互联网/IT", icon: <Briefcase size={16} /> },
  { value: "finance", label: "金融/银行", icon: <Briefcase size={16} /> },
  { value: "education", label: "教育/培训", icon: <Briefcase size={16} /> },
  { value: "medical", label: "医疗/健康", icon: <Briefcase size={16} /> },
  { value: "media", label: "传媒/广告", icon: <Briefcase size={16} /> },
  { value: "design", label: "设计/创意", icon: <Briefcase size={16} /> },
  { value: "sales", label: "销售/市场", icon: <Briefcase size={16} /> },
  { value: "management", label: "管理/行政", icon: <Briefcase size={16} /> },
  { value: "student", label: "学生", icon: <Briefcase size={16} /> },
  { value: "freelance", label: "自由职业", icon: <Briefcase size={16} /> },
  { value: "other", label: "其他", icon: <Briefcase size={16} /> },
];

const SALARY_OPTIONS: SelectOption[] = [
  { value: "below_5k", label: "5K以下", icon: <Wallet size={16} /> },
  { value: "5k_10k", label: "5K-10K", icon: <Wallet size={16} /> },
  { value: "10k_20k", label: "10K-20K", icon: <Wallet size={16} /> },
  { value: "20k_30k", label: "20K-30K", icon: <Wallet size={16} /> },
  { value: "30k_50k", label: "30K-50K", icon: <Wallet size={16} /> },
  { value: "above_50k", label: "50K以上", icon: <Wallet size={16} /> },
];

const LOCATION_OPTIONS: SelectOption[] = [
  { value: "xincheng", label: "新城区", icon: <MapPin size={16} /> },
  { value: "beilin", label: "碑林区", icon: <MapPin size={16} /> },
  { value: "lianhu", label: "莲湖区", icon: <MapPin size={16} /> },
  { value: "yanta", label: "雁塔区", icon: <MapPin size={16} /> },
  { value: "weiyang", label: "未央区", icon: <MapPin size={16} /> },
  { value: "baqiao", label: "灞桥区", icon: <MapPin size={16} /> },
  { value: "changan", label: "长安区", icon: <MapPin size={16} /> },
  { value: "gaoxin", label: "高新区", icon: <MapPin size={16} /> },
  { value: "qujiang", label: "曲江新区", icon: <MapPin size={16} /> },
];

const ZODIAC_OPTIONS: SelectOption[] = [
  { value: "aries", label: "白羊座", icon: <Sparkles size={16} /> },
  { value: "taurus", label: "金牛座", icon: <Sparkles size={16} /> },
  { value: "gemini", label: "双子座", icon: <Sparkles size={16} /> },
  { value: "cancer", label: "巨蟹座", icon: <Sparkles size={16} /> },
  { value: "leo", label: "狮子座", icon: <Sparkles size={16} /> },
  { value: "virgo", label: "处女座", icon: <Sparkles size={16} /> },
  { value: "libra", label: "天秤座", icon: <Sparkles size={16} /> },
  { value: "scorpio", label: "天蝎座", icon: <Sparkles size={16} /> },
  { value: "sagittarius", label: "射手座", icon: <Sparkles size={16} /> },
  { value: "capricorn", label: "摩羯座", icon: <Sparkles size={16} /> },
  { value: "aquarius", label: "水瓶座", icon: <Sparkles size={16} /> },
  { value: "pisces", label: "双鱼座", icon: <Sparkles size={16} /> },
];

// ============ 辅助函数 ============
const getTypeTitle = (type: SelectType): string => {
  const titles: Record<SelectType, string> = {
    occupation: "选择职业",
    salary: "选择年薪范围",
    location: "选择地区",
    zodiac: "选择星座",
  };
  return titles[type];
};

const getTypeIcon = (type: SelectType) => {
  const icons: Record<SelectType, React.ReactNode> = {
    occupation: <Briefcase size={20} className="text-[#B39EEB]" />,
    salary: <Wallet size={20} className="text-[#F1A7C5]" />,
    location: <MapPin size={20} className="text-[#A3D9E8]" />,
    zodiac: <Sparkles size={20} className="text-[#FDE0A6]" />,
  };
  return icons[type];
};

const getTypeOptions = (type: SelectType): SelectOption[] => {
  const options: Record<SelectType, SelectOption[]> = {
    occupation: OCCUPATION_OPTIONS,
    salary: SALARY_OPTIONS,
    location: LOCATION_OPTIONS,
    zodiac: ZODIAC_OPTIONS,
  };
  return options[type];
};

// ============ 组件 ============

/**
 * 底部选择面板组件
 * 
 * 功能特性：
 * - 从底部弹入（350ms，ease-decelerate）
 * - 高度占屏幕60%
 * - 支持职业、年薪、地区、星座选择
 * - 选择完成后自动回填显示
 */
export default function BottomSelectPanel({
  isOpen,
  type,
  selectedValue,
  onClose,
  onSelect,
  customTitle,
  customOptions,
}: BottomSelectPanelProps) {
  const [tempSelected, setTempSelected] = useState<string | undefined>(selectedValue);

  // 获取标题和选项
  const title = customTitle || getTypeTitle(type);
  const options = customOptions || getTypeOptions(type);
  const icon = getTypeIcon(type);

  // 处理选项选择
  const handleSelect = (option: SelectOption) => {
    setTempSelected(option.value);
    onSelect(option.value, option.label);
    // 延迟关闭，让用户看到选中效果
    setTimeout(() => {
      onClose();
    }, 200);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 背景遮罩 */}
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          {/* 面板内容 - 从底部弹入 */}
          <motion.div
            className="fixed inset-x-0 bottom-0 z-50 flex justify-center"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{
              duration: 0.35,
              ease: [0.0, 0.0, 0.2, 1], // ease-decelerate
            }}
          >
            <div 
              className="w-full max-w-[440px] rounded-t-[32px] overflow-hidden flex flex-col"
              style={{
                height: "60vh",
                background: "linear-gradient(180deg, #1E1B38 0%, #16142E 100%)",
                borderTop: "1px solid rgba(255,255,255,0.08)",
                boxShadow: "0 -8px 32px rgba(0,0,0,0.3)",
              }}
            >
              {/* 面板头部 */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    {icon}
                  </div>
                  <h3 className="text-lg font-bold text-white">{title}</h3>
                </div>
                
                <motion.button
                  className="w-9 h-9 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:bg-white/[0.08] transition-colors"
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                >
                  <X size={20} />
                </motion.button>
              </div>

              {/* 选项列表 */}
              <div className="flex-1 overflow-y-auto px-4 py-4">
                <div className="grid grid-cols-2 gap-3">
                  {options.map((option, index) => {
                    const isSelected = tempSelected === option.value;
                    
                    return (
                      <motion.button
                        key={option.value}
                        className={`relative flex items-center gap-3 p-4 rounded-[20px] border transition-all duration-200 ${
                          isSelected
                            ? "border-[#B39EEB]/50 bg-[#B39EEB]/10"
                            : "border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04]"
                        }`}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.03 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleSelect(option)}
                      >
                        {/* 选中指示器 */}
                        {isSelected && (
                          <motion.div
                            className="absolute inset-0 rounded-[20px]"
                            style={{
                              background: "linear-gradient(135deg, rgba(179,158,235,0.15), rgba(241,167,197,0.15))",
                            }}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            layoutId="selectionIndicator"
                          />
                        )}

                        <div className={`relative z-10 ${isSelected ? "text-[#B39EEB]" : "text-white/50"}`}>
                          {option.icon}
                        </div>
                        
                        <span className={`relative z-10 text-sm font-medium ${
                          isSelected ? "text-white" : "text-white/70"
                        }`}>
                          {option.label}
                        </span>

                        {/* 选中标记 */}
                        {isSelected && (
                          <motion.div
                            className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[#B39EEB] flex items-center justify-center"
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
              </div>

              {/* 底部操作区 */}
              <div className="px-6 py-4 border-t border-white/[0.06]">
                <motion.button
                  className="w-full py-3.5 rounded-full text-sm font-bold text-white"
                  style={{
                    background: "linear-gradient(135deg, #B39EEB, #F1A7C5)",
                    boxShadow: "0 4px 16px rgba(179,158,235,0.3)",
                  }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onClose}
                >
                  完成
                </motion.button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
