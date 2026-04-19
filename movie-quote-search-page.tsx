"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, Search, Film, Clapperboard, X, Quote } from "lucide-react";
import StarBackground from "./components/StarBackground";
import MatchAnimation from "./components/MatchAnimation";

// ============ 动画配置常量 ============
const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };
const SPRING_BOUNCY = { type: "spring" as const, stiffness: 400, damping: 20 };
const EASE_OUT_BACK = [0.175, 0.885, 0.32, 1.275];

const DURATION_INSTANT = 0.2;
const DURATION_FAST = 0.25;
const DURATION_STANDARD = 0.3;
const DURATION_SLOW = 0.7;

// ============ 模拟搜索数据 ============
const MOCK_MOVIES = [
  {
    id: 1,
    title: "怦然心动",
    actor: "玛德琳·卡罗尔",
    quote: "有一天你会遇到一个彩虹般的人...",
    type: "movie",
  },
  {
    id: 2,
    title: "肖申克的救赎",
    actor: "蒂姆·罗宾斯",
    quote: "希望是美好的，也许是人间至善...",
    type: "movie",
  },
  {
    id: 3,
    title: "泰坦尼克号",
    actor: "莱昂纳多·迪卡普里奥",
    quote: "You jump, I jump...",
    type: "movie",
  },
  {
    id: 4,
    title: "这个杀手不太冷",
    actor: "让·雷诺",
    quote: "人生总是那么痛苦吗？",
    type: "movie",
  },
  {
    id: 5,
    title: "阿甘正传",
    actor: "汤姆·汉克斯",
    quote: "生活就像一盒巧克力...",
    type: "movie",
  },
  {
    id: 6,
    title: "大话西游之大圣娶亲",
    actor: "周星驰",
    quote: "曾经有一份真诚的爱情放在我面前...",
    type: "movie",
  },
  {
    id: 7,
    title: "楚门的世界",
    actor: "金·凯瑞",
    quote: "假如再也见不到你，祝你早安、午安、晚安...",
    type: "movie",
  },
  {
    id: 8,
    title: "千与千寻",
    actor: "柊瑠美",
    quote: "不管前方的路有多苦...",
    type: "movie",
  },
];

// ============ 组件属性 ============
interface MovieQuoteSearchPageProps {
  onNavigate?: (path: string) => void;
}

// ============ 搜索结果类型 ============
interface SearchResult {
  id: number;
  title: string;
  actor: string;
  quote: string;
  type: string;
}

// ============ 组件 ============

export default function MovieQuoteSearchPage({ onNavigate }: MovieQuoteSearchPageProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<SearchResult | null>(null);
  const [isMatching, setIsMatching] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // 自动获取焦点
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  // 实时搜索
  useEffect(() => {
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const filtered = MOCK_MOVIES.filter(
        (movie) =>
          movie.title.toLowerCase().includes(query) ||
          movie.actor.toLowerCase().includes(query) ||
          movie.quote.toLowerCase().includes(query)
      ).slice(0, 6);
      setSearchResults(filtered);
      setShowResults(true);
    } else {
      setSearchResults([]);
      setShowResults(false);
      setSelectedMovie(null);
    }
  }, [searchQuery]);

  // 处理返回
  const handleBack = () => {
    if (onNavigate) {
      onNavigate("home-preview.html");
    } else {
      window.location.href = "home-preview.html";
    }
  };

  // 处理搜索输入
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  // 清除搜索
  const handleClear = () => {
    setSearchQuery("");
    setSelectedMovie(null);
    inputRef.current?.focus();
  };

  // 选择电影
  const handleSelectMovie = (movie: SearchResult) => {
    setSelectedMovie(movie);
    setSearchQuery(movie.title);
    setShowResults(false);
  };

  // 开始匹配
  const handleStartMatch = () => {
    if (!selectedMovie && !searchQuery.trim()) return;
    setIsMatching(true);
  };

  // 匹配动画完成
  const handleMatchComplete = () => {
    if (onNavigate) {
      onNavigate("movie-quote-result-preview.html");
    } else {
      window.location.href = "movie-quote-result-preview.html";
    }
  };

  // 判断是否可以开始匹配
  const canStartMatch = selectedMovie !== null || searchQuery.trim().length > 0;

  return (
    <div className="relative w-full min-h-screen bg-[#1E1B38] text-white flex overflow-hidden">
      {/* ========== 星空背景 ========== */}
      <StarBackground starCount={60} showMeteors={true} />

      {/* ========== 主内容区域 ========== */}
      <main className="relative z-10 flex-1 flex flex-col">
        {/* 顶部导航栏 */}
        <motion.header
          className="flex items-center gap-4 px-4 pt-12 pb-4"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION_SLOW }}
        >
          {/* 返回按钮 */}
          <motion.button
            onClick={handleBack}
            className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white/70 hover:bg-white/[0.1] hover:text-white transition-colors"
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.05 }}
          >
            <ChevronLeft size={24} />
          </motion.button>

          {/* 标题 */}
          <h1 className="text-lg font-bold text-white">电影台词匹配</h1>
        </motion.header>

        {/* 可滚动内容区域 */}
        <div className="flex-1 overflow-y-auto px-4 pb-8">
          {/* 搜索区域 */}
          <motion.div
            className="mt-8 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.1 }}
          >
            {/* 搜索框 */}
            <motion.div
              className={`relative flex items-center gap-3 rounded-[28px] px-5 py-4 border transition-all duration-300 ${
                isFocused
                  ? "border-[#FDE0A6]/50 bg-white/[0.06] shadow-[0_0_24px_rgba(253,224,166,0.15)]"
                  : "border-white/[0.06] bg-white/[0.02]"
              }`}
            >
              <Search
                size={22}
                className={`shrink-0 transition-colors duration-300 ${
                  isFocused ? "text-[#FDE0A6]" : "text-white/40"
                }`}
              />
              <input
                ref={inputRef}
                type="text"
                placeholder="搜索电影名称、主演或台词内容..."
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                className="flex-1 bg-transparent text-white placeholder-white/30 outline-none font-medium text-base"
              />

              {/* 清除按钮 */}
              <AnimatePresence>
                {searchQuery && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: DURATION_INSTANT }}
                    onClick={handleClear}
                    className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-white/50 hover:bg-white/20 hover:text-white/70 transition-colors"
                  >
                    <X size={14} />
                  </motion.button>
                )}
              </AnimatePresence>

              {/* 电影图标 */}
              <motion.button
                whileTap={{ scale: 0.9 }}
                whileHover={{ scale: 1.1 }}
                className="text-white/30 hover:text-[#FDE0A6] transition-colors"
              >
                <Clapperboard size={20} />
              </motion.button>
            </motion.div>

            {/* 搜索下拉结果 */}
            <AnimatePresence>
              {showResults && searchResults.length > 0 && (
                <motion.div
                  className="mt-3 rounded-[24px] bg-white/[0.04] backdrop-blur-xl border border-white/[0.06] overflow-hidden"
                  initial={{ opacity: 0, y: -10, height: 0 }}
                  animate={{ opacity: 1, y: 0, height: "auto" }}
                  exit={{ opacity: 0, y: -10, height: 0 }}
                  transition={{ duration: DURATION_FAST }}
                >
                  {searchResults.map((movie, index) => (
                    <motion.button
                      key={movie.id}
                      onClick={() => handleSelectMovie(movie)}
                      className={`w-full flex items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-white/[0.04] ${
                        index !== searchResults.length - 1 ? "border-b border-white/[0.04]" : ""
                      }`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {/* 电影图标 */}
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FDE0A6]/20 to-[#F1A7C5]/20 flex items-center justify-center">
                        <Film size={18} className="text-[#FDE0A6]" />
                      </div>

                      {/* 电影信息 */}
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium truncate">{movie.title}</p>
                        <p className="text-white/40 text-sm truncate">{movie.actor}</p>
                        <p className="text-white/30 text-xs truncate mt-0.5">"{movie.quote}"</p>
                      </div>

                      {/* 选中指示 */}
                      {selectedMovie?.id === movie.id && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-5 h-5 rounded-full bg-gradient-to-r from-[#FDE0A6] to-[#F1A7C5] flex items-center justify-center"
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </motion.div>
                      )}
                    </motion.button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* 无搜索结果 */}
            <AnimatePresence>
              {showResults && searchQuery && searchResults.length === 0 && (
                <motion.div
                  className="mt-3 rounded-[24px] bg-white/[0.04] backdrop-blur-xl border border-white/[0.06] px-5 py-8 text-center"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: DURATION_FAST }}
                >
                  <Film size={40} className="mx-auto text-white/20 mb-3" />
                  <p className="text-white/50 text-sm">未找到相关电影</p>
                  <p className="text-white/30 text-xs mt-1">试试其他关键词吧</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* 标语区域 */}
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.2, ease: EASE_OUT_BACK }}
          >
            <motion.p
              className="text-white/60 text-base leading-relaxed"
              animate={{ opacity: [0.4, 0.7, 0.4] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              茫茫世界，我们可以根据一句台词相遇
            </motion.p>
          </motion.div>

          {/* 装饰元素 */}
          <motion.div
            className="flex justify-center mb-8"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: DURATION_SLOW, delay: 0.3 }}
          >
            <div className="relative">
              {/* 电影胶片装饰 */}
              <motion.div
                animate={{ y: [0, -8, 0], rotate: [0, 5, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              >
                <Film size={48} className="text-[#FDE0A6]/40" />
              </motion.div>

              {/* 环绕的小光点 */}
              {[...Array(4)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 rounded-full bg-[#FDE0A6]"
                  style={{
                    left: `${20 + i * 20}%`,
                    top: `${10 + (i % 2) * 80}%`,
                  }}
                  animate={{
                    scale: [1, 1.5, 1],
                    opacity: [0.3, 0.8, 0.3],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.3,
                  }}
                />
              ))}
            </div>
          </motion.div>

          {/* 已选电影展示 */}
          <AnimatePresence>
            {selectedMovie && (
              <motion.div
                className="mb-8"
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ duration: DURATION_STANDARD }}
              >
                <div className="rounded-[24px] bg-gradient-to-br from-[#FDE0A6]/10 to-[#F1A7C5]/10 backdrop-blur-xl border border-white/[0.08] p-5">
                  <p className="text-white/40 text-xs mb-3 uppercase tracking-wider">已选电影</p>
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FDE0A6] to-[#F1A7C5] flex items-center justify-center shadow-[0_8px_32px_rgba(253,224,166,0.3)]">
                      <Film size={28} className="text-white" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-bold text-lg truncate">{selectedMovie.title}</p>
                      <p className="text-white/50 text-sm">{selectedMovie.actor}</p>
                      <p className="text-white/40 text-xs truncate mt-1">"{selectedMovie.quote}"</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 开始匹配按钮 */}
          <motion.div
            className="mt-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.4 }}
          >
            <motion.button
              onClick={handleStartMatch}
              disabled={!canStartMatch}
              className={`w-full py-4 rounded-full text-base font-bold transition-all duration-300 ${
                canStartMatch
                  ? "bg-gradient-to-r from-[#FDE0A6] to-[#F1A7C5] text-white shadow-[0_8px_32px_rgba(253,224,166,0.4)]"
                  : "bg-white/10 text-white/40 cursor-not-allowed"
              }`}
              whileTap={canStartMatch ? { scale: 0.97 } : {}}
              whileHover={canStartMatch ? { scale: 1.02, y: -2 } : {}}
            >
              <span className="flex items-center justify-center gap-2">
                <SparklesIcon />
                开始匹配
              </span>
            </motion.button>

            {/* 提示文字 */}
            <p className="text-center text-white/30 text-xs mt-4">
              匹配成功后将为您寻找同频的电影灵魂
            </p>
          </motion.div>
        </div>
      </main>

      {/* ========== 匹配动画 ========== */}
      <MatchAnimation
        type="movie"
        isVisible={isMatching}
        title={selectedMovie?.title || searchQuery || "未知电影"}
        subtitle={selectedMovie?.actor}
        duration={1500}
        onComplete={handleMatchComplete}
      />
    </div>
  );
}

// ============ 星星图标组件 ============
function SparklesIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M19 17v4" />
      <path d="M3 5h4" />
      <path d="M17 19h4" />
    </svg>
  );
}
