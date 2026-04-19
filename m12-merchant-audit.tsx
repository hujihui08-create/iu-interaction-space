"use client";

import { motion } from "motion/react";
import { useNavigation, ROUTES } from "./navigation-context";
import { ChevronLeft, Clock, CheckCircle, XCircle, ArrowLeft } from "lucide-react";

type AuditStatus = "pending" | "approved" | "rejected";

interface MerchantAuditPageProps {
  onBack: () => void;
  auditStatus?: AuditStatus;
  shopName?: string;
}

export default function MerchantAuditPage({ onBack, auditStatus = "pending", shopName = "我的店铺" }: MerchantAuditPageProps) {
  const { navigate } = useNavigation();

  const statusConfig = {
    pending: {
      icon: Clock,
      title: "审核中",
      desc: "您的入驻申请已提交，我们将在3个工作日内完成审核，请耐心等待。",
      color: "#FF9500",
    },
    approved: {
      icon: CheckCircle,
      title: "审核通过",
      desc: "恭喜！您的入驻申请已通过审核，现在可以开始经营了。",
      color: "#22D59C",
    },
    rejected: {
      icon: XCircle,
      title: "审核未通过",
      desc: "您的入驻申请未通过审核，请检查资质信息后重新提交。",
      color: "#FF3B30",
    },
  };

  const config = statusConfig[auditStatus];
  const StatusIcon = config.icon;

  return (
    <div className="min-h-screen bg-[#1E1B38] text-white">
      {/* 导航栏 */}
      <div className="flex items-center px-4 py-3 border-b border-white/10">
        <button onClick={onBack} className="p-2 -ml-2">
          <ChevronLeft size={24} className="text-white" />
        </button>
        <h1 className="flex-1 text-center text-lg font-bold">审核状态</h1>
        <div className="w-10" />
      </div>

      <div className="flex flex-col items-center px-4 py-12">
        {/* 状态图标 */}
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3, type: "spring", stiffness: 300, damping: 25 }}
          className={`w-20 h-20 rounded-full flex items-center justify-center mb-6`}
          style={{ backgroundColor: `${config.color}20` }}
        >
          <StatusIcon size={40} style={{ color: config.color }} />
        </motion.div>

        {/* 状态文字 */}
        <h2 className="text-2xl font-bold text-white mb-3">{config.title}</h2>
        <p className="text-sm text-white/50 text-center max-w-xs mb-8">{config.desc}</p>

        {/* 审核信息 */}
        {auditStatus === "pending" && (
          <div className="w-full p-4 rounded-2xl bg-white/5 border border-white/10 mb-6">
            <h3 className="text-sm font-medium text-white/60 mb-3">审核进度</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-[#22D59C]" />
                <div className="flex-1">
                  <p className="text-sm text-white">资料提交完成</p>
                  <p className="text-xs text-white/40">2026-04-15 15:30</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-[#22D59C]" />
                <div className="flex-1">
                  <p className="text-sm text-white">资料审核中</p>
                  <p className="text-xs text-white/40">预计3个工作日内完成</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-white/20" />
                <div className="flex-1">
                  <p className="text-sm text-white/40">审核结果通知</p>
                  <p className="text-xs text-white/30">等待中</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {auditStatus === "rejected" && (
          <div className="w-full p-4 rounded-2xl bg-[#FF3B30]/10 border border-[#FF3B30]/20 mb-6">
            <h3 className="text-sm font-medium text-[#FF3B30] mb-2">拒绝原因</h3>
            <p className="text-sm text-white/70">营业执照信息不清晰，请重新上传清晰的营业执照照片后再次提交。</p>
          </div>
        )}

        {/* 操作按钮 */}
        <div className="flex gap-3 w-full">
          {auditStatus === "pending" && (
            <motion.button
              className="flex-1 py-3 rounded-full bg-white/10 text-white font-medium"
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(ROUTES.HOME)}
            >
              返回首页
            </motion.button>
          )}

          {auditStatus === "approved" && (
            <motion.button
              className="flex-1 py-3 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white font-medium"
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(ROUTES.MERCHANT_BACKEND)}
            >
              进入商家后台
            </motion.button>
          )}

          {auditStatus === "rejected" && (
            <>
              <motion.button
                className="flex-1 py-3 rounded-full bg-white/10 text-white font-medium"
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate(ROUTES.MERCHANT_REGISTER)}
              >
                重新提交
              </motion.button>
              <motion.button
                className="flex-1 py-3 rounded-full bg-white/10 text-white font-medium"
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate(ROUTES.HOME)}
              >
                返回首页
              </motion.button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}