"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useNavigation, ROUTES } from "./navigation-context";
import { ChevronLeft, Search } from "lucide-react";

const productCategories = [
  { id: "all", label: "全部" },
  { id: "flower", label: "鲜花" },
  { id: "beauty", label: "美妆" },
  { id: "food", label: "美食" },
  { id: "daily", label: "日用品" },
  { id: "digital", label: "数码" },
];

const products = [
  { id: "1", name: "红玫瑰花束", price: 99, sold: 128, rating: 4.8, image: "🌹", category: "flower" },
  { id: "2", name: "口红礼盒套装", price: 199, sold: 86, rating: 4.9, image: "💄", category: "beauty" },
  { id: "3", name: "精品巧克力", price: 68, sold: 256, rating: 4.7, image: "🍫", category: "food" },
  { id: "4", name: "香薰蜡烛套装", price: 88, sold: 67, rating: 4.6, image: "🕯️", category: "daily" },
  { id: "5", name: "蓝牙耳机", price: 299, sold: 45, rating: 4.5, image: "🎧", category: "digital" },
  { id: "6", name: "永生花礼盒", price: 158, sold: 92, rating: 4.8, image: "🌸", category: "flower" },
  { id: "7", name: "护肤套装", price: 258, sold: 73, rating: 4.7, image: "🧴", category: "beauty" },
  { id: "8", name: "进口零食大礼包", price: 128, sold: 189, rating: 4.6, image: "🍿", category: "food" },
];

interface RealGiftListProps {
  onBack: () => void;
}

export default function RealGiftListPage({ onBack }: RealGiftListProps) {
  const [activeCategory, setActiveCategory] = useState("all");
  const { navigate } = useNavigation();

  const filteredProducts = activeCategory === "all"
    ? products
    : products.filter(p => p.category === activeCategory);

  const handleProductClick = (productId: string) => {
    navigate(ROUTES.GIFT_REAL_DETAIL, { productId });
  };

  return (
    <div className="min-h-screen bg-[#1E1B38] text-white">
      {/* 导航栏 */}
      <div className="flex items-center px-4 py-3 border-b border-white/10">
        <button onClick={onBack} className="p-2 -ml-2">
          <ChevronLeft size={24} className="text-white" />
        </button>
        <h1 className="flex-1 text-center text-lg font-bold">现实礼物</h1>
        <div className="w-10" />
      </div>

      {/* 搜索框 */}
      <div className="px-4 py-3">
        <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-white/5">
          <Search size={16} className="text-white/40" />
          <input
            type="text"
            placeholder="搜索礼物..."
            className="flex-1 bg-transparent text-sm text-white placeholder-white/30 outline-none"
          />
        </div>
      </div>

      {/* 分类Tab */}
      <div className="px-4 py-2 flex gap-2 overflow-x-auto">
        {productCategories.map(cat => (
          <button
            key={cat.id}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              activeCategory === cat.id
                ? "bg-[#B39EEB]/20 text-[#B39EEB]"
                : "text-white/50"
            }`}
            onClick={() => setActiveCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* 商品列表 */}
      <div className="px-4 py-2 pb-8">
        <div className="flex flex-col gap-3">
          {filteredProducts.map((product, index) => (
            <motion.div
              key={product.id}
              className="flex gap-3 p-3 rounded-2xl bg-white/5 border border-white/10 cursor-pointer"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, ...{ type: "spring", stiffness: 300, damping: 25 } }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleProductClick(product.id)}
            >
              <div className="w-20 h-20 rounded-xl bg-white/5 flex items-center justify-center text-4xl flex-shrink-0">
                {product.image}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-medium text-white truncate">{product.name}</h3>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-lg font-bold text-[#F1A7C5]">¥{product.price}</span>
                </div>
                <div className="flex items-center gap-3 mt-1 text-xs text-white/40">
                  <span>已售{product.sold}</span>
                  <span>★{product.rating}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}