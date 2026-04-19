"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  MapPin,
  Sparkles,
  Search,
  X,
  ChevronRight,
  AlertTriangle,
  Navigation,
  Settings,
  Flag,
  Send,
  Loader2,
} from "lucide-react";

// ============ 动画配置常量 ============

const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };
const SPRING_SOFT = { type: "spring" as const, stiffness: 300, damping: 30 };

// ============================================================================
// 12.1 空状态组件 EmptyState
// ============================================================================

export interface EmptyStateProps {
  type: "filter" | "recommend" | "search";
  message?: string;
}

const EMPTY_STATE_CONFIG = {
  filter: {
    icon: MapPin,
    defaultMessage: "暂无附近的搭搭/活动",
    subMessage: "换个条件试试？",
    color: "#B39EEB",
  },
  recommend: {
    icon: Sparkles,
    defaultMessage: "暂无推荐内容",
    subMessage: "",
    color: "#F1A7C5",
  },
  search: {
    icon: Search,
    defaultMessage: "未找到相关内容",
    subMessage: "换个关键词试试？",
    color: "#B39EEB",
  },
};

function EmptyState({ type, message }: EmptyStateProps) {
  const config = EMPTY_STATE_CONFIG[type];

  return (
    <motion.div
      className="flex flex-col items-center justify-center py-16 px-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* 图标/插画区域 */}
      <motion.div
        className="relative mb-6"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{
          delay: 0.15,
          duration: 0.45,
          ...SPRING_SOFT,
        }}
      >
        {/* 背景光晕 */}
        <div
          className="absolute inset-0 rounded-full blur-3xl opacity-15"
          style={{
            background: `radial-gradient(circle, ${config.color} 0%, transparent 70%)`,
            width: "120px",
            height: "120px",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
          }}
        />
        {/* 图标 */}
        <div
          className="relative w-20 h-20 rounded-2xl flex items-center justify-center"
          style={{
            background: `linear-gradient(135deg, ${config.color}20 0%, ${config.color}08 100%)`,
            border: `1px solid ${config.color}25`,
          }}
        >
          <config.icon size={36} style={{ color: config.color }} />
        </div>
      </motion.div>

      {/* 主消息文字 */}
      <motion.p
        className="text-base font-medium text-white/70 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.35 }}
      >
        {message || config.defaultMessage}
      </motion.p>

      {/* 副消息文字 */}
      {config.subMessage && (
        <motion.p
          className="text-sm text-white/40 text-center mt-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.35 }}
        >
          {config.subMessage}
        </motion.p>
      )}
    </motion.div>
  );
}

// ============================================================================
// 12.2 标记聚合气泡 ClusterMarker
// ============================================================================

export interface ClusterMarkerProps {
  count: number;
  x: number;
  y: number;
  onClick?: () => void;
}

function ClusterMarker({ count, x, y, onClick }: ClusterMarkerProps) {
  // 根据数量动态调整尺寸
  const getDiameter = () => {
    if (count >= 100) return 52;
    if (count >= 50) return 46;
    if (count >= 10) return 44;
    return 40;
  };

  const diameter = getDiameter();
  const fontSize = count >= 100 ? 12 : count >= 10 ? 13 : 14;

  return (
    <motion.button
      className="absolute z-20 flex items-center justify-center cursor-pointer rounded-full shadow-lg"
      style={{
        left: `${x}px`,
        top: `${y}px`,
        width: `${diameter}px`,
        height: `${diameter}px`,
        background: "#888888",
        transform: "translate(-50%, -50%)",
      }}
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0 }}
      whileHover={{ scale: 1.15, backgroundColor: "#666666" }}
      whileTap={{ scale: 0.95 }}
      transition={SPRING_SOFT}
      onClick={onClick}
      aria-label={`${count}个标记点聚合`}
    >
      <span
        className="font-bold text-white select-none"
        style={{ fontSize: `${fontSize}px` }}
      >
        {count >= 999 ? "999+" : count}
      </span>
    </motion.button>
  );
}

// ============================================================================
// 12.3 定位权限降级弹窗 LocationPermissionModal
// ============================================================================

interface CityOption {
  id: string;
  name: string;
  pinyin: string;
}

const MOCK_CITIES: CityOption[] = [
  { id: "bj", name: "北京", pinyin: "beijing" },
  { id: "sh", name: "上海", pinyin: "shanghai" },
  { id: "gz", name: "广州", pinyin: "guangzhou" },
  { id: "sz", name: "深圳", pinyin: "shenzhen" },
  { id: "cd", name: "成都", pinyin: "chengdu" },
  { id: "hz", name: "杭州", pinyin: "hangzhou" },
  { id: "wh", name: "武汉", pinyin: "wuhan" },
  { id: "xa", name: "西安", pinyin: "xian" },
  { id: "nj", name: "南京", pinyin: "nanjing" },
  { id: "cq", name: "重庆", pinyin: "chongqing" },
];

export interface LocationPermissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onManualSelect?: (cityId: string) => void;
  stage: "denied" | "ip-location" | "manual";
}

function LocationPermissionModal({
  isOpen,
  onClose,
  onManualSelect,
  stage,
}: LocationPermissionModalProps) {
  const [selectedCity, setSelectedCity] = useState<string>("bj");
  const [searchKeyword, setSearchKeyword] = useState("");

  // 过滤城市列表
  const filteredCities = MOCK_CITIES.filter(
    (city) =>
      city.name.includes(searchKeyword) ||
      city.pinyin.toLowerCase().includes(searchKeyword.toLowerCase())
  );

  const handleConfirmSelect = useCallback(() => {
    if (onManualSelect) {
      onManualSelect(selectedCity);
    }
    onClose();
  }, [onManualSelect, selectedCity, onClose]);

  // 渲染不同阶段的内容
  const renderContent = () => {
    switch (stage) {
      case "denied":
        return (
          <div className="flex flex-col items-center text-center">
            <motion.div
              className="w-16 h-16 rounded-full bg-orange-500/15 flex items-center justify-center mb-4"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={SPRING_SOFT}
            >
              <AlertTriangle size={28} className="text-orange-400" />
            </motion.div>

            <h3 className="text-lg font-semibold text-white/90 mb-2">
              需要定位权限
            </h3>
            <p className="text-sm text-white/50 leading-relaxed mb-6 max-w-[260px]">
              为了向您展示附近的搭搭、活动和迹遇打卡，我们需要获取您的位置信息。
              您可以在系统设置中开启定位权限。
            </p>

            <div className="w-full space-y-3">
              <button
                onClick={() => {
                  /* 跳转到系统设置 */
                }}
                className="w-full py-3 rounded-xl text-sm font-medium text-white"
                style={{
                  background:
                    "linear-gradient(135deg, #B39EEB 0%, #F1A7C5 100%)",
                }}
              >
                去设置
              </button>
              <button
                onClick={onClose}
                className="w-full py-3 rounded-xl text-sm font-medium text-white/60 bg-white/[0.06]"
              >
                取消
              </button>
            </div>
          </div>
        );

      case "ip-location":
        return (
          <div className="flex flex-col items-center text-center">
            <motion.div
              className="w-16 h-16 rounded-full bg-yellow-500/15 flex items-center justify-center mb-4"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={SPRING_SOFT}
            >
              <Navigation size={28} className="text-yellow-400" />
            </motion.div>

            <h3 className="text-lg font-semibold text-white/90 mb-2">
              定位不精确
            </h3>
            <p className="text-sm text-white/50 leading-relaxed mb-6 max-w-[260px]">
              当前使用IP定位，位置精度有限，部分功能可能受限。
              您可以手动选择所在城市以获得更好的体验。
            </p>

            <div className="w-full space-y-3">
              <button
                onClick={() =>
                  /* 切换到手动选择模式 */
                  console.log("切换到手动选择")
                }
                className="w-full py-3 rounded-xl text-sm font-medium text-white"
                style={{
                  background:
                    "linear-gradient(135deg, #B39EEB 0%, #F1A7C5 100%)",
                }}
              >
                手动选择城市
              </button>
              <button
                onClick={onClose}
                className="w-full py-3 rounded-xl text-sm font-medium text-white/60 bg-white/[0.06]"
              >
                继续使用当前定位
              </button>
            </div>
          </div>
        );

      case "manual":
        return (
          <div className="flex flex-col">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-white/90 mb-1">
                选择城市
              </h3>
              <p className="text-xs text-white/40">
                选择您当前所在的城市
              </p>
            </div>

            {/* 搜索框 */}
            <div className="relative mb-3">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
              />
              <input
                type="text"
                placeholder="搜索城市..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-white/[0.06] border border-white/[0.08] text-sm text-white placeholder:text-white/30 outline-none focus:border-[#B39EEB]/50 transition-colors"
              />
            </div>

            {/* 城市列表 */}
            <div className="max-h-[240px] overflow-y-auto space-y-0.5 rounded-lg bg-white/[0.03] divide-y divide-white/[0.04]">
              {filteredCities.map((city) => (
                <button
                  key={city.id}
                  onClick={() => setSelectedCity(city.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 text-sm transition-colors ${
                    selectedCity === city.id
                      ? "bg-[#B39EEB]/10 text-[#B39EEB]"
                      : "text-white/70 hover:bg-white/[0.04]"
                  }`}
                >
                  <span>{city.name}</span>
                  {selectedCity === city.id && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={SPRING_STANDARD}
                    >
                      <ChevronRight size={16} />
                    </motion.div>
                  )}
                </button>
              ))}
            </div>

            {/* 底部按钮 */}
            <div className="mt-4 flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white/60 bg-white/[0.06]"
              >
                取消
              </button>
              <button
                onClick={handleConfirmSelect}
                className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white"
                style={{
                  background:
                    "linear-gradient(135deg, #B39EEB 0%, #F1A7C5 100%)",
                }}
              >
                确认选择
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 遮罩层 */}
          <motion.div
            className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />

          {/* 弹窗主体 */}
          <motion.div
            className="fixed bottom-0 left-0 right-0 z-[101] bg-[#2A2645] rounded-t-2xl p-6 pb-8 max-h-[80vh] overflow-y-auto"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            {/* 关闭按钮 */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-white/[0.08] flex items-center justify-center text-white/40 hover:text-white/70 hover:bg-white/[0.12] transition-colors"
            >
              <X size={14} />
            </button>

            {renderContent()}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ============================================================================
// 12.4 举报弹窗 ReportModal
// ============================================================================

export interface ReportReasonOption {
  value: string;
  label: string;
  description?: string;
}

const REPORT_REASONS: ReportReasonOption[] = [
  {
    value: "fake_info",
    label: "虚假信息",
    description: "内容包含不实或误导性信息",
  },
  {
    value: "harassment",
    label: "骚扰行为",
    description: "存在言语攻击或骚扰行为",
  },
  {
    value: "advertisement",
    label: "广告推广",
    description: "违规广告或商业推广内容",
  },
  {
    value: "other",
    label: "其他原因",
    description: "其他违反社区规范的行为",
  },
];

export interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: (reason: string, description?: string) => void;
}

function ReportModal({ isOpen, onClose, onSubmit }: ReportModalProps) {
  const [selectedReason, setSelectedReason] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // 重置表单状态
  const resetForm = useCallback(() => {
    setSelectedReason("");
    setDescription("");
    setIsSubmitting(false);
  }, []);

  // 处理关闭
  const handleClose = useCallback(() => {
    resetForm();
    onClose();
  }, [resetForm, onClose]);

  // 处理提交
  const handleSubmit = useCallback(async () => {
    if (!selectedReason) return;

    setIsSubmitting(true);

    // 模拟提交延迟
    await new Promise((resolve) => setTimeout(resolve, 800));

    if (onSubmit) {
      onSubmit(selectedReason, description || undefined);
    }

    setIsSubmitting(false);
    resetForm();
    onClose();
  }, [selectedReason, description, onSubmit, onClose, resetForm]);

  // 计算描述字数
  const charCount = description.length;
  const isOverLimit = charCount > 200;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 遮罩层 */}
          <motion.div
            className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={handleClose}
          />

          {/* 弹窗主体 */}
          <motion.div
            className="fixed bottom-0 left-0 right-0 z-[101] bg-[#2A2645] rounded-t-2xl p-6 pb-8"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            {/* 标题栏 */}
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-semibold text-white/90">举报</h3>
              <button
                onClick={handleClose}
                className="w-7 h-7 rounded-full bg-white/[0.08] flex items-center justify-center text-white/40 hover:text-white/70 hover:bg-white/[0.12] transition-colors"
              >
                <X size={14} />
              </button>
            </div>

            {/* 举报原因选择 */}
            <div className="space-y-2 mb-4">
              <p className="text-xs text-white/40 mb-2.5">
                请选择举报原因
              </p>
              {REPORT_REASONS.map((reason) => (
                <label
                  key={reason.value}
                  className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-colors ${
                    selectedReason === reason.value
                      ? "bg-[#B39EEB]/10 border border-[#B39EEB]/30"
                      : "bg-white/[0.03] border border-transparent hover:bg-white/[0.05]"
                  }`}
                >
                  {/* 单选按钮 */}
                  <div
                    className={`mt-0.5 w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                      selectedReason === reason.value
                        ? "border-[#B39EEB] bg-[#B39EEB]"
                        : "border-white/20"
                    }`}
                  >
                    {selectedReason === reason.value && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={SPRING_STANDARD}
                        className="w-1.5 h-1.5 rounded-full bg-white"
                      />
                    )}
                  </div>

                  {/* 文字说明 */}
                  <input
                    type="radio"
                    name="report-reason"
                    value={reason.value}
                    checked={selectedReason === reason.value}
                    onChange={(e) => setSelectedReason(e.target.value)}
                    className="sr-only"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium text-white/85 block">
                      {reason.label}
                    </span>
                    {reason.description && (
                      <span className="text-xs text-white/35 mt-0.5 block">
                        {reason.description}
                      </span>
                    )}
                  </div>
                </label>
              ))}
            </div>

            {/* 补充描述输入框（选填） */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-white/40">补充描述（选填）</p>
                <span
                  className={`text-xs ${
                    isOverLimit ? "text-red-400" : "text-white/25"
                  }`}
                >
                  {charCount}/200
                </span>
              </div>
              <textarea
                placeholder="请详细描述问题，帮助我们更好地处理..."
                value={description}
                onChange={(e) => {
                  if (e.target.value.length <= 200) {
                    setDescription(e.target.value);
                  }
                }}
                rows={3}
                maxLength={201}
                className="w-full px-3 py-2.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-sm text-white placeholder:text-white/25 outline-none resize-none focus:border-[#B39EEB]/40 transition-colors leading-relaxed"
              />
            </div>

            {/* 提交按钮 */}
            <button
              onClick={handleSubmit}
              disabled={!selectedReason || isSubmitting || isOverLimit}
              className="w-full py-3 rounded-xl text-sm font-medium text-white flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              style={
                !selectedReason || isSubmitting || isOverLimit
                  ? {}
                  : {
                      background:
                        "linear-gradient(135deg, #B39EEB 0%, #F1A7C5 100%)",
                    }
              }
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>提交中...</span>
                </>
              ) : (
                <>
                  <Send size={16} />
                  <span>提交举报</span>
                </>
              )}
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ============ 统一导出 ============

export default function SocialSpaceEmptyStates() {
  return null; // 此组件作为容器导出所有子组件
}

// 导出所有子组件
export { EmptyState, ClusterMarker, LocationPermissionModal, ReportModal };
