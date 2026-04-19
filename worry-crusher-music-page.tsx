"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, Heart, Play, Pause, SkipBack, SkipForward, Share2 } from "lucide-react";
import { musicRecommendations, shuffleArray, MusicRecommendation } from "./worry-crusher-data";

interface WorryCrusherMusicPageProps {
  onBack: () => void;
}

function MusicCard({
  music,
  isPlaying,
  onPlay,
  index,
}: {
  music: MusicRecommendation;
  isPlaying: boolean;
  onPlay: () => void;
  index: number;
}) {
  return (
    <motion.div
      className="bg-white rounded-2xl p-4 flex items-center gap-4 shadow-sm mb-3"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1, type: "spring", stiffness: 300, damping: 25 }}
      whileTap={{ scale: 0.98 }}
      onClick={onPlay}
    >
      <div className="relative w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
        <img src={music.cover} alt={music.name} className="w-full h-full object-cover" />
        {isPlaying && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <div className="flex gap-0.5">
              {[...Array(3)].map((_, i) => (
                <motion.div
                  key={i}
                  className="w-1 h-4 bg-white rounded-full"
                  animate={{ height: [4, 16, 4] }}
                  transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-base font-bold text-[#1A1033] truncate">{music.name}</h3>
        <p className="text-sm text-[#1A1033]/60 truncate">{music.artist}</p>
        <p className="text-xs text-[#1A1033]/40 mt-1">{music.duration}</p>
      </div>
      <motion.button
        className={`w-10 h-10 rounded-full flex items-center justify-center ${
          isPlaying ? "bg-[#B39EEB]" : "bg-[#B39EEB]/20"
        }`}
        whileTap={{ scale: 0.9 }}
      >
        {isPlaying ? (
          <Pause className="w-5 h-5 text-white" />
        ) : (
          <Play className="w-5 h-5 text-[#B39EEB] ml-0.5" />
        )}
      </motion.button>
    </motion.div>
  );
}

function MusicPlayerPage({
  music,
  isFavorite,
  onToggleFavorite,
  onBack,
  currentIndex,
  totalCount,
  onPrev,
  onNext,
  isPlaying,
  onTogglePlay,
  progress,
}: {
  music: MusicRecommendation;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onBack: () => void;
  currentIndex: number;
  totalCount: number;
  onPrev: () => void;
  onNext: () => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  progress: number;
}) {
  const [currentLyricIndex, setCurrentLyricIndex] = useState(0);
  const lyricsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // 模拟歌词滚动
    const interval = setInterval(() => {
      if (isPlaying && music.lyrics) {
        setCurrentLyricIndex((prev) => {
          const next = prev + 1;
          return next >= music.lyrics!.length ? 0 : next;
        });
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [isPlaying, music.lyrics]);

  useEffect(() => {
    if (lyricsRef.current && currentLyricIndex > 2) {
      lyricsRef.current.scrollTop = (currentLyricIndex - 2) * 28;
    }
  }, [currentLyricIndex]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col"
      style={{ background: "linear-gradient(180deg, #1A1033 0%, #2D1B69 100%)" }}
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      {/* 导航栏 */}
      <div className="flex items-center justify-between px-4 py-3">
        <button className="flex items-center gap-1 text-white" onClick={onBack}>
          <ChevronLeft className="w-5 h-5" />
          <span className="text-sm">返回推荐列表</span>
        </button>
        <span className="text-sm text-white/60">音乐推荐 {currentIndex + 1}/{totalCount}</span>
      </div>

      {/* 内容区域 */}
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        {/* 专辑封面 */}
        <motion.div
          className="relative w-48 h-48 mb-8"
          animate={{ rotate: isPlaying ? 360 : 0 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        >
          <div className="absolute inset-0 rounded-full overflow-hidden shadow-2xl">
            <img src={music.cover} alt={music.name} className="w-full h-full object-cover" />
          </div>
          <div className="absolute inset-4 rounded-full bg-[#1A1033]/20 backdrop-blur-sm" />
        </motion.div>

        {/* 歌曲信息 */}
        <h2 className="text-2xl font-bold text-white mb-2">{music.name}</h2>
        <p className="text-base text-white/60 mb-8">{music.artist}</p>

        {/* 进度条 */}
        <div className="w-full max-w-sm mb-6">
          <div className="h-1 bg-white/20 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between mt-2 text-xs text-white/40">
            <span>1:23</span>
            <span>{music.duration}</span>
          </div>
        </div>

        {/* 播放控制 */}
        <div className="flex items-center gap-8 mb-8">
          <motion.button
            className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center"
            whileTap={{ scale: 0.9 }}
            onClick={onPrev}
          >
            <SkipBack className="w-6 h-6 text-white" />
          </motion.button>
          <motion.button
            className="w-16 h-16 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] flex items-center justify-center"
            whileTap={{ scale: 0.95 }}
            onClick={onTogglePlay}
          >
            {isPlaying ? (
              <Pause className="w-8 h-8 text-white" />
            ) : (
              <Play className="w-8 h-8 text-white ml-1" />
            )}
          </motion.button>
          <motion.button
            className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center"
            whileTap={{ scale: 0.9 }}
            onClick={onNext}
          >
            <SkipForward className="w-6 h-6 text-white" />
          </motion.button>
        </div>

        {/* 歌词 */}
        {music.lyrics && (
          <div
            ref={lyricsRef}
            className="w-full max-w-sm h-32 overflow-hidden text-center"
          >
            {music.lyrics.map((line, index) => (
              <motion.p
                key={index}
                className={`text-sm py-1 transition-all duration-300 ${
                  index === currentLyricIndex
                    ? "text-lg font-medium text-[#B39EEB]"
                    : "text-white/40"
                }`}
                animate={{
                  scale: index === currentLyricIndex ? 1.1 : 1,
                  opacity: Math.abs(index - currentLyricIndex) > 2 ? 0.3 : 1,
                }}
              >
                {line}
              </motion.p>
            ))}
          </div>
        )}
      </div>

      {/* 底部操作栏 */}
      <div className="p-6">
        <div className="flex justify-between items-center">
          <motion.button
            className="flex items-center gap-2"
            onClick={onToggleFavorite}
            whileTap={{ scale: 0.9 }}
          >
            <Heart className={`w-6 h-6 ${isFavorite ? "fill-[#F1A7C5] text-[#F1A7C5]" : "text-white"}`} />
            <span className="text-white text-sm">{isFavorite ? "已收藏" : "收藏"}</span>
          </motion.button>
          <motion.button className="flex items-center gap-2" whileTap={{ scale: 0.9 }}>
            <Share2 className="w-6 h-6 text-white" />
            <span className="text-white text-sm">分享</span>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

export default function WorryCrusherMusicPage({ onBack }: WorryCrusherMusicPageProps) {
  const [musics, setMusics] = useState<MusicRecommendation[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [selectedMusic, setSelectedMusic] = useState<MusicRecommendation | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setMusics(shuffleArray(musicRecommendations));
    const savedFavorites = localStorage.getItem("worry-crusher-music-favorites");
    if (savedFavorites) setFavorites(new Set(JSON.parse(savedFavorites)));
  }, []);

  // 模拟播放进度
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            // 播放下一首
            const nextIndex = selectedIndex === musics.length - 1 ? 0 : selectedIndex + 1;
            setSelectedIndex(nextIndex);
            setSelectedMusic(musics[nextIndex]);
            setPlayingId(musics[nextIndex].id);
            return 0;
          }
          return prev + 0.5;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, selectedIndex, musics]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(id)) newFavorites.delete(id);
      else newFavorites.add(id);
      localStorage.setItem("worry-crusher-music-favorites", JSON.stringify([...newFavorites]));
      return newFavorites;
    });
  };

  const playMusic = (music: MusicRecommendation, index: number) => {
    if (playingId === music.id) {
      setIsPlaying(!isPlaying);
    } else {
      setSelectedMusic(music);
      setSelectedIndex(index);
      setPlayingId(music.id);
      setIsPlaying(true);
      setProgress(0);
    }
  };

  const closePlayer = () => {
    setSelectedMusic(null);
    setIsPlaying(false);
  };

  const togglePlay = () => setIsPlaying(!isPlaying);

  const goToPrev = () => {
    const newIndex = selectedIndex === 0 ? musics.length - 1 : selectedIndex - 1;
    setSelectedIndex(newIndex);
    setSelectedMusic(musics[newIndex]);
    setPlayingId(musics[newIndex].id);
    setProgress(0);
  };

  const goToNext = () => {
    const newIndex = selectedIndex === musics.length - 1 ? 0 : selectedIndex + 1;
    setSelectedIndex(newIndex);
    setSelectedMusic(musics[newIndex]);
    setPlayingId(musics[newIndex].id);
    setProgress(0);
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-[#FFF8E7] to-[#FFE4B5] z-50 flex flex-col">
      <div className="flex items-center px-4 py-3">
        <button className="flex items-center gap-1 text-[#1A1033]" onClick={onBack}>
          <ChevronLeft className="w-5 h-5" />
          <span className="text-base font-medium">好听的</span>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {musics.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full">
            <p className="text-[#1A1033]/60 text-center">暂无音乐推荐，怪兽正在为你寻找~</p>
          </div>
        ) : (
          musics.map((music, index) => (
            <MusicCard
              key={music.id}
              music={music}
              isPlaying={playingId === music.id && isPlaying}
              onPlay={() => playMusic(music, index)}
              index={index}
            />
          ))
        )}
      </div>
      <AnimatePresence>
        {selectedMusic && (
          <MusicPlayerPage
            music={selectedMusic}
            isFavorite={favorites.has(selectedMusic.id)}
            onToggleFavorite={() => toggleFavorite(selectedMusic.id)}
            onBack={closePlayer}
            currentIndex={selectedIndex}
            totalCount={musics.length}
            onPrev={goToPrev}
            onNext={goToNext}
            isPlaying={isPlaying}
            onTogglePlay={togglePlay}
            progress={progress}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
