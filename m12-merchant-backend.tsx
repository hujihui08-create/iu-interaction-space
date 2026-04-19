"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigation, ROUTES } from "./navigation-context";
import { Package, ShoppingCart, BarChart3, Wallet, Plus, Search, MoreVertical, ChevronRight } from "lucide-react";

const tabs = [
  { id: "products", label: "商品管理", icon: Package },
  { id: "orders", label: "订单管理", icon: ShoppingCart },
  { id: "stats", label: "数据统计", icon: BarChart3 },
  { id: "settlement", label: "结算中心", icon: Wallet },
];

const mockProducts = [
  { id: "p1", name: "红玫瑰花束", price: 99, stock: 50, sold: 128, status: "active" },
  { id: "p2", name: "口红礼盒套装", price: 199, stock: 30, sold: 86, status: "active" },
  { id: "p3", name: "精品巧克力", price: 68, stock: 0, sold: 256, status: "out" },
];

const mockOrders = [
  { id: "o1", buyer: "张**", product: "红玫瑰花束", amount: 159, status: "pending", time: "2026-04-15 15:30" },
  { id: "o2", buyer: "李**", product: "口红礼盒套装", amount: 199, status: "shipped", time: "2026-04-15 12:00" },
  { id: "o3", buyer: "王**", product: "精品巧克力", amount: 68, status: "completed", time: "2026-04-14 18:00" },
];

export default function MerchantBackendPage() {
  const [activeTab, setActiveTab] = useState("products");

  return (
    <div className="min-h-screen bg-[#1E1B38] text-white">
      {/* 顶部 */}
      <div className="px-4 py-3 border-b border-white/10">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-bold">商家后台</h1>
          <div className="text-xs text-white/50">店铺: 我的花店</div>
        </div>
      </div>

      {/* Tab导航 */}
      <div className="flex items-center px-4 border-b border-white/10 overflow-x-auto">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`flex items-center gap-2 py-3 px-3 text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab.id ? "text-[#B39EEB]" : "text-white/40"
              }`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={16} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 内容区域 */}
      <div className="px-4 py-3">
        <AnimatePresence mode="wait">
          {/* 商品管理 */}
          {activeTab === "products" && (
            <motion.div
              key="products"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {/* 搜索 + 添加 */}
              <div className="flex gap-3 mb-4">
                <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-full bg-white/5">
                  <Search size={14} className="text-white/40" />
                  <input type="text" placeholder="搜索商品" className="flex-1 bg-transparent text-sm text-white placeholder-white/30 outline-none" />
                </div>
                <motion.button
                  className="px-4 py-2 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-sm font-medium flex items-center gap-1"
                  whileTap={{ scale: 0.97 }}
                >
                  <Plus size={14} />
                  添加
                </motion.button>
              </div>

              {/* 商品列表 */}
              <div className="space-y-3">
                {mockProducts.map(product => (
                  <div key={product.id} className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-medium">{product.name}</h3>
                      <MoreVertical size={16} className="text-white/40" />
                    </div>
                    <div className="flex items-center justify-between text-xs text-white/50">
                      <span>¥{product.price}</span>
                      <span>库存: {product.stock}</span>
                      <span>已售: {product.sold}</span>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <button className={`flex-1 py-2 rounded-lg text-xs font-medium ${
                        product.status === "active" ? "bg-[#22D59C]/10 text-[#22D59C]" : "bg-[#FF3B30]/10 text-[#FF3B30]"
                      }`}>
                        {product.status === "active" ? "已上架" : "已售罄"}
                      </button>
                      <button className="flex-1 py-2 rounded-lg bg-white/5 text-xs text-white/70">编辑</button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* 订单管理 */}
          {activeTab === "orders" && (
            <motion.div
              key="orders"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div className="space-y-3">
                {mockOrders.map(order => (
                  <div key={order.id} className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-medium">订单 {order.id}</h3>
                      <ChevronRight size={16} className="text-white/40" />
                    </div>
                    <div className="text-xs text-white/50 mb-2">{order.product}</div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-white/40">{order.buyer} · {order.time}</span>
                      <span className="text-sm font-medium text-[#F1A7C5]">¥{order.amount}</span>
                    </div>
                    <div className="flex gap-2 mt-3">
                      {order.status === "pending" && (
                        <>
                          <button className="flex-1 py-2 rounded-lg bg-[#B39EEB]/10 text-xs text-[#B39EEB]">确认发货</button>
                          <button className="flex-1 py-2 rounded-lg bg-[#FF9500]/10 text-xs text-[#FF9500]">处理退款</button>
                        </>
                      )}
                      {order.status === "shipped" && (
                        <button className="flex-1 py-2 rounded-lg bg-[#22D59C]/10 text-xs text-[#22D59C]">查看物流</button>
                      )}
                      {order.status === "completed" && (
                        <span className="flex-1 py-2 rounded-lg bg-white/5 text-xs text-white/30 text-center">已完成</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* 数据统计 */}
          {activeTab === "stats" && (
            <motion.div
              key="stats"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-xs text-white/40 mb-1">今日销量</p>
                  <p className="text-xl font-bold text-[#B39EEB]">¥1,280</p>
                  <p className="text-xs text-[#22D59C] mt-1">+12.5%</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-xs text-white/40 mb-1">今日订单</p>
                  <p className="text-xl font-bold text-[#F1A7C5]">23</p>
                  <p className="text-xs text-[#22D59C] mt-1">+5.2%</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-xs text-white/40 mb-1">退款率</p>
                  <p className="text-xl font-bold text-[#FF9500]">2.3%</p>
                  <p className="text-xs text-[#FF3B30] mt-1">-0.8%</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-xs text-white/40 mb-1">好评率</p>
                  <p className="text-xl font-bold text-[#22D59C]">98.5%</p>
                  <p className="text-xs text-[#22D59C] mt-1">+0.3%</p>
                </div>
              </div>

              {/* 近7天销售趋势 */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <h3 className="text-sm font-medium mb-4">近7天销售趋势</h3>
                <div className="flex items-end justify-between h-32">
                  {[680, 920, 750, 1280, 1050, 890, 1280].map((val, i) => (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <motion.div
                        className="w-8 rounded-t-lg bg-gradient-to-t from-[#B39EEB] to-[#F1A7C5]"
                        initial={{ height: 0 }}
                        animate={{ height: `${(val / 1500) * 100}%` }}
                        transition={{ delay: 0.1 * i, duration: 0.3 }}
                      />
                      <span className="text-[10px] text-white/40">
                        {["一", "二", "三", "四", "五", "六", "日"][i]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* 结算中心 */}
          {activeTab === "settlement" && (
            <motion.div
              key="settlement"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {/* 余额卡片 */}
              <div className="p-6 rounded-2xl bg-gradient-to-br from-[#B39EEB]/20 to-[#F1A7C5]/20 border border-[#B39EEB]/30 mb-6 text-center">
                <p className="text-sm text-white/50 mb-1">可提现余额</p>
                <p className="text-3xl font-bold text-white mb-2">¥2,580.00</p>
                <p className="text-xs text-white/40">结算周期: T+7 | 手续费: 5%</p>
                <motion.button
                  className="mt-4 px-6 py-2 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-sm font-medium"
                  whileTap={{ scale: 0.97 }}
                >
                  提现
                </motion.button>
              </div>

              {/* 结算记录 */}
              <h3 className="text-sm font-medium mb-3">结算记录</h3>
              <div className="space-y-3">
                {[
                  { date: "2026-04-15", amount: 1280, fee: 64, status: "pending" },
                  { date: "2026-04-14", amount: 920, fee: 46, status: "completed" },
                  { date: "2026-04-13", amount: 750, fee: 37.5, status: "completed" },
                ].map((record, i) => (
                  <div key={i} className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{record.date}</p>
                      <p className="text-xs text-white/40">手续费: ¥{record.fee}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">¥{record.amount}</p>
                      <p className={`text-xs ${record.status === "completed" ? "text-[#22D59C]" : "text-[#FF9500]"}`}>
                        {record.status === "completed" ? "已结算" : "待结算"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
