"use client";

import { motion } from "motion/react";
import { DistanceFilter, DISTANCE_FILTER_OPTIONS } from "../types/nearby";

// ============ 动画配置常量 ============
const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };
const DURATION_FAST = 0.25;

// ============ 组件属性 ============
interface DistanceFilterProps {
  /** 当前选中的距离筛选 */
  selectedFilter: DistanceFilter;
  /** 筛选变化回调 */
  onFilterChange: (filter: DistanceFilter) => void;
  /** 是否可见 */
  isVisible?: boolean;
}

// ============ 组件 ============

/**
 * 距离筛选组件
 * 
 * 功能特性：
 * - 横向可滑动的标签组（Chip）形式
 * - 选项：500米、1公里、3公里（默认）、5公里、10公里、全部
 * - 选中项为主题色填充，未选中项为半透明描边样式
 * - 从顶部滑入显示动画（200ms）
 */
export default function DistanceFilter({
  selectedFilter,
  onFilterChange,
  isVisible = true,
}: DistanceFilterProps) {
  return (
    <motion.div
      className="w-full overflow-hidden"
      initial={{ opacity: 0, y: -20 }}
      animate={{ 
        opacity: isVisible ? 1 : 0, 
        y: isVisible ? 0 : -20 
      }}
      transition={{ duration: 0.2, ...SPRING_STANDARD }}
    >
      <div className="flex gap-2 overflow-x-auto scrollbar-hide py-2 px-1">
        {DISTANCE_FILTER_OPTIONS.map((option, index) => {
          const isSelected = selectedFilter === option.value;
          
          return (
            <motion.button
              key={option.value}
              onClick={() => onFilterChange(option.value)}
              className={`relative shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                isSelected
                  ? "bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white shadow-[0_4px_16px_rgba(179,158,235,0.3)]"
                  : "bg-white/[0.04] border border-white/[0.08] text-white/60 hover:bg-white/[0.08] hover:text-white/80"
              }`}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05, duration: DURATION_FAST }}
              whileTap={{ scale: 0.95 }}
            >
              {option.label}
              
              {/* 选中指示器动画 */}
              {isSelected && (
                <motion.div
                  className="absolute inset-0 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] -z-10"
                  layoutId="distanceFilterBg"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
