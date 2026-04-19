"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigation, ROUTES } from "./navigation-context";
import { ChevronLeft, ChevronRight, MapPin, Phone, User } from "lucide-react";

interface OrderConfirmProps {
  onBack: () => void;
}

export default function OrderConfirmPage({ onBack }: OrderConfirmProps) {
  const { navigate } = useNavigation();
  const [deliveryType, setDeliveryType] = useState<"express" | "pickup">("express");
  const [showAddressModal, setShowAddressModal] = useState(false);

  const orderData = {
    product: "红玫瑰花束",
    sku: "中束 19朵",
    price: 159,
    shipping: deliveryType === "express" ? 0 : undefined,
  };

  const handleConfirmPay = () => {
    if (deliveryType === "pickup") {
      navigate(ROUTES.GIFT_QR_CODE, { orderId: "GF20260415001", price: orderData.price });
    } else {
      navigate(ROUTES.GIFT_QR_CODE, { orderId: "GF20260415002", price: orderData.price, deliveryType: "express" });
    }
  };

  return (
    <div className="min-h-screen bg-[#1E1B38] text-white pb-24">
      {/* 导航栏 */}
      <div className="flex items-center px-4 py-3 border-b border-white/10">
        <button onClick={onBack} className="p-2 -ml-2">
          <ChevronLeft size={24} className="text-white" />
        </button>
        <h1 className="flex-1 text-center text-lg font-bold">确认订单</h1>
        <div className="w-10" />
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* 收货信息 */}
        <motion.div
          className="p-4 rounded-2xl bg-white/5 border border-white/10"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-white/60">收货信息</h3>
            <button onClick={() => setShowAddressModal(true)} className="text-xs text-[#B39EEB]">
              切换
            </button>
          </div>
          {deliveryType === "express" ? (
            <>
              <div className="flex items-center gap-2 mb-2">
                <User size={14} className="text-white/40" />
                <span className="text-sm">张三</span>
              </div>
              <div className="flex items-center gap-2 mb-2">
                <Phone size={14} className="text-white/40" />
                <span className="text-sm">138****8888</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin size={14} className="text-white/40" />
                <span className="text-sm text-white/70">北京市朝阳区XX路XX号</span>
              </div>
            </>
          ) : (
            <div className="text-sm text-white/50">到店自提，无需收货地址</div>
          )}
        </motion.div>

        {/* 商品信息 */}
        <motion.div
          className="p-4 rounded-2xl bg-white/5 border border-white/10"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h3 className="text-sm font-medium text-white/60 mb-3">商品信息</h3>
          <div className="flex gap-3">
            <div className="w-16 h-16 rounded-xl bg-white/5 flex items-center justify-center text-3xl flex-shrink-0">
              🌹
            </div>
            <div>
              <div className="text-sm font-medium">{orderData.product}</div>
              <div className="text-xs text-white/50 mt-1">{orderData.sku}</div>
              <div className="text-sm text-[#F1A7C5] mt-1">¥{orderData.price}积分</div>
            </div>
          </div>
        </motion.div>

        {/* 配送方式 */}
        <motion.div
          className="p-4 rounded-2xl bg-white/5 border border-white/10"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h3 className="text-sm font-medium text-white/60 mb-3">配送方式</h3>
          <div className="space-y-2">
            <button
              className={`w-full p-3 rounded-xl border flex items-center justify-between ${
                deliveryType === "express"
                  ? "border-[#B39EEB] bg-[#B39EEB]/10"
                  : "border-white/10"
              }`}
              onClick={() => setDeliveryType("express")}
            >
              <div className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                  deliveryType === "express" ? "border-[#B39EEB]" : "border-white/30"
                }`}>
                  {deliveryType === "express" && <div className="w-2 h-2 rounded-full bg-[#B39EEB]" />}
                </div>
                <span className="text-sm">快递邮寄</span>
              </div>
              <span className="text-xs text-white/40">免运费</span>
            </button>
            <button
              className={`w-full p-3 rounded-xl border flex items-center justify-between ${
                deliveryType === "pickup"
                  ? "border-[#B39EEB] bg-[#B39EEB]/10"
                  : "border-white/10"
              }`}
              onClick={() => setDeliveryType("pickup")}
            >
              <div className="flex items-center gap-2">
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                  deliveryType === "pickup" ? "border-[#B39EEB]" : "border-white/30"
                }`}>
                  {deliveryType === "pickup" && <div className="w-2 h-2 rounded-full bg-[#B39EEB]" />}
                </div>
                <span className="text-sm">到店自提</span>
              </div>
              <span className="text-xs text-white/40">商家地址</span>
            </button>
          </div>
        </motion.div>

        {/* 费用明细 */}
        <motion.div
          className="p-4 rounded-2xl bg-white/5 border border-white/10"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h3 className="text-sm font-medium text-white/60 mb-3">费用明细</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-white/60">商品价格</span>
              <span>¥{orderData.price}积分</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/60">运费</span>
              <span>{deliveryType === "express" ? "免运费" : "到店自提"}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-white/10 font-medium">
              <span>合计</span>
              <span className="text-[#F1A7C5]">¥{orderData.price + (orderData.shipping || 0)}积分</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* 底部确认支付按钮 */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-[#1E1B38]/90 backdrop-blur-xl border-t border-white/10">
        <motion.button
          className="w-full py-3 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white font-medium"
          whileTap={{ scale: 0.97 }}
          onClick={handleConfirmPay}
        >
          确认支付 ¥{orderData.price + (orderData.shipping || 0)}积分
        </motion.button>
      </div>
    </div>
  );
}