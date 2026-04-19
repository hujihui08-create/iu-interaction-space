"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ChevronLeft,
  Upload,
  AlertTriangle,
  Calendar,
  Clock,
  MapPin,
  Users,
  DollarSign,
  CheckCircle2,
  X,
  Image as ImageIcon,
} from "lucide-react";
import SocialSpaceMapLocationSheet from "./social-space-map-location-sheet";
import SocialSpaceDateTimeSheet from "./social-space-datetime-sheet";
import {
  ActivityFormData,
  ActivityOrganization,
  ActivityType,
  FeeBearer,
} from "./types/social-space";
import {
  loadPreviewDraft,
  peekReturnFromPreview,
  clearReturnFromPreviewFlag,
} from "./social-space-preview-bridge";

// ============ 组件属性接口 ============

interface ActivityPublishPageProps {
  onBack?: () => void;
  onPreview?: (data: ActivityFormData) => void;
}

// ============ 类型扩展 ============

type CertificationStatus = "unverified" | "pending" | "approved" | "rejected";

// ============ 动画配置常量 ============

const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };
const TRANSITION_FAST = { duration: 0.3 };

// ============ 活动类型配置 ============

const ACTIVITY_TYPES: { value: ActivityType; label: string; emoji: string }[] = [
  { value: "outdoor_sports", label: "户外运动", emoji: "\u{1F3C3}" },
  { value: "culture_art", label: "文化艺术", emoji: "\u{1F3A8}" },
  { value: "food_party", label: "美食聚会", emoji: "\u{1F355}" },
  { value: "game_entertainment", label: "游戏娱乐", emoji: "\u{1F3AE}" },
  { value: "business", label: "商务交流", emoji: "\u{1F4BC}" },
  { value: "other", label: "其他", emoji: "\u{1F4CC}" },
];

// ============ 步骤配置 ============

const STEPS = [
  { step: 1 as const, title: "基本信息" },
  { step: 2 as const, title: "时间地点" },
  { step: 3 as const, title: "费用设置" },
];

// ============ 初始表单数据 ============

const INITIAL_FORM_DATA: ActivityFormData = {
  step: 1,
  coverImage: undefined,
  organization: undefined,
  name: "",
  type: undefined,
  startTime: undefined,
  endTime: undefined,
  deadline: undefined,
  maxParticipants: 0,
  address: undefined,
  latitude: undefined,
  longitude: undefined,
  fee: 0,
  feeBearer: undefined,
  pointsCost: 10,
};

// ============ 辅助函数 ============

function formatDateTimeLocal(date: Date): string {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const day = date.getDate().toString().padStart(2, "0");
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function parseDateTimeLocal(value: string): Date | undefined {
  if (!value) return undefined;
  return new Date(value);
}

function isValidDate(date: Date): boolean {
  return !isNaN(date.getTime());
}

/** 发布前全量校验（与第1～3步「下一步」规则一致），避免仅第3步通过时预览数据不完整 */
function getActivityFormValidationErrors(
  formData: ActivityFormData
): Record<string, string> {
  const newErrors: Record<string, string> = {};

  if (!formData.organization) {
    newErrors.organization = "请选择活动组织类型";
  }
  if (!formData.name.trim()) {
    newErrors.name = "请输入活动名称";
  }
  if (!formData.type) {
    newErrors.type = "请选择活动类型";
  }

  const now = new Date();
  const minStartTime = new Date(now.getTime() + 30 * 60 * 1000);

  if (!formData.startTime) {
    newErrors.startTime = "请选择活动开始时间";
  } else if (formData.startTime.getTime() < minStartTime.getTime()) {
    newErrors.startTime = "开始时间需至少30分钟后";
  }

  if (!formData.endTime) {
    newErrors.endTime = "请选择活动结束时间";
  } else if (formData.startTime && formData.endTime <= formData.startTime) {
    newErrors.endTime = "结束时间必须晚于开始时间";
  } else if (formData.startTime && formData.endTime) {
    const diffHours =
      (formData.endTime.getTime() - formData.startTime.getTime()) /
      (1000 * 60 * 60);
    if (diffHours < 0.5) {
      newErrors.endTime = "活动时长至少30分钟";
    } else if (diffHours > 24) {
      newErrors.endTime = "活动时长不能超过24小时";
    }
  }

  if (!formData.deadline) {
    newErrors.deadline = "请选择截止报名时间";
  } else if (
    formData.startTime &&
    formData.deadline >= formData.startTime
  ) {
    newErrors.deadline = "截止报名时间需早于开始时间至少1小时";
  } else if (formData.startTime) {
    const diffHours =
      (formData.startTime.getTime() - formData.deadline.getTime()) /
      (1000 * 60 * 60);
    if (diffHours < 1) {
      newErrors.deadline = "截止报名时间需早于开始时间至少1小时";
    }
  }

  if (formData.organization === "personal") {
    if (!formData.maxParticipants || formData.maxParticipants < 2) {
      newErrors.maxParticipants = "个人活动人数至少2人";
    } else if (formData.maxParticipants > 8) {
      newErrors.maxParticipants = "个人活动最多8人";
    }
  } else if (formData.organization === "commercial") {
    if (!formData.maxParticipants || formData.maxParticipants <= 0) {
      newErrors.maxParticipants = "请输入活动人数";
    }
  }

  if (!formData.address?.trim()) {
    newErrors.address = "请选择活动地址";
  }

  if (formData.fee === undefined || formData.fee === null) {
    newErrors.fee = "请输入活动费用";
  }
  if (!formData.feeBearer) {
    newErrors.feeBearer = "请选择费用承担方式";
  }
  /* 发布积分固定为 10，不在表单展示 */

  return newErrors;
}

function getFirstErrorStep(errors: Record<string, string>): 1 | 2 | 3 {
  const s1 = ["organization", "name", "type"];
  const s2 = [
    "startTime",
    "endTime",
    "deadline",
    "maxParticipants",
    "address",
  ];
  const s3 = ["fee", "feeBearer"];
  if (s1.some((k) => errors[k])) return 1;
  if (s2.some((k) => errors[k])) return 2;
  if (s3.some((k) => errors[k])) return 3;
  return 3;
}

// ============ 子组件：资质认证模态框 ============

interface CertificationModalProps {
  status: CertificationStatus;
  onClose: () => void;
  onGoToCertification: () => void;
  onSwitchToPersonal: () => void;
}

function CertificationModal({
  status,
  onClose,
  onGoToCertification,
  onSwitchToPersonal,
}: CertificationModalProps) {
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* 遮罩层 */}
      <motion.div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />

      {/* 弹窗主体 */}
      <motion.div
        className="relative w-[85%] max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
        style={{ maxHeight: "60vh" }}
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        transition={{ ...SPRING_STANDARD }}
      >
        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors z-10"
        >
          <X size={18} />
        </button>

        <div className="p-6 space-y-5">
          {/* 标题区 */}
          <div className="text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-full bg-orange-100 flex items-center justify-center">
              <AlertTriangle size={28} className="text-orange-500" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">资质认证</h3>
          </div>

          {/* 状态内容 */}
          <AnimatePresence mode="wait">
            {status === "unverified" && (
              <motion.div
                key="unverified"
                className="space-y-4"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={TRANSITION_FAST}
              >
                <p className="text-center text-gray-700 leading-relaxed">
                  发布商业活动需要先完成
                  <br />
                  <span className="font-semibold text-gray-900">资质认证</span>
                </p>

                <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                  <p className="text-sm font-medium text-gray-800">需提交材料：</p>
                  <ul className="space-y-1.5 text-sm text-gray-600">
                    <li className="flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-purple-400 flex-shrink-0" />
                      营业执照照片/扫描件
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-purple-400 flex-shrink-0" />
                      法人身份证正反面
                    </li>
                  </ul>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={onSwitchToPersonal}
                    className="flex-1 py-3 px-4 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                  >
                    返回选择个人活动
                  </button>
                  <button
                    onClick={onGoToCertification}
                    className="flex-1 py-3 px-4 rounded-xl font-medium text-white shadow-lg"
                    style={{
                      background:
                        "linear-gradient(135deg, #B39EEB 0%, #F1A7C5 100%)",
                    }}
                  >
                    去认证
                  </button>
                </div>
              </motion.div>
            )}

            {status === "pending" && (
              <motion.div
                key="pending"
                className="space-y-4"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={TRANSITION_FAST}
              >
                <div className="bg-blue-50 rounded-xl p-4 text-center">
                  <Clock size={32} className="mx-auto mb-2 text-blue-500" />
                  <p className="text-blue-800 font-medium">
                    您的资质认证正在审核中
                  </p>
                  <p className="text-sm text-blue-600 mt-1">
                    预计 1-3 个工作日
                  </p>
                </div>

                <button
                  onClick={onClose}
                  className="w-full py-3 px-4 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                >
                  我知道了
                </button>
              </motion.div>
            )}

            {status === "approved" && (
              <motion.div
                key="approved"
                className="space-y-4"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={TRANSITION_FAST}
              >
                <div className="bg-green-50 rounded-xl p-4 text-center">
                  <CheckCircle2 size={32} className="mx-auto mb-2 text-green-500" />
                  <p className="text-green-800 font-medium">
                    资质认证已通过
                  </p>
                  <p className="text-sm text-green-600 mt-1">
                    您可以正常发布商业活动
                  </p>
                </div>

                <button
                  onClick={onClose}
                  className="w-full py-3 px-4 rounded-xl font-medium text-white shadow-lg"
                  style={{
                    background:
                      "linear-gradient(135deg, #B39EEB 0%, #F1A7C5 100%)",
                  }}
                >
                  继续发布
                </button>
              </motion.div>
            )}

            {status === "rejected" && (
              <motion.div
                key="rejected"
                className="space-y-4"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={TRANSITION_FAST}
              >
                <div className="bg-red-50 rounded-xl p-4">
                  <AlertTriangle size={24} className="mb-2 text-red-500" />
                  <p className="text-red-800 font-medium">认证未通过</p>
                  <p className="text-sm text-red-600 mt-1">
                    原因：提交的材料不清晰或信息不完整，请重新提交清晰的材料。
                  </p>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={onSwitchToPersonal}
                    className="flex-1 py-3 px-4 rounded-xl border border-gray-300 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                  >
                    返回选择个人活动
                  </button>
                  <button
                    onClick={onGoToCertification}
                    className="flex-1 py-3 px-4 rounded-xl font-medium text-white shadow-lg"
                    style={{
                      background:
                        "linear-gradient(135deg, #B39EEB 0%, #F1A7C5 100%)",
                    }}
                  >
                    重新提交认证
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ============ 子组件：步骤进度条 ============

interface StepProgressProps {
  currentStep: number;
  steps: typeof STEPS;
}

function StepProgress({ currentStep, steps }: StepProgressProps) {
  return (
    <div className="px-6 pb-4 pt-2">
      {/* 进度指示器 */}
      <div className="flex items-center justify-between mb-3">
        {steps.map((stepConfig, index) => {
          const isCompleted = currentStep > stepConfig.step;
          const isCurrent = currentStep === stepConfig.step;
          const isLast = index === steps.length - 1;

          return (
            <div key={stepConfig.step} className="flex items-center flex-1">
              {/* 圆点 */}
              <div className="flex flex-col items-center gap-1.5">
                <motion.div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    isCompleted || isCurrent
                      ? "text-white"
                      : "border-2 border-gray-500 text-gray-500 bg-transparent"
                  }`}
                  style={
                    isCompleted || isCurrent
                      ? {
                          background:
                            "linear-gradient(135deg, #B39EEB 0%, #F1A7C5 100%)",
                        }
                      : {}
                  }
                  layout
                  transition={TRANSITION_FAST}
                >
                  {isCompleted ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    stepConfig.step
                  )}
                </motion.div>
                <span
                  className={`text-xs font-medium ${
                    isCurrent ? "text-white" : "text-white/50"
                  }`}
                >
                  {stepConfig.step}/3
                </span>
              </div>

              {/* 连接线 */}
              {!isLast && (
                <div className="flex-1 mx-2 mt-[-1.25rem]">
                  <motion.div
                    className={`h-0.5 rounded-full ${
                      isCompleted
                        ? ""
                        : "bg-gray-600"
                    }`}
                    style={
                      isCompleted
                        ? {
                            background:
                              "linear-gradient(to right, #B39EEB, #F1A7C5)",
                          }
                        : {}
                    }
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 当前步骤标题 */}
      <AnimatePresence mode="wait">
        <motion.p
          key={currentStep}
          className="text-center text-base font-medium text-white"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={TRANSITION_FAST}
        >
          {steps.find((s) => s.step === currentStep)?.title}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

// ============ 子组件：第1步 - 基本信息 ============

interface Step1BasicInfoProps {
  formData: ActivityFormData;
  onChange: (data: Partial<ActivityFormData>) => void;
  onNext: () => void;
  certificationStatus: CertificationStatus;
  onShowCertificationModal: () => void;
  errors: Record<string, string>;
}

function Step1BasicInfo({
  formData,
  onChange,
  onNext,
  certificationStatus,
  onShowCertificationModal,
  errors,
}: Step1BasicInfoProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCoverUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // 模拟上传，实际应调用上传API
      const reader = new FileReader();
      reader.onloadend = () => {
        onChange({ coverImage: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOrganizationChange = (value: ActivityOrganization) => {
    // 如果选择商业活动且未通过认证，显示认证弹窗
    if (value === "commercial") {
      if (certificationStatus !== "approved") {
        onShowCertificationModal();
        return;
      }
    }

    onChange({ organization: value });
  };

  const handleNext = () => {
    // 验证必填字段
    const newErrors: Record<string, string> = {};

    if (!formData.organization) {
      newErrors.organization = "请选择活动组织类型";
    }
    if (!formData.name.trim()) {
      newErrors.name = "请输入活动名称";
    }
    if (!formData.type) {
      newErrors.type = "请选择活动类型";
    }

    if (Object.keys(newErrors).length > 0) {
      // 触发错误显示（父组件处理）
      Object.entries(newErrors).forEach(([key, message]) => {
        console.error(`Validation error [${key}]: ${message}`);
      });

      // 通过回调传递错误
      onChange({ _errors: newErrors } as unknown as Partial<ActivityFormData>);
      return;
    }

    onNext();
  };

  return (
    <div className="space-y-6 pb-24">
      {/* 1. 活动封面（选填） */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-white/90">
          活动封面{" "}
          <span className="text-white/40 text-xs">(选填)</span>
        </label>
        <div className="flex items-center gap-3">
          {/* 缩略图预览 */}
          <div
            className="w-20 h-[45px] rounded-lg overflow-hidden bg-white/10 flex items-center justify-center cursor-pointer"
            onClick={handleCoverUpload}
          >
            {formData.coverImage ? (
              <img
                src={formData.coverImage}
                alt="封面预览"
                className="w-full h-full object-cover"
              />
            ) : (
              <ImageIcon size={18} className="text-white/30" />
            )}
          </div>

          {/* 上传按钮 */}
          <button
            type="button"
            onClick={handleCoverUpload}
            className="px-4 py-2 rounded-lg border border-white/20 text-sm text-white/80 hover:bg-white/10 transition-colors"
          >
            上传封面
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      </div>

      {/* 2. 活动组织（必填） */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-white/90">
          活动组织 <span className="text-red-400">*</span>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleOrganizationChange("personal")}
            className={`py-3 px-4 rounded-xl border text-sm font-medium transition-all ${
              formData.organization === "personal"
                ? "border-transparent text-white shadow-lg"
                : "border-white/20 text-white/70 hover:border-white/40"
            }`}
            style={
              formData.organization === "personal"
                ? {
                    background:
                      "linear-gradient(135deg, #B39EEB 0%, #F1A7C5 100%)",
                  }
                : {}
            }
          >
            <span className="mr-2">{formData.organization === "personal" ? "\u25CF" : "\u25CB"}</span>
            个人活动
          </button>
          <button
            type="button"
            onClick={() => handleOrganizationChange("commercial")}
            className={`py-3 px-4 rounded-xl border text-sm font-medium transition-all ${
              formData.organization === "commercial"
                ? "border-transparent text-white shadow-lg"
                : "border-white/20 text-white/70 hover:border-white/40"
            }`}
            style={
              formData.organization === "commercial"
                ? {
                    background:
                      "linear-gradient(135deg, #B39EEB 0%, #F1A7C5 100%)",
                  }
                : {}
            }
          >
            <span className="mr-2">{formData.organization === "commercial" ? "\u25CF" : "\u25CB"}</span>
            商业活动
          </button>
        </div>
        {errors.organization && (
          <motion.p
            className="text-red-400 text-xs mt-1"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {errors.organization}
          </motion.p>
        )}
      </div>

      {/* 3. 活动名称（必填） */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-white/90">
          活动名称 <span className="text-red-400">*</span>
        </label>
        <div className="relative">
          <input
            type="text"
            value={formData.name}
            onChange={(e) =>
              onChange({ name: e.target.value.slice(0, 20) })
            }
            placeholder="请输入活动名称"
            maxLength={20}
            className={`w-full px-4 py-3 rounded-xl bg-white/[0.08] border text-white placeholder:text-white/30 outline-none focus:border-purple-400 transition-colors ${
              errors.name ? "border-red-400" : "border-white/10"
            }`}
          />
          <span
            className={`absolute right-3 top-1/2 -translate-y-1/2 text-xs ${
              formData.name.length >= 18
                ? "text-orange-400"
                : "text-white/40"
            }`}
          >
            {formData.name.length}/20
          </span>
        </div>
        {errors.name && (
          <motion.p
            className="text-red-400 text-xs mt-1"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {errors.name}
          </motion.p>
        )}
      </div>

      {/* 4. 活动类型（必填） */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-white/90">
          活动类型 <span className="text-red-400">*</span>
        </label>
        <div className="grid grid-cols-3 gap-2">
          {ACTIVITY_TYPES.map((type) => (
            <button
              key={type.value}
              type="button"
              onClick={() => onChange({ type: type.value })}
              className={`py-2.5 px-3 rounded-xl border text-sm transition-all ${
                formData.type === type.value
                  ? "border-transparent text-white shadow-md"
                  : "border-white/15 text-white/70 hover:border-white/30"
              }`}
              style={
                formData.type === type.value
                  ? {
                      background:
                        "linear-gradient(135deg, #B39EEB 0%, #F1A7C5 100%)",
                    }
                  : {}
              }
            >
              <span className="mr-1">{type.emoji}</span>
              {type.label}
            </button>
          ))}
        </div>
        {errors.type && (
          <motion.p
            className="text-red-400 text-xs mt-1"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {errors.type}
          </motion.p>
        )}
      </div>

      {/* 底部按钮 */}
      <div className="fixed bottom-0 left-0 right-0 z-[200] border-t border-white/10 bg-[#1E1B38]/98 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-sm">
        <button
          type="button"
          onClick={handleNext}
          className="w-full py-3.5 rounded-xl font-medium text-white shadow-lg"
          style={{
            background:
              "linear-gradient(135deg, #B39EEB 0%, #F1A7C5 100%)",
          }}
        >
          下一步 →
        </button>
      </div>
    </div>
  );
}

// ============ 子组件：第2步 - 时间地点 ============

interface Step2TimeLocationProps {
  formData: ActivityFormData;
  onChange: (data: Partial<ActivityFormData>) => void;
  onNext: () => void;
  onPrev: () => void;
  errors: Record<string, string>;
}

function Step2TimeLocation({
  formData,
  onChange,
  onNext,
  onPrev,
  errors,
}: Step2TimeLocationProps) {
  const now = new Date();
  const minStartTime = new Date(now.getTime() + 30 * 60 * 1000); // 至少30分钟后

  const [timeSheet, setTimeSheet] = useState<
    null | "start" | "end" | "deadline"
  >(null);
  const [showMap, setShowMap] = useState(false);

  const fmtDateTime = (d?: Date) =>
    d
      ? formatDateTimeLocal(d).replace("T", " ")
      : "请选择";

  const handleParticipantsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value) || 0;

    // 个人活动限制2-8人
    if (formData.organization === "personal") {
      if (value > 8) {
        onChange({ maxParticipants: 8 });
        return;
      }
      if (value < 2 && e.target.value !== "") {
        onChange({ maxParticipants: 2 });
        return;
      }
    }

    onChange({ maxParticipants: value });
  };

  const validateAndNext = () => {
    const newErrors: Record<string, string> = {};

    // 开始时间校验
    if (!formData.startTime) {
      newErrors.startTime = "请选择活动开始时间";
    } else if (formData.startTime.getTime() < minStartTime.getTime()) {
      newErrors.startTime = "开始时间需至少30分钟后";
    }

    // 结束时间校验
    if (!formData.endTime) {
      newErrors.endTime = "请选择活动结束时间";
    } else if (formData.startTime && formData.endTime <= formData.startTime) {
      newErrors.endTime = "结束时间必须晚于开始时间";
    } else if (
      formData.startTime &&
      formData.endTime
    ) {
      const diffHours =
        (formData.endTime.getTime() - formData.startTime.getTime()) /
        (1000 * 60 * 60);
      if (diffHours < 0.5) {
        newErrors.endTime = "活动时长至少30分钟";
      } else if (diffHours > 24) {
        newErrors.endTime = "活动时长不能超过24小时";
      }
    }

    // 截止报名时间校验
    if (!formData.deadline) {
      newErrors.deadline = "请选择截止报名时间";
    } else if (
      formData.startTime &&
      formData.deadline >= formData.startTime
    ) {
      newErrors.deadline = "截止报名时间需早于开始时间至少1小时";
    } else if (formData.startTime) {
      const diffHours =
        (formData.startTime.getTime() - formData.deadline.getTime()) /
        (1000 * 60 * 60);
      if (diffHours < 1) {
        newErrors.deadline = "截止报名时间需早于开始时间至少1小时";
      }
    }

    // 人数校验
    if (formData.organization === "personal") {
      if (!formData.maxParticipants || formData.maxParticipants < 2) {
        newErrors.maxParticipants = "个人活动人数至少2人";
      } else if (formData.maxParticipants > 8) {
        newErrors.maxParticipants = "个人活动最多8人";
      }
    } else {
      if (!formData.maxParticipants || formData.maxParticipants <= 0) {
        newErrors.maxParticipants = "请输入活动人数";
      }
    }

    // 地址校验
    if (!formData.address?.trim()) {
      newErrors.address = "请选择活动地址";
    }

    if (Object.keys(newErrors).length > 0) {
      Object.entries(newErrors).forEach(([key, message]) => {
        console.error(`Validation error [${key}]: ${message}`);
      });

      onChange({ _errors: newErrors } as unknown as Partial<ActivityFormData>);
      return;
    }

    onNext();
  };

  return (
    <div className="space-y-6 pb-24">
      <SocialSpaceDateTimeSheet
        open={timeSheet === "start"}
        onClose={() => setTimeSheet(null)}
        onConfirm={(d) => {
          onChange({
            startTime: d,
            endTime: new Date(d.getTime() + 2 * 60 * 60 * 1000),
          });
          setTimeSheet(null);
        }}
        sheetTitle="活动开始时间"
        fieldKind="start"
        initialValue={formData.startTime}
      />
      <SocialSpaceDateTimeSheet
        open={timeSheet === "end"}
        onClose={() => setTimeSheet(null)}
        onConfirm={(d) => {
          onChange({ endTime: d });
          setTimeSheet(null);
        }}
        sheetTitle="活动结束时间"
        fieldKind="end"
        initialValue={formData.endTime}
        startTime={formData.startTime}
      />
      <SocialSpaceDateTimeSheet
        open={timeSheet === "deadline"}
        onClose={() => setTimeSheet(null)}
        onConfirm={(d) => {
          onChange({ deadline: d });
          setTimeSheet(null);
        }}
        sheetTitle="截止报名时间"
        fieldKind="deadline"
        initialValue={formData.deadline}
        startTime={formData.startTime}
      />
      <SocialSpaceMapLocationSheet
        open={showMap}
        onClose={() => setShowMap(false)}
        onConfirm={(r) => {
          onChange({
            address: r.address,
            latitude: r.latitude,
            longitude: r.longitude,
          });
          setShowMap(false);
        }}
        initialLatitude={formData.latitude}
        initialLongitude={formData.longitude}
        initialAddress={formData.address}
      />

      {/* 1. 活动开始时间（必填） */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-white/90">
          活动开始时间 <span className="text-red-400">*</span>
        </label>
        <button
          type="button"
          onClick={() => setTimeSheet("start")}
          className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left text-sm transition-colors ${
            errors.startTime
              ? "border-red-400 bg-white/[0.06]"
              : "border-white/12 bg-[#1a1730] hover:border-[#B39EEB]/40"
          }`}
        >
          <span className={formData.startTime ? "text-white" : "text-white/35"}>
            {fmtDateTime(formData.startTime)}
          </span>
          <Calendar size={18} className="shrink-0 text-[#B39EEB]/90" />
        </button>
        {errors.startTime && (
          <motion.p
            className="text-red-400 text-xs mt-1"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {errors.startTime}
          </motion.p>
        )}
      </div>

      {/* 2. 活动结束时间（必填） */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-white/90">
          活动结束时间 <span className="text-red-400">*</span>
        </label>
        <button
          type="button"
          onClick={() => formData.startTime && setTimeSheet("end")}
          disabled={!formData.startTime}
          className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
            errors.endTime
              ? "border-red-400 bg-white/[0.06]"
              : "border-white/12 bg-[#1a1730] hover:border-[#B39EEB]/40"
          }`}
        >
          <span className={formData.endTime ? "text-white" : "text-white/35"}>
            {fmtDateTime(formData.endTime)}
          </span>
          <Clock size={18} className="shrink-0 text-[#B39EEB]/90" />
        </button>
        {errors.endTime && (
          <motion.p
            className="text-red-400 text-xs mt-1"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {errors.endTime}
          </motion.p>
        )}
      </div>

      {/* 3. 截至报名时间（必填） */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-white/90">
          截至报名时间 <span className="text-red-400">*</span>
        </label>
        <button
          type="button"
          onClick={() => setTimeSheet("deadline")}
          className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left text-sm transition-colors ${
            errors.deadline
              ? "border-red-400 bg-white/[0.06]"
              : "border-white/12 bg-[#1a1730] hover:border-[#B39EEB]/40"
          }`}
        >
          <span className={formData.deadline ? "text-white" : "text-white/35"}>
            {fmtDateTime(formData.deadline)}
          </span>
          <Clock size={18} className="shrink-0 text-[#B39EEB]/90" />
        </button>
        {errors.deadline && (
          <motion.p
            className="text-red-400 text-xs mt-1"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {errors.deadline}
          </motion.p>
        )}
      </div>

      {/* 4. 活动人数（必填） */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-white/90">
          活动人数 <span className="text-red-400">*</span>
        </label>
        <input
          type="number"
          value={formData.maxParticipants || ""}
          onChange={handleParticipantsChange}
          placeholder={
            formData.organization === "commercial" ? "不限" : "2-8人"
          }
          min={formData.organization === "personal" ? 2 : 1}
          max={formData.organization === "personal" ? 8 : 99999}
          className={`w-full px-4 py-3 rounded-xl bg-white/[0.08] border text-white placeholder:text-white/30 outline-none focus:border-purple-400 transition-colors ${
            errors.maxParticipants ? "border-red-400" : "border-white/10"
          }`}
        />
        <p className="text-xs text-white/40">
          {formData.organization === "personal"
            ? "个人活动限制 2-8 人（含创建者本人）"
            : "商业活动人数不限"}
        </p>
        {errors.maxParticipants && (
          <motion.p
            className="text-red-400 text-xs mt-1"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {errors.maxParticipants}
          </motion.p>
        )}
      </div>

      {/* 5. 活动地址（必填） */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-white/90">
          活动地址 <span className="text-red-400">*</span>
        </label>
        <button
          type="button"
          onClick={() => setShowMap(true)}
          className={`w-full px-4 py-3 rounded-xl bg-white/[0.08] border text-left flex items-center justify-between transition-colors ${
            errors.address ? "border-red-400" : "border-white/10 hover:border-white/20"
          }`}
        >
          <span className={formData.address ? "text-white" : "text-white/30"}>
            {formData.address || "地图搜索或选点"}
          </span>
          <MapPin size={16} className={formData.address ? "text-purple-400" : "text-white/30"} />
        </button>
        {errors.address && (
          <motion.p
            className="text-red-400 text-xs mt-1"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {errors.address}
          </motion.p>
        )}
      </div>

      {/* 底部按钮（高于弹层，避免遮挡） */}
      <div className="fixed bottom-0 left-0 right-0 z-[200] border-t border-white/10 bg-[#1E1B38]/98 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-sm">
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onPrev}
            className="flex-1 py-3.5 rounded-xl border border-white/20 text-white font-medium hover:bg-white/10 transition-colors"
          >
            ← 上一步
          </button>
          <button
            type="button"
            onClick={validateAndNext}
            className="flex-1 py-3.5 rounded-xl font-medium text-white shadow-lg"
            style={{
              background:
                "linear-gradient(135deg, #B39EEB 0%, #F1A7C5 100%)",
            }}
          >
            下一步 →
          </button>
        </div>
      </div>
    </div>
  );
}

// ============ 子组件：第3步 - 费用设置 ============

interface Step3FeeSettingsProps {
  formData: ActivityFormData;
  onChange: (data: Partial<ActivityFormData>) => void;
  onPreview: () => void;
  onPrev: () => void;
  errors: Record<string, string>;
  formHint: string | null;
  setFormHint: (v: string | null) => void;
}

function Step3FeeSettings({
  formData,
  onChange,
  onPreview,
  onPrev,
  errors,
  formHint,
  setFormHint,
}: Step3FeeSettingsProps) {
  const handleFeeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value) || 0;
    if (value >= 0) {
      onChange({ fee: value });
    }
  };

  const validateAndPreview = () => {
    setFormHint(null);
    const newErrors = getActivityFormValidationErrors(formData);

    if (Object.keys(newErrors).length > 0) {
      Object.entries(newErrors).forEach(([key, message]) => {
        console.error(`Validation error [${key}]: ${message}`);
      });

      setFormHint("请按标红提示完善信息，已跳转到有误的步骤");
      onChange({
        step: getFirstErrorStep(newErrors),
        _errors: newErrors,
      } as unknown as Partial<ActivityFormData>);
      return;
    }

    onPreview();
  };

  return (
    <div className="space-y-6 pb-24">
      {/* 1. 活动费用（必填） */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-white/90">
          活动费用 <span className="text-red-400">*</span>
        </label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50">¥</span>
          <input
            type="number"
            value={formData.fee || ""}
            onChange={handleFeeChange}
            placeholder="输入金额，0为免费"
            min={0}
            step={0.01}
            className={`w-full pl-8 pr-4 py-3 rounded-xl bg-white/[0.08] border text-white placeholder:text-white/30 outline-none focus:border-purple-400 transition-colors ${
              errors.fee ? "border-red-400" : "border-white/10"
            }`}
          />
        </div>
        {formData.fee === 0 && (
          <p className="text-xs text-green-400 mt-1">
            ✓ 免费活动
          </p>
        )}
        {errors.fee && (
          <motion.p
            className="text-red-400 text-xs mt-1"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {errors.fee}
          </motion.p>
        )}
      </div>

      {/* 2. 费用承担方式（必填） */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-white/90">
          费用承担方式 <span className="text-red-400">*</span>
        </label>
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => onChange({ feeBearer: "creator" })}
            className={`w-full py-3 px-4 rounded-xl border text-left text-sm font-medium transition-all ${
              formData.feeBearer === "creator"
                ? "border-transparent text-white shadow-md"
                : "border-white/20 text-white/70 hover:border-white/40"
            }`}
            style={
              formData.feeBearer === "creator"
                ? {
                    background:
                      "linear-gradient(135deg, #B39EEB 0%, #F1A7C5 100%)",
                  }
                : {}
            }
          >
            <span className="mr-2">{formData.feeBearer === "creator" ? "\u25CF" : "\u25CB"}</span>
            创建者承担全部金额
          </button>
          <button
            type="button"
            onClick={() => onChange({ feeBearer: "participant" })}
            className={`w-full py-3 px-4 rounded-xl border text-left text-sm font-medium transition-all ${
              formData.feeBearer === "participant"
                ? "border-transparent text-white shadow-md"
                : "border-white/20 text-white/70 hover:border-white/40"
            }`}
            style={
              formData.feeBearer === "participant"
                ? {
                    background:
                      "linear-gradient(135deg, #B39EEB 0%, #F1A7C5 100%)",
                  }
                : {}
            }
          >
            <span className="mr-2">{formData.feeBearer === "participant" ? "\u25CF" : "\u25CB"}</span>
            参与者支付金额
          </button>
        </div>
        {errors.feeBearer && (
          <motion.p
            className="text-red-400 text-xs mt-1"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {errors.feeBearer}
          </motion.p>
        )}
      </div>

      {/* 发布积分默认 10，与搭搭一致不在此展示 */}
      <p className="text-xs text-white/35">
        发布所需积分默认 10（与搭搭发布一致），可在后续预览/支付页确认。
      </p>

      {/* 底部按钮 */}
      <div className="fixed bottom-0 left-0 right-0 z-[200] border-t border-white/10 bg-[#1E1B38]/98 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-sm">
        {formHint ? (
          <p className="mb-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-center text-xs text-amber-100">
            {formHint}
          </p>
        ) : null}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onPrev}
            className="flex-1 py-3.5 rounded-xl border border-white/20 text-white font-medium hover:bg-white/10 transition-colors"
          >
            ← 上一步
          </button>
          <button
            type="button"
            onClick={validateAndPreview}
            className="flex-1 py-3.5 rounded-xl font-medium text-white shadow-lg"
            style={{
              background:
                "linear-gradient(135deg, #B39EEB 0%, #F1A7C5 100%)",
            }}
          >
            下一步 →
          </button>
        </div>
      </div>
    </div>
  );
}

// ============ 主组件 ============

export default function SocialSpaceActivityPublishPage({
  onBack,
  onPreview,
}: ActivityPublishPageProps) {
  // ============ 状态管理 ============
  const [formData, setFormData] = useState<ActivityFormData>({
    ...INITIAL_FORM_DATA,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formHint, setFormHint] = useState<string | null>(null);
  const [showCertificationModal, setShowCertificationModal] = useState(false);

  // 资质认证状态（可通过props传入模拟不同状态）
  const [certificationStatus] = useState<CertificationStatus>("unverified");

  /** 从预览页返回时恢复表单与步骤，避免标题栏步骤文案被重置为第 1 步 */
  useEffect(() => {
    const kind = peekReturnFromPreview();
    // #region agent log
    fetch(
      "http://127.0.0.1:7483/ingest/be78fea5-bf5b-48c0-bd8b-c64ec829a13b",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Debug-Session-Id": "6dec18",
        },
        body: JSON.stringify({
          sessionId: "6dec18",
          location:
            "social-space-activity-publish-page.tsx:hydrate:peek",
          message: "return-from-preview flag on mount",
          data: { kind },
          timestamp: Date.now(),
          hypothesisId: "H1",
        }),
      }
    ).catch(() => {});
    // #endregion
    if (kind !== "activity") return;
    clearReturnFromPreviewFlag();
    const draft = loadPreviewDraft();
    if (draft?.previewKind === "activity" && draft.activityForm) {
      setFormData({ ...INITIAL_FORM_DATA, ...draft.activityForm });
      setErrors({});
      // #region agent log
      fetch(
        "http://127.0.0.1:7483/ingest/be78fea5-bf5b-48c0-bd8b-c64ec829a13b",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Debug-Session-Id": "6dec18",
          },
          body: JSON.stringify({
            sessionId: "6dec18",
            location:
              "social-space-activity-publish-page.tsx:hydrate:applied",
            message: "restored activity draft after preview back",
            data: { step: draft.activityForm.step },
            timestamp: Date.now(),
            hypothesisId: "H1",
            runId: "post-fix",
          }),
        }
      ).catch(() => {});
      // #endregion
    }
  }, []);

  // ============ 处理函数 ============

  const handleChange = useCallback((data: Partial<ActivityFormData>) => {
    setFormData((prev) => ({ ...prev, ...data }));
    // 清除相关错误
    if (data._errors) {
      setErrors(data._errors as Record<string, string>);
    } else {
      setErrors({});
    }
  }, []);

  const handleNextStep = useCallback(() => {
    if (formData.step < 3) {
      setFormHint(null);
      setFormData((prev) => ({
        ...prev,
        step: (prev.step + 1) as 1 | 2 | 3,
      }));
      setErrors({});
    }
  }, [formData.step]);

  const handlePrevStep = useCallback(() => {
    if (formData.step > 1) {
      setFormHint(null);
      setFormData((prev) => ({
        ...prev,
        step: (prev.step - 1) as 1 | 2 | 3,
      }));
      setErrors({});
    }
  }, [formData.step]);

  const handlePreview = useCallback(() => {
    // #region agent log
    fetch('http://127.0.0.1:7483/ingest/be78fea5-bf5b-48c0-bd8b-c64ec829a13b', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Debug-Session-Id': '6dec18',
      },
      body: JSON.stringify({
        sessionId: '6dec18',
        location: 'social-space-activity-publish-page.tsx:handlePreview:entry',
        message: '活动发布 下一步/预览',
        data: { hasOnPreview: typeof onPreview === 'function' },
        timestamp: Date.now(),
        hypothesisId: 'A1',
      }),
    }).catch(() => {});
    // #endregion

    setFormHint(null);
    if (!onPreview) {
      setFormHint('预览不可用：未连接路由，请从应用内入口进入');
      // #region agent log
      fetch('http://127.0.0.1:7483/ingest/be78fea5-bf5b-48c0-bd8b-c64ec829a13b', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Debug-Session-Id': '6dec18',
        },
        body: JSON.stringify({
          sessionId: '6dec18',
          location: 'social-space-activity-publish-page.tsx:handlePreview:noOnPreview',
          message: 'onPreview missing',
          data: {},
          timestamp: Date.now(),
          hypothesisId: 'A2',
        }),
      }).catch(() => {});
      // #endregion
      return;
    }
    onPreview(formData);
  }, [onPreview, formData]);

  const handleBack = useCallback(() => {
    if (onBack) {
      onBack();
    } else if (typeof window !== "undefined") {
      window.history.back();
    }
  }, [onBack]);

  const handleShowCertificationModal = useCallback(() => {
    setShowCertificationModal(true);
  }, []);

  const handleCloseCertificationModal = useCallback(() => {
    setShowCertificationModal(false);
  }, []);

  const handleGoToCertification = useCallback(() => {
    // TODO: 跳转到认证页面
    console.log("跳转到资质认证页面");
    setShowCertificationModal(false);
  }, []);

  const handleSwitchToPersonal = useCallback(() => {
    setFormData((prev) => ({ ...prev, organization: "personal" }));
    setShowCertificationModal(false);
  }, []);

  // ============ 渲染 ============

  return (
    <div className="relative w-full h-screen bg-[#1E1B38] text-white overflow-hidden flex flex-col">
      {/* ========== 页面入场动画容器 ========== */}
      <motion.div
        className="relative flex-1 flex flex-col overflow-hidden"
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        {/* ========== 顶部导航栏 ========== */}
        <motion.header
          className="flex items-center justify-between px-4 pt-12 pb-2 relative z-20 shrink-0"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* 左侧：返回按钮 */}
          <motion.button
            type="button"
            onClick={handleBack}
            className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white/70 hover:bg-white/[0.1] hover:text-white transition-colors"
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
          >
            <ChevronLeft size={24} />
          </motion.button>

          {/* 中间：标题 */}
          <h1 className="text-base font-semibold text-white/90">
            发布活动
          </h1>

          {/* 右侧：发布按钮（占位） */}
          <div className="w-10" />
        </motion.header>

        {/* ========== 草稿保存提示条 ========== */}
        <motion.div
          className="mx-4 mt-2 px-4 py-2.5 rounded-lg bg-white/[0.06] border border-white/[0.1] flex items-center justify-between"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.3 }}
        >
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
            <span className="text-xs text-white/70">
              草稿已自动保存
            </span>
          </div>
          <button className="text-xs text-purple-400 hover:text-purple-300 transition-colors">
            查看
          </button>
        </motion.div>

        {/* ========== 步骤进度条 ========== */}
        <StepProgress currentStep={formData.step} steps={STEPS} />

        {/* ========== 表单内容区域 ========== */}
        <div className="flex-1 overflow-y-auto px-4">
          <AnimatePresence mode="wait">
            {formData.step === 1 && (
              <motion.div
                key="step1"
                className="pt-4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={TRANSITION_FAST}
              >
                <Step1BasicInfo
                  formData={formData}
                  onChange={handleChange}
                  onNext={handleNextStep}
                  certificationStatus={certificationStatus}
                  onShowCertificationModal={handleShowCertificationModal}
                  errors={errors}
                />
              </motion.div>
            )}

            {formData.step === 2 && (
              <motion.div
                key="step2"
                className="pt-4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={TRANSITION_FAST}
              >
                <Step2TimeLocation
                  formData={formData}
                  onChange={handleChange}
                  onNext={handleNextStep}
                  onPrev={handlePrevStep}
                  errors={errors}
                />
              </motion.div>
            )}

            {formData.step === 3 && (
              <motion.div
                key="step3"
                className="pt-4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={TRANSITION_FAST}
              >
                <Step3FeeSettings
                  formData={formData}
                  onChange={handleChange}
                  onPreview={handlePreview}
                  onPrev={handlePrevStep}
                  errors={errors}
                  formHint={formHint}
                  setFormHint={setFormHint}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* ========== 资质认证模态框 ========== */}
      <AnimatePresence>
        {showCertificationModal && (
          <CertificationModal
            status={certificationStatus}
            onClose={handleCloseCertificationModal}
            onGoToCertification={handleGoToCertification}
            onSwitchToPersonal={handleSwitchToPersonal}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
