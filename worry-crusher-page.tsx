"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Mic, ChevronLeft, Sparkles } from "lucide-react";
import WorryCrusherFoodPage from "./worry-crusher-food-page";
import WorryCrusherEntertainmentPage from "./worry-crusher-entertainment-page";
import WorryCrusherMusicPage from "./worry-crusher-music-page";
import WorryCrusherMoviePage from "./worry-crusher-movie-page";

// ============ 类型定义 ============

type WorryCrusherStep = "voice-input" | "permission-guide" | "eating" | "success" | "recommendations";
type RecommendationPage = "food" | "entertainment" | "music" | "movie" | null;

interface WorryCrusherPageProps {
  onBack: () => void;
  onNavigate?: (path: string) => void;
}

// ============ 动画配置常量 ============
const SPRING_BOUNCY = { type: "spring" as const, stiffness: 400, damping: 20 };
const SPRING_SOFT = { type: "spring" as const, stiffness: 300, damping: 30 };

// ============ 云朵怪组件 ============

function CloudMonster({ 
  state, 
  isEating 
}: { 
  state: "idle" | "eating" | "full" | "waving" | "happy";
  isEating?: boolean;
}) {
  // 根据状态改变颜色
  const getBodyColor = () => {
    switch (state) {
      case "happy":
        return "from-[#FFE4E1] via-[#FFF0F5] to-[#E6E6FA]"; // 彩虹渐变
      case "full":
        return "from-[#FFF8DC] to-[#FFE4B5]"; // 暖黄色
      default:
        return "from-[#E0F2FE] via-[#F0F9FF] to-[#E0E7FF]"; // 蓝天白云色
    }
  };

  return (
    <motion.div
      className="relative w-40 h-32"
      animate={{
        y: state === "idle" ? [0, -10, 0] : state === "happy" ? [0, -15, 0] : 0,
        scale: state === "eating" ? [1, 1.05, 1] : state === "full" ? 1.1 : 1,
      }}
      transition={{
        y: {
          duration: state === "happy" ? 1 : 2.5,
          repeat: Infinity,
          ease: "easeInOut",
        },
        scale: {
          duration: 0.5,
          ease: "easeInOut",
        },
      }}
    >
      {/* 云朵身体 - 由多个圆形组成 */}
      <div className="absolute inset-0">
        {/* 主体云朵 */}
        <motion.div
          className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-20 bg-gradient-to-br ${getBodyColor()} rounded-full shadow-lg`}
          animate={{
            boxShadow: state === "happy" 
              ? "0 0 30px rgba(255,182,193,0.6)" 
              : "0 10px 30px rgba(0,0,0,0.1)",
          }}
        />
        {/* 左侧云朵 */}
        <motion.div
          className={`absolute bottom-4 left-2 w-16 h-16 bg-gradient-to-br ${getBodyColor()} rounded-full`}
        />
        {/* 右侧云朵 */}
        <motion.div
          className={`absolute bottom-4 right-2 w-20 h-20 bg-gradient-to-br ${getBodyColor()} rounded-full`}
        />
        {/* 顶部云朵 */}
        <motion.div
          className={`absolute bottom-10 left-1/2 -translate-x-1/2 w-14 h-14 bg-gradient-to-br ${getBodyColor()} rounded-full`}
        />
      </div>

      {/* 表情区域 */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10">
        {/* 眼睛 */}
        <div className="flex gap-4 mb-2">
          <motion.div
            className="w-5 h-5 bg-[#1A1033] rounded-full relative"
            animate={{
              scaleY: state === "idle" ? [1, 0.1, 1] : 1,
              scale: state === "happy" ? [1, 1.2, 1] : 1,
            }}
            transition={{
              scaleY: {
                duration: 0.2,
                repeat: state === "idle" ? Infinity : 0,
                repeatDelay: 4,
              },
              scale: {
                duration: 0.5,
                repeat: state === "happy" ? Infinity : 0,
              },
            }}
          >
            <div className="absolute top-1 left-1 w-2 h-2 bg-white rounded-full" />
          </motion.div>
          <motion.div
            className="w-5 h-5 bg-[#1A1033] rounded-full relative"
            animate={{
              scaleY: state === "idle" ? [1, 0.1, 1] : 1,
              scale: state === "happy" ? [1, 1.2, 1] : 1,
            }}
            transition={{
              scaleY: {
                duration: 0.2,
                repeat: state === "idle" ? Infinity : 0,
                repeatDelay: 5,
              },
              scale: {
                duration: 0.5,
                repeat: state === "happy" ? Infinity : 0,
              },
            }}
          >
            <div className="absolute top-1 left-1 w-2 h-2 bg-white rounded-full" />
          </motion.div>
        </div>

        {/* 嘴巴 */}
        <motion.div
          className="flex justify-center"
          animate={{
            scale: state === "eating" ? [1, 1.3, 1] : 1,
          }}
          transition={{ duration: 0.3 }}
        >
          {state === "happy" ? (
            // 开心的大笑
            <div className="w-8 h-6 bg-[#FF6B9D] rounded-b-full border-2 border-[#1A1033]" />
          ) : state === "eating" ? (
            // 吃东西时的O型嘴
            <div className="w-6 h-8 bg-[#4A3B52] rounded-full" />
          ) : state === "full" ? (
            // 满足的微笑
            <div className="w-6 h-3 border-b-2 border-[#1A1033] rounded-full" />
          ) : (
            // 普通微笑
            <div className="w-5 h-2 border-b-2 border-[#1A1033] rounded-full" />
          )}
        </motion.div>

        {/* 腮红 */}
        <div className="flex justify-between mt-1 px-1">
          <div className="w-4 h-2 bg-[#FFB6C1]/60 rounded-full" />
          <div className="w-4 h-2 bg-[#FFB6C1]/60 rounded-full" />
        </div>
      </div>

      {/* 装饰元素 - 只在开心状态时显示 */}
      {state === "happy" && (
        <>
          <motion.div
            className="absolute -top-2 left-0 text-2xl"
            animate={{ rotate: [0, 360], scale: [1, 1.2, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            ✨
          </motion.div>
          <motion.div
            className="absolute -top-1 right-0 text-xl"
            animate={{ rotate: [0, -360], scale: [1, 1.3, 1] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          >
            ⭐
          </motion.div>
          <motion.div
            className="absolute top-4 -left-4 text-lg"
            animate={{ y: [0, -5, 0], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            🌸
          </motion.div>
          <motion.div
            className="absolute top-4 -right-4 text-lg"
            animate={{ y: [0, -5, 0], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
          >
            💫
          </motion.div>
        </>
      )}

      {/* 挥手动画 */}
      {state === "waving" && (
        <motion.div
          className="absolute -right-6 bottom-8 text-3xl"
          animate={{ rotate: [0, -20, 0, -20, 0] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          👋
        </motion.div>
      )}
    </motion.div>
  );
}

// ============ 声波纹组件 ============

function SoundWaves({ isRecording, volume }: { isRecording: boolean; volume: number }) {
  // 根据音量计算颜色（淡蓝 -> 粉色渐变）
  const getWaveColor = (index: number) => {
    if (!isRecording) return "rgba(135, 206, 250, 0.4)";
    
    // 音量越高，颜色越偏粉色
    const pinkIntensity = Math.min(volume * 0.8, 0.8);
    const r = Math.round(135 + (255 - 135) * pinkIntensity);
    const g = Math.round(206 + (107 - 206) * pinkIntensity);
    const b = Math.round(250 + (157 - 250) * pinkIntensity);
    return `rgba(${r}, ${g}, ${b}, ${0.5 - index * 0.1})`;
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      {[...Array(4)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            border: `2px solid ${getWaveColor(i)}`,
            boxShadow: isRecording ? `0 0 20px ${getWaveColor(i)}` : "none",
          }}
          animate={{
            width: isRecording 
              ? [80, 160 + volume * 60, 80] 
              : [80, 100, 80],
            height: isRecording 
              ? [80, 160 + volume * 60, 80] 
              : [80, 100, 80],
            opacity: isRecording 
              ? [0.6 - i * 0.1, 0.2, 0.6 - i * 0.1] 
              : [0.3, 0.5, 0.3],
            scale: isRecording ? [1, 1.1, 1] : [1, 1.05, 1],
          }}
          transition={{
            duration: isRecording ? 1.5 : 2.5,
            repeat: Infinity,
            delay: i * 0.2,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

// ============ 录音按钮红色圆圈动画组件 ============

function RecordingRipples({ isRecording }: { isRecording: boolean }) {
  if (!isRecording) return null;

  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      {[...Array(3)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            border: "2px solid rgba(255, 107, 157, 0.6)",
            background: "rgba(255, 107, 157, 0.1)",
          }}
          initial={{ width: 80, height: 80, opacity: 0.6 }}
          animate={{
            width: [80, 180],
            height: [80, 180],
            opacity: [0.6, 0],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            delay: i * 0.5,
            ease: "easeOut",
          }}
        />
      ))}
    </div>
  );
}

// ============ 文字气泡组件 ============

function TextBubble({ 
  text, 
  position, 
  isBeingEaten,
  monsterPosition,
}: { 
  text: string; 
  position: { x: number; y: number };
  isBeingEaten?: boolean;
  monsterPosition?: { x: number; y: number };
}) {
  return (
    <motion.div
      className="absolute px-4 py-2 bg-white/95 rounded-2xl shadow-lg text-[#1A1033] font-medium text-sm border-2 border-[#87CEEB]/30"
      style={{ left: `${position.x}%`, top: `${position.y}%` }}
      initial={{ scale: 0, y: 50, rotate: -10 }}
      animate={isBeingEaten ? {
        scale: 0.3,
        x: monsterPosition ? monsterPosition.x - position.x : 0,
        y: monsterPosition ? monsterPosition.y - position.y : 0,
        opacity: 0,
      } : {
        scale: 1, 
        y: [0, -8, 0],
        rotate: [-3, 3, -3],
        x: 0,
        opacity: 1,
      }}
      exit={{ 
        scale: 0, 
        opacity: 0,
      }}
      transition={{
        scale: { type: "spring", stiffness: 400, damping: 20 },
        y: { duration: 2.5, repeat: Infinity, ease: "easeInOut" },
        rotate: { duration: 4, repeat: Infinity, ease: "easeInOut" },
        x: isBeingEaten ? { duration: 0.5, ease: "easeIn" } : undefined,
      }}
    >
      {text}
    </motion.div>
  );
}

// ============ 星星粒子组件 ============

function StarParticles({ show }: { show: boolean }) {
  if (!show) return null;
  
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute text-lg"
          style={{
            left: `${10 + Math.random() * 80}%`,
            top: `${10 + Math.random() * 80}%`,
          }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{
            scale: [0, 1, 0],
            opacity: [0, 1, 0],
            y: [0, -50 - Math.random() * 50],
            rotate: [0, 360],
          }}
          transition={{
            duration: 2 + Math.random(),
            repeat: Infinity,
            delay: i * 0.15,
            ease: "easeOut",
          }}
        >
          {["✨", "⭐", "🌸", "💫", "🌟"][i % 5]}
        </motion.div>
      ))}
    </div>
  );
}

// ============ 推荐卡片组件 ============

function RecommendationCard({
  icon,
  title,
  subtitle,
  color,
  onClick,
  delay,
}: {
  icon: string;
  title: string;
  subtitle: string;
  color: string;
  onClick: () => void;
  delay: number;
}) {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onClick();
  };

  return (
    <motion.button
      type="button"
      className={`relative w-full border-0 p-6 text-left font-sans touch-manipulation rounded-2xl ${color} text-white overflow-hidden shadow-lg cursor-pointer`}
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, ...SPRING_BOUNCY }}
      whileHover={{ scale: 1.03, y: -2 }}
      whileTap={{ scale: 0.95 }}
      onClick={handleClick}
    >
      <motion.span
        className="block text-4xl mb-2 pointer-events-none"
        animate={{ rotate: [0, 5, -5, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        {icon}
      </motion.span>
      <span className="block text-lg font-bold pointer-events-none">{title}</span>
      <span className="block text-sm opacity-80 pointer-events-none">{subtitle}</span>
    </motion.button>
  );
}

// ============ 导航栏组件 ============

function NavigationBar({ 
  onBack, 
  onClose, 
  showBack = false,
  title,
  variant = "dark",
}: { 
  onBack?: () => void; 
  onClose: () => void;
  showBack?: boolean;
  title?: string;
  variant?: "dark" | "light";
}) {
  const isLight = variant === "light";
  
  return (
    <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 py-3">
      <div className="flex items-center gap-2">
        {showBack && onBack && (
          <motion.button
            className={`w-10 h-10 flex items-center justify-center rounded-full backdrop-blur-sm ${
              isLight ? "bg-[#1A1033]/10" : "bg-white/10"
            }`}
            onClick={onBack}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <ChevronLeft className={`w-5 h-5 ${isLight ? "text-[#1A1033]" : "text-white"}`} />
          </motion.button>
        )}
        {title && (
          <span className={`font-medium ${isLight ? "text-[#1A1033]" : "text-white"}`}>{title}</span>
        )}
      </div>
      <motion.button
        className={`w-10 h-10 flex items-center justify-center rounded-full backdrop-blur-sm ${
          isLight ? "bg-[#1A1033]/10" : "bg-white/10"
        }`}
        onClick={onClose}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <X className={`w-5 h-5 ${isLight ? "text-[#1A1033]" : "text-white"}`} />
      </motion.button>
    </div>
  );
}

// ============ 主页面组件 ============

export default function WorryCrusherPage({ onBack, onNavigate }: WorryCrusherPageProps) {
  const [step, setStep] = useState<WorryCrusherStep>("voice-input");
  const [currentPage, setCurrentPage] = useState<RecommendationPage>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [volume, setVolume] = useState(0);
  const [recognizedText, setRecognizedText] = useState("");
  const [textBubbles, setTextBubbles] = useState<{ id: number; text: string; position: { x: number; y: number } }[]>([]);
  const [displayedText, setDisplayedText] = useState("");
  const [showSkipButton, setShowSkipButton] = useState(false);
  const [currentEatingIndex, setCurrentEatingIndex] = useState(0);
  
  const recognitionRef = useRef<any>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const volumeIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isRecordingRef = useRef(false);

  // 初始化语音识别
  useEffect(() => {
    if (typeof window !== "undefined" && "webkitSpeechRecognition" in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = "zh-CN";

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setRecognizedText(finalTranscript);
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("语音识别错误:", event.error);
        // 只在录音状态下才停止
        if (isRecordingRef.current) {
          stopRecording();
        }
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  // 开始录音
  const startRecording = useCallback(() => {
    // 防止重复启动
    if (isRecordingRef.current) {
      console.log("已经在录音中，忽略重复启动");
      return;
    }
    
    // 清理可能存在的旧定时器
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (volumeIntervalRef.current) {
      clearInterval(volumeIntervalRef.current);
      volumeIntervalRef.current = null;
    }
    
    isRecordingRef.current = true;
    setIsRecording(true);
    setRecordingTime(0);
    setRecognizedText("");
    
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error("启动语音识别失败:", e);
        // 启动失败时重置状态
        isRecordingRef.current = false;
        setIsRecording(false);
        return;
      }
    }

    // 录音计时器 - 使用函数式更新避免依赖问题
    const timer = setInterval(() => {
      setRecordingTime((prev) => {
        if (prev >= 59) {
          // 达到60秒时自动停止
          clearInterval(timer);
          if (volumeIntervalRef.current) {
            clearInterval(volumeIntervalRef.current);
          }
          // 延迟一点再停止，让用户看到60秒
          setTimeout(() => {
            if (isRecordingRef.current) {
              stopRecording();
            }
          }, 100);
          return 60;
        }
        return prev + 1;
      });
    }, 1000);
    recordingTimerRef.current = timer;

    // 模拟音量变化
    volumeIntervalRef.current = setInterval(() => {
      setVolume(Math.random() * 0.8 + 0.2);
    }, 100);
  }, []);

  // 停止录音
  const stopRecording = useCallback(() => {
    // 如果不在录音状态，直接返回
    if (!isRecordingRef.current) {
      console.log("不在录音状态，忽略停止调用");
      return;
    }
    
    // 标记为不在录音
    isRecordingRef.current = false;
    setIsRecording(false);
    setVolume(0);
    
    // 停止语音识别
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        console.error("停止语音识别失败:", e);
      }
    }

    // 清理定时器
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
    if (volumeIntervalRef.current) {
      clearInterval(volumeIntervalRef.current);
      volumeIntervalRef.current = null;
    }

    // 模拟识别结果（如果语音识别未返回结果）
    const mockTexts = [
      "今天工作真的好烦",
      "压力太大了",
      "感觉好累啊",
      "为什么事情总是不顺利",
      "好郁闷",
    ];
    const finalText = recognizedText || mockTexts[Math.floor(Math.random() * mockTexts.length)];
    
    // 进入吃文字动效
    setTimeout(() => {
      startEatingAnimation(finalText);
    }, 500);
  }, [recognizedText]);

  // 开始吃文字动画
  const startEatingAnimation = useCallback((text: string) => {
    setStep("eating");
    setCurrentEatingIndex(0);
    
    // 将文字分割成气泡
    const words = text.split("");
    const bubbles = [];
    let currentBubble = "";
    
    for (let i = 0; i < words.length; i++) {
      currentBubble += words[i];
      if (currentBubble.length >= 2 || i === words.length - 1) {
        bubbles.push({
          id: Date.now() + i,
          text: currentBubble,
          position: {
            x: 10 + Math.random() * 70,
            y: 15 + Math.random() * 35,
          },
        });
        currentBubble = "";
      }
    }
    
    setTextBubbles(bubbles);

    // 依次吃掉文字
    let eatIndex = 0;
    const eatInterval = setInterval(() => {
      if (eatIndex >= bubbles.length) {
        clearInterval(eatInterval);
        setTimeout(() => {
          setStep("success");
          startSuccessAnimation();
        }, 600);
        return;
      }
      
      setCurrentEatingIndex(eatIndex);
      setTextBubbles((prev) => prev.filter((_, i) => i !== eatIndex));
      eatIndex++;
    }, 700);
  }, []);

  // 成功动画
  const startSuccessAnimation = useCallback(() => {
    const fullText = "你的烦恼已经被我吃掉啦~\n现在心情有没有好一点呢？";
    let charIndex = 0;
    
    setShowSkipButton(true);
    
    const textInterval = setInterval(() => {
      if (charIndex >= fullText.length) {
        clearInterval(textInterval);
        setTimeout(() => {
          setStep("recommendations");
        }, 2000);
        return;
      }
      
      setDisplayedText(fullText.slice(0, charIndex + 1));
      charIndex++;
    }, 60);

    // 6秒后自动显示推荐
    setTimeout(() => {
      setStep("recommendations");
    }, 6000);
  }, []);

  // 跳过动画
  const skipAnimation = useCallback(() => {
    setStep("recommendations");
  }, []);

  // 步骤返回处理
  const handleStepBack = useCallback(() => {
    switch (step) {
      case "eating":
        // 返回语音输入页，重置状态
        setStep("voice-input");
        setTextBubbles([]);
        setCurrentEatingIndex(0);
        setRecognizedText("");
        break;
      case "success":
        // 返回吃文字页面需要重新触发，这里直接返回语音输入
        setStep("voice-input");
        setDisplayedText("");
        setShowSkipButton(false);
        break;
      case "recommendations":
        // 返回成功页面
        setStep("success");
        break;
    }
  }, [step]);

  // 清理定时器
  useEffect(() => {
    return () => {
      // 组件卸载时强制停止录音
      if (isRecordingRef.current) {
        isRecordingRef.current = false;
        if (recognitionRef.current) {
          try {
            recognitionRef.current.stop();
          } catch (e) {
            // 忽略错误
          }
        }
      }
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
      if (volumeIntervalRef.current) clearInterval(volumeIntervalRef.current);
    };
  }, []);

  // 统一的事件处理函数 - 防止鼠标和触摸事件重复触发
  const handlePointerDown = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    startRecording();
  }, [startRecording]);

  const handlePointerUp = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    stopRecording();
  }, [stopRecording]);

  const handlePointerLeave = useCallback((e: React.MouseEvent) => {
    // 鼠标离开按钮区域时停止录音
    if (isRecordingRef.current) {
      e.preventDefault();
      stopRecording();
    }
  }, [stopRecording]);

  // ============ 渲染各步骤 ============

  const renderVoiceInput = () => (
    <motion.div
      className="flex flex-col items-center justify-center h-full px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* 提示文字 */}
      <motion.p
        className="text-white/70 text-base mb-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        长按麦克风，说出你的烦恼...
      </motion.p>

      {/* 云朵怪 */}
      <div className="mb-10">
        <CloudMonster state={isRecording ? "eating" : "idle"} />
      </div>

      {/* 声波纹 */}
      <SoundWaves isRecording={isRecording} volume={volume} />

      {/* 录音时长 */}
      {isRecording && (
        <motion.div
          className={`text-sm font-mono mb-6 ${recordingTime >= 50 ? "text-[#FF6B9D]" : "text-white/60"}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {String(Math.floor(recordingTime / 60)).padStart(2, "0")}:
          {String(recordingTime % 60).padStart(2, "0")} / 60
          {recordingTime >= 50 && <span className="ml-2">剩余{60 - recordingTime}秒</span>}
        </motion.div>
      )}

      {/* 麦克风按钮容器 */}
      <div className="relative">
        {/* 红色圆圈动画 */}
        <RecordingRipples isRecording={isRecording} />
        
        {/* 麦克风按钮 */}
        <motion.button
          className={`relative w-20 h-20 rounded-full flex items-center justify-center transition-colors ${
            isRecording 
              ? "bg-[#FF6B9D] shadow-[0_0_30px_rgba(255,107,157,0.5)]" 
              : "bg-gradient-to-br from-[#87CEEB] to-[#B39EEB] shadow-lg shadow-[#87CEEB]/30"
          }`}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onMouseDown={handlePointerDown}
          onMouseUp={handlePointerUp}
          onMouseLeave={handlePointerLeave}
          onTouchStart={handlePointerDown}
          onTouchEnd={handlePointerUp}
          animate={{
            scale: isRecording ? 1.15 : 1,
            boxShadow: isRecording 
              ? "0 0 40px rgba(255, 107, 157, 0.6), 0 0 60px rgba(255, 107, 157, 0.3)" 
              : "0 10px 30px rgba(135, 206, 235, 0.3)",
          }}
          transition={{ type: "spring", stiffness: 400, damping: 20 }}
        >
          <Mic className="w-8 h-8 text-white" />
        </motion.button>
      </div>

      <p className="text-white/40 text-xs mt-4">长按录音，松开结束</p>
    </motion.div>
  );

  const renderEatingAnimation = () => (
    <motion.div
      className="flex flex-col items-center justify-center h-full px-6 relative"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* 文字气泡 */}
      <AnimatePresence>
        {textBubbles.map((bubble, index) => (
          <TextBubble
            key={bubble.id}
            text={bubble.text}
            position={bubble.position}
            isBeingEaten={index === currentEatingIndex}
          />
        ))}
      </AnimatePresence>

      {/* 云朵怪 */}
      <div className="mt-auto mb-16">
        <CloudMonster state="eating" isEating />
      </div>

      {/* 底部提示 */}
      <motion.p
        className="absolute bottom-24 text-white/50 text-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        正在吃掉你的烦恼...
      </motion.p>
    </motion.div>
  );

  const renderSuccessAnimation = () => (
    <motion.div
      className="flex flex-col items-center justify-center h-full px-6 relative overflow-hidden"
      style={{
        background: "linear-gradient(180deg, #1A1033 0%, #4A3B52 50%, #FFF8E7 100%)",
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* 星星粒子效果 */}
      <StarParticles show={true} />

      {/* 跳过按钮 */}
      {showSkipButton && (
        <motion.button
          className="absolute top-20 right-6 text-[#1A1033]/60 text-sm z-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={skipAnimation}
        >
          跳过
        </motion.button>
      )}

      {/* 云朵怪 */}
      <motion.div
        className="mb-6"
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
      >
        <CloudMonster state="happy" />
      </motion.div>

      {/* 治愈文案 */}
      <motion.div
        className="text-center z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <p className="text-[#1A1033] text-xl font-medium leading-relaxed whitespace-pre-line">
          {displayedText}
        </p>
      </motion.div>

      {/* 装饰文字 */}
      <motion.div
        className="absolute bottom-32 text-4xl"
        animate={{ y: [0, -10, 0], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        🌈
      </motion.div>
    </motion.div>
  );

  const renderRecommendations = () => (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center px-6 pt-16"
      style={{
        background: "linear-gradient(180deg, #FFF8E7 0%, #FFE4B5 100%)",
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* 云朵怪 */}
      <motion.div
        className="mb-6"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={SPRING_BOUNCY}
      >
        <CloudMonster state="waving" />
      </motion.div>

      {/* 提示文字 */}
      <motion.div
        className="text-center mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <p className="text-[#1A1033]/80 text-lg font-medium mb-1">
          烦恼已经被吃掉啦！
        </p>
        <p className="text-[#1A1033]/60 text-sm">
          选一个喜欢的放松一下吧~
        </p>
      </motion.div>

      {/* 推荐卡片网格 */}
      <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
        <RecommendationCard
          icon="🍜"
          title="好吃的"
          subtitle="推荐美食"
          color="bg-gradient-to-br from-[#F1A7C5] to-[#FDE0A6]"
          onClick={() => {
            if (onNavigate) {
              onNavigate("/worry-crusher/food");
            } else {
              setCurrentPage("food");
            }
          }}
          delay={0}
        />
        <RecommendationCard
          icon="🎮"
          title="好玩的"
          subtitle="治愈娱乐"
          color="bg-gradient-to-br from-[#A3D9E8] to-[#B39EEB]"
          onClick={() => {
            if (onNavigate) {
              onNavigate("/worry-crusher/entertainment");
            } else {
              setCurrentPage("entertainment");
            }
          }}
          delay={0.15}
        />
        <RecommendationCard
          icon="🎵"
          title="好听的"
          subtitle="治愈音乐"
          color="bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5]"
          onClick={() => {
            if (onNavigate) {
              onNavigate("/worry-crusher/music");
            } else {
              setCurrentPage("music");
            }
          }}
          delay={0.3}
        />
        <RecommendationCard
          icon="🎬"
          title="好看的"
          subtitle="温暖电影"
          color="bg-gradient-to-br from-[#FDE0A6] to-[#A3D9E8]"
          onClick={() => {
            if (onNavigate) {
              onNavigate("/worry-crusher/movie");
            } else {
              setCurrentPage("movie");
            }
          }}
          delay={0.45}
        />
      </div>
    </motion.div>
  );

  // 根据当前步骤确定是否显示返回按钮
  const showBackButton = step !== "voice-input";
  
  // 根据当前步骤确定导航栏样式
  const navVariant = step === "recommendations" ? "light" : "dark";

  // 渲染子页面
  const renderSubPage = () => {
    if (!currentPage) return null;
    
    const handleBackToRecommendations = () => setCurrentPage(null);
    
    switch (currentPage) {
      case "food":
        return (
          <motion.div
            key="food-page"
            className="fixed inset-0 z-50"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <WorryCrusherFoodPage onBack={handleBackToRecommendations} />
          </motion.div>
        );
      case "entertainment":
        return (
          <motion.div
            key="entertainment-page"
            className="fixed inset-0 z-50"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <WorryCrusherEntertainmentPage onBack={handleBackToRecommendations} />
          </motion.div>
        );
      case "music":
        return (
          <motion.div
            key="music-page"
            className="fixed inset-0 z-50"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <WorryCrusherMusicPage onBack={handleBackToRecommendations} />
          </motion.div>
        );
      case "movie":
        return (
          <motion.div
            key="movie-page"
            className="fixed inset-0 z-50"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            <WorryCrusherMoviePage onBack={handleBackToRecommendations} />
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50"
      style={{
        background: step === "recommendations" 
          ? "linear-gradient(180deg, #FFF8E7 0%, #FFE4B5 100%)"
          : "linear-gradient(to bottom, #1A1033, #2D1B69)"
      }}
    >
      {/* 导航栏 */}
      <NavigationBar 
        onBack={showBackButton ? handleStepBack : undefined}
        onClose={onBack}
        showBack={showBackButton}
        variant={navVariant}
      />

      {/* 内容区域 */}
      <AnimatePresence mode="wait">
        {step === "voice-input" && (
          <motion.div
            key="voice-input"
            className="h-full pt-16"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            {renderVoiceInput()}
          </motion.div>
        )}

        {step === "eating" && (
          <motion.div
            key="eating"
            className="h-full pt-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {renderEatingAnimation()}
          </motion.div>
        )}

        {step === "success" && (
          <motion.div
            key="success"
            className="h-full pt-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {renderSuccessAnimation()}
          </motion.div>
        )}

        {step === "recommendations" && (
          <motion.div
            key="recommendations"
            className="h-full"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            {renderRecommendations()}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* 子页面 */}
      <AnimatePresence>
        {currentPage && renderSubPage()}
      </AnimatePresence>
    </div>
  );
}
