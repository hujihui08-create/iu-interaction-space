"use client";

import React, { useCallback } from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Calendar,
  MapPin,
  Users,
  FileText,
  Coins,
  Clock,
} from "lucide-react";
import type {
  DadaFormData,
  ActivityFormData,
  DadaPurpose,
  ActivityType,
} from "./types/social-space";

const PURPOSE_LABELS: Record<DadaPurpose, string> = {
  dining: "吃饭",
  movie: "看电影",
  sports: "运动",
  shopping: "逛街",
  study: "学习",
  travel: "旅行",
  other: "其他",
};

const PURPOSE_EMOJI: Record<DadaPurpose, string> = {
  dining: "🍽",
  movie: "🎬",
  sports: "⚽",
  shopping: "🛍",
  study: "📚",
  travel: "✈️",
  other: "📌",
};

const ACTIVITY_TYPE_LABEL: Record<ActivityType, string> = {
  outdoor_sports: "户外运动",
  culture_art: "文化艺术",
  food_party: "美食聚会",
  game_entertainment: "游戏娱乐",
  business: "商务交流",
  other: "其他",
};

function formatDadaDateTime(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const h = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${y}-${m}-${day} ${h}:${min}`;
}

function formatActivityDate(d?: Date): string {
  if (!d) return "—";
  return formatDadaDateTime(d);
}

function openExternalMap(
  address?: string,
  latitude?: number,
  longitude?: number
) {
  if (typeof window === "undefined") return;
  if (latitude != null && longitude != null) {
    window.open(
      `https://www.google.com/maps?q=${latitude},${longitude}`,
      "_blank",
      "noopener,noreferrer"
    );
  } else if (address) {
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }
}

export interface SocialSpacePreviewPageProps {
  onBack?: () => void;
  onPay?: () => void;
  /** 来自路由 state：搭搭预览 */
  previewKind?: "dada" | "activity";
  dadaForm?: DadaFormData;
  activityForm?: ActivityFormData;
}

export default function SocialSpacePreviewPage({
  onBack,
  onPay,
  previewKind,
  dadaForm,
  activityForm,
}: SocialSpacePreviewPageProps) {
  const handleBack = () => {
    if (onBack) onBack();
    else if (typeof window !== "undefined") window.history.back();
  };

  const showDada = previewKind === "dada" && dadaForm;
  const showActivity = previewKind === "activity" && activityForm;

  const openMapDada = useCallback(() => {
    if (!dadaForm) return;
    openExternalMap(dadaForm.address, dadaForm.latitude, dadaForm.longitude);
  }, [dadaForm]);

  const openMapActivity = useCallback(() => {
    if (!activityForm) return;
    openExternalMap(
      activityForm.address,
      activityForm.latitude,
      activityForm.longitude
    );
  }, [activityForm]);

  return (
    <motion.div
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
      className="fixed inset-0 z-[60] flex flex-col overflow-hidden bg-[#1E1B38] text-white"
    >
      {/* 顶栏：与文档「< 返回  预览」一致 */}
      <header className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3">
        <button
          type="button"
          onClick={handleBack}
          className="flex items-center gap-1 text-white/80 transition-colors hover:text-white"
        >
          <ArrowLeft size={20} />
          <span className="text-sm">返回</span>
        </button>
        <h1 className="text-lg font-semibold">预览</h1>
        <div className="w-16" />
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pb-32 pt-4">
        {!showDada && !showActivity && (
          <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.03] px-6 py-16 text-center">
            <p className="text-sm text-white/50">
              暂无预览数据。请在发布页填写完整信息后，点击底部「预览」进入本页。
            </p>
          </div>
        )}

        {/* 搭搭：线框图5 — 卡片展示 */}
        {showDada && dadaForm && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06]">
              <div className="relative aspect-[16/9] bg-gradient-to-br from-[#3D3558] to-[#1E1B38]">
                {dadaForm.coverImage ? (
                  <img
                    src={dadaForm.coverImage}
                    alt="封面"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm text-white/35">
                    搭搭封面（默认）
                  </div>
                )}
              </div>
              <div className="space-y-3 p-4">
                <div className="flex flex-wrap items-start gap-2">
                  <span className="text-2xl leading-none">
                    {dadaForm.purpose
                      ? PURPOSE_EMOJI[dadaForm.purpose]
                      : "📋"}
                  </span>
                  <h2 className="flex-1 text-lg font-bold leading-snug">
                    {dadaForm.name || "未填写名称"}
                  </h2>
                </div>
                <div className="flex flex-wrap gap-2">
                  {dadaForm.purpose && (
                    <span className="rounded-full bg-[#B39EEB]/20 px-2.5 py-0.5 text-xs font-medium text-[#D4BAF5]">
                      {PURPOSE_LABELS[dadaForm.purpose]}
                    </span>
                  )}
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-white/80">
                    搭搭
                  </span>
                </div>
              </div>
            </div>

            <PreviewRow
              icon={<Calendar size={18} className="text-[#B39EEB]" />}
              label="时间"
              value={
                dadaForm.time
                  ? formatDadaDateTime(dadaForm.time)
                  : "—"
              }
            />
            <button
              type="button"
              onClick={openMapDada}
              disabled={!dadaForm.address && dadaForm.latitude == null}
              className="w-full rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-left transition-colors hover:bg-white/[0.09] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <div className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-[#B39EEB]" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-white/45">地点</div>
                  <div className="mt-1 text-sm font-medium text-white">
                    {dadaForm.address || "未选择地点"}
                  </div>
                  {dadaForm.address && (
                    <div className="mt-1 text-xs text-[#B39EEB]">
                      点击查看地图
                    </div>
                  )}
                </div>
              </div>
            </button>
            <PreviewRow
              icon={<Users size={18} className="text-[#B39EEB]" />}
              label="人数"
              value="最多 2 人（含自己）"
            />
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-white/80">
                <FileText size={18} className="text-[#B39EEB]" />
                介绍
              </div>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-white/65">
                {dadaForm.introduction || "（无）"}
              </p>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-white/70">
                <Coins size={18} className="text-amber-300" />
                发布所需积分
              </div>
              <span className="text-lg font-semibold text-[#F1A7C5]">
                {dadaForm.pointsCost ?? "—"} 积分
              </span>
            </div>
          </div>
        )}

        {/* 活动：线框图5b */}
        {showActivity && activityForm && (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06]">
              <div className="relative aspect-[16/9] bg-gradient-to-br from-emerald-900/40 to-[#1E1B38]">
                {activityForm.coverImage ? (
                  <img
                    src={activityForm.coverImage}
                    alt="活动封面"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm text-white/35">
                    活动封面
                  </div>
                )}
              </div>
              <div className="space-y-3 p-4">
                <h2 className="text-lg font-bold">
                  {activityForm.name || "未填写名称"}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {activityForm.type && (
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                      {ACTIVITY_TYPE_LABEL[activityForm.type]}
                    </span>
                  )}
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-white/80">
                    {activityForm.organization === "commercial"
                      ? "商业活动"
                      : activityForm.organization === "personal"
                        ? "个人活动"
                        : "活动"}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
              <div className="flex items-center gap-2 text-sm">
                <Calendar size={18} className="text-emerald-400" />
                <span className="text-white/50">开始</span>
                <span className="font-medium">
                  {formatActivityDate(activityForm.startTime)}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock size={18} className="text-emerald-400" />
                <span className="text-white/50">结束</span>
                <span className="font-medium">
                  {formatActivityDate(activityForm.endTime)}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock size={18} className="text-white/40" />
                <span className="text-white/50">截止报名</span>
                <span className="font-medium">
                  {formatActivityDate(activityForm.deadline)}
                </span>
              </div>
            </div>

            <PreviewRow
              icon={<Users size={18} className="text-[#B39EEB]" />}
              label="人数"
              value={
                activityForm.maxParticipants > 0
                  ? `最多 ${activityForm.maxParticipants} 人（含创建者）`
                  : "—"
              }
            />

            <button
              type="button"
              onClick={openMapActivity}
              disabled={
                !activityForm.address && activityForm.latitude == null
              }
              className="w-full rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-left transition-colors hover:bg-white/[0.09] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <div className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-emerald-400" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-white/45">地点</div>
                  <div className="mt-1 text-sm font-medium text-white">
                    {activityForm.address || "未选择地点"}
                  </div>
                  {activityForm.address && (
                    <div className="mt-1 text-xs text-emerald-400/90">
                      点击查看地图
                    </div>
                  )}
                </div>
              </div>
            </button>

            <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4">
              <div className="mb-2 flex items-center gap-2 text-sm font-medium text-white/80">
                <FileText size={18} className="text-emerald-400" />
                费用
              </div>
              <p className="text-sm leading-relaxed text-white/65">
                {activityForm.fee === 0
                  ? "免费"
                  : `¥${activityForm.fee}`}
                {activityForm.feeBearer != null && (
                  <span className="text-white/50">
                    {" "}
                    ·{" "}
                    {activityForm.feeBearer === "creator"
                      ? "创建者承担"
                      : "参与者支付"}
                  </span>
                )}
              </p>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-white/70">
                <Coins size={18} className="text-amber-300" />
                发布所需积分
              </div>
              <span className="text-lg font-semibold text-[#F1A7C5]">
                {activityForm.pointsCost ?? "—"} 积分
              </span>
            </div>
          </div>
        )}
      </div>

      {/* 底栏：与文档「返回修改 | 确认发布并支付」一致 */}
      {(showDada || showActivity) && (
        <div className="absolute bottom-0 left-0 right-0 border-t border-white/10 bg-[#1E1B38]/95 px-4 py-4 backdrop-blur-md">
          <div className="mx-auto flex max-w-[430px] gap-3">
            <button
              type="button"
              onClick={handleBack}
              className="flex-1 rounded-xl border border-white/20 py-3.5 text-sm font-semibold text-white/85 transition-colors hover:bg-white/5"
            >
              返回修改
            </button>
            <button
              type="button"
              onClick={onPay}
              className="flex-[1.4] rounded-xl bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#B39EEB]/20 transition-opacity hover:opacity-92"
            >
              确认发布并支付
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}

function PreviewRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0 flex-1">
        <div className="text-xs text-white/45">{label}</div>
        <div className="mt-1 text-sm font-medium text-white">{value}</div>
      </div>
    </div>
  );
}
