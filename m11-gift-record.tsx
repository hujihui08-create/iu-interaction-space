"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigation, ROUTES } from "./navigation-context";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface GiftRecord {
  id: string;
  giftIcon: string;
  giftName: string;
  targetUser: string;
  points: number;
  time: string;
  status?: "pending" | "received" | "expired";
  deliveryType?: "express" | "pickup";
}

const receivedRecords: GiftRecord[] = [
  { id: "r1", giftIcon: "🌹", giftName: "玫瑰花", targetUser: "小明", points: 10, time: "今天 15:30" },
  { id: "r2", giftIcon: "🎂", giftName: "蛋糕", targetUser: "小红", points: 20, time: "昨天 10:00" },
  { id: "r3", giftIcon: "🧸", giftName: "玩具熊", targetUser: "阿杰", points: 30, time: "3天前" },
];

const sentRecords: GiftRecord[] = [
  { id: "s1", giftIcon: "💎", giftName: "钻石", targetUser: "小美", points: 50, time: "今天 12:00" },
  { id: "s2", giftIcon: "🏎️", giftName: "跑车", targetUser: "小李", points: 100, time: "昨天 18:30" },
];

const pendingRecords: GiftRecord[] = [
  { id: "p1", giftIcon: "🌹", giftName: "红玫瑰花束", targetUser: "小明", points: 99, time: "2026-04-15 15:30", status: "pending", deliveryType: "express" },
  { id: "p2", giftIcon: "🍫", giftName: "精品巧克力礼盒", targetUser: "小红", points: 68, time: "2026-04-14 10:00", status: "pending", deliveryType: "pickup" },
  { id: "p3", giftIcon: "💄", giftName: "口红礼盒", targetUser: "阿杰", points: 199, time: "2026-04-13 18:00", status: "received", deliveryType: "express" },
];

interface GiftRecordPageProps {
  onBack: () => void;
}

export default function GiftRecordPage({ onBack }: GiftRecordPageProps) {
  const [activeTab, setActiveTab] = useState<"received" | "sent" | "pending">("received");
  const { navigate } = useNavigation();

  const tabs = [
    { id: "received" as const, label: "收到的礼物" },
    { id: "sent" as const, label: "送出的礼物" },
    { id: "pending" as const, label: `待领取(${pendingRecords.length})` },
  ];

  const getDisplayRecords = () => {
    switch (activeTab) {
      case "received": return receivedRecords;
      case "sent": return sentRecords;
      case "pending": return pendingRecords;
    }
  };

  const getStatusText = (record: GiftRecord) => {
    if (record.deliveryType === "express") {
      switch (record.status) {
        case "pending": return "运输中";
        case "received": return "已签收";
        default: return "待处理";
      }
    } else {
      switch (record.status) {
        case "pending": return "待核销";
        case "received": return "已领取";
        default: return "待处理";
      }
    }
  };

  const getStatusColor = (record: GiftRecord) => {
    if (record.status === "received") return "text-white/30";
    if (record.deliveryType === "express") return "text-[#B39EEB]";
    return "text-[#22D59C]";
  };

  return (
    <div className="min-h-screen bg-[#1E1B38] text-white">
      {/* 导航栏 */}
      <div className="flex items-center px-4 py-3 border-b border-white/10">
        <button onClick={onBack} className="p-2 -ml-2">
          <ChevronLeft size={24} className="text-white" />
        </button>
        <h1 className="flex-1 text-center text-lg font-bold">礼物记录</h1>
        <div className="w-10" />
      </div>

      {/* Tab切换 */}
      <div className="flex items-center px-4 border-b border-white/10 relative">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`flex-1 py-3 text-sm font-medium text-center transition-colors ${
              activeTab === tab.id ? "text-white" : "text-white/40"
            }`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
        <motion.div
          className="absolute bottom-0 h-0.5 bg-[#B39EEB]"
          layoutId="giftRecordTab"
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          style={{
            left: `${tabs.findIndex(t => t.id === activeTab) * 33.33}%`,
            width: "33.33%",
          }}
        />
      </div>

      {/* 记录列表 */}
      <div className="px-4 py-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {getDisplayRecords().length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20">
                <div className="text-6xl mb-4">🎁</div>
                <p className="text-white/50 text-sm">暂无记录</p>
              </div>
            ) : (
              <div className="space-y-3">
                {getDisplayRecords().map((record, index) => (
                  <motion.div
                    key={record.id}
                    className="p-4 rounded-2xl bg-white/5 border border-white/10"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-3xl">{record.giftIcon}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium truncate">{record.giftName}</span>
                          {activeTab === "pending" && (
                            <span className={`text-xs font-medium ${getStatusColor(record)}`}>
                              {getStatusText(record)}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-xs text-white/40">
                            {activeTab === "received" ? `来自 ${record.targetUser}` : `发送给 ${record.targetUser}`}
                          </span>
                          <span className="text-xs text-white/40">{record.time}</span>
                        </div>
                      </div>
                    </div>

                    {/* 待领取操作按钮 */}
                    {activeTab === "pending" && (
                      <div className="flex justify-end mt-3">
                        {record.status === "received" ? (
                          <span className="text-xs text-white/30 px-3 py-1.5 rounded-full bg-white/5">已领取</span>
                        ) : record.deliveryType === "express" ? (
                          <button
                            className="text-xs text-[#B39EEB] px-3 py-1.5 rounded-full bg-[#B39EEB]/10"
                            onClick={() => navigate(ROUTES.GIFT_LOGISTICS)}
                          >
                            查看物流
                          </button>
                        ) : (
                          <button
                            className="text-xs text-[#22D59C] px-3 py-1.5 rounded-full bg-[#22D59C]/10"
                            onClick={() => navigate(ROUTES.GIFT_QR_CODE)}
                          >
                            查看二维码
                          </button>
                        )}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}