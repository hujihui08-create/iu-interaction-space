"use client";

import { useState, useRef, useCallback, useMemo } from "react";
import { motion, AnimatePresence, useMotionValue, useTransform } from "motion/react";
import {
  ChevronLeft,
  MapPin,
  Plus,
  Search,
  Navigation,
  Heart,
  Users,
  Calendar,
  Clock,
  X,
} from "lucide-react";
import {
  FilterType,
  ViewMode,
  DadaStatus,
  ActivityStatus,
  MapMarker,
} from "./types/social-space";
import { ROUTES } from "./navigation-context";
import { getAvatarUrl } from "./avatar-data";
import SocialSpaceListView, {
  type SocialSpaceListItem,
} from "./social-space-list-view";

// ============ 组件属性接口 ============

interface SocialSpaceMapPageProps {
  onBack?: () => void;
  onNavigate?: (path: string) => void;
  onPublishDada?: () => void;
  onPublishActivity?: () => void;
  onCheckIn?: () => void;
  onViewDetail?: (type: "dada" | "activity" | "encounter", id: string) => void;
}

// ============ 类型扩展 ============

interface ExtendedMapMarker extends MapMarker {
  participantCount?: number;
  maxParticipants?: number;
  time?: Date;
  address?: string;
  userName?: string;
  userAvatar?: string;
  content?: string;
  photos?: string[];
  checkInTime?: Date;
}

// ============ 动画配置常量 ============

const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };
const SPRING_SOFT = { type: "spring" as const, stiffness: 300, damping: 30 };

// ============ Tab 配置 ============

const FILTER_TABS: { key: FilterType; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "dada", label: "搭搭" },
  { key: "activity", label: "活动" },
  { key: "encounter", label: "迹遇" },
];

// ============ 模拟数据 ============

const MOCK_MARKERS: ExtendedMapMarker[] = [
  // 搭搭标记点（西安市）
  {
    id: "dada-001",
    type: "dada",
    latitude: 34.256,
    longitude: 108.947,
    title: "周末一起看电影",
    coverImage:
      "./assets/local-images/img_aeac1253132216923005.jpg",
    status: DadaStatus.RECRUITING,
    participantCount: 1,
    maxParticipants: 2,
    time: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    address: "碑林区钟楼开元商城",
  },
  {
    id: "dada-002",
    type: "dada",
    latitude: 34.265,
    longitude: 108.963,
    title: "寻找饭搭子",
    status: DadaStatus.RECRUITING,
    participantCount: 0,
    maxParticipants: 2,
    time: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
    address: "新城区民乐园万达广场",
  },
  // 活动标记点
  {
    id: "activity-001",
    type: "activity",
    latitude: 34.236,
    longitude: 108.998,
    title: "周末户外徒步活动",
    coverImage:
      "./assets/local-images/cover-default.jpg",
    status: ActivityStatus.RECRUITING,
    participantCount: 8,
    maxParticipants: 15,
    time: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    address: "灞桥区浐灞国家湿地公园",
  },
  {
    id: "activity-002",
    type: "activity",
    latitude: 34.218,
    longitude: 108.892,
    title: "桌游之夜",
    status: ActivityStatus.RECRUITING,
    participantCount: 5,
    maxParticipants: 10,
    time: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
    address: "长安区万科生活广场",
  },
  // 迹遇打卡标记点
  {
    id: "encounter-001",
    type: "encounter",
    latitude: 34.252,
    longitude: 108.973,
    title: "在这里遇到了美好",
    userName: "小星星",
    userAvatar: getAvatarUrl('user_star'),
    content: "今天天气真好，在大唐不夜城逛了好久，夜景太美了~",
    photos: [
      "./assets/local-images/img_6423cd122609ef3deed4.jpg",
      "./assets/local-images/img_5398dadcb0dd9d956ead.jpg",
      "./assets/local-images/img_fc48c80e1b4574065aea.jpg",
    ],
    checkInTime: new Date(Date.now() - 30 * 60 * 1000),
    address: "雁塔区大唐不夜城步行街",
  },
  {
    id: "encounter-002",
    type: "encounter",
    latitude: 34.278,
    longitude: 108.956,
    title: "傍晚的城墙",
    userName: "旅行者",
    userAvatar: getAvatarUrl('user_traveler'),
    content: "夕阳西下，在古城墙上骑行，微风拂面，这样的时刻值得记录。",
    photos: [
      "./assets/local-images/img_fc48c80e1b4574065aea.jpg",
    ],
    checkInTime: new Date(Date.now() - 120 * 60 * 1000),
    address: "莲湖区永宁门城墙景区",
  },
];

// ============ 辅助函数 ============

function formatTime(date: Date): string {
  const now = new Date();
  const diff = date.getTime() - now.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) return "今天";
  if (days === 1) return "明天";
  if (days === 2) return "后天";

  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hour = date.getHours().toString().padStart(2, "0");
  const minute = date.getMinutes().toString().padStart(2, "0");

  return `${month}月${day}日 ${hour}:${minute}`;
}

function formatTimeAgo(date: Date): string {
  const minutes = Math.floor((Date.now() - date.getTime()) / (1000 * 60));
  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes}分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}小时前`;
  return `${Math.floor(hours / 24)}天前`;
}

function getStatusColor(
  status?: DadaStatus | ActivityStatus
): string {
  if (!status) return "text-gray-500 bg-gray-500/20";

  switch (status) {
    case DadaStatus.RECRUITING:
    case ActivityStatus.RECRUITING:
      return "text-green-400 bg-green-400/20";
    case DadaStatus.FULL:
    case ActivityStatus.FULL:
      return "text-orange-400 bg-orange-400/20";
    case DadaStatus.IN_PROGRESS:
    case ActivityStatus.IN_PROGRESS:
      return "text-blue-400 bg-blue-400/20";
    case DadaStatus.COMPLETED:
    case ActivityStatus.COMPLETED:
      return "text-gray-400 bg-gray-400/20";
    default:
      return "text-gray-500 bg-gray-500/20";
  }
}

function getStatusLabel(status?: DadaStatus | ActivityStatus): string {
  if (!status) return "未知";

  switch (status) {
    case DadaStatus.RECRUITING:
    case ActivityStatus.RECRUITING:
      return "报名中";
    case DadaStatus.FULL:
    case ActivityStatus.FULL:
      return "已满员";
    case DadaStatus.IN_PROGRESS:
    case ActivityStatus.IN_PROGRESS:
      return "进行中";
    case DadaStatus.COMPLETED:
    case ActivityStatus.COMPLETED:
      return "已完成";
    default:
      return "未知";
  }
}

// ============ 子组件：地图标记点 ============

interface MarkerProps {
  marker: ExtendedMapMarker;
  index: number;
  onClick: (marker: ExtendedMapMarker) => void;
}

function MapMarkerComponent({ marker, index, onClick }: MarkerProps) {
  // 将经纬度转为稳定百分比，避免 modulo 导致标记扎堆、视觉「错位」
  const hash = marker.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const positionX = 8 + (hash % 78);
  const positionY = 10 + ((hash >> 4) % 62);

  const handleClick = () => {
    onClick(marker);
  };

  if (marker.type === "dada") {
    return (
      <motion.button
        className="absolute z-10 flex flex-col items-center cursor-pointer"
        style={{ left: `${positionX}%`, top: `${positionY}%` }}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: index * 0.1, ...SPRING_SOFT }}
        onClick={handleClick}
        whileTap={{ scale: 0.9 }}
      >
        {/* 黄色气泡 */}
        <div className="relative w-11 h-11 rounded-full bg-[#FFC107] border-2 border-white shadow-lg overflow-hidden flex items-center justify-center min-w-[44px] min-h-[44px]">
          {marker.coverImage ? (
            <img
              src={marker.coverImage}
              alt={marker.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <Users size={18} className="text-white" />
          )}
          {/* 人数标识 */}
          {marker.participantCount !== undefined && marker.maxParticipants && (
            <span className="absolute bottom-0 right-0 text-[10px] font-bold text-white bg-black/50 px-1 rounded-tl">
              {marker.participantCount}/{marker.maxParticipants}人
            </span>
          )}
        </div>
        {/* 标题提示 */}
        <motion.span
          className="mt-1 text-xs text-white font-medium whitespace-nowrap bg-black/40 px-2 py-0.5 rounded"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: index * 0.1 + 0.2 }}
        >
          {marker.title.length > 6 ? marker.title.slice(0, 6) + "..." : marker.title}
        </motion.span>
      </motion.button>
    );
  }

  if (marker.type === "activity") {
    return (
      <motion.button
        className="absolute z-10 flex flex-col items-center cursor-pointer"
        style={{ left: `${positionX}%`, top: `${positionY}%` }}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: index * 0.1, ...SPRING_SOFT }}
        onClick={handleClick}
        whileTap={{ scale: 0.9 }}
      >
        {/* 翠绿气泡（与文档图例「活动」一致） */}
        <div className="relative w-11 h-11 rounded-full bg-emerald-500 border-2 border-white shadow-lg overflow-hidden flex items-center justify-center min-w-[44px] min-h-[44px]">
          {marker.coverImage ? (
            <img
              src={marker.coverImage}
              alt={marker.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-lg leading-none" aria-hidden>
              🏃
            </span>
          )}
          {marker.participantCount !== undefined && (
            <span className="absolute -top-1 -right-1 text-[10px] font-bold text-white bg-red-500 rounded-full w-5 h-5 flex items-center justify-center">
              {marker.participantCount > 9 ? "9+" : marker.participantCount}
            </span>
          )}
        </div>
        {/* 标题提示 */}
        <motion.span
          className="mt-1 text-xs text-white font-medium whitespace-nowrap bg-black/40 px-2 py-0.5 rounded"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: index * 0.1 + 0.2 }}
        >
          {marker.title.length > 6 ? marker.title.slice(0, 6) + "..." : marker.title}
        </motion.span>
      </motion.button>
    );
  }

  // 迹遇标记（粉色爱心）
  return (
    <motion.button
      className="absolute z-10 flex flex-col items-center cursor-pointer"
      style={{ left: `${positionX}%`, top: `${positionY}%` }}
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.1, ...SPRING_SOFT }}
      onClick={handleClick}
      whileTap={{ scale: 0.9 }}
    >
      {/* 粉色爱心 */}
      <div className="relative w-11 h-11 rounded-full bg-[#FF69B4] border-2 border-white shadow-lg flex items-center justify-center min-w-[44px] min-h-[44px]">
        <Heart size={18} className="text-white fill-white" />
      </div>
      {/* 昵称提示 */}
      <motion.span
        className="mt-1 text-xs text-white font-medium whitespace-nowrap bg-black/40 px-2 py-0.5 rounded"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: index * 0.1 + 0.2 }}
      >
        {marker.userName || "匿名"}
      </motion.span>
    </motion.button>
  );
}

// ============ 子组件：半屏详情卡片 ============

interface DetailCardProps {
  marker: ExtendedMapMarker | null;
  onClose: () => void;
  onViewDetail: (type: "dada" | "activity" | "encounter", id: string) => void;
}

function DetailCard({ marker, onClose, onViewDetail }: DetailCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const y = useMotionValue(0);
  const [isDragging, setIsDragging] = useState(false);

  // 监听拖拽位置来控制关闭
  const handleDragEnd = (_: unknown, info: { offset: { y: number }; velocity: { y: number } }) => {
    setIsDragging(false);
    // 向下拖拽超过20%或速度足够快时关闭
    if (info.offset.y > 100 || info.velocity.y > 500) {
      onClose();
    }
  };

  const handleClickCard = () => {
    if (marker) {
      onViewDetail(marker.type, marker.id);
    }
  };

  if (!marker) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-x-0 bottom-0 z-50 pointer-events-auto"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.2}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={handleDragEnd}
        style={{ y }}
      >
        {/* 遮罩层背景 */}
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* 卡片主体（深色主题，与全局社交空间一致） */}
        <motion.div
          ref={cardRef}
          className="absolute bottom-0 left-0 right-0 mx-auto max-w-[430px] rounded-t-2xl border border-white/10 bg-[#252142] shadow-[0_-8px_32px_rgba(0,0,0,0.45)]"
          style={{ height: "60vh", marginBottom: "max(8px, env(safe-area-inset-bottom))" }}
          onClick={handleClickCard}
        >
          {/* 上拉手势指示器 */}
          <div className="flex justify-center pt-3 pb-2">
            <div className="w-10 h-1 rounded-full bg-white/25" />
          </div>

          {/* 卡片内容区域 */}
          <div className="overflow-y-auto h-[calc(100%-28px)] pb-4">
            {(marker.type === "dada" || marker.type === "activity") && (
              <>
                {marker.coverImage ? (
                  <img
                    src={marker.coverImage}
                    alt={marker.title}
                    className="w-full object-cover"
                    style={{ height: "120px" }}
                  />
                ) : (
                  <div
                    className={`flex h-[120px] w-full items-center justify-center text-4xl ${
                      marker.type === "dada"
                        ? "bg-gradient-to-br from-amber-500/30 to-[#1E1B38]"
                        : "bg-gradient-to-br from-emerald-500/30 to-[#1E1B38]"
                    }`}
                  >
                    {marker.type === "dada" ? "🍽" : "🏃"}
                  </div>
                )}

                <div className="space-y-3 p-4">
                  <h3 className="text-base font-semibold text-white">
                    {marker.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-[#B39EEB]/35 bg-[#B39EEB]/15 px-2 py-1 text-xs font-medium text-[#D4BAF5]">
                      {marker.type === "dada" ? "搭搭" : "活动"}
                    </span>
                    {marker.status && (
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${getStatusColor(marker.status)}`}
                      >
                        {getStatusLabel(marker.status)}
                      </span>
                    )}
                  </div>

                  <div className="space-y-1.5 text-sm text-white/70">
                    {marker.time && (
                      <div className="flex items-center gap-2">
                        <Clock size={14} className="shrink-0 text-white/50" />
                        <span>{formatTime(marker.time)}</span>
                      </div>
                    )}
                    {marker.address && (
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="shrink-0 text-white/50" />
                        <span>{marker.address}</span>
                      </div>
                    )}
                  </div>

                  {marker.participantCount !== undefined &&
                    marker.maxParticipants && (
                      <div className="flex items-center gap-2 text-sm text-white/85">
                        <Users size={14} className="text-white/45" />
                        <span>
                          已报名 {marker.participantCount}/{marker.maxParticipants}人
                        </span>
                      </div>
                    )}

                  <p className="text-center text-xs text-white/40">
                    点击查看完整详情
                  </p>
                </div>
              </>
            )}

            {marker.type === "encounter" && (
              <div className="space-y-3 p-4">
                <div className="flex items-center gap-3">
                  {marker.userAvatar && (
                    <img
                      src={marker.userAvatar}
                      alt={marker.userName}
                      className="h-8 w-8 rounded-full object-cover"
                    />
                  )}
                  <span className="font-medium text-white">
                    {marker.userName || "匿名用户"}
                  </span>
                </div>

                {marker.checkInTime && (
                  <p className="text-xs text-white/45">
                    {formatTimeAgo(marker.checkInTime)} 打卡
                  </p>
                )}

                {marker.address && (
                  <div className="flex items-center gap-1.5 text-sm text-white/80">
                    <MapPin size={14} className="text-pink-400" />
                    <span>{marker.address}</span>
                  </div>
                )}

                {marker.content && (
                  <p className="line-clamp-2 text-sm text-white/85">
                    {marker.content}
                  </p>
                )}

                {marker.photos && marker.photos.length > 0 && (
                  <div className="flex gap-2 overflow-x-auto">
                    {marker.photos.slice(0, 3).map((photo, idx) => (
                      <img
                        key={idx}
                        src={photo}
                        alt={`照片${idx + 1}`}
                        className="h-20 w-20 shrink-0 rounded-lg object-cover"
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ============ 主组件 ============

export default function SocialSpaceMapPage({
  onBack,
  onNavigate,
  onPublishDada,
  onPublishActivity,
  onCheckIn,
  onViewDetail,
}: SocialSpaceMapPageProps) {
  // ============ 状态管理 ============
  const [activeTab, setActiveTab] = useState<FilterType>("all");
  const [selectedMarker, setSelectedMarker] =
    useState<ExtendedMapMarker | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("map");
  const [searchKeyword, setSearchKeyword] = useState("");
  const [distanceRange, setDistanceRange] = useState<number>(1); // 默认1km
  const [publishPickerOpen, setPublishPickerOpen] = useState(false);

  // ============ 处理函数 ============

  const openDadaPublish = useCallback(() => {
    setPublishPickerOpen(false);
    if (onPublishDada) {
      onPublishDada();
    } else if (onNavigate) {
      onNavigate(ROUTES.SOCIAL_SPACE_DADA_PUBLISH);
    }
  }, [onPublishDada, onNavigate]);

  const openActivityPublish = useCallback(() => {
    setPublishPickerOpen(false);
    if (onPublishActivity) {
      onPublishActivity();
    } else if (onNavigate) {
      onNavigate(ROUTES.SOCIAL_SPACE_ACTIVITY_PUBLISH);
    }
  }, [onPublishActivity, onNavigate]);

  const handleBack = useCallback(() => {
    if (onBack) {
      onBack();
    } else if (onNavigate) {
      onNavigate("back");
    }
  }, [onBack, onNavigate]);

  const handlePublish = useCallback(() => {
    if (activeTab === "dada") {
      openDadaPublish();
      return;
    }
    if (activeTab === "activity") {
      openActivityPublish();
      return;
    }
    if (activeTab === "encounter") {
      if (onCheckIn) {
        onCheckIn();
      } else if (onNavigate) {
        onNavigate(ROUTES.SOCIAL_SPACE_CHECKIN);
      }
      return;
    }
    // 「全部」：与文档一致，由用户选择搭搭或活动（此前错误地只进入搭搭）
    setPublishPickerOpen(true);
  }, [
    activeTab,
    openDadaPublish,
    openActivityPublish,
    onCheckIn,
    onNavigate,
  ]);

  const handleCheckIn = useCallback(() => {
    if (onCheckIn) {
      onCheckIn();
    } else if (onNavigate) {
      onNavigate(ROUTES.SOCIAL_SPACE_CHECKIN);
    }
  }, [onCheckIn, onNavigate]);

  const handleViewDetail = useCallback(
    (type: "dada" | "activity" | "encounter", id: string) => {
      if (onViewDetail) {
        onViewDetail(type, id);
      } else if (onNavigate) {
        if (type === "dada") onNavigate(ROUTES.SOCIAL_SPACE_DADA_DETAIL);
        else if (type === "activity") onNavigate(ROUTES.SOCIAL_SPACE_ACTIVITY_DETAIL);
        else onNavigate(ROUTES.SOCIAL_SPACE_ENCOUNTER_DETAIL);
      }
      setSelectedMarker(null);
    },
    [onViewDetail, onNavigate]
  );

  const handleMarkerClick = useCallback((marker: ExtendedMapMarker) => {
    setSelectedMarker(marker);
  }, []);

  const handleCloseCard = useCallback(() => {
    setSelectedMarker(null);
  }, []);

  const handleGoToMyLocation = useCallback(() => {
    // 模拟回到用户当前位置
    console.log("回到我的位置");
  }, []);

  // ============ 筛选标记点 ============

  const filteredMarkers = useMemo(() => {
    return MOCK_MARKERS.filter((marker) => {
      if (activeTab !== "all" && marker.type !== activeTab) {
        return false;
      }
      if (searchKeyword.trim()) {
        const keyword = searchKeyword.toLowerCase();
        const titleStr = (marker.title || "").toLowerCase();
        return (
          titleStr.includes(keyword) ||
          (marker.address && marker.address.toLowerCase().includes(keyword)) ||
          (marker.userName && marker.userName.toLowerCase().includes(keyword))
        );
      }
      return true;
    });
  }, [activeTab, searchKeyword]);

  const listItems: SocialSpaceListItem[] = useMemo(() => {
    return filteredMarkers.map((m) => ({
      id: m.id,
      type: m.type,
      coverImage: m.coverImage,
      name:
        m.type === "encounter"
          ? m.title || m.userName || "迹遇"
          : m.title,
      time: m.time
        ? formatTime(m.time)
        : m.checkInTime
          ? formatTimeAgo(m.checkInTime)
          : undefined,
      distance: `${distanceRange}km内`,
      participantCount:
        m.participantCount !== undefined && m.maxParticipants
          ? `${m.participantCount}/${m.maxParticipants}人`
          : undefined,
    }));
  }, [filteredMarkers, distanceRange]);

  // ============ 渲染 ============

  return (
    <div className="relative w-full h-screen bg-[#1E1B38] text-white overflow-hidden flex flex-col">
      {/* ========== 页面入场动画容器 ========== */}
      <motion.div
        className="relative flex-1 flex flex-col"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* ========== 顶部导航栏 ========== */}
        <motion.header
          className="px-4 pt-12 pb-3 relative z-20 flex flex-col gap-3"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* 第一行：返回 | 定位（居中） | 发布 — 避免 absolute 与 Tab 重叠错位 */}
          <div className="relative flex items-center justify-between gap-2">
            <motion.button
              type="button"
              onClick={handleBack}
              className="relative z-10 w-10 h-10 shrink-0 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white/70 hover:bg-white/[0.1] hover:text-white transition-colors"
              whileTap={{ scale: 0.9 }}
              whileHover={{ scale: 1.05 }}
            >
              <ChevronLeft size={24} />
            </motion.button>

            <div className="pointer-events-none absolute inset-x-0 flex justify-center">
              <motion.button
                type="button"
                className="pointer-events-auto flex items-center gap-1.5 max-w-[50%]"
                whileTap={{ scale: 0.95 }}
              >
                <MapPin size={16} className="text-[#B39EEB] shrink-0" />
                <span className="text-sm font-medium text-white/90 truncate">西安市</span>
              </motion.button>
            </div>

            <motion.button
              type="button"
              onClick={handlePublish}
              className="relative z-10 w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-white shadow-lg"
              style={{
                background:
                  "linear-gradient(135deg, #B39EEB 0%, #F1A7C5 100%)",
              }}
              whileTap={{ scale: 0.9, opacity: 0.8 }}
              whileHover={{ scale: 1.05 }}
              aria-label="发布"
            >
              <Plus size={20} />
            </motion.button>
          </div>

          {/* 第二行：筛选 Tab */}
          <div className="flex justify-center overflow-x-auto pb-0.5">
            <div className="relative flex items-center gap-4">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className="relative px-2 py-1 text-sm font-medium text-white/70 hover:text-white transition-colors shrink-0"
                >
                  <span
                    className={
                      activeTab === tab.key ? "text-white" : ""
                    }
                  >
                    {tab.label}
                  </span>
                  {activeTab === tab.key && (
                    <motion.div
                      className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                      style={{
                        background:
                          "linear-gradient(to right, #B39EEB, #F1A7C5)",
                      }}
                      layoutId="activeTabUnderline"
                      transition={{
                        type: "spring",
                        stiffness: 300,
                        damping: 30,
                      }}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        </motion.header>

        {/* ========== 地图 / 列表（文档：圆角地图容器 + 图例 + 列表切换） ========== */}
        <div className="flex min-h-0 flex-1 flex-col px-4">
          {viewMode === "map" ? (
            <div className="relative min-h-[260px] flex-1 overflow-hidden rounded-2xl border border-white/10">
              <div
                className="absolute inset-0"
                style={{
                  background: `
                linear-gradient(135deg, #2a2a3e 0%, #23233a 50%, #1f1f34 100%)
              `,
                }}
              >
                <svg
                  className="absolute inset-0 h-full w-full opacity-10"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    <pattern
                      id="grid"
                      width="40"
                      height="40"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 40 0 L 0 0 0 40"
                        fill="none"
                        stroke="#ffffff"
                        strokeWidth="0.5"
                      />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />
                </svg>
                <div className="absolute top-[25%] left-[30%] h-12 w-12 rotate-45 rounded-lg bg-white/5" />
                <div className="absolute top-[45%] left-[55%] h-8 w-16 rounded bg-white/5" />
                <div className="absolute top-[60%] left-[25%] h-10 w-10 rounded-full bg-white/5" />
              </div>

              {/* 文档：中心定位示意 */}
              <div className="pointer-events-none absolute left-1/2 top-1/2 z-[5] -translate-x-1/2 -translate-y-1/2">
                <div className="relative h-3 w-3 rounded-full border-2 border-[#B39EEB] bg-purple-500/40" />
                <div className="absolute left-1/2 top-1/2 h-12 w-12 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-purple-500/10" />
              </div>

              <div className="absolute inset-0">
                {filteredMarkers.map((marker, index) => (
                  <MapMarkerComponent
                    key={marker.id}
                    marker={marker}
                    index={index}
                    onClick={handleMarkerClick}
                  />
                ))}
              </div>

              {/* 文档：左下角图例 */}
              <div className="absolute bottom-3 left-3 z-20 rounded-xl border border-white/10 bg-[#1E1B38]/90 px-3 py-2 text-[11px] text-white/80 shadow-lg backdrop-blur-sm">
                <div className="flex items-center gap-2 py-0.5">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#FFC107]" />
                  搭搭
                </div>
                <div className="flex items-center gap-2 py-0.5">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                  活动
                </div>
                <div className="flex items-center gap-2 py-0.5">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#FF69B4]" />
                  迹遇
                </div>
              </div>

              <div className="absolute bottom-4 right-4 z-20 flex flex-col gap-2">
                <motion.button
                  type="button"
                  onClick={handleGoToMyLocation}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg"
                  whileTap={{ scale: 0.9, opacity: 0.8 }}
                  whileHover={{ scale: 1.05 }}
                  aria-label="回到我的位置"
                >
                  <Navigation size={18} className="text-gray-700" />
                </motion.button>
                <motion.button
                  type="button"
                  onClick={handleCheckIn}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-white shadow-lg"
                  style={{
                    background:
                      "linear-gradient(135deg, #B39EEB 0%, #F1A7C5 100%)",
                  }}
                  whileTap={{ scale: 0.9, opacity: 0.8 }}
                  whileHover={{ scale: 1.05 }}
                  aria-label="发布打卡"
                >
                  <Plus size={20} />
                </motion.button>
              </div>
            </div>
          ) : (
            <div className="relative min-h-[260px] flex-1 overflow-hidden rounded-2xl border border-white/10 bg-[#1a1730]/50">
              <SocialSpaceListView
                items={listItems}
                onItemClick={(id, type) =>
                  handleViewDetail(
                    type as "dada" | "activity" | "encounter",
                    id
                  )
                }
              />
            </div>
          )}
        </div>

        {/* ========== 底部信息区（文档：双发布入口 + 搜索） ========== */}
        <motion.div
          className="relative z-20 bg-[#1E1B38] px-4 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <div className="mb-3 grid grid-cols-2 gap-3">
            <motion.button
              type="button"
              onClick={openDadaPublish}
              className="rounded-xl py-3 text-sm font-semibold text-white shadow-md"
              style={{
                background:
                  "linear-gradient(135deg, #B39EEB 0%, #9b87d4 100%)",
              }}
              whileTap={{ scale: 0.98 }}
            >
              + 创建搭搭
            </motion.button>
            <motion.button
              type="button"
              onClick={openActivityPublish}
              className="rounded-xl border border-emerald-400/35 bg-emerald-500/15 py-3 text-sm font-semibold text-emerald-100"
              whileTap={{ scale: 0.98 }}
            >
              + 发布活动
            </motion.button>
          </div>

          {/* 搜索框和距离筛选行 */}
          <div className="mb-2 flex items-center gap-3">
            {/* 搜索框 */}
            <div className="flex flex-1 items-center gap-2 rounded-full bg-white/10 px-4 py-2">
              <Search size={16} className="text-white/50" />
              <input
                type="text"
                placeholder="搜索搭搭/活动/迹遇..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && onNavigate) {
                    onNavigate(ROUTES.SOCIAL_SPACE_SEARCH);
                  }
                }}
                className="flex-1 bg-transparent text-sm text-white placeholder:text-white/40 outline-none"
              />
            </div>

            {/* 距离筛选显示 */}
            <span className="text-sm text-white/70 whitespace-nowrap">
              {distanceRange}km
            </span>

            {/* 视图切换按钮 */}
            <button
              onClick={() =>
                setViewMode(viewMode === "map" ? "list" : "map")
              }
              className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 text-sm text-white/80"
            >
              <span>{viewMode === "map" ? "地图" : "列表"}</span>
              <motion.span
                animate={{ rotate: viewMode === "map" ? 0 : 180 }}
                transition={{ duration: 0.2 }}
              >
                ▼
              </motion.span>
            </button>
          </div>

          {/* 底部分割线 */}
          <div className="h-px bg-[#E5E5E5]/20" />
        </motion.div>
      </motion.div>

      {/* 「全部」Tab 顶部 +：选择搭搭 / 活动 */}
      <AnimatePresence>
        {publishPickerOpen && (
          <motion.div
            key="publish-picker"
            className="fixed inset-0 z-[55] flex items-end justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
              aria-label="关闭"
              onClick={() => setPublishPickerOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              className="relative z-10 w-full max-w-[430px] rounded-t-2xl border border-white/10 bg-[#252142] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2 shadow-2xl"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={SPRING_STANDARD}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" />
              <p className="mb-4 text-center text-sm text-white/60">
                选择要发布的内容
              </p>
              <div className="grid grid-cols-2 gap-3 pb-1">
                <motion.button
                  type="button"
                  onClick={openDadaPublish}
                  className="rounded-xl py-3.5 text-sm font-semibold text-white shadow-lg"
                  style={{
                    background:
                      "linear-gradient(135deg, #B39EEB 0%, #9b87d4 100%)",
                  }}
                  whileTap={{ scale: 0.98 }}
                >
                  创建搭搭
                </motion.button>
                <motion.button
                  type="button"
                  onClick={openActivityPublish}
                  className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 py-3.5 text-sm font-semibold text-emerald-100"
                  whileTap={{ scale: 0.98 }}
                >
                  发布活动
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========== 半屏详情卡片 ========== */}
      <DetailCard
        marker={selectedMarker}
        onClose={handleCloseCard}
        onViewDetail={handleViewDetail}
      />
    </div>
  );
}
