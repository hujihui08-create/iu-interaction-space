"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, Heart, MapPin, Clock } from "lucide-react";
import { entertainmentRecommendations, shuffleArray, EntertainmentRecommendation } from "./worry-crusher-data";

interface WorryCrusherEntertainmentPageProps {
  onBack: () => void;
}

function EntertainmentCard({
  item,
  isFavorite,
  onToggleFavorite,
  onClick,
  index,
}: {
  item: EntertainmentRecommendation;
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
      <div className="relative aspect-video">
        <img src={item.cover} alt={item.name} className="w-full h-full object-cover" />
        <motion.button
          className="absolute top-3 right-3 w-10 h-10 rounded-full bg-black/20 backdrop-blur-sm flex items-center justify-center"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          whileTap={{ scale: 0.9 }}
        >
          <motion.div animate={isFavorite ? { scale: [1, 1.3, 1] } : { scale: 1 }} transition={{ duration: 0.3 }}>
            <Heart className={`w-5 h-5 ${isFavorite ? "fill-[#F1A7C5] text-[#F1A7C5]" : "text-white"}`} />
          </motion.div>
        </motion.button>
      </div>
      <div className="p-4">
        <h3 className="text-lg font-bold text-[#1A1033] mb-2">{item.name}</h3>
        <div className="flex flex-wrap gap-2 mb-3">
          {item.tags.map((tag) => (
            <span key={tag} className="px-2 py-1 text-xs rounded-full bg-[#A3D9E8]/20 text-[#A3D9E8]">
              {tag}
            </span>
          ))}
        </div>
        <p className="text-sm text-[#1A1033]/60">{item.reason}</p>
      </div>
    </motion.div>
  );
}

function EntertainmentDetailPage({
  item,
  isFavorite,
  onToggleFavorite,
  onBack,
  currentIndex,
  totalCount,
  onPrev,
  onNext,
}: {
  item: EntertainmentRecommendation;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onBack: () => void;
  currentIndex: number;
  totalCount: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  const images = item.images || [item.cover];
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  return (
    <motion.div
      className="fixed inset-0 bg-white z-50 flex flex-col"
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <button className="flex items-center gap-1 text-[#1A1033]" onClick={onBack}>
          <ChevronLeft className="w-5 h-5" />
          <span className="text-sm">返回推荐列表</span>
        </button>
        <span className="text-sm text-[#1A1033]/60">{currentIndex + 1}/{totalCount}</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="relative aspect-video">
          <motion.img
            key={currentImageIndex}
            src={images[currentImageIndex]}
            alt={item.name}
            className="w-full h-full object-cover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          />
          {images.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {images.map((_, index) => (
                <button
                  key={index}
                  className={`w-2 h-2 rounded-full transition-colors ${index === currentImageIndex ? "bg-white" : "bg-white/50"}`}
                  onClick={() => setCurrentImageIndex(index)}
                />
              ))}
            </div>
          )}
        </div>

        <div className="p-4">
          <h1 className="text-xl font-bold text-[#1A1033] mb-2">{item.name}</h1>
          <div className="flex flex-wrap gap-2 mb-4">
            {item.tags.map((tag) => (
              <span key={tag} className="px-2 py-1 text-xs rounded-full bg-[#A3D9E8]/20 text-[#A3D9E8]">
                {tag}
              </span>
            ))}
          </div>

          {item.address && (
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl mb-3">
              <MapPin className="w-4 h-4 text-[#A3D9E8]" />
              <span className="text-sm text-[#1A1033]">{item.address}</span>
              {item.distance && <span className="text-sm text-[#1A1033]/60 ml-auto">{item.distance}</span>}
            </div>
          )}

          {item.hours && (
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl mb-3">
              <Clock className="w-4 h-4 text-[#A3D9E8]" />
              <span className="text-sm text-[#1A1033]">营业时间：{item.hours}</span>
            </div>
          )}

          {item.price && (
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl mb-4">
              <span className="text-sm text-[#1A1033]">价格：{item.price}</span>
            </div>
          )}

          <div className="mb-4">
            <h3 className="text-base font-medium text-[#1A1033] mb-2">推荐理由</h3>
            <p className="text-sm text-[#1A1033]/60 leading-relaxed">{item.reason}</p>
          </div>

          {item.description && (
            <div className="mb-20">
              <h3 className="text-base font-medium text-[#1A1033] mb-2">详细介绍</h3>
              <p className="text-sm text-[#1A1033]/60 leading-relaxed">{item.description}</p>
            </div>
          )}
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100">
        <div className="flex gap-3">
          <motion.button
            className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 border ${isFavorite ? "border-[#F1A7C5] bg-[#F1A7C5]/10" : "border-gray-200"}`}
            onClick={onToggleFavorite}
            whileTap={{ scale: 0.98 }}
          >
            <Heart className={`w-5 h-5 ${isFavorite ? "fill-[#F1A7C5] text-[#F1A7C5]" : "text-[#1A1033]"}`} />
            <span className={isFavorite ? "text-[#F1A7C5]" : "text-[#1A1033]"}>{isFavorite ? "已收藏" : "收藏"}</span>
          </motion.button>
          <motion.button
            className="flex-[2] py-3 rounded-xl bg-gradient-to-r from-[#A3D9E8] to-[#B39EEB] text-white font-medium"
            whileTap={{ scale: 0.98 }}
          >
            立即预约
          </motion.button>
        </div>
        <div className="flex justify-between mt-4">
          <button className="flex items-center gap-1 text-[#1A1033]/60" onClick={onPrev}>
            <ChevronLeft className="w-4 h-4" />
            <span className="text-sm">上一个</span>
          </button>
          <button className="flex items-center gap-1 text-[#1A1033]/60" onClick={onNext}>
            <span className="text-sm">下一个</span>
            <ChevronLeft className="w-4 h-4 rotate-180" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default function WorryCrusherEntertainmentPage({ onBack }: WorryCrusherEntertainmentPageProps) {
  const [items, setItems] = useState<EntertainmentRecommendation[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [selectedItem, setSelectedItem] = useState<EntertainmentRecommendation | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    setItems(shuffleArray(entertainmentRecommendations));
    const savedFavorites = localStorage.getItem("worry-crusher-entertainment-favorites");
    if (savedFavorites) setFavorites(new Set(JSON.parse(savedFavorites)));
  }, []);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(id)) newFavorites.delete(id);
      else newFavorites.add(id);
      localStorage.setItem("worry-crusher-entertainment-favorites", JSON.stringify([...newFavorites]));
      return newFavorites;
    });
  };

  const openDetail = (item: EntertainmentRecommendation, index: number) => {
    setSelectedItem(item);
    setSelectedIndex(index);
  };

  const closeDetail = () => setSelectedItem(null);

  const goToPrev = () => {
    const newIndex = selectedIndex === 0 ? items.length - 1 : selectedIndex - 1;
    setSelectedIndex(newIndex);
    setSelectedItem(items[newIndex]);
  };

  const goToNext = () => {
    const newIndex = selectedIndex === items.length - 1 ? 0 : selectedIndex + 1;
    setSelectedIndex(newIndex);
    setSelectedItem(items[newIndex]);
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-[#FFF8E7] to-[#FFE4B5] z-50 flex flex-col">
      <div className="flex items-center px-4 py-3">
        <button className="flex items-center gap-1 text-[#1A1033]" onClick={onBack}>
          <ChevronLeft className="w-5 h-5" />
          <span className="text-base font-medium">好玩的</span>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full">
            <p className="text-[#1A1033]/60 text-center">暂无娱乐推荐，怪兽正在为你寻找~</p>
          </div>
        ) : (
          items.map((item, index) => (
            <EntertainmentCard
              key={item.id}
              item={item}
              isFavorite={favorites.has(item.id)}
              onToggleFavorite={() => toggleFavorite(item.id)}
              onClick={() => openDetail(item, index)}
              index={index}
            />
          ))
        )}
      </div>
      <AnimatePresence>
        {selectedItem && (
          <EntertainmentDetailPage
            item={selectedItem}
            isFavorite={favorites.has(selectedItem.id)}
            onToggleFavorite={() => toggleFavorite(selectedItem.id)}
            onBack={closeDetail}
            currentIndex={selectedIndex}
            totalCount={items.length}
            onPrev={goToPrev}
            onNext={goToNext}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
