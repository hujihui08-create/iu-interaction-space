"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigation, ROUTES } from "./navigation-context";
import { X, Gift, Sparkles } from "lucide-react";

const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };
const SPRING_BOUNCY = { type: "spring" as const, stiffness: 400, damping: 20 };

interface VirtualGift {
  id: string;
  name: string;
  points: number;
  icon: string;
  category: string[];
  size?: "normal" | "large";
  isSurprise?: boolean;
}

const virtualGifts: VirtualGift[] = [
  { id: "rose", name: "玫瑰花", points: 10, icon: "🌹", category: ["hot", "birthday", "special"] },
  { id: "star", name: "星星", points: 5, icon: "⭐", category: ["hot"] },
  { id: "cake", name: "蛋糕", points: 20, icon: "🎂", category: ["birthday"] },
  { id: "bear", name: "玩具熊", points: 30, icon: "🧸", category: ["birthday", "special"] },
  { id: "diamond", name: "钻石", points: 50, icon: "💎", category: ["hot", "special"] },
  { id: "car", name: "跑车", points: 100, icon: "🏎️", category: ["hot", "special"], size: "large" },
  { id: "castle", name: "城堡", points: 200, icon: "🏰", category: ["special"], size: "large" },
  { id: "rocket", name: "火箭", points: 500, icon: "🚀", category: ["special"], size: "large" },
  { id: "surprise", name: "惊喜礼物", points: 0, icon: "🎁", category: [], isSurprise: true },
];

const categories = [
  { id: "hot", label: "热门" },
  { id: "birthday", label: "生日" },
  { id: "festival", label: "节日" },
  { id: "special", label: "特殊" },
];

interface GiftPanelProps {
  onClose: () => void;
  userPoints?: number;
  targetUserId?: string;
  onGiftSent?: (gift: VirtualGift) => void;
}

export default function VirtualGiftPanel({ onClose, userPoints = 128, targetUserId, onGiftSent }: GiftPanelProps) {
  const [activeTab, setActiveTab] = useState("hot");
  const [selectedGift, setSelectedGift] = useState<VirtualGift | null>(null);
  const [showSurpriseBudget, setShowSurpriseBudget] = useState(false);
  const [budget, setBudget] = useState(100);
  const [surpriseDailyCount, setSurpriseDailyCount] = useState(0);
  const [showAntiFraud, setShowAntiFraud] = useState(false);
  const [giftCount, setGiftCount] = useState(3);

  const filteredGifts = activeTab === "hot"
    ? virtualGifts.filter(g => g.category.includes("hot") || g.isSurprise)
    : virtualGifts.filter(g => g.category.includes(activeTab) || g.isSurprise);

  const handleSelectGift = (gift: VirtualGift) => {
    if (gift.isSurprise) {
      setShowSurpriseBudget(true);
      return;
    }
    setSelectedGift(gift);
  };

  const handleSendGift = () => {
    if (!selectedGift) return;
    if (userPoints < selectedGift.points) return;

    if (giftCount >= 3 && !showAntiFraud) {
      setShowAntiFraud(true);
      return;
    }

    if (onGiftSent) {
      onGiftSent(selectedGift);
    }
    setSelectedGift(null);
    setGiftCount(prev => prev + 1);
  };

  const handleConfirmSurprise = () => {
    if (surpriseDailyCount >= 3) return;
    setSurpriseDailyCount(prev => prev + 1);
    setShowSurpriseBudget(false);
  };

  return (
    <div className="fixed inset-0 z-50">
      <motion.div
        className="absolute inset-0 bg-black/50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
      />
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-[80%] bg-[#1E1B38] rounded-t-[32px] flex flex-col overflow-hidden"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ duration: 0.35, ease: [0, 0, 0.2, 1] }}
      >
        {/* 顶部标题栏 */}
        <div className="px-4 pt-4 pb-3 border-b border-white/10">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">赠送礼物</h2>
            <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10">
              <X size={20} className="text-white/70" />
            </button>
          </div>
        </div>

        {/* 分类Tab */}
        <div className="px-4 py-2 flex gap-3 border-b border-white/10 overflow-x-auto">
          {categories.map(cat => (
            <button
              key={cat.id}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === cat.id
                  ? "bg-[#B39EEB]/20 text-[#B39EEB]"
                  : "text-white/50"
              }`}
              onClick={() => setActiveTab(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* 礼物列表 */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-4 gap-3">
            {filteredGifts.map((gift) => (
              <motion.button
                key={gift.id}
                className={`relative p-3 rounded-2xl border transition-colors ${
                  selectedGift?.id === gift.id
                    ? "border-[#B39EEB] bg-[#B39EEB]/10"
                    : "border-white/10 bg-white/5"
                }`}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleSelectGift(gift)}
              >
                <div className="text-3xl mb-1">{gift.icon}</div>
                <div className="text-xs text-white/80 truncate">{gift.name}</div>
                <div className="text-xs text-[#B39EEB] font-medium">
                  {gift.isSurprise ? "???" : `${gift.points}积分`}
                </div>
                {gift.size === "large" && (
                  <div className="absolute top-1 right-1">
                    <Sparkles size={10} className="text-[#FDE0A6]" />
                  </div>
                )}
              </motion.button>
            ))}
          </div>
        </div>

        {/* 底部操作区 */}
        <div className="px-4 py-3 border-t border-white/10">
          <div className="text-sm text-white/60 mb-2">当前积分: <span className="text-[#B39EEB] font-bold">{userPoints}</span>积分</div>
          <motion.button
            className={`w-full py-3 rounded-full font-medium ${
              selectedGift && userPoints >= selectedGift.points
                ? "bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white"
                : "bg-white/10 text-white/30"
            }`}
            disabled={!selectedGift || userPoints < selectedGift.points}
            whileTap={selectedGift && userPoints >= selectedGift.points ? { scale: 0.97 } : undefined}
            onClick={handleSendGift}
          >
            {!selectedGift ? "请选择礼物" : userPoints < selectedGift.points ? "积分不足，请充值" : `赠送 (${selectedGift.points}积分)`}
          </motion.button>
        </div>

        {/* 惊喜礼物预算弹窗 */}
        <AnimatePresence>
          {showSurpriseBudget && (
            <motion.div
              className="absolute inset-0 bg-black/50 flex items-end justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="w-full bg-[#1E1B38] rounded-t-[24px] p-6 pb-8"
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ duration: 0.3, ease: [0, 0, 0.2, 1] }}
                onClick={(e) => e.stopPropagation()}
              >
                <h3 className="text-lg font-bold text-white mb-2">设置惊喜预算</h3>
                <p className="text-sm text-white/50 mb-4">选择预算范围，系统将在预算内随机为您挑选礼物~</p>
                <div className="mb-4">
                  <input
                    type="range"
                    min={10}
                    max={500}
                    step={10}
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="w-full accent-[#B39EEB]"
                  />
                  <div className="flex justify-between text-xs text-white/40 mt-1">
                    <span>10</span>
                    <span>500</span>
                  </div>
                </div>
                <div className="text-center mb-4">
                  <span className="text-3xl font-bold text-[#B39EEB]">{budget}积分</span>
                </div>
                <p className="text-sm text-white/50 mb-4 text-center">预算越高，惊喜越大哦~</p>
                {surpriseDailyCount >= 3 && (
                  <p className="text-sm text-[#FF3B30] text-center mb-4">今日惊喜礼物赠送次数已达上限</p>
                )}
                <div className="flex gap-3">
                  <button
                    className="flex-1 py-3 rounded-full border border-white/20 text-white/70"
                    onClick={() => setShowSurpriseBudget(false)}
                  >
                    取消
                  </button>
                  <button
                    className={`flex-1 py-3 rounded-full ${
                      surpriseDailyCount >= 3
                        ? "bg-white/10 text-white/30"
                        : "bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white"
                    }`}
                    disabled={surpriseDailyCount >= 3}
                    onClick={handleConfirmSurprise}
                  >
                    确认
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 防诈骗风险提示弹窗 */}
        <AnimatePresence>
          {showAntiFraud && (
            <motion.div
              className="absolute inset-0 bg-black/50 flex items-center justify-center p-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="w-full bg-[#2B2455] rounded-2xl p-6"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ duration: 0.25, ...SPRING_BOUNCY }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="text-center mb-4">
                  <div className="text-4xl mb-2">⚠️</div>
                  <h3 className="text-lg font-bold text-white">风险提示</h3>
                </div>
                <p className="text-sm text-white/70 text-center mb-6">
                  您已向该用户赠送多次礼物，请确认是否认识对方，谨慎操作以防诈骗风险。
                </p>
                <div className="flex gap-3">
                  <button
                    className="flex-1 py-3 rounded-full border border-white/20 text-white/70"
                    onClick={() => {
                      setShowAntiFraud(false);
                      setSelectedGift(null);
                    }}
                  >
                    取消
                  </button>
                  <button
                    className="flex-1 py-3 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white font-medium"
                    onClick={() => {
                      setShowAntiFraud(false);
                      handleSendGift();
                    }}
                  >
                    我认识对方，继续赠送
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}