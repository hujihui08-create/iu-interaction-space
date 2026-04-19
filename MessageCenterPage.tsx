"use client";

import React, { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Pin, BellOff, ArrowLeft, MoreHorizontal, Trash2 } from "lucide-react";
import { useNavigation, ROUTES } from "./navigation-context";
import {
  mockDadaConversations,
  mockActivityConversations,
  mockFriendConversations,
  mockNoteConversations,
  mockSystemMessages,
} from "./data/message-center-mock-data";
import type { Conversation, SystemMessage } from "./types/message-center";

// ============ 类型定义 ============

interface MessageCenterPageProps {
  onBack?: () => void;
  defaultTab?: string;
}

// ============ 动画配置 ============

const springStandard = {
  type: "spring",
  stiffness: 300,
  damping: 25,
};

const springBouncy = {
  type: "spring",
  stiffness: 400,
  damping: 20,
};

const easeOutBack = [0.175, 0.885, 0.32, 1.275];

// ============ 时间格式化 ============

function formatTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours < 24) return `${hours}小时前`;
  if (days < 7) return `${days}天前`;
  return date.toLocaleDateString("zh-CN", { month: "short", day: "numeric" });
}

const allTabData: Record<string, (Conversation | SystemMessage)[]> = {
  dada: [...mockDadaConversations],
  activity: [...mockActivityConversations],
  friend: [...mockFriendConversations],
  system: [...mockSystemMessages],
  note: [...mockNoteConversations],
};

// ============ 消息类型标签映射 ============

const typeLabelMap: Record<string, string> = {
  dada: "搭搭",
  activity: "活动",
  friend: "好友",
  system: "系统",
  note: "传纸条",
};

const typeColorMap: Record<string, string> = {
  dada: "bg-[#B39EEB]/20 text-[#B39EEB]",
  activity: "bg-[#F1A7C5]/20 text-[#F1A7C5]",
  friend: "bg-[#4ECDC4]/20 text-[#4ECDC4]",
  system: "bg-[#FFD93D]/20 text-[#FFD93D]",
  note: "bg-[#6C5CE7]/20 text-[#6C5CE7]",
};

// ============ 获取所有消息 ============

function getAllMessages(): (Conversation & { typeKey: string } | SystemMessage & { typeKey: string })[] {
  const allMessages: (Conversation & { typeKey: string } | SystemMessage & { typeKey: string })[] = [];

  Object.entries(allTabData).forEach(([key, items]) => {
    items.forEach(item => {
      allMessages.push({ ...item, typeKey: key });
    });
  });

  return allMessages.sort((a, b) => {
    const aPinned = "isPinned" in a && a.isPinned ? 1 : 0;
    const bPinned = "isPinned" in b && b.isPinned ? 1 : 0;
    if (aPinned !== bPinned) return bPinned - aPinned;

    const aUnread = "unreadCount" in a && a.unreadCount > 0 ? 1 : 0;
    const bUnread = "unreadCount" in b && b.unreadCount > 0 ? 1 : 0;
    if (aUnread !== bUnread) return bUnread - aUnread;

    const aTime = "lastMessageTime" in a ? a.lastMessageTime.getTime() : a.timestamp.getTime();
    const bTime = "lastMessageTime" in b ? b.lastMessageTime.getTime() : b.timestamp.getTime();
    return bTime - aTime;
  });
}

// ============ 主组件 ============

export default function MessageCenterPage({ onBack, defaultTab = "dada" }: MessageCenterPageProps) {
  const { goBack, navigate } = useNavigation();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [swipedId, setSwipedId] = useState<string | null>(null);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [_, forceUpdate] = useState(0);

  const getConversations = () => {
    let list = getAllMessages();

    if (searchQuery) {
      list = list.filter((item) => {
        if ("name" in item) {
          return item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.lastMessage.toLowerCase().includes(searchQuery.toLowerCase());
        }
        return item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.content.toLowerCase().includes(searchQuery.toLowerCase());
      });
    }

    return list;
  };

  const handleItemClick = (item: Conversation & { typeKey: string } | SystemMessage & { typeKey: string }) => {
    if (swipedId) {
      setSwipedId(null);
      return;
    }
    if (!("lastMessage" in item)) {
      navigate(ROUTES.SYSTEM_MESSAGE);
    } else {
      navigate(ROUTES.CHAT_DETAIL);
    }
  };

  const handleDelete = (id: string) => {
    setDeleteTargetId(id);
    setDeleteModalVisible(true);
  };

  const confirmDelete = () => {
    if (deleteTargetId) {
      Object.values(allTabData).forEach(list => {
        const idx = list.findIndex(item => item.id === deleteTargetId);
        if (idx !== -1) {
          list.splice(idx, 1);
        }
      });
      setSwipedId(null);
      forceUpdate((n) => n + 1);
    }
    setDeleteModalVisible(false);
    setDeleteTargetId(null);
  };

  const handlePin = (id: string) => {
    Object.values(allTabData).forEach(list => {
      const idx = list.findIndex(item => item.id === id);
      if (idx !== -1 && "isPinned" in list[idx]) {
        (list[idx] as any).isPinned = !(list[idx] as any).isPinned;
        (list[idx] as any).pinnedTime = (list[idx] as any).isPinned ? new Date() : undefined;
      }
    });
    setSwipedId(null);
    forceUpdate((n) => n + 1);
  };

  return (
    <div className="min-h-screen bg-[#0F0D1A] text-white flex flex-col">
      <motion.div
        className="flex-1 flex flex-col"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <Header
          onBack={goBack}
          isSearching={isSearching}
          setIsSearching={setIsSearching}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        <div className="flex-1 overflow-y-auto px-4 pt-3 pb-20">
          <AnimatePresence mode="wait">
            <motion.div
              key={searchQuery}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ ...springStandard, duration: 0.2 }}
            >
              {getConversations().length === 0 ? (
                <EmptyState />
              ) : (
                getConversations().map((item, index) => (
                  <MessageItem
                    key={"id" in item ? item.id : `sys-${item.id}`}
                    item={item}
                    index={index}
                    isSwiped={swipedId === item.id}
                    onClick={() => handleItemClick(item)}
                    onSwipeOpen={(id) => setSwipedId(id)}
                    onDelete={() => handleDelete(item.id)}
                    onPin={() => handlePin(item.id)}
                    canPin={"isPinned" in item}
                  />
                ))
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      <AnimatePresence>
        {deleteModalVisible && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDeleteModalVisible(false)}
          >
            <motion.div
              className="bg-white rounded-2xl p-6 w-72"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ ...springStandard }}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold text-gray-900 mb-2">确定删除该聊天记录？</h3>
              <p className="text-sm text-gray-500 mb-6">删除后不可恢复</p>
              <div className="flex gap-3 justify-end">
                <button
                  className="px-5 py-2 rounded-full bg-gray-100 text-gray-600 font-medium text-sm"
                  onClick={() => setDeleteModalVisible(false)}
                >
                  取消
                </button>
                <button
                  className="px-5 py-2 rounded-full bg-red-500 text-white font-medium text-sm"
                  onClick={confirmDelete}
                >
                  确定
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ============ 头部组件 ============

interface HeaderProps {
  onBack: () => void;
  isSearching: boolean;
  setIsSearching: (v: boolean) => void;
  searchQuery: string;
  setSearchQuery: (v: string) => void;
}

function Header({ onBack, isSearching, setIsSearching, searchQuery, setSearchQuery }: HeaderProps) {
  return (
    <motion.div
      className="sticky top-0 z-20 px-4 pt-12 pb-3"
      style={{
        background: "rgba(15, 13, 26, 0.95)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <motion.button
            onClick={onBack}
            whileTap={{ scale: 0.9 }}
            className="p-2"
          >
            <ArrowLeft size={24} />
          </motion.button>
          
          {!isSearching && (
            <motion.h1
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...springStandard, delay: 0.1 }}
              className="text-xl font-bold"
            >
              消息中心
            </motion.h1>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isSearching ? (
            <motion.input
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 200, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              type="text"
              placeholder="搜索消息..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white/10 rounded-full px-4 py-2 text-sm outline-none placeholder-white/40"
              autoFocus
            />
          ) : null}
          
          <motion.button
            onClick={() => {
              setIsSearching(!isSearching);
              if (isSearching) setSearchQuery("");
            }}
            whileTap={{ scale: 0.9 }}
            className="p-2"
          >
            <Search size={22} />
          </motion.button>
          
          {!isSearching && (
            <motion.button
              whileTap={{ scale: 0.9 }}
              className="p-2"
            >
              <MoreHorizontal size={22} />
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ============ 消息项组件 ============

interface MessageItemProps {
  item: Conversation & { typeKey: string } | SystemMessage & { typeKey: string };
  index: number;
  isSwiped: boolean;
  onClick: () => void;
  onSwipeOpen: (id: string) => void;
  onDelete: () => void;
  onPin: () => void;
  canPin: boolean;
}

function MessageItem({ item, index, isSwiped, onClick, onSwipeOpen, onDelete, onPin, canPin }: MessageItemProps) {
  const itemRef = useRef<HTMLDivElement>(null);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const currentXRef = useRef(0);
  const isSwipingRef = useRef(false);

  const isPinned = "isPinned" in item && item.isPinned;
  const isMuted = "isMuted" in item && item.isMuted;
  const unreadCount = "unreadCount" in item ? item.unreadCount : (item.isRead ? 0 : 1);
  
  const name = "name" in item ? item.name : item.title;
  const avatar = "avatar" in item ? item.avatar : "";
  const lastMessage = "lastMessage" in item ? item.lastMessage : item.content;
  const time = "lastMessageTime" in item ? item.lastMessageTime : item.timestamp;
  const memberCount = "memberCount" in item ? item.memberCount : undefined;
  const isSystem = !("lastMessage" in item);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    startXRef.current = e.touches[0].clientX;
    startYRef.current = e.touches[0].clientY;
    currentXRef.current = e.touches[0].clientX;
    isSwipingRef.current = false;
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    const dx = startXRef.current - e.touches[0].clientX;
    const dy = Math.abs(e.touches[0].clientY - startYRef.current);
    if (dx > 12 && dy < dx * 0.5) {
      isSwipingRef.current = true;
      e.preventDefault();
    }
    if (isSwipingRef.current && dx > 0) {
      const translateX = Math.min(dx, 160);
      if (itemRef.current) {
        itemRef.current.style.transform = `translateX(${-translateX}px)`;
        itemRef.current.style.transition = "none";
      }
    }
  }, []);

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (!itemRef.current) return;
    const dx = startXRef.current - currentXRef.current;
    itemRef.current.style.transition = "transform 200ms ease-out";
    if (dx > 60) {
      itemRef.current.style.transform = "translateX(-160px)";
      onSwipeOpen(item.id);
    } else {
      itemRef.current.style.transform = "translateX(0)";
      if (!isSwipingRef.current && Math.abs(dx) < 18) {
        onClick();
      }
    }
    isSwipingRef.current = false;
  }, [item.id, onClick, onSwipeOpen]);

  return (
    <motion.div
      ref={itemRef}
      initial={{ opacity: 0, y: 20 }}
      animate={{ 
        opacity: 1, 
        y: 0,
        x: isSwiped ? -160 : 0 
      }}
      transition={{
        ...springStandard,
        delay: index * 0.05,
      }}
      className="relative mb-3"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <motion.div
        className={`rounded-2xl overflow-hidden ${
          isPinned ? "bg-[#F0F7FF]" : "bg-white/5"
        }`}
        whileTap={!isSwiped ? { scale: 0.98 } : {}}
        onClick={onClick}
      >
        <div className="flex items-start gap-3 p-4">
          <div className="relative flex-shrink-0">
            {isSystem ? (
              <div className="w-12 h-12 rounded-full bg-[#B39EEB]/20 flex items-center justify-center">
                <span className="text-2xl">🔔</span>
              </div>
            ) : (
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#B39EEB]/30 to-[#F1A7C5]/30 flex items-center justify-center text-xl overflow-hidden">
                {avatar ? (
                  <img src={avatar} alt={name} className="w-full h-full object-cover" />
                ) : (
                  <span>👤</span>
                )}
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2 min-w-0">
                <h3 className={`font-medium truncate ${isPinned ? "text-blue-900" : "text-white"}`}>
                  {name}
                </h3>
                {"typeKey" in item && item.typeKey && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium flex-shrink-0 ${typeColorMap[item.typeKey] || "bg-white/10 text-white/60"}`}>
                    {typeLabelMap[item.typeKey] || ""}
                  </span>
                )}
                {memberCount && (
                  <span className={`text-xs flex-shrink-0 ${isPinned ? "text-blue-700/60" : "text-white/40"}`}>
                    ({memberCount}人)
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                {isMuted && (
                  <BellOff size={14} className="text-white/40" />
                )}
                <span className={`text-xs ${isPinned ? "text-blue-700/60" : "text-white/40"}`}>
                  {formatTime(time)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <p className={`text-sm truncate pr-2 ${isPinned ? "text-blue-800/70" : "text-white/60"}`}>
                {lastMessage}
              </p>

              {unreadCount > 0 && (
                <motion.div
                  className="flex-shrink-0 min-w-[20px] h-5 bg-[#F1A7C5] rounded-full flex items-center justify-center px-1.5"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ ...springBouncy, delay: 0.3 + index * 0.05 }}
                >
                  <span className="text-[10px] font-bold text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                </motion.div>
              )}
            </div>
          </div>
        </div>

        {isPinned && (
          <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 bg-[#B39EEB]/20 rounded-full">
            <Pin size={12} className="text-[#B39EEB]" />
            <span className="text-[10px] text-[#B39EEB]">置顶</span>
          </div>
        )}
      </motion.div>

      <AnimatePresence>
        {isSwiped && (
          <motion.div
            className="absolute right-0 top-0 bottom-0 flex"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {canPin && (
              <motion.button
                className="w-20 flex flex-col items-center justify-center bg-[#4A90E9] text-white"
                whileTap={{ backgroundColor: "#357ABD" }}
                onClick={onPin}
              >
                <Pin size={20} />
                <span className="text-xs mt-1">{isPinned ? "取消" : "置顶"}</span>
              </motion.button>
            )}
            <motion.button
              className="w-20 flex flex-col items-center justify-center bg-[#FF3B30] text-white"
              whileTap={{ backgroundColor: "#E0352B" }}
              onClick={onDelete}
            >
              <Trash2 size={20} />
              <span className="text-xs mt-1">删除</span>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ============ 空状态组件 ============

function EmptyState() {
  return (
    <motion.div
      className="flex flex-col items-center justify-center py-20"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ ...springStandard, delay: 0.2 }}
    >
      <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-4">
        <Search size={40} className="text-white/30" />
      </div>
      <p className="text-white/40 text-sm">暂无消息</p>
    </motion.div>
  );
}
