"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, Heart, MapPin, Star, Navigation } from "lucide-react";
import { foodRecommendations, shuffleArray, FoodRecommendation } from "./worry-crusher-data";

// ============ 类型定义 ============

interface WorryCrusherFoodPageProps {
  onBack: () => void;
}

// ============ 美食卡片组件 ============

function FoodCard({
  food,
  isFavorite,
  onToggleFavorite,
  onClick,
  index,
}: {
  food: FoodRecommendation;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onClick: () => void;
  index: number;
}) {
  return (
    <motion.div
      className="bg-white rounded-2xl overflow-hidden shadow-sm mb-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, type: "spring", stiffness: 300, damping: 25 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
    >
      {/* 封面图 */}
      <div className="relative aspect-video">
        <img
          src={food.cover}
          alt={food.name}
          className="w-full h-full object-cover"
        />
        {/* 收藏按钮 */}
        <motion.button
          className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          whileTap={{ scale: 0.9 }}
        >
          <motion.div
            animate={isFavorite ? { scale: [1, 1.3, 1] } : { scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Heart
              className={`w-5 h-5 ${isFavorite ? "fill-[#F1A7C5] text-[#F1A7C5]" : "text-white"}`}
            />
          </motion.div>
        </motion.button>
      </div>

      {/* 内容 */}
      <div className="p-4">
        <h3 className="text-lg font-bold text-[#1A1033] mb-2">{food.name}</h3>
        
        {/* 标签 */}
        <div className="flex flex-wrap gap-2 mb-3">
          {food.tags.map((tag) => (
            <span
              key={tag}
              className="px-2 py-1 text-xs rounded-full bg-[#B39EEB]/20 text-[#B39EEB]"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* 推荐理由 */}
        <p className="text-sm text-[#1A1033]/60 mb-3">{food.reason}</p>

        {/* 评分 */}
        <div className="flex items-center gap-1">
          <Star className="w-4 h-4 fill-[#FDE0A6] text-[#FDE0A6]" />
          <span className="text-sm font-medium text-[#1A1033]">{food.rating}</span>
        </div>
      </div>
    </motion.div>
  );
}

// ============ 美食详情页组件 ============

function FoodDetailPage({
  food,
  isFavorite,
  onToggleFavorite,
  onBack,
  currentIndex,
  totalCount,
  onPrev,
  onNext,
}: {
  food: FoodRecommendation;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onBack: () => void;
  currentIndex: number;
  totalCount: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const images = food.images || [food.cover];

  return (
    <motion.div
      className="fixed inset-0 bg-white z-50 flex flex-col"
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      {/* 导航栏 */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <button
          className="flex items-center gap-1 text-[#1A1033]"
          onClick={onBack}
        >
          <ChevronLeft className="w-5 h-5" />
          <span className="text-sm">返回推荐列表</span>
        </button>
        <span className="text-sm text-[#1A1033]/60">
          {currentIndex + 1}/{totalCount}
        </span>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 overflow-y-auto">
        {/* 图片轮播 */}
        <div className="relative aspect-video">
          <motion.img
            key={currentImageIndex}
            src={images[currentImageIndex]}
            alt={food.name}
            className="w-full h-full object-cover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          />
          
          {/* 图片指示器 */}
          {images.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {images.map((_, index) => (
                <button
                  key={index}
                  className={`w-2 h-2 rounded-full transition-colors ${
                    index === currentImageIndex ? "bg-white" : "bg-white/50"
                  }`}
                  onClick={() => setCurrentImageIndex(index)}
                />
              ))}
            </div>
          )}
        </div>

        {/* 信息区域 */}
        <div className="p-4">
          <h1 className="text-xl font-bold text-[#1A1033] mb-2">{food.name}</h1>
          
          {/* 评分 */}
          <div className="flex items-center gap-2 mb-4">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < Math.floor(food.rating)
                      ? "fill-[#FDE0A6] text-[#FDE0A6]"
                      : "text-gray-200"
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-medium text-[#1A1033]">{food.rating}</span>
          </div>

          {/* 地址 */}
          {food.address && (
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl mb-3">
              <MapPin className="w-4 h-4 text-[#B39EEB]" />
              <span className="text-sm text-[#1A1033]">{food.address}</span>
              {food.distance && (
                <span className="text-sm text-[#1A1033]/60 ml-auto">
                  {food.distance}
                </span>
              )}
            </div>
          )}

          {/* 价格 */}
          {food.price && (
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl mb-4">
              <span className="text-sm text-[#1A1033]">人均消费：{food.price}</span>
            </div>
          )}

          {/* 推荐理由 */}
          <div className="mb-4">
            <h3 className="text-base font-medium text-[#1A1033] mb-2">推荐理由</h3>
            <p className="text-sm text-[#1A1033]/60 leading-relaxed">{food.reason}</p>
          </div>

          {/* 详细介绍 */}
          {food.description && (
            <div className="mb-20">
              <h3 className="text-base font-medium text-[#1A1033] mb-2">详细介绍</h3>
              <p className="text-sm text-[#1A1033]/60 leading-relaxed">{food.description}</p>
            </div>
          )}
        </div>
      </div>

      {/* 底部操作栏 */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100">
        <div className="flex gap-3">
          {/* 收藏按钮 */}
          <motion.button
            className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 border ${
              isFavorite
                ? "border-[#F1A7C5] bg-[#F1A7C5]/10"
                : "border-gray-200"
            }`}
            onClick={onToggleFavorite}
            whileTap={{ scale: 0.98 }}
          >
            <Heart
              className={`w-5 h-5 ${
                isFavorite ? "fill-[#F1A7C5] text-[#F1A7C5]" : "text-[#1A1033]"
              }`}
            />
            <span className={isFavorite ? "text-[#F1A7C5]" : "text-[#1A1033]"}>
              {isFavorite ? "已收藏" : "收藏"}
            </span>
          </motion.button>

          {/* 导航按钮 */}
          <motion.button
            className="flex-[2] py-3 rounded-xl bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white font-medium flex items-center justify-center gap-2"
            whileTap={{ scale: 0.98 }}
          >
            <Navigation className="w-4 h-4" />
            去这里
          </motion.button>
        </div>

        {/* 上一个/下一个 */}
        <div className="flex justify-between mt-4">
          <button
            className="flex items-center gap-1 text-[#1A1033]/60"
            onClick={onPrev}
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="text-sm">上一个</span>
          </button>
          <button
            className="flex items-center gap-1 text-[#1A1033]/60"
            onClick={onNext}
          >
            <span className="text-sm">下一个</span>
            <ChevronLeft className="w-4 h-4 rotate-180" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

// ============ 主页面组件 ============

export default function WorryCrusherFoodPage({ onBack }: WorryCrusherFoodPageProps) {
  const [foods, setFoods] = useState<FoodRecommendation[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [selectedFood, setSelectedFood] = useState<FoodRecommendation | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  // 加载数据
  useEffect(() => {
    setFoods(shuffleArray(foodRecommendations));
    
    // 从本地存储加载收藏
    const savedFavorites = localStorage.getItem("worry-crusher-food-favorites");
    if (savedFavorites) {
      setFavorites(new Set(JSON.parse(savedFavorites)));
    }
  }, []);

  // 切换收藏
  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(id)) {
        newFavorites.delete(id);
      } else {
        newFavorites.add(id);
      }
      // 保存到本地存储
      localStorage.setItem(
        "worry-crusher-food-favorites",
        JSON.stringify([...newFavorites])
      );
      return newFavorites;
    });
  };

  // 打开详情
  const openDetail = (food: FoodRecommendation, index: number) => {
    setSelectedFood(food);
    setSelectedIndex(index);
  };

  // 关闭详情
  const closeDetail = () => {
    setSelectedFood(null);
  };

  // 上一个
  const goToPrev = () => {
    const newIndex = selectedIndex === 0 ? foods.length - 1 : selectedIndex - 1;
    setSelectedIndex(newIndex);
    setSelectedFood(foods[newIndex]);
  };

  // 下一个
  const goToNext = () => {
    const newIndex = selectedIndex === foods.length - 1 ? 0 : selectedIndex + 1;
    setSelectedIndex(newIndex);
    setSelectedFood(foods[newIndex]);
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-[#FFF8E7] to-[#FFE4B5] z-50 flex flex-col">
      {/* 导航栏 */}
      <div className="flex items-center px-4 py-3">
        <button
          className="flex items-center gap-1 text-[#1A1033]"
          onClick={onBack}
        >
          <ChevronLeft className="w-5 h-5" />
          <span className="text-base font-medium">好吃的</span>
        </button>
      </div>

      {/* 列表区域 */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {foods.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full">
            <p className="text-[#1A1033]/60 text-center">
              暂无美食推荐，怪兽正在为你寻找~
            </p>
          </div>
        ) : (
          foods.map((food, index) => (
            <FoodCard
              key={food.id}
              food={food}
              isFavorite={favorites.has(food.id)}
              onToggleFavorite={() => toggleFavorite(food.id)}
              onClick={() => openDetail(food, index)}
              index={index}
            />
          ))
        )}
      </div>

      {/* 详情页 */}
      <AnimatePresence>
        {selectedFood && (
          <FoodDetailPage
            food={selectedFood}
            isFavorite={favorites.has(selectedFood.id)}
            onToggleFavorite={() => toggleFavorite(selectedFood.id)}
            onBack={closeDetail}
            currentIndex={selectedIndex}
            totalCount={foods.length}
            onPrev={goToPrev}
            onNext={goToNext}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
