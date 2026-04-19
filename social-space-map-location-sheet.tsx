'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Search, Navigation, X, Star, Building2, Coffee, ShoppingBag, Landmark } from 'lucide-react';
import {
  SOCIAL_SPACE_POI_LIST,
  DEFAULT_MAP_CENTER,
  type SocialSpacePoiItem,
} from './social-space-poi-data';

/** 默认快捷位置选项 */
const DEFAULT_LOCATION_PRESETS: {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  icon: React.ReactNode;
  category: 'popular' | 'shopping' | 'dining' | 'landmark';
}[] = [
  {
    id: 'preset-1',
    name: '大唐不夜城',
    address: '西安市雁塔区慈恩路',
    lat: 34.2195,
    lng: 108.9648,
    icon: <Star size={14} />,
    category: 'popular',
  },
  {
    id: 'preset-2',
    name: '钟楼',
    address: '西安市碑林区东西南北四条大街交会处',
    lat: 34.261,
    lng: 108.942,
    icon: <Landmark size={14} />,
    category: 'landmark',
  },
  {
    id: 'preset-3',
    name: '小寨赛格国际',
    address: '西安市雁塔区长安中路',
    lat: 34.225,
    lng: 108.948,
    icon: <ShoppingBag size={14} />,
    category: 'shopping',
  },
  {
    id: 'preset-4',
    name: '回民街',
    address: '西安市莲湖区北院门',
    lat: 34.265,
    lng: 108.945,
    icon: <Coffee size={14} />,
    category: 'dining',
  },
  {
    id: 'preset-5',
    name: '大雁塔',
    address: '西安市雁塔区雁塔路',
    lat: 34.22,
    lng: 108.968,
    icon: <Landmark size={14} />,
    category: 'landmark',
  },
  {
    id: 'preset-6',
    name: '曲江池遗址公园',
    address: '西安市雁塔区曲江池西路',
    lat: 34.21,
    lng: 108.97,
    icon: <Building2 size={14} />,
    category: 'popular',
  },
];

export type MapLocationResult = {
  address: string;
  latitude: number;
  longitude: number;
};

function formatPoiDistance(m?: number) {
  if (m == null) return '';
  if (m < 1000) return `${m}米`;
  return `${(m / 1000).toFixed(1)}公里`;
}

interface SocialSpaceMapLocationSheetProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (result: MapLocationResult) => void;
  /** 已有表单坐标/地址时用于初始化 */
  initialLatitude?: number;
  initialLongitude?: number;
  initialAddress?: string;
}

/**
 * 地图选点 + POI 搜索 + 定位（与搭搭发布页交互一致）
 */
export default function SocialSpaceMapLocationSheet({
  open,
  onClose,
  onConfirm,
  initialLatitude,
  initialLongitude,
  initialAddress,
}: SocialSpaceMapLocationSheetProps) {
  const [pickerLat, setPickerLat] = useState(DEFAULT_MAP_CENTER.lat);
  const [pickerLng, setPickerLng] = useState(DEFAULT_MAP_CENTER.lng);
  const [pickerTitle, setPickerTitle] = useState('');
  const [pickerSubtitle, setPickerSubtitle] = useState('');
  const [addrSearchQuery, setAddrSearchQuery] = useState('');
  const [addrSearchResults, setAddrSearchResults] = useState<SocialSpacePoiItem[]>(
    []
  );
  const [addrSearching, setAddrSearching] = useState(false);
  const [addrLocating, setAddrLocating] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (
      initialLatitude != null &&
      initialLongitude != null &&
      initialAddress
    ) {
      setPickerLat(initialLatitude);
      setPickerLng(initialLongitude);
      const seg = initialAddress.split(' · ');
      setPickerTitle(seg[0] || '');
      setPickerSubtitle(seg[1] || '');
    } else {
      setPickerLat(DEFAULT_MAP_CENTER.lat);
      setPickerLng(DEFAULT_MAP_CENTER.lng);
      setPickerTitle('');
      setPickerSubtitle('搜索或在地图上点击选点');
    }
    setAddrSearchQuery('');
    setAddrSearchResults([]);
  }, [open, initialLatitude, initialLongitude, initialAddress]);

  const runAddressSearch = (q: string) => {
    setAddrSearchQuery(q);
    if (!q.trim()) {
      setAddrSearchResults([]);
      return;
    }
    setAddrSearching(true);
    window.setTimeout(() => {
      const qq = q.trim().toLowerCase();
      const r = SOCIAL_SPACE_POI_LIST.filter(
        (i) =>
          i.name.toLowerCase().includes(qq) ||
          i.address.toLowerCase().includes(qq)
      );
      setAddrSearchResults(r);
      setAddrSearching(false);
    }, 280);
  };

  const selectAddressSearchItem = (item: SocialSpacePoiItem) => {
    setPickerLat(item.lat);
    setPickerLng(item.lng);
    setPickerTitle(item.name);
    setPickerSubtitle(
      item.distance != null
        ? `${item.address} · 约${formatPoiDistance(item.distance)}`
        : item.address
    );
    setAddrSearchQuery('');
    setAddrSearchResults([]);
  };

  const handleMapAreaClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const scale = 0.000018;
    const dLat = (cy - y) * scale;
    const dLng = (x - cx) * scale;
    setPickerLat((lat) => lat + dLat);
    setPickerLng((lng) => lng + dLng);
    setPickerTitle('地图选点');
    setPickerSubtitle('点击地图微调锚点位置');
  };

  const handleUseCurrentLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setPickerLat(DEFAULT_MAP_CENTER.lat);
      setPickerLng(DEFAULT_MAP_CENTER.lng);
      setPickerTitle('当前环境不支持定位');
      setPickerSubtitle('已使用默认区域，请搜索或点选地图');
      return;
    }
    setAddrLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPickerLat(pos.coords.latitude);
        setPickerLng(pos.coords.longitude);
        setPickerTitle('当前定位');
        setPickerSubtitle(
          `精度约 ${Math.round(pos.coords.accuracy ?? 0)} 米 · 可再拖动地图微调`
        );
        setAddrLocating(false);
      },
      () => {
        setPickerLat(DEFAULT_MAP_CENTER.lat);
        setPickerLng(DEFAULT_MAP_CENTER.lng);
        setPickerTitle('定位未授权或失败');
        setPickerSubtitle('已使用默认区域，请搜索或在地图上选点');
        setAddrLocating(false);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  };

  const confirm = () => {
    const line = [pickerTitle, pickerSubtitle].filter(Boolean).join(' · ');
    onConfirm({
      address: line || '地图选点',
      latitude: pickerLat,
      longitude: pickerLng,
    });
    onClose();
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="map-loc-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] bg-black/55 backdrop-blur-[2px]"
            onClick={onClose}
          />
          <motion.div
            key="map-loc-sheet"
            initial={{ opacity: 0, y: 56 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 56 }}
            transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
            className="fixed bottom-0 left-0 right-0 z-[110] mx-auto flex max-h-[88vh] max-w-[430px] flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#252142] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3">
              <button
                type="button"
                onClick={onClose}
                className="text-sm text-white/60 hover:text-white"
              >
                取消
              </button>
              <span className="text-sm font-semibold text-white">地图选点</span>
              <button
                type="button"
                onClick={confirm}
                className="text-sm font-semibold text-[#D4BAF5]"
              >
                完成
              </button>
            </div>

            <div className="shrink-0 px-4 pt-2 pb-2">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 z-[1] -translate-y-1/2 text-white/35"
                  size={18}
                />
                <input
                  type="text"
                  value={addrSearchQuery}
                  onChange={(e) => runAddressSearch(e.target.value)}
                  placeholder="搜索地点、商圈、地标"
                  className="w-full rounded-2xl border border-white/12 bg-[#1a1730] py-2.5 pl-10 pr-9 text-sm text-white placeholder:text-white/35 outline-none focus:border-[#B39EEB]/45"
                />
                {addrSearchQuery ? (
                  <button
                    type="button"
                    onClick={() => {
                      setAddrSearchQuery('');
                      setAddrSearchResults([]);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/40 hover:bg-white/10 hover:text-white"
                    aria-label="清除"
                  >
                    <X size={16} />
                  </button>
                ) : null}
              </div>

              {/* 默认位置快捷选项 */}
              {!addrSearchQuery.trim() && (
                <div className="mt-3">
                  <div className="flex items-center gap-1.5 mb-2">
                    <Star size={12} className="text-[#B39EEB]" />
                    <span className="text-xs text-white/50">热门地点</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {DEFAULT_LOCATION_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setPickerLat(preset.lat);
                          setPickerLng(preset.lng);
                          setPickerTitle(preset.name);
                          setPickerSubtitle(preset.address);
                        }}
                        className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs text-white/80 hover:bg-white/10 hover:border-[#B39EEB]/30 transition-colors"
                      >
                        <span className="text-[#B39EEB]">{preset.icon}</span>
                        {preset.name}
                      </button>
                    ))}
                  </div>

                  {/* 当前位置按钮 */}
                  <motion.button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    disabled={addrLocating}
                    whileTap={{ scale: 0.98 }}
                    className="w-full mt-3 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#B39EEB]/20 to-[#F1A7C5]/20 border border-[#B39EEB]/30 text-sm font-medium text-white/90 hover:from-[#B39EEB]/30 hover:to-[#F1A7C5]/30 transition-all disabled:opacity-50"
                  >
                    <Navigation size={16} className={addrLocating ? 'animate-pulse' : ''} />
                    {addrLocating ? '定位中...' : '使用当前位置'}
                  </motion.button>

                  {/* 附近地点列表 */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5">
                        <MapPin size={12} className="text-[#F1A7C5]" />
                        <span className="text-xs text-white/50">附近地点</span>
                      </div>
                      <span className="text-[10px] text-white/30">{SOCIAL_SPACE_POI_LIST.length} 个地点</span>
                    </div>
                    <div className="max-h-40 overflow-y-auto rounded-xl border border-white/10 bg-[#1e1b38]/50">
                      {SOCIAL_SPACE_POI_LIST.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => selectAddressSearchItem(item)}
                          className="flex w-full items-start gap-2 border-b border-white/5 px-3 py-2.5 text-left last:border-0 hover:bg-white/5 transition-colors"
                        >
                          <MapPin size={16} className="mt-0.5 shrink-0 text-[#F1A7C5]" />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium text-white">{item.name}</div>
                            <div className="truncate text-xs text-white/45">
                              {item.address}
                              {item.distance != null ? ` · 约${formatPoiDistance(item.distance)}` : ''}
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {addrSearchQuery.trim() ? (
                <div className="mt-2 max-h-36 overflow-y-auto rounded-xl border border-white/10 bg-[#1e1b38]">
                  {addrSearching ? (
                    <div className="px-4 py-3 text-center text-xs text-white/40">
                      搜索中…
                    </div>
                  ) : addrSearchResults.length > 0 ? (
                    addrSearchResults.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => selectAddressSearchItem(item)}
                        className="flex w-full items-start gap-2 border-b border-white/5 px-3 py-2.5 text-left last:border-0 hover:bg-white/5"
                      >
                        <MapPin
                          size={16}
                          className="mt-0.5 shrink-0 text-[#F1A7C5]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-white">
                            {item.name}
                          </div>
                          <div className="truncate text-xs text-white/45">
                            {item.address}
                            {item.distance != null
                              ? ` · ${formatPoiDistance(item.distance)}`
                              : ''}
                          </div>
                        </div>
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-3 text-center text-xs text-white/40">
                      未找到相关地点，试试地图点击
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            <div
              role="presentation"
              onClick={handleMapAreaClick}
              className="relative mx-4 min-h-[240px] flex-1 cursor-crosshair overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#2d2650] to-[#1a1730]"
            >
              {/* 网格背景 */}
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.12]"
                style={{
                  backgroundImage: `
                    linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)
                  `,
                  backgroundSize: '44px 44px',
                }}
              />
              
              {/* 坐标网格线 */}
              <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-25" aria-hidden>
                <line x1="0" y1="33%" x2="100%" y2="33%" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
                <line x1="0" y1="66%" x2="100%" y2="66%" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
                <line x1="33%" y1="0" x2="33%" y2="100%" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
                <line x1="66%" y1="0" x2="66%" y2="100%" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
              </svg>

              {/* 范围圆圈 */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-48 w-48 rounded-full border border-[#B39EEB]/25 bg-[#B39EEB]/5" />
              </div>

              {/* POI 标记点 */}
              {DEFAULT_LOCATION_PRESETS.map((poi, index) => {
                // 根据经纬度计算相对位置（简化模拟）
                const centerLat = DEFAULT_MAP_CENTER.lat;
                const centerLng = DEFAULT_MAP_CENTER.lng;
                const latDiff = (poi.lat - centerLat) * 8000; // 缩放因子
                const lngDiff = (poi.lng - centerLng) * 8000;
                const left = `calc(50% + ${lngDiff}px)`;
                const top = `calc(50% - ${latDiff}px)`;
                
                return (
                  <motion.button
                    key={poi.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPickerLat(poi.lat);
                      setPickerLng(poi.lng);
                      setPickerTitle(poi.name);
                      setPickerSubtitle(poi.address);
                    }}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="absolute z-[1] -translate-x-1/2 -translate-y-1/2 group"
                    style={{ left, top }}
                  >
                    <div className="relative">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#F1A7C5] to-[#B39EEB] shadow-lg shadow-[#F1A7C5]/30 group-hover:scale-110 transition-transform">
                        <MapPin size={14} className="text-white" fill="white" />
                      </div>
                      <div className="absolute -bottom-1 left-1/2 h-0 w-0 -translate-x-1/2 border-l-[5px] border-r-[5px] border-t-[7px] border-l-transparent border-r-transparent border-t-[#F1A7C5]" />
                      {/* 地点名称标签 */}
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded bg-black/60 text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity">
                        {poi.name}
                      </div>
                    </div>
                  </motion.button>
                );
              })}

              {/* 中心选中标记 */}
              <div className="pointer-events-none absolute left-1/2 top-1/2 z-[2] -translate-x-1/2 -translate-y-1/2">
                <div className="relative">
                  <motion.div 
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] shadow-xl shadow-[#B39EEB]/40"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <MapPin size={24} className="text-white" fill="white" />
                  </motion.div>
                  <div className="absolute -bottom-1 left-1/2 h-0 w-0 -translate-x-1/2 border-l-[8px] border-r-[8px] border-t-[10px] border-l-transparent border-r-transparent border-t-[#F1A7C5]" />
                  {/* 脉冲效果 */}
                  <div className="absolute inset-0 rounded-full bg-[#B39EEB]/30 animate-ping" />
                </div>
              </div>

              {/* 坐标显示 */}
              <p className="pointer-events-none absolute bottom-2 left-0 right-0 text-center text-[10px] text-white/35">
                点击地图移动锚点 · {pickerLat.toFixed(4)}, {pickerLng.toFixed(4)}
              </p>

              {/* 定位按钮 */}
              <motion.button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleUseCurrentLocation();
                }}
                disabled={addrLocating}
                className="absolute bottom-4 right-3 z-[3] flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#1a1730]/90 text-white shadow-lg backdrop-blur-sm disabled:opacity-50 hover:bg-[#1a1730] transition-colors"
                whileTap={{ scale: 0.94 }}
                title="使用当前位置"
              >
                <Navigation size={18} className={addrLocating ? 'animate-pulse' : ''} />
              </motion.button>

              {/* 重置到默认位置按钮 */}
              <motion.button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPickerLat(DEFAULT_MAP_CENTER.lat);
                  setPickerLng(DEFAULT_MAP_CENTER.lng);
                  setPickerTitle('');
                  setPickerSubtitle('搜索或在地图上点击选点');
                }}
                className="absolute bottom-4 left-3 z-[3] flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#1a1730]/90 text-white shadow-lg backdrop-blur-sm hover:bg-[#1a1730] transition-colors"
                whileTap={{ scale: 0.94 }}
                title="重置到默认位置"
              >
                <MapPin size={18} />
              </motion.button>
            </div>

            <div className="shrink-0 space-y-3 px-4 pb-6 pt-3">
              <div className="rounded-2xl border border-white/10 bg-[#1a1730]/90 px-3 py-3">
                <div className="text-[10px] font-medium uppercase tracking-wide text-white/40">
                  选中位置
                </div>
                <div className="mt-1 line-clamp-2 text-sm font-medium text-white">
                  {pickerTitle || '尚未选点'}
                </div>
                {pickerSubtitle ? (
                  <div className="mt-0.5 line-clamp-2 text-xs text-white/50">
                    {pickerSubtitle}
                  </div>
                ) : null}
              </div>
              <button
                type="button"
                onClick={confirm}
                className="w-full rounded-2xl bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#B39EEB]/20"
              >
                确认选点
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}
