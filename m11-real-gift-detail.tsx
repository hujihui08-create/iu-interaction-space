"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigation, ROUTES } from "./navigation-context";
import { ChevronLeft, Share2, ChevronRight } from "lucide-react";

interface SKU {
  id: string;
  name: string;
  subName: string;
  price: number;
  stock: number;
}

interface DeliveryOption {
  id: string;
  label: string;
  desc: string;
  address?: string;
}

const skus: SKU[] = [
  { id: "s1", name: "小束", subName: "11朵", price: 99, stock: 50 },
  { id: "s2", name: "中束", subName: "19朵", price: 159, stock: 30 },
  { id: "s3", name: "大束", subName: "33朵", price: 259, stock: 20 },
];

const deliveryOptions: DeliveryOption[] = [
  { id: "express", label: "快递邮寄", desc: "免运费" },
  { id: "pickup", label: "到店自提", desc: "商家地址", address: "上海市静安区南京西路XX号\n营业时间：10:00-22:00" },
];

interface RealGiftDetailProps {
  onBack: () => void;
}

export default function RealGiftDetailPage({ onBack }: RealGiftDetailProps) {
  const { navigate } = useNavigation();
  const [selectedSKU, setSelectedSKU] = useState<SKU>(skus[0]);
  const [deliveryType, setDeliveryType] = useState<string>("express");
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);

  const handleSend = () => {
    setShowDeliveryModal(true);
  };

  const confirmDelivery = () => {
    setShowDeliveryModal(false);
    navigate(ROUTES.GIFT_ORDER_CONFIRM, {
      productId: "1",
      productName: "红玫瑰花束",
      sku: selectedSKU,
      deliveryType,
      price: selectedSKU.price,
    });
  };

  return (
    <div className="min-h-screen bg-[#1E1B38] text-white pb-24">
      {/* 导航栏 */}
      <div className="flex items-center px-4 py-3 border-b border-white/10">
        <button onClick={onBack} className="p-2 -ml-2">
          <ChevronLeft size={24} className="text-white" />
        </button>
        <h1 className="flex-1 text-center text-lg font-bold">商品详情</h1>
        <button className="p-2">
          <Share2 size={20} className="text-white/70" />
        </button>
      </div>

      {/* 商品大图 */}
      <div className="relative h-64 bg-white/5 flex items-center justify-center">
        <div className="text-8xl">🌹</div>
        <div className="absolute bottom-3 right-3 px-2 py-1 rounded-full bg-black/40 text-xs text-white/70">
          1/5
        </div>
      </div>

      {/* 商品信息 */}
      <div className="px-4 py-4">
        <h2 className="text-xl font-bold">红玫瑰花束</h2>
        <div className="flex items-baseline gap-2 mt-2">
          <span className="text-2xl font-bold text-[#F1A7C5]">¥{selectedSKU.price}</span>
          <span className="text-sm text-white/40">已售128</span>
          <span className="text-sm text-white/40">★4.8</span>
        </div>

        {/* 商品描述 */}
        <div className="mt-4 py-4 border-t border-b border-white/10">
          <h3 className="text-sm font-medium text-white/60 mb-2">商品描述</h3>
          <p className="text-sm text-white/70 leading-relaxed">
            精选厄瓜多尔进口红玫瑰，11朵寓意"一心一意"，搭配满天星与尤加利叶，精美礼盒包装。
          </p>
        </div>

        {/* SKU选择 */}
        <div className="mt-4">
          <h3 className="text-sm font-medium text-white/60 mb-3">规格选择</h3>
          <div className="flex gap-3">
            {skus.map(sku => (
              <motion.button
                key={sku.id}
                className={`px-4 py-3 rounded-xl border text-center min-w-[100px] ${
                  selectedSKU.id === sku.id
                    ? "border-[#B39EEB] bg-[#B39EEB]/10"
                    : "border-white/10 bg-white/5"
                }`}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedSKU(sku)}
              >
                <div className="text-sm font-medium">{sku.name}</div>
                <div className="text-xs text-white/50">{sku.subName}</div>
                <div className="text-xs text-[#B39EEB] mt-1">¥{sku.price}</div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* 配送方式 */}
        <div className="mt-4">
          <h3 className="text-sm font-medium text-white/60 mb-3">配送方式</h3>
          <button
            className="w-full p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between"
            onClick={() => setShowDeliveryModal(true)}
          >
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-[#B39EEB] flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-white" />
              </div>
              <span className="text-sm">
                {deliveryType === "express" ? "快递邮寄" : "到店自提"}
              </span>
              <span className="text-xs text-white/40">
                {deliveryType === "express" ? "免运费" : "商家地址"}
              </span>
            </div>
            <ChevronRight size={16} className="text-white/40" />
          </button>
        </div>
      </div>

      {/* 底部赠送按钮 */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-[#1E1B38]/90 backdrop-blur-xl border-t border-white/10">
        <motion.button
          className="w-full py-3 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white font-medium"
          whileTap={{ scale: 0.97 }}
          onClick={handleSend}
        >
          赠送
        </motion.button>
      </div>

      {/* 配送方式选择弹窗 */}
      <AnimatePresence>
        {showDeliveryModal && (
          <motion.div
            className="fixed inset-0 z-50 bg-black/50 flex items-end"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowDeliveryModal(false)}
          >
            <motion.div
              className="w-full bg-[#2B2455] rounded-t-[24px] p-6 pb-8"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.3, ease: [0, 0, 0.2, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold text-white mb-4">交付方式</h3>

              {deliveryOptions.map(option => (
                <button
                  key={option.id}
                  className={`w-full p-4 rounded-xl mb-3 border text-left ${
                    deliveryType === option.id
                      ? "border-[#B39EEB] bg-[#B39EEB]/10"
                      : "border-white/10 bg-white/5"
                  }`}
                  onClick={() => setDeliveryType(option.id)}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      deliveryType === option.id ? "border-[#B39EEB]" : "border-white/30"
                    }`}>
                      {deliveryType === option.id && (
                        <div className="w-2.5 h-2.5 rounded-full bg-[#B39EEB]" />
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-medium">{option.label}</div>
                      <div className="text-xs text-white/40">{option.desc}</div>
                      {option.address && (
                        <div className="text-xs text-white/50 mt-1 whitespace-pre-line">{option.address}</div>
                      )}
                    </div>
                  </div>
                </button>
              ))}

              <motion.button
                className="w-full py-3 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white font-medium mt-4"
                whileTap={{ scale: 0.97 }}
                onClick={confirmDelivery}
              >
                确认
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}