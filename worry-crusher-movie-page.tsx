"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, Heart, Star, Clock, Eye } from "lucide-react";
import { movieRecommendations, shuffleArray, MovieRecommendation } from "./worry-crusher-data";

interface WorryCrusherMoviePageProps {
  onBack: () => void;
}

function MovieCard({
  movie,
  isFavorite,
  onToggleFavorite,
  onClick,
  index,
}: {
  movie: MovieRecommendation;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onClick: () => void;
  index: number;
}) {
  return (
    <motion.div
      className="relative rounded-xl overflow-hidden shadow-sm cursor-pointer"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.05, type: "spring", stiffness: 300, damping: 25 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
    >
      <div className="aspect-[2/3]">
        <img src={movie.poster} alt={movie.name} className="w-full h-full object-cover" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-3">
        <h3 className="text-sm font-bold text-white mb-1 truncate">{movie.name}</h3>
        <div className="flex items-center gap-1">
          <Star className="w-3 h-3 fill-[#FDE0A6] text-[#FDE0A6]" />
          <span className="text-xs text-white">{movie.rating}</span>
        </div>
      </div>
      <motion.button
        className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center"
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite();
        }}
        whileTap={{ scale: 0.9 }}
      >
        <motion.div animate={isFavorite ? { scale: [1, 1.3, 1] } : { scale: 1 }} transition={{ duration: 0.3 }}>
          <Heart className={`w-4 h-4 ${isFavorite ? "fill-[#F1A7C5] text-[#F1A7C5]" : "text-white"}`} />
        </motion.div>
      </motion.button>
    </motion.div>
  );
}

function MovieDetailPage({
  movie,
  isFavorite,
  onToggleFavorite,
  onBack,
  currentIndex,
  totalCount,
  onPrev,
  onNext,
}: {
  movie: MovieRecommendation;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onBack: () => void;
  currentIndex: number;
  totalCount: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isWantToWatch, setIsWantToWatch] = useState(false);

  return (
    <motion.div
      className="fixed inset-0 bg-white z-50 flex flex-col"
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <button className="flex items-center gap-1 text-[#1A1033]" onClick={onBack}>
          <ChevronLeft className="w-5 h-5" />
          <span className="text-sm">返回推荐列表</span>
        </button>
        <span className="text-sm text-[#1A1033]/60">{currentIndex + 1}/{totalCount}</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="relative aspect-[3/4] max-h-[50vh]">
          <img src={movie.poster} alt={movie.name} className="w-full h-full object-cover" />
        </div>

        <div className="p-4">
          <h1 className="text-2xl font-bold text-[#1A1033] mb-2">{movie.name}</h1>
          
          <div className="flex items-center gap-2 mb-4">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < Math.floor(movie.rating / 2) ? "fill-[#FDE0A6] text-[#FDE0A6]" : "text-gray-200"
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-medium text-[#1A1033]">{movie.rating}</span>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {movie.tags.map((tag) => (
              <span key={tag} className="px-2 py-1 text-xs rounded-full bg-[#FDE0A6]/20 text-[#FDE0A6]">
                {tag}
              </span>
            ))}
          </div>

          {movie.director && (
            <div className="p-3 bg-gray-50 rounded-xl mb-3">
              <p className="text-sm text-[#1A1033]">导演：{movie.director}</p>
            </div>
          )}

          {movie.actors && (
            <div className="p-3 bg-gray-50 rounded-xl mb-3">
              <p className="text-sm text-[#1A1033]">主演：{movie.actors.join("/")}</p>
            </div>
          )}

          {movie.duration && (
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl mb-4">
              <Clock className="w-4 h-4 text-[#FDE0A6]" />
              <span className="text-sm text-[#1A1033]">时长：{movie.duration}</span>
            </div>
          )}

          {movie.description && (
            <div className="mb-4">
              <h3 className="text-base font-medium text-[#1A1033] mb-2">剧情简介</h3>
              <motion.div
                initial={false}
                animate={{ height: isExpanded ? "auto" : 60 }}
                className="overflow-hidden"
              >
                <p className="text-sm text-[#1A1033]/60 leading-relaxed">{movie.description}</p>
              </motion.div>
              {movie.description.length > 60 && (
                <button
                  className="text-sm text-[#B39EEB] mt-2"
                  onClick={() => setIsExpanded(!isExpanded)}
                >
                  {isExpanded ? "收起" : "展开"}
                </button>
              )}
            </div>
          )}

          <div className="mb-20">
            <h3 className="text-base font-medium text-[#1A1033] mb-2">推荐理由</h3>
            <p className="text-sm text-[#1A1033]/60 leading-relaxed">{movie.reason}</p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100">
        <div className="flex gap-3">
          <motion.button
            className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 border ${
              isFavorite ? "border-[#F1A7C5] bg-[#F1A7C5]/10" : "border-gray-200"
            }`}
            onClick={onToggleFavorite}
            whileTap={{ scale: 0.98 }}
          >
            <Heart className={`w-5 h-5 ${isFavorite ? "fill-[#F1A7C5] text-[#F1A7C5]" : "text-[#1A1033]"}`} />
            <span className={isFavorite ? "text-[#F1A7C5]" : "text-[#1A1033]"}>{isFavorite ? "已收藏" : "收藏"}</span>
          </motion.button>
          <motion.button
            className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 border ${
              isWantToWatch ? "border-[#B39EEB] bg-[#B39EEB]/10" : "border-gray-200"
            }`}
            onClick={() => setIsWantToWatch(!isWantToWatch)}
            whileTap={{ scale: 0.98 }}
          >
            <Eye className={`w-5 h-5 ${isWantToWatch ? "text-[#B39EEB]" : "text-[#1A1033]"}`} />
            <span className={isWantToWatch ? "text-[#B39EEB]" : "text-[#1A1033]"}>{isWantToWatch ? "已想看" : "想看"}</span>
          </motion.button>
        </div>
        <div className="flex justify-between mt-4">
          <button className="flex items-center gap-1 text-[#1A1033]/60" onClick={onPrev}>
            <ChevronLeft className="w-4 h-4" />
            <span className="text-sm">上一个</span>
          </button>
          <button className="flex items-center gap-1 text-[#1A1033]/60" onClick={onNext}>
            <span className="text-sm">下一个</span>
            <ChevronLeft className="w-4 h-4 rotate-180" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default function WorryCrusherMoviePage({ onBack }: WorryCrusherMoviePageProps) {
  const [movies, setMovies] = useState<MovieRecommendation[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [selectedMovie, setSelectedMovie] = useState<MovieRecommendation | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    setMovies(shuffleArray(movieRecommendations));
    const savedFavorites = localStorage.getItem("worry-crusher-movie-favorites");
    if (savedFavorites) setFavorites(new Set(JSON.parse(savedFavorites)));
  }, []);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(id)) newFavorites.delete(id);
      else newFavorites.add(id);
      localStorage.setItem("worry-crusher-movie-favorites", JSON.stringify([...newFavorites]));
      return newFavorites;
    });
  };

  const openDetail = (movie: MovieRecommendation, index: number) => {
    setSelectedMovie(movie);
    setSelectedIndex(index);
  };

  const closeDetail = () => setSelectedMovie(null);

  const goToPrev = () => {
    const newIndex = selectedIndex === 0 ? movies.length - 1 : selectedIndex - 1;
    setSelectedIndex(newIndex);
    setSelectedMovie(movies[newIndex]);
  };

  const goToNext = () => {
    const newIndex = selectedIndex === movies.length - 1 ? 0 : selectedIndex + 1;
    setSelectedIndex(newIndex);
    setSelectedMovie(movies[newIndex]);
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-b from-[#FFF8E7] to-[#FFE4B5] z-50 flex flex-col">
      <div className="flex items-center px-4 py-3">
        <button className="flex items-center gap-1 text-[#1A1033]" onClick={onBack}>
          <ChevronLeft className="w-5 h-5" />
          <span className="text-base font-medium">好看的</span>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {movies.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full">
            <p className="text-[#1A1033]/60 text-center">暂无电影推荐，怪兽正在为你寻找~</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {movies.map((movie, index) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                isFavorite={favorites.has(movie.id)}
                onToggleFavorite={() => toggleFavorite(movie.id)}
                onClick={() => openDetail(movie, index)}
                index={index}
              />
            ))}
          </div>
        )}
      </div>
      <AnimatePresence>
        {selectedMovie && (
          <MovieDetailPage
            movie={selectedMovie}
            isFavorite={favorites.has(selectedMovie.id)}
            onToggleFavorite={() => toggleFavorite(selectedMovie.id)}
            onBack={closeDetail}
            currentIndex={selectedIndex}
            totalCount={movies.length}
            onPrev={goToPrev}
            onNext={goToNext}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
