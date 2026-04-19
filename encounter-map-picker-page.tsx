"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "motion/react";
import { ChevronLeft, Search, MapPin, Navigation, X } from "lucide-react";

// ============ 类型定义 ============

interface Location {
  lat: number;
  lng: number;
  address: string;
  street?: string;
  distance?: number;
}

interface SearchResult {
  id: string;
  name: string;
  address: string;
  distance: number;
  lat: number;
  lng: number;
}

interface EncounterMapPickerPageProps {
  onBack?: () => void;
  onConfirm?: (location: Location) => void;
  initialLocation?: Location;
}

// ============ 模拟数据 ============

const MOCK_SEARCH_RESULTS: SearchResult[] = [
  {
    id: "1",
    name: "科苑地铁站",
    address: "深圳市南山区科苑路",
    distance: 150,
    lat: 22.5431,
    lng: 114.0579,
  },
  {
    id: "2",
    name: "凯德广场",
    address: "深圳市南山区南海大道",
    distance: 300,
    lat: 22.5425,
    lng: 114.0585,
  },
  {
    id: "3",
    name: "瑞幸咖啡",
    address: "深圳市南山区科苑路凯德广场1层",
    distance: 320,
    lat: 22.5428,
    lng: 114.0582,
  },
  {
    id: "4",
    name: "星巴克",
    address: "深圳市南山区科苑路凯德广场2层",
    distance: 350,
    lat: 22.5426,
    lng: 114.0583,
  },
  {
    id: "5",
    name: "腾讯大厦",
    address: "深圳市南山区深南大道",
    distance: 800,
    lat: 22.54,
    lng: 114.06,
  },
];

const DEFAULT_LOCATION: Location = {
  lat: 22.5431,
  lng: 114.0579,
  address: "科苑地铁站",
  street: "粤海街道 · 距您约150米",
};

// ============ 辅助函数 ============

function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${meters}米`;
  }
  return `${(meters / 1000).toFixed(1)}公里`;
}

// ============ 组件 ============

export default function EncounterMapPickerPage({
  onBack,
  onConfirm,
  initialLocation = DEFAULT_LOCATION,
}: EncounterMapPickerPageProps) {
  // ========== 状态 ==========
  const [selectedLocation, setSelectedLocation] = useState<Location>(initialLocation);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchPanel, setShowSearchPanel] = useState(false);

  // ========== 搜索功能 ==========
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      setIsSearching(true);
      // 模拟搜索延迟
      setTimeout(() => {
        const results = MOCK_SEARCH_RESULTS.filter(
          (item) =>
            item.name.toLowerCase().includes(query.toLowerCase()) ||
            item.address.toLowerCase().includes(query.toLowerCase())
        );
        setSearchResults(results);
        setIsSearching(false);
      }, 300);
    } else {
      setSearchResults([]);
    }
  }, []);

  const handleSelectResult = (result: SearchResult) => {
    setSelectedLocation({
      lat: result.lat,
      lng: result.lng,
      address: result.name,
      street: result.address,
      distance: result.distance,
    });
    setShowSearchPanel(false);
    setSearchQuery("");
    setSearchResults([]);
  };

  // ========== 确认位置 ==========
  const handleConfirm = () => {
    onConfirm?.(selectedLocation);
  };

  // ========== 回到当前位置 ==========
  const handleGoToCurrentLocation = () => {
    setSelectedLocation(DEFAULT_LOCATION);
  };

  return (
    <div className="relative w-full h-screen bg-[#1E1B38] text-white overflow-hidden">
      {/* ========== 地图区域（模拟） ========== */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#2B2455] to-[#1E1B38]">
        {/* 地图网格背景 */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
          }}
        />
        
        {/* 地图道路模拟 */}
        <svg className="absolute inset-0 w-full h-full opacity-20">
          <line x1="0" y1="30%" x2="100%" y2="30%" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
          <line x1="0" y1="70%" x2="100%" y2="70%" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
          <line x1="30%" y1="0" x2="30%" y2="100%" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
          <line x1="70%" y1="0" x2="70%" y2="100%" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
        </svg>

        {/* 范围圈 */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="w-[300px] h-[300px] rounded-full border border-[#FF6B9D]/30 bg-[#FF6B9D]/5" />
        </div>

        {/* 中心十字准星 */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
          <div className="relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-3 bg-[#FF6B9D]" />
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0.5 h-3 bg-[#FF6B9D]" />
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-3 h-0.5 bg-[#FF6B9D]" />
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-0.5 bg-[#FF6B9D]" />
            </div>
            <div className="w-3 h-3 rounded-full bg-[#FF6B9D]" />
          </div>
        </div>

        {/* 当前位置标记 */}
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 20 }}
        >
          <div className="relative">
            <div className="w-8 h-8 rounded-full bg-[#FF6B9D] flex items-center justify-center shadow-lg shadow-[#FF6B9D]/30">
              <MapPin size={18} className="text-white" fill="white" />
            </div>
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-[#FF6B9D]" />
          </div>
        </motion.div>
      </div>

      {/* ========== 顶部搜索栏 ========== */}
      <motion.div
        className="absolute top-0 left-0 right-0 z-20 px-4 pt-12 pb-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 backdrop-blur-sm"
          >
            <ChevronLeft size={24} className="text-white" />
          </button>
          <div className="flex-1 relative">
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 backdrop-blur-sm">
              <Search size={18} className="text-white/50" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                onFocus={() => setShowSearchPanel(true)}
                placeholder="搜索地址"
                className="flex-1 bg-transparent text-white placeholder-white/40 outline-none text-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSearchResults([]);
                  }}
                  className="text-white/40"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ========== 搜索结果面板 ========== */}
      {showSearchPanel && (searchQuery || searchResults.length > 0) && (
        <motion.div
          className="absolute top-24 left-4 right-4 z-20 max-h-[300px] overflow-y-auto rounded-2xl bg-[#1E1B38]/95 backdrop-blur-lg border border-white/10"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
        >
          {isSearching ? (
            <div className="p-4 text-center text-white/40 text-sm">搜索中...</div>
          ) : searchResults.length > 0 ? (
            <div className="py-2">
              {searchResults.map((result) => (
                <button
                  key={result.id}
                  onClick={() => handleSelectResult(result)}
                  className="w-full px-4 py-3 flex items-start gap-3 hover:bg-white/5 transition-colors text-left"
                >
                  <MapPin size={18} className="text-[#FF6B9D] mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-medium text-sm">{result.name}</div>
                    <div className="text-white/40 text-xs mt-0.5">{result.address}</div>
                  </div>
                  <span className="text-white/30 text-xs flex-shrink-0">
                    {formatDistance(result.distance)}
                  </span>
                </button>
              ))}
            </div>
          ) : searchQuery ? (
            <div className="p-4 text-center text-white/40 text-sm">未找到相关地址</div>
          ) : null}
        </motion.div>
      )}

      {/* ========== 右下角定位按钮 ========== */}
      <motion.button
        className="absolute bottom-40 right-4 z-20 w-12 h-12 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center shadow-lg"
        onClick={handleGoToCurrentLocation}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3 }}
      >
        <Navigation size={22} className="text-white" />
      </motion.button>

      {/* ========== 底部确认区 ========== */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 z-30 px-4 pb-8 pt-6"
        style={{
          background: "linear-gradient(to top, rgba(30, 27, 56, 0.98) 0%, rgba(30, 27, 56, 0.9) 60%, transparent 100%)",
        }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        {/* 位置信息卡片 */}
        <div className="mb-4 p-4 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-[#FF6B9D]/20 flex items-center justify-center flex-shrink-0">
              <MapPin size={20} className="text-[#FF6B9D]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-white font-medium text-base truncate">
                {selectedLocation.address}
              </div>
              <div className="text-white/40 text-sm mt-0.5">
                {selectedLocation.street || "粤海街道"}
                {selectedLocation.distance && ` · 距您约${formatDistance(selectedLocation.distance)}`}
              </div>
            </div>
          </div>
        </div>

        {/* 确认按钮 */}
        <motion.button
          onClick={handleConfirm}
          className="w-full py-4 rounded-xl font-medium text-base text-white"
          style={{
            background: "linear-gradient(135deg, #FF6B9D 0%, #F1A7C5 100%)",
          }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          确认位置
        </motion.button>
      </motion.div>
    </div>
  );
}
