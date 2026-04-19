"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useNavigation, ROUTES } from "./navigation-context";
import {
  Headphones,
  Film,
  Users,
  Heart,
  MapPin,
  Mic2,
  Home,
  Compass,
  MessageCircle,
  User,
  Sparkles,
  Map as MapIcon,
  Gift,
  Store,
} from "lucide-react";
import { ROUTES } from "./navigation-context";
import { getAvatarUrl } from "./avatar-data";

// ============ 动画配置常量 ============
// 根据 animation-spec.md 第3节缓动函数
const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };
const SPRING_BOUNCY = { type: "spring" as const, stiffness: 400, damping: 20 };
const SPRING_SOFT = { type: "spring" as const, stiffness: 300, damping: 30 };

// 根据 animation-spec.md 第2节动画时长标准
const DURATION_INSTANT = 0.2;
const DURATION_FAST = 0.25;
const DURATION_STANDARD = 0.3;
const DURATION_SLOW = 0.7;

// ============ 数据配置 ============

// 功能卡片数据
const featureCards = [
  {
    id: "song-match",
    title: "歌曲匹配",
    subtitle: "SONG MATCH",
    icon: Headphones,
    gradient: "from-[#A3D9E8] to-[#B39EEB]",
    bgGradient: "from-[#A3D9E8]/15 to-[#B39EEB]/15",
    overlayGradient: "from-[#A3D9E8] to-[#B39EEB]",
    size: "large" as const,
  },
  {
    id: "movie-quote",
    title: "电影台词",
    subtitle: "MOVIE",
    icon: Film,
    gradient: "from-[#B39EEB] to-[#F1A7C5]",
    bgGradient: "from-[#B39EEB]/15 to-[#F1A7C5]/15",
    overlayGradient: "from-[#B39EEB] to-[#F1A7C5]",
    size: "small" as const,
  },
  {
    id: "condition-match",
    title: "条件匹配",
    subtitle: "MATCH",
    icon: Heart,
    gradient: "from-[#F1A7C5] to-[#FDE0A6]",
    bgGradient: "from-[#F1A7C5]/15 to-[#FDE0A6]/15",
    overlayGradient: "from-[#F1A7C5] to-[#FDE0A6]",
    size: "small" as const,
  },
  {
    id: "nearby",
    title: "身边人",
    subtitle: "NEARBY",
    icon: Users,
    gradient: "from-[#B39EEB] to-[#A3D9E8]",
    bgGradient: "from-[#B39EEB]/15 to-[#A3D9E8]/15",
    overlayGradient: "from-[#B39EEB] to-[#A3D9E8]",
    size: "small" as const,
  },
  {
    id: "encounter",
    title: "迹遇",
    subtitle: "ENCOUNTER",
    icon: MapPin,
    gradient: "from-[#A3D9E8] to-[#22D59C]",
    bgGradient: "from-[#A3D9E8]/15 to-[#22D59C]/15",
    overlayGradient: "from-[#A3D9E8] to-[#22D59C]",
    size: "small" as const,
  },
];

// 底部导航项
const navItems = [
  { id: "home", label: "首页", icon: Home },
  { id: "community", label: "社友圈", icon: Compass },
  { id: "message", label: "消息", icon: MessageCircle, badge: 3 },
  { id: "profile", label: "我的", icon: User },
];

// 地图上的用户头像
const mapUsers = [
  { id: 1, userId: "user1", x: "20%", y: "30%", avatar: getAvatarUrl("user1") },
  { id: 2, userId: "user2", x: "60%", y: "25%", avatar: getAvatarUrl("user2") },
  { id: 3, userId: "user3", x: "75%", y: "55%", avatar: getAvatarUrl("user3") },
  { id: 4, userId: "user4", x: "35%", y: "70%", avatar: getAvatarUrl("user4") },
  { id: 5, userId: "user5", x: "80%", y: "75%", avatar: getAvatarUrl("user5") },
];

// ============ 组件属性 ============
interface HomePageProps {
  onNavigate?: (path: string) => void;
}

// ============ 组件 ============

export default function HomePage({ onNavigate }: HomePageProps) {
  const [activeNav, setActiveNav] = useState("home");

  // 处理功能卡片点击
  const handleFeatureCardClick = (cardId: string) => {
    const routeMap: Record<string, string> = {
      "song-match": "song-match-search-preview.html",
      "movie-quote": "movie-quote-search-preview.html",
      "condition-match": "condition-match-search-preview.html",
      "nearby": "nearby-preview.html",
      "encounter": ROUTES.ENCOUNTER,
    };

    const targetRoute = routeMap[cardId];
    if (targetRoute) {
      if (onNavigate) {
        onNavigate(targetRoute);
      } else {
        // 默认行为：跳转到对应页面
        window.location.href = targetRoute;
      }
    }
  };

  // 处理底部导航点击
  const handleNavClick = (navId: string) => {
    setActiveNav(navId);
    
    const routeMap: Record<string, string> = {
      "home": "home-preview.html",
      "community": "community-preview.html",
      "message": "message-preview.html",
      "profile": "profile-preview.html",
    };

    const targetRoute = routeMap[navId];
    if (targetRoute && navId !== "home") {
      if (onNavigate) {
        onNavigate(targetRoute);
      } else {
        window.location.href = targetRoute;
      }
    }
  };

  // 处理烦恼粉碎机点击
  const handleWorryCrusherClick = () => {
    if (onNavigate) {
      onNavigate(ROUTES.WORRY_CRUSHER);
    } else {
      window.location.href = ROUTES.WORRY_CRUSHER;
    }
  };

  // 处理社交空间地图点击
  const handleSocialSpaceClick = () => {
    if (onNavigate) {
      onNavigate(ROUTES.SOCIAL_SPACE);
    } else {
      // 无 Router 时勿用 /social-space 路径（静态/本地打开会 404），进入地图预览 HTML
      window.location.href = "social-space-map-preview.html";
    }
  };

  // 处理礼物赠送点击
  const handleGiftClick = (type: string) => {
    if (onNavigate) {
      if (type === "virtual") {
        onNavigate(ROUTES.GIFT_VIRTUAL);
      } else if (type === "real") {
        onNavigate(ROUTES.GIFT_REAL);
      } else {
        onNavigate(ROUTES.GIFT_RECORD);
      }
    } else {
      window.location.href = `#/gift/${type}`;
    }
  };

  // 处理商家入驻点击
  const handleMerchantClick = () => {
    if (onNavigate) {
      onNavigate(ROUTES.MERCHANT_REGISTER);
    } else {
      window.location.href = "#/merchant/register";
    }
  };

  // 处理地图用户头像点击 - 跳转到其他用户资料页面
  const handleUserAvatarClick = (userId: string, event: React.MouseEvent) => {
    event.stopPropagation(); // 防止触发地图区域的点击事件
    const targetUrl = `other-user-profile-preview.html?userId=${userId}`;
    if (onNavigate) {
      onNavigate(targetUrl);
    } else {
      window.location.href = targetUrl;
    }
  };

  return (
    <div className="relative w-full min-h-screen bg-[#1E1B38] text-white flex overflow-hidden">
      {/* ========== 全局背景 ========== */}
      <div className="fixed inset-0 bg-gradient-to-br from-[#1C1936] via-[#2B2455] to-[#16142E] pointer-events-none z-0" />

      {/* 装饰光晕 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-32 -left-32 w-[600px] h-[600px] bg-[#F1A7C5]/10 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-[#A3D9E8]/10 rounded-full blur-[140px]" />
        <div className="absolute -bottom-40 left-0 w-96 h-96 bg-[#B39EEB]/15 rounded-full blur-[100px]" />
      </div>

      {/* ========== 主内容区域 ========== */}
      <main className="relative z-10 flex-1 flex flex-col overflow-hidden">
        {/* 页面标题 - 根据 animation-spec.md 4.1 淡入上移 */}
        <motion.header
          className="px-4 pt-12 pb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION_SLOW }}
        >
          <h1 className="text-xl font-bold text-white">IU空间</h1>
        </motion.header>

        {/* 可滚动内容 */}
        <div className="flex-1 overflow-y-auto px-4 pb-32">
          {/* 功能卡片网格 - 2列不对称布局 */}
          <motion.div
            className="grid grid-cols-2 gap-3 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.1 }}
          >
            {/* 歌曲匹配 - 大卡片 (占2行) */}
            <motion.div
              className="row-span-2 relative overflow-hidden rounded-[28px] p-5 border border-white/10 cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${featureCards[0].bgGradient})`,
                backdropFilter: "blur(20px)",
              }}
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleFeatureCardClick(featureCards[0].id)}
            >
              {/* 背景渐变遮罩 */}
              <div className={`absolute inset-0 opacity-20 bg-gradient-to-br ${featureCards[0].overlayGradient}`} />
              
              <div className="relative z-10 h-full flex flex-col justify-between min-h-[200px]">
                <div>
                  <h3 className="text-lg font-extrabold text-white mb-1">{featureCards[0].title}</h3>
                  <p className="text-white/40 text-[10px] font-medium tracking-wider">{featureCards[0].subtitle}</p>
                </div>
                
                <div className="flex justify-end">
                  <div className={`w-14 h-14 rounded-[18px] flex items-center justify-center bg-gradient-to-br ${featureCards[0].gradient} shadow-[0_8px_32px_rgba(179,158,235,0.4)] border border-white/20`}>
                    <Headphones size={28} className="text-white" />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* 电影台词 */}
            <motion.div
              className="relative overflow-hidden rounded-[28px] p-4 border border-white/10 cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${featureCards[1].bgGradient})`,
                backdropFilter: "blur(20px)",
              }}
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleFeatureCardClick(featureCards[1].id)}
            >
              <div className={`absolute inset-0 opacity-20 bg-gradient-to-br ${featureCards[1].overlayGradient}`} />
              
              <div className="relative z-10 flex flex-col justify-between h-full min-h-[90px]">
                <div>
                  <h3 className="text-base font-bold text-white mb-0.5">{featureCards[1].title}</h3>
                  <p className="text-white/40 text-[10px] font-medium tracking-wider">{featureCards[1].subtitle}</p>
                </div>
                
                <div className="flex justify-end">
                  <Film size={24} className="text-white/80" />
                </div>
              </div>
            </motion.div>

            {/* 条件匹配 */}
            <motion.div
              className="relative overflow-hidden rounded-[28px] p-4 border border-white/10 cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${featureCards[2].bgGradient})`,
                backdropFilter: "blur(20px)",
              }}
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleFeatureCardClick(featureCards[2].id)}
            >
              <div className={`absolute inset-0 opacity-20 bg-gradient-to-br ${featureCards[2].overlayGradient}`} />
              
              <div className="relative z-10 flex flex-col justify-between h-full min-h-[90px]">
                <div>
                  <h3 className="text-base font-bold text-white mb-0.5">{featureCards[2].title}</h3>
                  <p className="text-white/40 text-[10px] font-medium tracking-wider">{featureCards[2].subtitle}</p>
                </div>
                
                <div className="flex justify-end">
                  <Heart size={24} className="text-white/80" />
                </div>
              </div>
            </motion.div>

            {/* 身边人 */}
            <motion.div
              className="relative overflow-hidden rounded-[28px] p-4 border border-white/10 cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${featureCards[3].bgGradient})`,
                backdropFilter: "blur(20px)",
              }}
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleFeatureCardClick(featureCards[3].id)}
            >
              <div className={`absolute inset-0 opacity-20 bg-gradient-to-br ${featureCards[3].overlayGradient}`} />
              
              <div className="relative z-10 flex flex-col justify-between h-full min-h-[90px]">
                <div>
                  <h3 className="text-base font-bold text-white mb-0.5">{featureCards[3].title}</h3>
                  <p className="text-white/40 text-[10px] font-medium tracking-wider">{featureCards[3].subtitle}</p>
                </div>
                
                <div className="flex justify-end">
                  <Users size={24} className="text-white/80" />
                </div>
              </div>
            </motion.div>

            {/* 迹遇 */}
            <motion.div
              className="relative overflow-hidden rounded-[28px] p-4 border border-white/10 cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${featureCards[4].bgGradient})`,
                backdropFilter: "blur(20px)",
              }}
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleFeatureCardClick(featureCards[4].id)}
            >
              <div className={`absolute inset-0 opacity-20 bg-gradient-to-br ${featureCards[4].overlayGradient}`} />
              
              <div className="relative z-10 flex flex-col justify-between h-full min-h-[90px]">
                <div>
                  <h3 className="text-base font-bold text-white mb-0.5">{featureCards[4].title}</h3>
                  <p className="text-white/40 text-[10px] font-medium tracking-wider">{featureCards[4].subtitle}</p>
                </div>
                
                <div className="flex justify-end">
                  <MapPin size={24} className="text-white/80" />
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* 礼物与商城模块 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION_SLOW, delay: 0.3 }}
          className="mt-6"
        >
          <h2 className="text-lg font-bold text-white mb-3">礼物与商城</h2>
          <div className="grid grid-cols-2 gap-3">
            <motion.div
              className="relative overflow-hidden rounded-[20px] p-4 border border-white/10 cursor-pointer bg-gradient-to-br from-[#F1A7C5]/10 to-[#B39EEB]/10 backdrop-blur-sm"
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleGiftClick("virtual")}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F1A7C5] to-[#B39EEB] flex items-center justify-center">
                  <Gift size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">虚拟礼物</h3>
                  <p className="text-[10px] text-white/40">送TA一份惊喜</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="relative overflow-hidden rounded-[20px] p-4 border border-white/10 cursor-pointer bg-gradient-to-br from-[#A3D9E8]/10 to-[#22D59C]/10 backdrop-blur-sm"
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleGiftClick("real")}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#A3D9E8] to-[#22D59C] flex items-center justify-center">
                  <Gift size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">现实礼物</h3>
                  <p className="text-[10px] text-white/40">实物配送</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="relative overflow-hidden rounded-[20px] p-4 border border-white/10 cursor-pointer bg-gradient-to-br from-[#FDE0A6]/10 to-[#F1A7C5]/10 backdrop-blur-sm"
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleGiftClick("record")}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FDE0A6] to-[#F1A7C5] flex items-center justify-center">
                  <Gift size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">礼物记录</h3>
                  <p className="text-[10px] text-white/40">收赠管理</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="relative overflow-hidden rounded-[20px] p-4 border border-white/10 cursor-pointer bg-gradient-to-br from-[#22D59C]/10 to-[#B39EEB]/10 backdrop-blur-sm"
              whileHover={{ scale: 1.02, y: -4 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleMerchantClick}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#22D59C] to-[#B39EEB] flex items-center justify-center">
                  <Store size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">商家入驻</h3>
                  <p className="text-[10px] text-white/40">开启经营</p>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* 社交空间 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION_SLOW, delay: 0.2 }}
          className="mt-6"
        >
            <h2 className="text-lg font-bold text-white mb-3">社交空间</h2>
            
            {/* 地图区域 */}
            <motion.div
              className="relative rounded-[32px] overflow-hidden border border-white/10 h-[280px] cursor-pointer"
              style={{
                background: "linear-gradient(135deg, rgba(30,27,56,0.8) 0%, rgba(43,36,85,0.8) 100%)",
                backdropFilter: "blur(20px)",
              }}
              whileHover={{ scale: 1.01 }}
              onClick={handleSocialSpaceClick}
            >
              {/* 西安市地图背景 */}
              <motion.div 
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                style={{
                  backgroundImage: `url('https://api.mapbox.com/styles/v1/mapbox/dark-v11/static/108.9398,34.3416,11,0/800x600?access_token=pk.eyJ1IjoiZGVtbyIsImEiOiJja2Z5b3J0eXQwMXJ6MnJ0c2x0eWJ6eW5iIn0.1')`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              />
              
              {/* 暗色叠加层 */}
              <div className="absolute inset-0 bg-[#1E1B38]/40" />
              
              {/* 顶部渐变遮罩 */}
              <div 
                className="absolute top-0 left-0 right-0 h-24"
                style={{
                  background: 'linear-gradient(to bottom, #1E1B38 0%, transparent 100%)',
                }}
              />
              
              {/* 底部渐变遮罩 */}
              <div 
                className="absolute bottom-0 left-0 right-0 h-24"
                style={{
                  background: 'linear-gradient(to top, #1E1B38 0%, transparent 100%)',
                }}
              />
              
              {/* 地图网格背景 - 作为加载占位 */}
              <div 
                className="absolute inset-0 opacity-5"
                style={{
                  backgroundImage: `
                    linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                    linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
                  `,
                  backgroundSize: '40px 40px',
                }}
              />

              {/* 地图装饰圆点 */}
              <div className="absolute top-1/4 left-1/4 w-2 h-2 rounded-full bg-[#B39EEB]/30" />
              <div className="absolute top-1/3 right-1/3 w-1.5 h-1.5 rounded-full bg-[#F1A7C5]/30" />
              <div className="absolute bottom-1/3 left-1/3 w-1 h-1 rounded-full bg-[#A3D9E8]/30" />
              <div className="absolute bottom-1/4 right-1/4 w-2 h-2 rounded-full bg-[#FDE0A6]/30" />

              {/* 中心定位标记 - 根据 animation-spec.md 6.8 心跳效果 */}
              <motion.div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <div className="relative">
                  <div className="w-16 h-16 rounded-full bg-[#B39EEB]/20 animate-ping absolute" />
                  <div className="w-16 h-16 rounded-full bg-[#B39EEB]/30 flex items-center justify-center relative">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] flex items-center justify-center">
                      <MapPin size={20} className="text-white" fill="white" />
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* 周围用户头像 - 根据 animation-spec.md 6.2 浮动效果 */}
              {mapUsers.map((user, index) => (
                <motion.div
                  key={user.id}
                  className="absolute"
                  style={{ left: user.x, top: user.y }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + index * 0.1, ...SPRING_SOFT }}
                >
                  <motion.div
                    className="relative"
                    animate={{ y: [0, -5, 0] }}
                    transition={{ duration: 3 + index * 0.5, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <div
                      className="w-10 h-10 rounded-full p-0.5 bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] cursor-pointer hover:scale-110 transition-transform duration-200"
                      onClick={(e) => handleUserAvatarClick(user.userId, e)}
                    >
                      <img
                        src={user.avatar}
                        alt="User"
                        className="w-full h-full rounded-full object-cover border-2 border-[#1E1B38]"
                      />
                    </div>
                    {/* 在线状态 */}
                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-[#22D59C] rounded-full border-2 border-[#1E1B38]" />
                  </motion.div>
                </motion.div>
              ))}

              {/* 地图标签 */}
              <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/30 backdrop-blur-sm">
                <MapIcon size={14} className="text-white/70" />
                <span className="text-xs text-white/70">附近 128 人</span>
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* 烦恼粉碎机浮动按钮 - 根据 animation-spec.md 5.2 悬停效果 + 6.1 呼吸缩放 */}
        <motion.button
          className="fixed bottom-28 right-5 w-14 h-14 rounded-full bg-gradient-to-br from-[#F1A7C5] to-[#B39EEB] shadow-[0_8px_32px_rgba(179,158,235,0.4)] border border-white/20 flex items-center justify-center z-40 overflow-hidden group"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, ...SPRING_BOUNCY }}
          onClick={handleWorryCrusherClick}
        >
          {/* 悬停遮罩 */}
          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
          
          {/* 旋转装饰 - 根据 animation-spec.md 6.9 行星轨道 */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 opacity-20"
          >
            <Sparkles className="absolute top-2 left-2 text-white" size={10} />
            <Sparkles className="absolute bottom-2 right-2 text-white" size={10} />
          </motion.div>
          
          <Mic2 size={24} className="text-white relative z-10" />
        </motion.button>

        {/* 底部导航栏 - 根据 component-spec.md 6.7 */}
        <nav
          className="fixed bottom-0 left-0 right-0 z-30 pb-6 pt-3 px-4 rounded-t-[32px]"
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
              const isActive = activeNav === item.id;
              
              return (
                <motion.button
                  key={item.id}
                  className="relative flex flex-col items-center gap-1 py-2 px-4"
                  onClick={() => handleNavClick(item.id)}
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
                    {item.badge && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-[#F1A7C5] rounded-full flex items-center justify-center">
                        <span className="text-[10px] font-bold text-white">{item.badge}</span>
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
      </main>
    </div>
  );
}
