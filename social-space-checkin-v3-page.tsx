'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  MapPin,
  Navigation,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Clock,
  Timer,
  XCircle,
  Loader2,
  Users,
  Coffee,
} from 'lucide-react';

// ==================== 类型定义 ====================

/** 活动类型 */
export type ActivityType = 'dada' | 'activity';

/** 打卡按钮状态枚举 */
export enum CheckInButtonState {
  /** 定位中 */
  LOCATING = 'locating',
  /** 可打卡（≤100米且精度<100米） */
  READY = 'ready',
  /** 超出范围（>100米） */
  OUT_OF_RANGE = 'out_of_range',
  /** 精度不足（>100米） */
  LOW_ACCURACY = 'low_accuracy',
  /** 打卡中 */
  CHECKING_IN = 'checking_in',
  /** 打卡成功 */
  SUCCESS = 'success',
  /** 打卡失败 */
  FAILED = 'failed',
  /** 打卡截止 */
  EXPIRED = 'expired',
}

/** 时间窗口状态 */
type TimeWindowStatus =
  | 'not_started'      // 未到打卡窗口
  | 'in_window'        // 打卡窗口内
  | 'expired';         // 超出打卡窗口

/** GPS定位结果 */
interface GeolocationResult {
  latitude: number;
  longitude: number;
  accuracy: number;    // 精度（米）
  timestamp: number;
}

/** Props接口 */
export interface SocialSpaceCheckinV3PageProps {
  onBack?: () => void;
  activityInfo?: {
    id: string;
    name: string;
    type: ActivityType;
    startTime: Date;       // 活动开始时间
    endTime: Date;         // 活动结束时间
    location: {
      latitude: number;   // 目的地纬度
      longitude: number;  // 目的地经度
      address: string;    // 目的地地址
    };
  };
  onCheckInSuccess?: () => void;     // 打卡成功回调
  onCheckInFail?: (reason: string) => void;  // 打卡失败回调
  onNavigate?: (path: string) => void;       // 导航回调（用于跳转导航或二维码打卡）
}

// ==================== 常量定义 ====================

/** 地球半径（米） */
const EARTH_RADIUS = 6371000;

/** 打卡半径阈值（米） */
const CHECKIN_RADIUS = 100;

/** GPS最佳精度阈值（米） */
const ACCURACY_EXCELLENT = 20;

/** GPS拒绝精度阈值（米） */
const ACCURACY_REJECT = 100;

/** 定位超时时间（毫秒） */
const GEOLOCATION_TIMEOUT = 10000;

/** 最大重试次数 */
const MAX_RETRY_COUNT = 3;

/** 重试间隔（毫秒） */
const RETRY_INTERVAL = 30000;

/** 打卡窗口提前开始时间（分钟） */
const WINDOW_START_BUFFER_MINUTES = 15;

/** 打卡窗口延后结束时间（分钟） */
const WINDOW_END_BUFFER_MINUTES = 30;

/** 成功后自动返回延迟（毫秒） */
const SUCCESS_REDIRECT_DELAY = 2000;

// ==================== Mock数据 ====================

/** 默认Mock活动数据 */
const DEFAULT_MOCK_ACTIVITY: SocialSpaceCheckinV3PageProps['activityInfo'] = {
  id: 'mock-activity-001',
  name: '周末户外徒步',
  type: 'activity',
  startTime: new Date(Date.now() + 30 * 60 * 1000), // 30分钟后开始
  endTime: new Date(Date.now() + 5.5 * 60 * 60 * 1000), // 5.5小时后结束
  location: {
    latitude: 34.2195,
    longitude: 108.9648,
    address: '西安市雁塔区大唐不夜城',
  },
};

// ==================== 工具函数 ====================

/**
 * 角度转弧度
 */
function toRad(degrees: number): number {
  return degrees * Math.PI / 180;
}

/**
 * Haversine距离计算公式
 * 计算两个GPS坐标点之间的球面距离（单位：米）
 *
 * @param lat1 - 起点纬度
 * @param lon1 - 起点经度
 * @param lat2 - 终点纬度
 * @param lon2 - 终点经度
 * @returns 两点间距离（米）
 */
function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  const distance = EARTH_RADIUS * c;

  return distance;
}

/**
 * 格式化倒计时显示
 * @param ms - 剩余时间（毫秒）
 */
function formatCountdown(ms: number): string {
  if (ms <= 0) return '00:00';

  const totalSeconds = Math.ceil(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}小时${minutes}分钟`;
  }
  return `${minutes}分钟`;
}

/**
 * 格式化距离显示
 * @param meters - 距离（米）
 */
function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}米`;
  }
  return `${(meters / 1000).toFixed(1)}公里`;
}

/**
 * 判断当前时间是否在打卡窗口内
 */
function getTimeWindowStatus(
  startTime: Date,
  endTime: Date
): TimeWindowStatus {
  const now = Date.now();
  const windowStart = startTime.getTime() - WINDOW_START_BUFFER_MINUTES * 60 * 1000;
  const windowEnd = endTime.getTime() + WINDOW_END_BUFFER_MINUTES * 60 * 1000;

  if (now < windowStart) return 'not_started';
  if (now > windowEnd) return 'expired';
  return 'in_window';
}

/**
 * 获取倒计时剩余时间（毫秒）
 */
function getCountdownRemaining(
  startTime: Date,
  endTime: Date,
  status: TimeWindowStatus
): number {
  const now = Date.now();

  switch (status) {
    case 'not_started':
      return startTime.getTime() - now;
    case 'in_window':
      return endTime.getTime() + WINDOW_END_BUFFER_MINUTES * 60 * 1000 - now;
    case 'expired':
      return 0;
    default:
      return 0;
  }
}

/**
 * 根据GPS精度获取友好化显示文本和颜色类名
 */
function getAccuracyDisplay(accuracy: number): {
  text: string;
  colorClass: string;
} {
  if (accuracy < ACCURACY_EXCELLENT) {
    return {
      text: '定位准确',
      colorClass: 'text-green-400',
    };
  } else if (accuracy <= ACCURACY_REJECT) {
    return {
      text: `定位一般（${Math.round(accuracy)}米），结果可能有偏差`,
      colorClass: 'text-orange-400',
    };
  } else {
    return {
      text: `定位不准确（${Math.round(accuracy)}米），建议移动到开阔区域`,
      colorClass: 'text-red-400',
    };
  }
}

// ==================== 主组件 ====================

/**
 * V3.0规范地理位置打卡页面
 *
 * 核心功能：
 * - 实时GPS定位与精度检测
 * - Haversine距离计算验证
 * - 8种按钮状态机管理
 * - 时间窗口校验
 * - 重试机制（最多3次，间隔30秒）
 * - 丰富的动画效果
 */
export default function SocialSpaceCheckinV3Page({
  onBack,
  activityInfo = DEFAULT_MOCK_ACTIVITY,
  onCheckInSuccess,
  onCheckInFail,
  onNavigate,
}: SocialSpaceCheckinV3PageProps) {

  // ==================== 状态定义 ====================

  /** 当前GPS位置 */
  const [currentLocation, setCurrentLocation] = useState<GeolocationResult | null>(null);

  /** 按钮状态 */
  const [buttonState, setButtonState] = useState<CheckInButtonState>(
    CheckInButtonState.LOCATING
  );

  /** 定位错误信息 */
  const [locationError, setLocationError] = useState<string | null>(null);

  /** 重试次数 */
  const [retryCount, setRetryCount] = useState(0);

  /** 重试倒计时（秒） */
  const [retryCooldown, setRetryCooldown] = useState(0);

  /** 失败原因 */
  const [failReason, setFailReason] = useState<string>('');

  /** 倒计时剩余时间 */
  const [countdownMs, setCountdownMs] = useState<number>(0);

  /** 时间窗口状态 */
  const [timeWindowStatus, setTimeWindowStatus] = useState<TimeWindowStatus>(
    getTimeWindowStatus(activityInfo.startTime, activityInfo.endTime)
  );

  /** 是否显示成功动画 */
  const [showSuccessAnimation, setShowSuccessAnimation] = useState(false);

  /** 粒子效果数组 */
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; delay: number }>>([]);

  /** 定位watchId */
  const watchIdRef = useRef<number | null>(null);

  /** 重试定时器 */
  const retryTimerRef = useRef<NodeJS.Timeout | null>(null);

  /** 倒计时定时器 */
  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);

  /** 组件卸载标志 */
  const isMountedRef = useRef(true);

  // ==================== 计算属性 ====================

  /** 计算距离（米） */
  const distance = currentLocation
    ? haversineDistance(
        currentLocation.latitude,
        currentLocation.longitude,
        activityInfo.location.latitude,
        activityInfo.location.longitude
      )
    : null;

  /** 是否在打卡范围内 */
  const isInRange = distance !== null && distance <= CHECKIN_RADIUS;

  /** 精度信息 */
  const accuracyInfo = currentLocation ? getAccuracyDisplay(currentLocation.accuracy) : null;

  // ==================== GPS定位逻辑 ====================

  /**
   * 开始实时定位
   */
  const startGeolocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError('您的设备不支持地理位置功能');
      setButtonState(CheckInButtonState.FAILED);
      setFailReason('设备不支持定位');
      return;
    }

    setButtonState(CheckInButtonState.LOCATING);
    setLocationError(null);

    // 使用getCurrentPosition获取一次性高精度定位
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (!isMountedRef.current) return;

        const result: GeolocationResult = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy || 999,
          timestamp: position.timestamp,
        };

        setCurrentLocation(result);

        // 根据距离和精度确定按钮状态
        updateButtonState(result);
      },
      (error) => {
        if (!isMountedRef.current) return;

        let errorMessage = '定位失败';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = '定位权限被拒绝，请在设置中开启位置权限';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = '无法获取位置信息，请检查定位服务是否开启';
            break;
          case error.TIMEOUT:
            errorMessage = '定位超时，请检查网络连接后重试';
            break;
          default:
            errorMessage = '未知定位错误';
        }

        setLocationError(errorMessage);
        setFailReason(errorMessage);
        setButtonState(CheckInButtonState.FAILED);
      },
      {
        enableHighAccuracy: true,
        timeout: GEOLOCATION_TIMEOUT,
        maximumAge: 0, // 不使用缓存，确保实时性
      }
    );
  }, [activityInfo.location.latitude, activityInfo.location.longitude]);

  /**
   * 根据定位结果更新按钮状态
   */
  const updateButtonState = useCallback((location: GeolocationResult) => {
    // 首先检查时间窗口
    const status = getTimeWindowStatus(activityInfo.startTime, activityInfo.endTime);
    setTimeWindowStatus(status);

    if (status === 'expired') {
      setButtonState(CheckInButtonState.EXPIRED);
      return;
    }

    // 计算距离
    const dist = haversineDistance(
      location.latitude,
      location.longitude,
      activityInfo.location.latitude,
      activityInfo.location.longitude
    );

    // 检查精度
    if (location.accuracy > ACCURACY_REJECT) {
      setButtonState(CheckInButtonState.LOW_ACCURACY);
      return;
    }

    // 检查距离
    if (dist > CHECKIN_RADIUS) {
      setButtonState(CheckInButtonState.OUT_OF_RANGE);
      return;
    }

    // 所有条件满足，可以打卡
    setButtonState(CheckInButtonState.READY);
  }, [activityInfo.startTime, activityInfo.endTime, activityInfo.location.latitude, activityInfo.location.longitude]);

  /**
   * 重新定位
   */
  const handleRelocate = useCallback(() => {
    startGeolocation();
  }, [startGeolocation]);

  // ==================== 打卡逻辑 ====================

  /**
   * 执行打卡操作
   */
  const handleCheckIn = async () => {
    if (!currentLocation) return;

    setButtonState(CheckInButtonState.CHECKING_IN);

    try {
      // 模拟API调用延迟
      await new Promise((resolve, reject) => {
        setTimeout(() => {
          // 80%概率成功，20%概率失败（用于演示）
          const isSuccess = Math.random() > 0.2;

          if (isSuccess) {
            resolve(true);
          } else {
            reject(new Error('服务器验证失败'));
          }
        }, 1500);
      });

      // 打卡成功
      handleCheckInSuccess();

    } catch (error) {
      handleCheckInFailure(error instanceof Error ? error.message : '未知错误');
    }
  };

  /**
   * 打卡成功处理
   */
  const handleCheckInSuccess = () => {
    setButtonState(CheckInButtonState.SUCCESS);
    setShowSuccessAnimation(true);

    // 生成粒子效果
    generateParticles();

    // 回调通知
    onCheckInSuccess?.();

    // 延迟自动返回
    setTimeout(() => {
      if (isMountedRef.current) {
        onBack?.();
      }
    }, SUCCESS_REDIRECT_DELAY);
  };

  /**
   * 打卡失败处理
   */
  const handleCheckInFailure = (reason: string) => {
    const newRetryCount = retryCount + 1;
    setRetryCount(newRetryCount);
    setFailReason(reason);

    if (newRetryCount >= MAX_RETRY_COUNT) {
      // 超过最大重试次数，锁定
      setButtonState(CheckInButtonState.FAILED);
      onCheckInFail?.(`已达到最大重试次数(${MAX_RETRY_COUNT}次)，请联系活动组织者`);
    } else {
      // 还可以重试
      setButtonState(CheckInButtonState.FAILED);
      setRetryCooldown(RETRY_INTERVAL / 1000); // 30秒倒计时

      // 启动重试倒计时
      startRetryCooldown();
      onCheckInFail?.(`${reason}，还剩${MAX_RETRY_COUNT - newRetryCount}次重试机会`);
    }
  };

  /**
   * 启动重试倒计时
   */
  const startRetryCooldown = () => {
    if (retryTimerRef.current) {
      clearInterval(retryTimerRef.current);
    }

    retryTimerRef.current = setInterval(() => {
      setRetryCooldown((prev) => {
        if (prev <= 1) {
          if (retryTimerRef.current) {
            clearInterval(retryTimerRef.current);
            retryTimerRef.current = null;
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  /**
   * 生成粒子效果数据
   */
  const generateParticles = () => {
    const newParticles = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: i * 50,
    }));
    setParticles(newParticles);
  };

  // ==================== 导航处理 ====================

  /**
   * 导航前往目的地
   */
  const handleNavigateToDestination = () => {
    const { latitude, longitude, address } = activityInfo.location;
    // 构建导航URL（支持高德/百度/Apple Maps）
    const url = `https://uri.amap.com/navigation?to=${longitude},${latitude},${encodeURIComponent(address)}&mode=car`;
    onNavigate?.(url);
    // 如果没有传入onNavigate回调，则尝试打开系统地图
    if (!onNavigate) {
      window.open(url, '_blank');
    }
  };

  // ==================== 倒计时逻辑 ====================

  /**
   * 更新倒计时
   */
  useEffect(() => {
    const updateCountdown = () => {
      const status = getTimeWindowStatus(activityInfo.startTime, activityInfo.endTime);
      setTimeWindowStatus(status);
      setCountdownMs(getCountdownRemaining(activityInfo.startTime, activityInfo.endTime, status));
    };

    updateCountdown();

    countdownTimerRef.current = setInterval(updateCountdown, 1000);

    return () => {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
      }
    };
  }, [activityInfo.startTime, activityInfo.endTime]);

  // ==================== 初始化定位 ====================

  useEffect(() => {
    isMountedRef.current = true;

    // 页面加载自动开始定位
    startGeolocation();

    return () => {
      isMountedRef.current = false;

      // 清理定时器
      if (retryTimerRef.current) {
        clearInterval(retryTimerRef.current);
      }
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
      }
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [startGeolocation]);

  // ==================== 渲染辅助函数 ====================

  /**
   * 渲染活动类型标签
   */
  const renderActivityTypeBadge = () => {
    const isDada = activityInfo.type === 'dada';

    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${
          isDada
            ? 'bg-[#B39EEB]/20 text-[#B39EEB]'
            : 'bg-green-500/20 text-green-400'
        }`}
      >
        {isDada ? (
          <>
            <Coffee size={11} />
            搭搭
          </>
        ) : (
          <>
            <Users size={11} />
            活动
          </>
        )}
      </span>
    );
  };

  /**
   * 渲染倒计时浮层
   */
  const renderCountdownOverlay = () => {
    let content: React.ReactNode;
    let bgColorClass: string;

    switch (timeWindowStatus) {
      case 'not_started':
        content = (
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-400" />
            <span className="text-sm">
              距活动开始还有{' '}
              <span className="font-semibold text-blue-300">{formatCountdown(countdownMs)}</span>
            </span>
          </div>
        );
        bgColorClass = 'bg-blue-500/10 border-blue-500/20';
        break;

      case 'in_window':
        content = (
          <div className="flex items-center gap-2">
            <Timer className="w-4 h-4 text-orange-400" />
            <span className="text-sm">
              距打卡截止还有{' '}
              <span className="font-semibold text-orange-300">{formatCountdown(countdownMs)}</span>
            </span>
          </div>
        );
        bgColorClass = 'bg-orange-500/10 border-orange-500/20';
        break;

      case 'expired':
        content = (
          <div className="flex flex-col items-center gap-1">
            <div className="flex items-center gap-2">
              <XCircle className="w-4 h-4 text-red-400" />
              <span className="text-sm font-medium text-red-300">打卡时间已截止</span>
            </div>
            <span className="text-xs text-white/50">
              活动已于 {activityInfo.endTime.toLocaleString('zh-CN')} 结束
            </span>
          </div>
        );
        bgColorClass = 'bg-red-500/10 border-red-500/20';
        break;

      default:
        content = null;
        bgColorClass = '';
    }

    if (!content) return null;

    return (
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className={`mx-4 mt-3 rounded-xl border px-4 py-3 ${bgColorClass}`}
      >
        {content}
      </motion.div>
    );
  };

  /**
   * 渲染地图区域
   */
  const renderMapArea = () => {
    // 计算用户位置在地图上的相对坐标（简化模拟）
    const getUserPositionStyle = (): React.CSSProperties => {
      if (!currentLocation) {
        return { left: '50%', top: '60%' }; // 默认位置
      }

      const centerLat = activityInfo.location.latitude;
      const centerLng = activityInfo.location.longitude;
      const scale = 8000; // 缩放因子

      const latDiff = (currentLocation.latitude - centerLat) * scale;
      const lngDiff = (currentLocation.longitude - centerLng) * scale;

      return {
        left: `calc(50% + ${lngDiff}px)`,
        top: `calc(50% - ${latDiff}px)`,
      };
    };

    return (
      <div className="relative mx-4 mt-3 min-h-[320px] flex-1 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#2d2650] to-[#1a1730]">
        {/* 网格背景 */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.12) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.12) 1px, transparent 1px)
            `,
            backgroundSize: '44px 44px',
          }}
        />

        {/* 坐标网格线 */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
          aria-hidden
        >
          <line x1="0" y1="33%" x2="100%" y2="33%" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
          <line x1="0" y1="66%" x2="100%" y2="66%" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
          <line x1="33%" y1="0" x2="33%" y2="100%" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
          <line x1="66%" y1="0" x2="66%" y2="100%" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
        </svg>

        {/* 100米范围圆圈 */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-52 w-52 rounded-full border-2 border-dashed border-[#B39EEB]/30 bg-[#B39EEB]/5" />
        </div>

        {/* 目的地标记点 */}
        <div className="absolute left-1/2 top-1/2 z-[2] -translate-x-1/2 -translate-y-1/2">
          <div className="relative">
            <motion.div
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#F1A7C5] to-[#B39EEB] shadow-lg shadow-[#F1A7C5]/30"
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <MapPin size={18} className="text-white" fill="white" />
            </motion.div>
            {/* 目的地标签 */}
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-black/70 px-2 py-0.5 rounded text-[10px] text-white/90">
              目的地
            </div>
            {/* 脉冲效果 */}
            <div className="absolute inset-0 rounded-full bg-[#F1A7C5]/30 animate-ping" style={{ animationDuration: '2s' }} />
          </div>
        </div>

        {/* 用户当前位置标记 */}
        {currentLocation && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 260, damping: 20 }}
            className="absolute z-[3] -translate-x-1/2 -translate-y-1/2"
            style={getUserPositionStyle()}
          >
            <div className="relative">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-blue-400 bg-blue-500/80 shadow-lg shadow-blue-500/40">
                <Navigation size={14} className="text-white" fill="white" />
              </div>
              {/* 用户位置标签 */}
              <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap bg-blue-600/80 px-1.5 py-0.5 rounded text-[9px] text-white">
                你在这里
              </div>
            </div>
          </motion.div>
        )}

        {/* 坐标显示 */}
        <p className="pointer-events-none absolute bottom-2 left-0 right-0 text-center text-[10px] text-white/35">
          {currentLocation
            ? `你的位置: ${currentLocation.latitude.toFixed(4)}, ${currentLocation.longitude.toFixed(4)}`
            : '正在获取位置...'}
        </p>

        {/* 重新定位按钮 */}
        <motion.button
          type="button"
          onClick={handleRelocate}
          disabled={buttonState === CheckInButtonState.CHECKING_IN}
          className="absolute bottom-3 right-3 z-[4] flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#1a1730]/90 text-white shadow-lg backdrop-blur-sm hover:bg-[#1a1730]/80 transition-colors disabled:opacity-50"
          whileTap={{ scale: 0.94 }}
          title="重新定位"
        >
          <RefreshCw size={16} className={buttonState === CheckInButtonState.LOCATING ? 'animate-spin' : ''} />
        </motion.button>
      </div>
    );
  };

  /**
   * 渲染打卡按钮（根据状态机渲染不同样式）
   */
  const renderCheckInButton = () => {
    const baseClassName =
      'w-full flex items-center justify-center gap-2 rounded-xl font-semibold text-base transition-all duration-500 relative overflow-hidden';

    switch (buttonState) {
      // ====== 状态1: 定位中 ======
      case CheckInButtonState.LOCATING:
        return (
          <motion.button
            key="btn-locating"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`${baseClassName} h-14 cursor-not-allowed bg-white/10 text-white/50`}
            disabled
          >
            <Loader2 className="h-5 w-5 animate-spin" />
            定位中...
          </motion.button>
        );

      // ====== 状态2: 可打卡 ======
      case CheckInButtonState.READY:
        return (
          <motion.button
            key="btn-ready"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{
              opacity: 1,
              scale: [1, 1.02, 1],
            }}
            transition={{
              opacity: { duration: 0.5 },
              scale: { duration: 2, repeat: Infinity },
            }}
            onClick={handleCheckIn}
            className={`${baseClassName} h-14 bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white shadow-lg shadow-[#B39EEB]/30 active:scale-[0.98]`}
            aria-label="打卡按钮，可点击"
          >
            打卡
            {/* 脉冲提示效果 */}
            <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] animate-pulse opacity-50" />
          </motion.button>
        );

      // ====== 状态3: 超出范围 ======
      case CheckInButtonState.OUT_OF_RANGE:
        return (
          <div key="btn-out-of-range" className="space-y-3">
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`${baseClassName} h-14 cursor-not-allowed bg-white/10 text-white/50`}
              disabled
            >
              <MapPin className="h-5 w-5" />
              距目的地{distance ? formatDistance(distance) : '--'} · 无法打卡
            </motion.button>
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              onClick={handleNavigateToDestination}
              className="w-full h-11 rounded-xl border border-[#B39EEB]/40 bg-[#B39EEB]/10 text-sm font-medium text-[#B39EEB] hover:bg-[#B39EEB]/20 transition-colors"
            >
              <Navigation className="inline-block mr-1.5 h-4 w-4" />
              导航前往
            </motion.button>
          </div>
        );

      // ====== 状态4: 精度不足 ======
      case CheckInButtonState.LOW_ACCURACY:
        return (
          <div key="btn-low-accuracy" className="space-y-3">
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`${baseClassName} h-14 cursor-not-allowed bg-white/10 text-white/50`}
              disabled
            >
              <AlertCircle className="h-5 w-5 text-red-400" />
              定位不准确，无法打卡
            </motion.button>
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              onClick={handleRelocate}
              className="w-full h-11 rounded-xl border border-[#B39EEB]/40 bg-[#B39EEB]/10 text-sm font-medium text-[#B39EEB] hover:bg-[#B39EEB]/20 transition-colors"
            >
              <RefreshCw className="inline-block mr-1.5 h-4 w-4" />
              重新定位
            </motion.button>
          </div>
        );

      // ====== 状态5: 打卡中 ======
      case CheckInButtonState.CHECKING_IN:
        return (
          <motion.button
            key="btn-checking-in"
            initial={{ opacity: 1 }}
            className={`${baseClassName} h-14 cursor-wait bg-white/15 text-white/70`}
            disabled
          >
            <Loader2 className="h-5 w-5 animate-spin" />
            打卡中...
          </motion.button>
        );

      // ====== 状态6: 打卡成功 ======
      case CheckInButtonState.SUCCESS:
        return (
          <AnimatePresence>
            {showSuccessAnimation && (
              <motion.div
                key="success-animation"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="relative flex h-14 w-full items-center justify-center rounded-xl bg-green-500/20 border border-green-500/30"
              >
                {/* 绿色对勾弹跳动画 */}
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{
                    scale: [0, 1.3, 1],
                    rotate: [ -180, 0],
                  }}
                  transition={{
                    duration: 0.8,
                    type: 'spring',
                    stiffness: 200,
                    damping: 15,
                  }}
                  className="flex items-center gap-2"
                >
                  <CheckCircle2 className="h-8 w-8 text-green-400" />
                  <span className="text-lg font-bold text-green-400">打卡成功!</span>
                </motion.div>

                {/* 粒子效果 */}
                <AnimatePresence>
                  {particles.map((particle) => (
                    <motion.div
                      key={particle.id}
                      initial={{
                        opacity: 1,
                        scale: 0,
                        x: '50%',
                        y: '50%',
                      }}
                      animate={{
                        opacity: [1, 0],
                        scale: [0, 1.5],
                        x: [`${particle.x}%`],
                        y: [`${particle.y}%`],
                      }}
                      transition={{
                        duration: 1,
                        delay: particle.delay / 1000,
                        ease: 'easeOut',
                      }}
                      className="absolute h-2 w-2 rounded-full bg-green-400"
                      style={{
                        left: particle.x + '%',
                        top: particle.y + '%',
                      }}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        );

      // ====== 状态7: 打卡失败 ======
      case CheckInButtonState.FAILED:
        return (
          <motion.div
            key="btn-failed"
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              x: [0, -5, 5, -5, 5, 0], // 震动动画
            }}
            transition={{
              opacity: { duration: 0.3 },
              x: { duration: 0.3, times: [0, 0.2, 0.4, 0.6, 0.8, 1] },
            }}
            className="space-y-3"
          >
            <div
              className={`${baseClassName} h-14 cursor-not-allowed bg-red-500/15 border border-red-500/30 text-red-300`}
            >
              <AlertCircle className="h-5 w-5" />
              {retryCount >= MAX_RETRY_COUNT
                ? '打卡失败，请联系活动组织者'
                : `打卡失败: ${failReason}`}
            </div>

            {retryCount < MAX_RETRY_COUNT && retryCooldown > 0 && (
              <div className="text-center text-xs text-white/50">
                {retryCooldown}秒后可重试（还剩{MAX_RETRY_COUNT - retryCount}次机会）
              </div>
            )}

            {retryCount < MAX_RETRY_COUNT && retryCooldown === 0 && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                onClick={() => {
                  setButtonState(isInRange ? CheckInButtonState.READY : CheckInButtonState.OUT_OF_RANGE);
                }}
                className="w-full h-11 rounded-xl border border-[#B39EEB]/40 bg-[#B39EEB]/10 text-sm font-medium text-[#B39EEB] hover:bg-[#B39EEB]/20 transition-colors"
              >
                重新尝试打卡
              </motion.button>
            )}
          </motion.div>
        );

      // ====== 状态8: 打卡截止 ======
      case CheckInButtonState.EXPIRED:
        return (
          <motion.button
            key="btn-expired"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`${baseClassName} h-14 cursor-not-allowed bg-white/10 text-white/50`}
            disabled
          >
            <XCircle className="h-5 w-5" />
            打卡时间已截止
          </motion.button>
        );

      default:
        return null;
    }
  };

  /**
   * 渲染距离+定位信息区
   */
  const renderLocationInfo = () => {
    // 打卡成功时不显示额外信息
    if (buttonState === CheckInButtonState.SUCCESS) {
      return (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-sm text-green-400 font-medium"
        >
          距目的地{distance ? formatDistance(distance) : '--'} · 打卡完成
        </motion.p>
      );
    }

    // 打卡截止状态
    if (buttonState === CheckInButtonState.EXPIRED) {
      return (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-sm text-white/40"
        >
          打卡窗口已关闭，无法再进行打卡
        </motion.p>
      );
    }

    // 定位中状态
    if (buttonState === CheckInButtonState.LOCATING || !currentLocation) {
      return (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-sm text-white/40 flex items-center justify-center gap-1.5"
        >
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          正在获取位置信息...
        </motion.p>
      );
    }

    // 精度不足状态
    if (buttonState === CheckInButtonState.LOW_ACCURACY && accuracyInfo) {
      return (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`text-center text-sm ${accuracyInfo.colorClass}`}
        >
          {accuracyInfo.text}
        </motion.p>
      );
    }

    // 超出范围状态
    if (buttonState === CheckInButtonState.OUT_OF_RANGE) {
      return (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-sm text-orange-400"
        >
          距目的地{distance ? formatDistance(distance) : '--'} · 请靠近后再打卡
        </motion.p>
      );
    }

    // 可打卡状态 - 显示精度信息
    if (buttonState === CheckInButtonState.READY && accuracyInfo && distance !== null) {
      return (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`text-center text-sm ${accuracyInfo.colorClass}`}
        >
          距目的地{formatDistance(distance)} · {accuracyInfo.text}
        </motion.p>
      );
    }

    // 打卡失败状态
    if (buttonState === CheckInButtonState.FAILED) {
      return (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-sm text-red-400"
        >
          {retryCount >= MAX_RETRY_COUNT
            ? '已达最大重试次数'
            : `还剩${MAX_RETRY_COUNT - retryCount}次重试机会`}
        </motion.p>
      );
    }

    return null;
  };

  // ==================== 主渲染 ====================

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1a0a2e] via-[#16082b] to-[#0d0518] text-white flex flex-col">

      {/* ========== 1. 顶部导航栏 ========== */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="sticky top-0 z-50 flex items-center justify-between px-4 py-3 bg-[#1a0a2e]/80 backdrop-blur-xl border-b border-white/5"
      >
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-white/80 hover:text-white transition-colors"
          disabled={buttonState === CheckInButtonState.CHECKING_IN || buttonState === CheckInButtonState.SUCCESS}
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm">返回</span>
        </button>

        <h1 className="text-base font-semibold">活动打卡</h1>

        <div className="w-14" /> {/* Spacer for centering */}
      </motion.header>

      {/* ========== 2. 活动信息精简卡片 ========== */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.3, ease: 'easeOut' }}
        className="mx-4 mt-3"
      >
        <div className="rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-base font-semibold text-white">
                {activityInfo.name}
              </h2>
              <p className="mt-0.5 truncate text-xs text-white/50">
                {activityInfo.location.address}
              </p>
            </div>
            {renderActivityTypeBadge()}
          </div>
        </div>
      </motion.section>

      {/* ========== 3. 打卡倒计时浮层 ========== */}
      {renderCountdownOverlay()}

      {/* ========== 4. 地图区域 ========== */}
      {renderMapArea()}

      {/* ========== 5. 底部固定区域 ========== */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.3, ease: 'easeOut' }}
        className="shrink-0 border-t border-white/5 bg-gradient-to-t from-[#0d0518] via-[#0d0518]/98 to-transparent px-4 pb-6 pt-4 space-y-3"
      >
        {/* 打卡按钮 */}
        {renderCheckInButton()}

        {/* 距离+定位信息区 */}
        <div className="min-h-[20px]">
          {renderLocationInfo()}
        </div>
      </motion.div>

    </div>
  );
}
