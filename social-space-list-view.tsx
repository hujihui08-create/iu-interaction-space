"use client";

import { useState, useRef, useEffect, useCallback, useReducer } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import {
  Heart,
  Clock,
  MapPin,
  Users,
  ChevronDown,
  Loader2,
  RefreshCw,
} from "lucide-react";

// ============ 类型定义 ============

export interface SocialSpaceListItem {
  id: string;
  type: "dada" | "activity" | "encounter";
  coverImage?: string;
  name: string;
  tags?: string[];
  time?: string;
  distance?: string;
  participantCount?: string;
  isCollected?: boolean;
}

export interface SocialSpaceListViewProps {
  items: SocialSpaceListItem[];
  isLoading?: boolean;
  onRefresh?: () => void;
  onLoadMore?: () => void;
  onItemClick?: (id: string, type: string) => void;
  onCollect?: (id: string) => void;
}

// ============ 动画配置 ============

const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };
const SPRING_SOFT = { type: "spring" as const, stiffness: 300, damping: 30 };

// ============ 骨架屏组件 ============

function SkeletonItem() {
  return (
    <div className="flex gap-3 px-4 py-3 border-b border-white/[0.06]">
      {/* 封面骨架 */}
      <div className="w-20 h-20 rounded-lg bg-white/[0.08] animate-pulse flex-shrink-0" />

      {/* 内容区骨架 */}
      <div className="flex-1 flex flex-col justify-center gap-2">
        {/* 名称骨架 */}
        <div className="h-4 w-3/4 rounded bg-white/[0.08] animate-pulse" />

        {/* 标签骨架 */}
        <div className="flex gap-2">
          <div className="h-5 w-12 rounded-full bg-white/[0.06] animate-pulse" />
          <div className="h-5 w-16 rounded-full bg-white/[0.06] animate-pulse" />
        </div>

        {/* 时间距离骨架 */}
        <div className="flex gap-3">
          <div className="h-3 w-16 rounded bg-white/[0.05] animate-pulse" />
          <div className="h-3 w-14 rounded bg-white/[0.05] animate-pulse" />
          <div className="h-3 w-14 rounded bg-white/[0.05] animate-pulse" />
        </div>
      </div>

      {/* 收藏按钮骨架 */}
      <div className="w-6 h-6 rounded-full bg-white/[0.06] animate-pulse flex-shrink-0 self-center" />
    </div>
  );
}

function SkeletonList({ count = 4 }: { count?: number }) {
  return (
    <div className="divide-y divide-white/[0.04]">
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonItem key={index} />
      ))}
    </div>
  );
}

// ============ 列表项组件 ============

interface ListItemProps {
  item: SocialSpaceListItem;
  index: number;
  onItemClick?: (id: string, type: string) => void;
  onCollect?: (id: string) => void;
}

const TYPE_CONFIG: Record<
  string,
  { label: string; bgColor: string; textColor: string }
> = {
  dada: { label: "搭搭", bgColor: "bg-[#FFC107]/20", textColor: "text-[#FFC107]" },
  activity: {
    label: "活动",
    bgColor: "bg-[#2196F3]/20",
    textColor: "text-[#2196F3]",
  },
  encounter: {
    label: "迹遇",
    bgColor: "bg-[#FF69B4]/20",
    textColor: "text-[#FF69B4]",
  },
};

function ListItem({ item, index, onItemClick, onCollect }: ListItemProps) {
  const [isCollected, setIsCollected] = useState(item.isCollected ?? false);
  const config = TYPE_CONFIG[item.type] || TYPE_CONFIG.dada;

  const handleClick = () => {
    if (onItemClick) {
      onItemClick(item.id, item.type);
    }
  };

  const handleCollect = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsCollected(!isCollected);
    if (onCollect) {
      onCollect(item.id);
    }
  };

  return (
    <motion.button
      className="w-full flex gap-3 px-4 py-3 border-b border-white/[0.06] hover:bg-white/[0.03] active:bg-white/[0.06] transition-colors text-left cursor-pointer"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        delay: Math.min(index * 0.05, 0.5),
        duration: 0.35,
        ...SPRING_SOFT,
      }}
      onClick={handleClick}
      whileTap={{ scale: 0.98 }}
    >
      {/* 封面缩略图 */}
      <div
        className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-white/[0.08]"
      >
        {item.coverImage ? (
          <img
            src={item.coverImage}
            alt={item.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Users size={24} className="text-white/20" />
          </div>
        )}
      </div>

      {/* 右侧内容区 */}
      <div className="flex-1 flex flex-col justify-between min-w-0 py-0.5">
        {/* 第一行：名称 + 收藏 */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-medium text-white/90 truncate leading-tight">
            {item.name}
          </h3>
          <motion.button
            onClick={handleCollect}
            className="flex-shrink-0 p-0.5 -mr-1 -mt-0.5"
            whileTap={{ scale: 0.8 }}
            aria-label={isCollected ? "取消收藏" : "收藏"}
          >
            <Heart
              size={22}
              className={
                isCollected
                  ? "fill-red-500 text-red-500"
                  : "text-white/30"
              }
              strokeWidth={isCollected ? 0 : 1.5}
            />
          </motion.button>
        </div>

        {/* 第二行：类型标签 */}
        <div className="flex items-center gap-1.5 mt-1 flex-wrap">
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-medium ${config.bgColor} ${config.textColor}`}
          >
            {config.label}
          </span>
          {item.tags &&
            item.tags.slice(0, 2).map((tag, tagIndex) => (
              <span
                key={tagIndex}
                className="px-2 py-0.5 rounded-full text-xs font-medium bg-white/[0.06] text-white/50"
              >
                {tag}
              </span>
            ))}
        </div>

        {/* 第三行：时间、距离、人数 */}
        <div className="flex items-center gap-3 mt-1.5 text-xs text-white/40">
          {item.time && (
            <span className="flex items-center gap-1 whitespace-nowrap">
              <Clock size={12} />
              {item.time}
            </span>
          )}
          {item.distance && (
            <span className="flex items-center gap-1 whitespace-nowrap">
              <MapPin size={12} />
              {item.distance}
            </span>
          )}
          {item.participantCount && (
            <span className="flex items-center gap-1 whitespace-nowrap">
              <Users size={12} />
              {item.participantCount}
            </span>
          )}
        </div>
      </div>
    </motion.button>
  );
}

// ============ 下拉刷新指示器 ============

interface PullRefreshProps {
  isRefreshing: boolean;
  onRefresh: () => void;
}

function PullRefreshIndicator({
  isRefreshing,
  onRefresh,
}: PullRefreshProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const startY = useRef<number>(0);
  const currentY = useRef<number>(0);
  const pulling = useRef<boolean>(false);
  const shouldRefresh = useRef<boolean>(false);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent | React.MouseEvent) => {
      // 仅当列表在顶部时才允许下拉刷新
      if (containerRef.current?.scrollTop === 0 || !containerRef.current) {
        pulling.current = true;
        startY.current =
          "touches" in e ? e.touches[0].clientY : e.clientY;
        currentY.current = startY.current;
      }
    },
    []
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent | React.MouseEvent) => {
      if (!pulling.current) return;

      currentY.current =
        "touches" in e ? e.touches[0].clientY : e.clientY;
      const diff = currentY.current - startY.current;

      // 限制最大下拉距离为80px，并添加阻力效果
      const clampedDiff = Math.min(diff * 0.45, 80);

      if (containerRef.current) {
        containerRef.current.style.transform = `translateY(${clampedDiff}px)`;
      }

      // 超过60px触发刷新阈值
      if (clampedDiff > 60) {
        shouldRefresh.current = true;
      } else {
        shouldRefresh.current = false;
      }
    },
    []
  );

  const handleTouchEnd = useCallback(() => {
    if (!pulling.current) return;
    pulling.current = false;

    if (shouldRefresh.current && !isRefreshing) {
      onRefresh();
    }

    shouldRefresh.current = false;

    // 重置位置
    if (containerRef.current) {
      containerRef.current.style.transition = "transform 0.25s ease-out";
      containerRef.current.style.transform = "translateY(0)";
      setTimeout(() => {
        if (containerRef.current) {
          containerRef.current.style.transition = "";
        }
      }, 250);
    }
  }, [isRefreshing, onRefresh]);

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleTouchStart}
      onMouseMove={handleTouchMove}
      onMouseUp={handleTouchEnd}
      onMouseLeave={handleTouchEnd}
      className="relative"
    >
      {/* 刷新指示器 */}
      <AnimatePresence>
        {(isRefreshing || currentY.current > startY.current) && (
          <motion.div
            className="flex items-center justify-center py-3"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Loader2
              size={18}
              className={`text-[#B39EEB] ${
                isRefreshing ? "animate-spin" : ""
              }`}
            />
            <span className="ml-2 text-sm text-white/50">
              {isRefreshing ? "正在刷新..." : "下拉刷新"}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ============ 底部加载状态 ============

interface LoadMoreState {
  status: "idle" | "loading" | "done" | "error";
}

interface LoadMoreFooterProps {
  state: LoadMoreState["status"];
  onLoadMore: () => void;
}

function LoadMoreFooter({ state, onLoadMore }: LoadMoreFooterProps) {
  switch (state) {
    case "loading":
      return (
        <div className="flex items-center justify-center py-4">
          <Loader2 size={18} className="animate-spin text-[#B39EEB]" />
          <span className="ml-2 text-sm text-white/40">加载中...</span>
        </div>
      );
    case "done":
      return (
        <div className="flex items-center justify-center py-4">
          <div className="flex items-center gap-2 text-white/30">
            <div className="w-6 h-px bg-white/20" />
            <span className="text-xs">没有更多了</span>
            <div className="w-6 h-px bg-white/20" />
          </div>
        </div>
      );
    case "error":
      return (
        <button
          onClick={onLoadMore}
          className="flex items-center justify-center py-4 w-full text-sm text-[#B39EEB]"
        >
          加载失败，点击重试
        </button>
      );
    default:
      return null;
  }
}

// ============ 视图切换动画容器 ============

interface ViewTransitionContainerProps {
  children: React.ReactNode;
  viewMode: "map" | "list";
  reducedMotion: boolean;
}

function ViewTransitionContainer({
  children,
  viewMode,
  reducedMotion,
}: ViewTransitionContainerProps) {
  if (reducedMotion) {
    // 减少动画模式：淡入淡出 300ms
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={`view-${viewMode}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    );
  }

  // 正常模式：3D翻转动画 450ms
  const isEnteringList = viewMode === "list";

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`view-${viewMode}`}
        initial={{
          opacity: 0,
          rotateY: isEnteringList ? 90 : -90,
          scale: 0.9,
        }}
        animate={{
          opacity: 1,
          rotateY: 0,
          scale: 1,
        }}
        exit={{
          opacity: 0,
          rotateY: isEnteringList ? -90 : 90,
          scale: 0.9,
        }}
        transition={{
          duration: 0.45,
          ease: [0.32, 0.72, 0, 1],
        }}
        style={{ perspective: 1200, transformStyle: "preserve-3d" }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

// ============ 主组件导出 ============

export default function SocialSpaceListView({
  items,
  isLoading = false,
  onRefresh,
  onLoadMore,
  onItemClick,
  onCollect,
}: SocialSpaceListViewProps) {
  const reducedMotion = useReducedMotion();
  const [loadMoreState, setLoadMoreState] = useReducer(
    (_state: LoadMoreState["status"], action: LoadMoreState["status"]) =>
      action,
    "idle"
  );
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isRefreshing = useRef(false);

  // 滚动到底部时触发加载更多
  const handleScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container || !onLoadMore || loadMoreState !== "idle") return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    // 距离底部100px时触发加载
    if (scrollHeight - scrollTop - clientHeight < 100) {
      setLoadMoreState("loading");
      onLoadMore();
    }
  }, [onLoadMore, loadMoreState]);

  // 处理下拉刷新
  const handleRefresh = useCallback(async () => {
    if (isRefreshing.current || !onRefresh) return;
    isRefreshing.current = true;
    onRefresh();

    // 模拟刷新完成（实际使用中由外部控制）
    setTimeout(() => {
      isRefreshing.current = false;
    }, 1500);
  }, [onRefresh]);

  // 监听滚动事件（节流）
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          handleScroll();
          ticking = false;
        });
        ticking = true;
      }
    };

    container.addEventListener("scroll", onScroll, { passive: true });
    return () => container.removeEventListener("scroll", onScroll);
  }, [handleScroll]);

  // 渲染内容
  const renderContent = () => {
    // 加载态显示骨架屏
    if (isLoading) {
      return <SkeletonList count={5} />;
    }

    // 空列表
    if (items.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-16 px-4">
          <MapPin size={48} className="text-white/10 mb-4" />
          <p className="text-sm text-white/30">暂无数据</p>
        </div>
      );
    }

    // 正常列表
    return (
      <>
        <PullRefreshIndicator
          isRefreshing={isRefreshing.current}
          onRefresh={handleRefresh}
        />
        <div className="divide-y divide-white/[0.04]">
          {items.map((item, index) => (
            <ListItem
              key={item.id}
              item={item}
              index={index}
              onItemClick={onItemClick}
              onCollect={onCollect}
            />
          ))}
        </div>
        <LoadMoreFooter
          state={loadMoreState}
          onLoadMore={() => {
            if (loadMoreState === "error") {
              setLoadMoreState("loading");
              if (onLoadMore) onLoadMore();
            }
          }}
        />
      </>
    );
  };

  return (
    <ViewTransitionContainer viewMode="list" reducedMotion={!!reducedMotion}>
      <div
        ref={scrollContainerRef}
        className="w-full h-full overflow-y-auto overscroll-contain"
        style={{
          WebkitOverflowScrolling: "touch",
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        {renderContent()}
      </div>
    </ViewTransitionContainer>
  );
}

// ============ 导出子组件供外部复用 ============

export { SkeletonItem, SkeletonList, ListItem };
