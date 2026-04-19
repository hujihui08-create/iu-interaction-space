"use client";

import React from "react";
import { motion } from "motion/react";
import { Home, Compass, MessageCircle, User } from "lucide-react";
import { useNavigation, ROUTES } from "./navigation-context";

// ============ 导航项配置 ============

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  path: string;
  badge?: number;
}

const navItems: NavItem[] = [
  { id: "home", label: "首页", icon: Home, path: ROUTES.HOME },
  { id: "community", label: "社友圈", icon: Compass, path: ROUTES.COMMUNITY },
  { id: "message", label: "消息", icon: MessageCircle, path: ROUTES.MESSAGE, badge: 3 },
  { id: "profile", label: "我的", icon: User, path: ROUTES.PROFILE },
];

// ============ 组件属性 ============

interface BottomNavProps {
  activeId?: string;
  onNavClick?: (id: string, path: string) => void;
  className?: string;
}

// ============ 主组件 ============

export default function BottomNav({ activeId, onNavClick, className = "" }: BottomNavProps) {
  const { currentPath, navigate } = useNavigation();

  // 确定当前激活项
  const getActiveId = () => {
    if (activeId) return activeId;
    
    const currentItem = navItems.find((item) => item.path === currentPath);
    return currentItem?.id || "home";
  };

  const activeNavId = getActiveId();

  const handleNavClick = (item: NavItem) => {
    if (onNavClick) {
      onNavClick(item.id, item.path);
    } else {
      navigate(item.path);
    }
  };

  return (
    <nav
      className={`fixed bottom-0 left-0 right-0 z-30 pb-6 pt-3 px-4 rounded-t-[32px] ${className}`}
      style={{
        background: "rgba(30, 27, 56, 0.8)",
        backdropFilter: "blur(32px)",
        WebkitBackdropFilter: "blur(32px)",
        borderTop: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeNavId === item.id;

          return (
            <motion.button
              key={item.id}
              className="relative flex flex-col items-center gap-1 py-2 px-4"
              onClick={() => handleNavClick(item)}
              whileTap={{ scale: 0.9 }}
            >
              <div className="relative">
                <Icon
                  size={24}
                  className={`transition-colors duration-200 ${
                    isActive ? "text-[#B39EEB]" : "text-white/50"
                  }`}
                  fill={isActive ? "#B39EEB" : "none"}
                  fillOpacity={0.2}
                />

                {/* 未读角标 */}
                {item.badge && item.badge > 0 && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-[#F1A7C5] rounded-full flex items-center justify-center">
                    <span className="text-[10px] font-bold text-white">
                      {item.badge > 99 ? "99+" : item.badge}
                    </span>
                  </div>
                )}
              </div>

              <span
                className={`text-[10px] font-medium transition-colors duration-200 ${
                  isActive ? "text-white" : "text-white/50"
                }`}
              >
                {item.label}
              </span>

              {/* 激活指示器 - 根据 animation-spec.md 7.1 Tab下划线共享布局 */}
              {isActive && (
                <motion.div
                  className="absolute -bottom-1 w-1 h-1 rounded-full bg-[#B39EEB]"
                  layoutId="navIndicator"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}

// ============ 便捷使用Hook ============

export function useBottomNav() {
  const { navigate, currentPath } = useNavigation();

  const getActiveNavId = () => {
    const currentItem = navItems.find((item) => item.path === currentPath);
    return currentItem?.id || "home";
  };

  const handleNavChange = (id: string) => {
    const item = navItems.find((item) => item.id === id);
    if (item) {
      navigate(item.path);
    }
  };

  return {
    activeNavId: getActiveNavId(),
    navItems,
    handleNavChange,
  };
}
