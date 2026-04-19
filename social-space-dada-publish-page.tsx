'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Camera,
  MapPin,
  Save,
  Upload,
  AlertCircle,
  Search,
  Navigation,
  X,
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { DadaFormData, DadaPurpose } from './types/social-space';
import {
  loadPreviewDraft,
  peekReturnFromPreview,
  clearReturnFromPreviewFlag,
} from './social-space-preview-bridge';

// ============ 搭搭目的选项 ============
const PURPOSE_OPTIONS: { value: DadaPurpose; label: string; emoji: string }[] = [
  { value: 'dining', label: '吃饭', emoji: '🍽' },
  { value: 'movie', label: '看电影', emoji: '🎬' },
  { value: 'sports', label: '运动', emoji: '🏃' },
  { value: 'shopping', label: '逛街', emoji: '🛍' },
  { value: 'study', label: '学习', emoji: '📚' },
  { value: 'travel', label: '旅行', emoji: '✈️' },
  { value: 'other', label: '其他', emoji: '📌' },
];

// ============ 组件接口 ============
interface DadaPublishPageProps {
  onBack?: () => void;
  onPreview?: (data: DadaFormData) => void;
}

type DadaSearchItem = {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  distance?: number;
  category?: 'landmark' | 'shopping' | 'dining' | 'entertainment' | 'park' | 'transport';
};

/** 模拟 POI 搜索（可对接高德/地图 SDK） */
const DADA_POI_LIST: DadaSearchItem[] = [
  // 地标景点
  { id: '1', name: '大唐不夜城', address: '西安市雁塔区慈恩路', lat: 34.2195, lng: 108.9648, distance: 120, category: 'landmark' },
  { id: '2', name: '钟楼', address: '西安市碑林区东西南北四条大街交会处', lat: 34.261, lng: 108.942, distance: 500, category: 'landmark' },
  { id: '3', name: '大雁塔', address: '西安市雁塔区雁塔路', lat: 34.22, lng: 108.968, distance: 150, category: 'landmark' },
  { id: '4', name: '回民街', address: '西安市莲湖区北院门', lat: 34.265, lng: 108.945, distance: 600, category: 'dining' },
  { id: '5', name: '曲江池遗址公园', address: '西安市雁塔区曲江池西路', lat: 34.21, lng: 108.97, distance: 200, category: 'park' },
  { id: '6', name: '大明宫国家遗址公园', address: '西安市新城区自强东路', lat: 34.29, lng: 108.95, distance: 1200, category: 'park' },
  { id: '7', name: '城墙南门', address: '西安市碑林区南大街', lat: 34.255, lng: 108.94, distance: 450, category: 'landmark' },
  // 购物中心
  { id: '8', name: '小寨赛格国际', address: '西安市雁塔区长安中路', lat: 34.225, lng: 108.948, distance: 350, category: 'shopping' },
  { id: '9', name: '大悦城', address: '西安市雁塔区慈恩西路', lat: 34.218, lng: 108.965, distance: 180, category: 'shopping' },
  { id: '10', name: '万达广场', address: '西安市碑林区雁塔北路', lat: 34.23, lng: 108.955, distance: 400, category: 'shopping' },
  { id: '11', name: '开元商城', address: '西安市碑林区东大街', lat: 34.262, lng: 108.943, distance: 550, category: 'shopping' },
  // 餐饮美食
  { id: '12', name: '永兴坊', address: '西安市新城区东新街', lat: 34.268, lng: 108.95, distance: 700, category: 'dining' },
  { id: '13', name: '洒金桥', address: '西安市莲湖区洒金桥', lat: 34.27, lng: 108.938, distance: 650, category: 'dining' },
  // 娱乐休闲
  { id: '14', name: '大唐芙蓉园', address: '西安市雁塔区芙蓉西路', lat: 34.215, lng: 108.975, distance: 250, category: 'entertainment' },
  { id: '15', name: '陕西历史博物馆', address: '西安市雁塔区小寨东路', lat: 34.225, lng: 108.955, distance: 300, category: 'landmark' },
  // 交通枢纽
  { id: '16', name: '西安北站', address: '西安市未央区元朔路', lat: 34.38, lng: 108.93, distance: 3500, category: 'transport' },
  { id: '17', name: '西安站', address: '西安市新城区环城北路', lat: 34.28, lng: 108.95, distance: 1000, category: 'transport' },
  // 公园绿地
  { id: '18', name: '兴庆宫公园', address: '西安市碑林区咸宁西路', lat: 34.245, lng: 108.96, distance: 380, category: 'park' },
];

const DEFAULT_MAP_CENTER = { lat: 34.2195, lng: 108.9648 };

/** 默认快捷位置选项 */
const DEFAULT_LOCATION_PRESETS = [
  { id: 'p1', name: '大唐不夜城', address: '西安市雁塔区慈恩路', lat: 34.2195, lng: 108.9648, icon: 'star' as const },
  { id: 'p2', name: '钟楼', address: '西安市碑林区东西南北四条大街交会处', lat: 34.261, lng: 108.942, icon: 'landmark' as const },
  { id: 'p3', name: '小寨赛格国际', address: '西安市雁塔区长安中路', lat: 34.225, lng: 108.948, icon: 'shopping' as const },
  { id: 'p4', name: '回民街', address: '西安市莲湖区北院门', lat: 34.265, lng: 108.945, icon: 'coffee' as const },
  { id: 'p5', name: '大雁塔', address: '西安市雁塔区雁塔路', lat: 34.22, lng: 108.968, icon: 'landmark' as const },
  { id: 'p6', name: '曲江池遗址公园', address: '西安市雁塔区曲江池西路', lat: 34.21, lng: 108.97, icon: 'building' as const },
];

// ============ 主组件 ============
export default function DadaPublishPage({
  onBack,
  onPreview,
}: DadaPublishPageProps) {
  // ============ 状态管理 ============
  const [showDraftTip, setShowDraftTip] = useState(true);
  const [formData, setFormData] = useState<DadaFormData>({
    coverImage: undefined,
    purpose: undefined,
    name: '',
    time: undefined,
    introduction: '',
    address: undefined,
    latitude: undefined,
    longitude: undefined,
    pointsCost: 10,
  });

  // 下拉/弹窗状态
  const [showPurposePicker, setShowPurposePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [timeDraft, setTimeDraft] = useState('');
  const [showAddressPicker, setShowAddressPicker] = useState(false);
  const [showCoverOptions, setShowCoverOptions] = useState(false);

  // 美化版时间选择器状态
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedHour, setSelectedHour] = useState<number>(12);
  const [selectedMinute, setSelectedMinute] = useState<number>(0);
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [timePickerTab, setTimePickerTab] = useState<'date' | 'time'>('date');

  /** 地图选点：与表单独立的临时状态 */
  const [pickerLat, setPickerLat] = useState(34.2195);
  const [pickerLng, setPickerLng] = useState(108.9648);
  const [pickerTitle, setPickerTitle] = useState('');
  const [pickerSubtitle, setPickerSubtitle] = useState('');
  const [addrSearchQuery, setAddrSearchQuery] = useState('');
  const [addrSearchResults, setAddrSearchResults] = useState<DadaSearchItem[]>(
    []
  );
  const [addrSearching, setAddrSearching] = useState(false);
  const [addrLocating, setAddrLocating] = useState(false);

  /** datetime-local 用的 YYYY-MM-DDTHH:mm */
  const toDatetimeLocalValue = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const h = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${y}-${m}-${day}T${h}:${min}`;
  };

  // 验证状态
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [shakeFields, setShakeFields] = useState<Set<string>>(new Set());
  const [formHint, setFormHint] = useState<string | null>(null);

  // Refs
  const formRef = useRef<HTMLDivElement>(null);
  const fieldRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // ============ 草稿提示自动消失 ============
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowDraftTip(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  /** 从预览页返回时恢复搭搭表单（整页重挂载会丢状态） */
  useEffect(() => {
    const kind = peekReturnFromPreview();
    if (kind !== 'dada') return;
    clearReturnFromPreviewFlag();
    const draft = loadPreviewDraft();
    if (draft?.previewKind === 'dada' && draft.dadaForm) {
      const d = draft.dadaForm;
      setFormData({
        coverImage: undefined,
        purpose: undefined,
        name: '',
        time: undefined,
        introduction: '',
        address: undefined,
        latitude: undefined,
        longitude: undefined,
        pointsCost: 10,
        ...d,
      });
      // #region agent log
      fetch(
        'http://127.0.0.1:7483/ingest/be78fea5-bf5b-48c0-bd8b-c64ec829a13b',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Debug-Session-Id': '6dec18',
          },
          body: JSON.stringify({
            sessionId: '6dec18',
            location: 'social-space-dada-publish-page.tsx:hydrate:applied',
            message: 'restored dada draft after preview back',
            data: { hasName: Boolean(d.name) },
            timestamp: Date.now(),
            hypothesisId: 'H1',
            runId: 'post-fix',
          }),
        }
      ).catch(() => {});
      // #endregion
    }
  }, []);

  // ============ 更新表单数据 ============
  const updateForm = <K extends keyof DadaFormData>(
    key: K,
    value: DadaFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
    // 清除该字段的错误
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  // ============ 抖动动画关键帧 ============
  const shakeAnimation = {
    x: [0, -8, 8, -8, 8, -4, 4, 0],
    transition: { duration: 0.5 },
  };

  // ============ 触发抖动动画 ============
  const triggerShake = (field: string) => {
    setShakeFields((prev) => new Set(prev).add(field));
    setTimeout(() => {
      setShakeFields((prev) => {
        const next = new Set(prev);
        next.delete(field);
        return next;
      });
    }, 500);
  };

  // ============ 封面上传处理 ============
  const handleCoverUpload = (source: 'album' | 'camera') => {
    // 模拟上传：使用项目中的图片作为示例
    const demoImages = [
      '/.figma/image/mo1k4qag-ndezwzu.svg',
      '/.figma/image/mo1k5rye-p6d195l.svg',
      '/.figma/image/mo1kez23-09ytkzv.svg',
    ];
    const randomImage = demoImages[Math.floor(Math.random() * demoImages.length)];
    updateForm('coverImage', randomImage);
    setShowCoverOptions(false);
  };

  const handleUseDefaultCover = () => {
    updateForm('coverImage', undefined);
    setShowCoverOptions(false);
  };

  // ============ 目的选择处理 ============
  const handlePurposeSelect = (purpose: DadaPurpose) => {
    updateForm('purpose', purpose);
    setShowPurposePicker(false);
  };



  const formatPoiDistance = (m?: number) => {
    if (m == null) return '';
    if (m < 1000) return `${m}米`;
    return `${(m / 1000).toFixed(1)}公里`;
  };

  const clampToMin30Min = (candidate: Date): Date => {
    const min = new Date(Date.now() + 30 * 60 * 1000);
    let d = new Date(candidate);
    if (d >= min) return d;
    while (d < min) {
      d = new Date(d.getTime() + 15 * 60 * 1000);
    }
    return d;
  };

  const applyQuickTimePreset = (preset: 'tomorrow_noon' | 'tomorrow_eve' | 'day_after_morn' | 'weekend') => {
    const base = new Date();
    if (preset === 'tomorrow_noon') {
      base.setDate(base.getDate() + 1);
      base.setHours(12, 0, 0, 0);
    } else if (preset === 'tomorrow_eve') {
      base.setDate(base.getDate() + 1);
      base.setHours(18, 0, 0, 0);
    } else if (preset === 'day_after_morn') {
      base.setDate(base.getDate() + 2);
      base.setHours(10, 0, 0, 0);
    } else {
      // 本周末
      const dayOfWeek = base.getDay();
      const daysUntilWeekend = dayOfWeek === 0 ? 0 : 6 - dayOfWeek;
      base.setDate(base.getDate() + daysUntilWeekend);
      base.setHours(14, 0, 0, 0);
    }
    const clamped = clampToMin30Min(base);
    setTimeDraft(toDatetimeLocalValue(clamped));
    setSelectedDate(clamped);
    setSelectedHour(clamped.getHours());
    setSelectedMinute(clamped.getMinutes());
    setCurrentMonth(new Date(clamped.getFullYear(), clamped.getMonth(), 1));
  };

  // ============ 美化版时间选择器辅助函数 ============
  const getDaysInMonth = (year: number, month: number): number => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number): number => {
    return new Date(year, month, 1).getDay();
  };

  const formatDateDisplay = (d: Date): string => {
    const year = d.getFullYear();
    const month = d.getMonth() + 1;
    const day = d.getDate();
    const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const weekDay = weekDays[d.getDay()];
    return `${year}年${month}月${day}日 ${weekDay}`;
  };

  const formatTimeDisplay = (d: Date): string => {
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  const openTimePicker = () => {
    const initialDate = formData.time
      ? new Date(formData.time)
      : clampToMin30Min(new Date(Date.now() + 60 * 60 * 1000));
    setSelectedDate(initialDate);
    setSelectedHour(initialDate.getHours());
    setSelectedMinute(initialDate.getMinutes());
    setCurrentMonth(new Date(initialDate.getFullYear(), initialDate.getMonth(), 1));
    setTimeDraft(toDatetimeLocalValue(initialDate));
    setTimePickerTab('date');
    setShowTimePicker(true);
  };

  const changeMonth = (delta: number) => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + delta, 1));
  };

  const selectDate = (date: number, isCurrentMonth: boolean, fullDate: Date) => {
    const newDate = new Date(fullDate);
    newDate.setHours(selectedHour, selectedMinute, 0, 0);
    setSelectedDate(newDate);
    setTimeDraft(toDatetimeLocalValue(newDate));
    if (isCurrentMonth) {
      setTimePickerTab('time');
    } else {
      setCurrentMonth(new Date(newDate.getFullYear(), newDate.getMonth(), 1));
    }
  };

  const selectTime = (hour: number, minute: number) => {
    setSelectedHour(hour);
    setSelectedMinute(minute);
    const newDate = new Date(selectedDate);
    newDate.setHours(hour, minute, 0, 0);
    setSelectedDate(newDate);
    setTimeDraft(toDatetimeLocalValue(newDate));
  };

  const handleTimeConfirm = () => {
    const finalDate = new Date(selectedDate);
    finalDate.setHours(selectedHour, selectedMinute, 0, 0);
    const minTime = new Date(Date.now() + 30 * 60 * 1000);

    if (finalDate < minTime) {
      setErrors((prev) => ({
        ...prev,
        time: '搭搭时间必须晚于当前时间至少30分钟',
      }));
      triggerShake('time');
      return;
    }

    updateForm('time', finalDate);
    setShowTimePicker(false);
    if (errors.time) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.time;
        return next;
      });
    }
  };

  // ============ 地图选点 / 搜索 / 定位 ============
  const openAddressPicker = () => {
    if (
      formData.latitude != null &&
      formData.longitude != null &&
      formData.address
    ) {
      setPickerLat(formData.latitude);
      setPickerLng(formData.longitude);
      const seg = formData.address.split(' · ');
      setPickerTitle(seg[0] || '已选位置');
      setPickerSubtitle(seg[1] || '');
    } else {
      setPickerLat(DEFAULT_MAP_CENTER.lat);
      setPickerLng(DEFAULT_MAP_CENTER.lng);
      setPickerTitle('');
      setPickerSubtitle('搜索或在地图上点击选点');
    }
    setAddrSearchQuery('');
    setAddrSearchResults([]);
    setShowAddressPicker(true);
  };

  const runAddressSearch = (q: string) => {
    setAddrSearchQuery(q);
    if (!q.trim()) {
      setAddrSearchResults([]);
      return;
    }
    setAddrSearching(true);
    window.setTimeout(() => {
      const qq = q.trim().toLowerCase();
      const r = DADA_POI_LIST.filter(
        (i) =>
          i.name.toLowerCase().includes(qq) || i.address.toLowerCase().includes(qq)
      );
      setAddrSearchResults(r);
      setAddrSearching(false);
    }, 280);
  };

  const selectAddressSearchItem = (item: DadaSearchItem) => {
    setPickerLat(item.lat);
    setPickerLng(item.lng);
    setPickerTitle(item.name);
    setPickerSubtitle(
      item.distance != null
        ? `${item.address} · 约${formatPoiDistance(item.distance)}`
        : item.address
    );
    setAddrSearchQuery('');
    setAddrSearchResults([]);
  };

  const handleMapAreaClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const scale = 0.000018;
    const dLat = (cy - y) * scale;
    const dLng = (x - cx) * scale;
    setPickerLat((lat) => lat + dLat);
    setPickerLng((lng) => lng + dLng);
    setPickerTitle('地图选点');
    setPickerSubtitle('点击地图微调锚点位置');
  };

  const handleUseCurrentLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setPickerLat(DEFAULT_MAP_CENTER.lat);
      setPickerLng(DEFAULT_MAP_CENTER.lng);
      setPickerTitle('当前环境不支持定位');
      setPickerSubtitle('已使用默认区域，请搜索或点选地图');
      return;
    }
    setAddrLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPickerLat(pos.coords.latitude);
        setPickerLng(pos.coords.longitude);
        setPickerTitle('当前定位');
        setPickerSubtitle(
          `精度约 ${Math.round(pos.coords.accuracy ?? 0)} 米 · 可再拖动地图微调`
        );
        setAddrLocating(false);
      },
      () => {
        setPickerLat(DEFAULT_MAP_CENTER.lat);
        setPickerLng(DEFAULT_MAP_CENTER.lng);
        setPickerTitle('定位未授权或失败');
        setPickerSubtitle('已使用默认区域，请搜索或在地图上选点');
        setAddrLocating(false);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  };

  const confirmAddressSelection = () => {
    const line = [pickerTitle, pickerSubtitle].filter(Boolean).join(' · ');
    updateForm('address', line || '地图选点');
    updateForm('latitude', pickerLat);
    updateForm('longitude', pickerLng);
    setShowAddressPicker(false);
    if (errors.address) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.address;
        return next;
      });
    }
  };

  // ============ 表单验证 ============
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    const errorFields: string[] = [];

    // 验证目的
    if (!formData.purpose) {
      newErrors.purpose = '请选择搭搭目的';
      errorFields.push('purpose');
    }

    // 验证名称
    if (!formData.name.trim()) {
      newErrors.name = '请输入搭搭名称';
      errorFields.push('name');
    }

    // 验证时间
    const timeVal =
      formData.time instanceof Date
        ? formData.time
        : formData.time
          ? new Date(formData.time as unknown as string)
          : null;
    if (!timeVal || isNaN(timeVal.getTime())) {
      newErrors.time = '请选择搭搭时间';
      errorFields.push('time');
    } else {
      const minTime = new Date(Date.now() + 30 * 60 * 1000);
      if (timeVal < minTime) {
        newErrors.time = '搭搭时间必须晚于当前时间至少30分钟';
        errorFields.push('time');
      }
    }

    // 验证地址
    if (!formData.address) {
      newErrors.address = '请选择搭搭地址';
      errorFields.push('address');
    }

    // 验证介绍
    if (!formData.introduction.trim()) {
      newErrors.introduction = '请输入搭搭介绍';
      errorFields.push('introduction');
    }

    // 发布积分固定为 10，不在表单展示

    setErrors(newErrors);

    // 触发抖动动画
    errorFields.forEach((field) => triggerShake(field));

    // 滚动到第一个错误字段
    if (errorFields.length > 0 && fieldRefs.current[errorFields[0]]) {
      fieldRefs.current[errorFields[0]]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }

    return Object.keys(newErrors).length === 0;
  };

  // ============ 预览处理 ============
  const handlePreview = () => {
    // #region agent log
    fetch('http://127.0.0.1:7483/ingest/be78fea5-bf5b-48c0-bd8b-c64ec829a13b', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Debug-Session-Id': '6dec18',
      },
      body: JSON.stringify({
        sessionId: '6dec18',
        location: 'social-space-dada-publish-page.tsx:handlePreview:entry',
        message: '下一步 clicked',
        data: { hasOnPreview: typeof onPreview === 'function' },
        timestamp: Date.now(),
        hypothesisId: 'H1',
      }),
    }).catch(() => {});
    // #endregion

    setFormHint(null);
    const ok = validateForm();

    // #region agent log
    fetch('http://127.0.0.1:7483/ingest/be78fea5-bf5b-48c0-bd8b-c64ec829a13b', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Debug-Session-Id': '6dec18',
      },
      body: JSON.stringify({
        sessionId: '6dec18',
        location: 'social-space-dada-publish-page.tsx:handlePreview:afterValidate',
        message: 'validateForm result',
        data: { ok },
        timestamp: Date.now(),
        hypothesisId: 'H2',
      }),
    }).catch(() => {});
    // #endregion

    if (!ok) {
      setFormHint('请完善必填项：搭搭目的、名称、时间、地点与介绍（标红处）');
      return;
    }
    if (!onPreview) {
      setFormHint('预览不可用：未连接路由，请从应用内入口进入');
      // #region agent log
      fetch('http://127.0.0.1:7483/ingest/be78fea5-bf5b-48c0-bd8b-c64ec829a13b', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Debug-Session-Id': '6dec18',
        },
        body: JSON.stringify({
          sessionId: '6dec18',
          location: 'social-space-dada-publish-page.tsx:handlePreview:noOnPreview',
          message: 'onPreview missing',
          data: {},
          timestamp: Date.now(),
          hypothesisId: 'H3',
        }),
      }).catch(() => {});
      // #endregion
      return;
    }
    onPreview(formData);
  };

  // ============ 重置表单 ============
  const handleReset = () => {
    setFormData({
      coverImage: undefined,
      purpose: undefined,
      name: '',
      time: undefined,
      introduction: '',
      address: undefined,
      latitude: undefined,
      longitude: undefined,
      pointsCost: 10,
    });
    setErrors({});
    setShakeFields(new Set());
    setFormHint(null);
  };

  // ============ 格式化时间显示 ============
  const formatDateTime = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}`;
  };

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
      className="fixed inset-0 bg-[#1E1B38] z-50 flex flex-col overflow-hidden"
    >
      {/* ============ 顶部导航栏 ============ */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <button
          type="button"
          onClick={() => {
            if (onBack) onBack();
            else if (typeof window !== 'undefined') window.history.back();
          }}
          className="flex items-center gap-1 text-white/80 hover:text-white transition-colors"
        >
          <ArrowLeft size={20} />
          <span className="text-sm">返回</span>
        </button>
        <h1 className="text-lg font-semibold text-white">创建搭搭</h1>
        <div className="w-16" /> {/* 占位保持居中 */}
      </div>

      {/* ============ 草稿保存提示条 ============ */}
      <AnimatePresence>
        {showDraftTip && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="mx-4 mt-3 px-4 py-2.5 bg-[#E3F2FD] rounded-lg flex items-center gap-2"
          >
            <Save size={16} className="text-[#1976D2] flex-shrink-0" />
            <span className="text-sm text-[#1976D2]">草稿已自动保存</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ============ 表单滚动区域 ============ */}
      <div ref={formRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        {/* ---- 1. 搭搭封面（选填）---- */}
        <div
          ref={(el) => {
            fieldRefs.current['coverImage'] = el;
          }}
          className="space-y-2"
        >
          <label className="text-sm text-white/70">
            搭搭封面
            <span className="text-white/40 text-xs ml-1">（选填）</span>
          </label>
          <div className="flex items-center gap-3">
            {/* 缩略图预览 */}
            <div className="relative w-20 h-[45px] rounded-lg overflow-hidden bg-white/10 flex-shrink-0">
              {formData.coverImage ? (
                <img
                  src={formData.coverImage}
                  alt="封面预览"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Camera size={18} className="text-white/30" />
                </div>
              )}
            </div>

            {/* 上传按钮区域 */}
            <div className="flex-1 relative">
              <button
                onClick={() => setShowCoverOptions(!showCoverOptions)}
                className="text-sm text-[#B39EEB] hover:text-[#D4BAF5] transition-colors font-medium"
              >
                {formData.coverImage ? '重新上传' : '上传封面'}
              </button>
              {!formData.coverImage && (
                <p className="text-xs text-white/40 mt-0.5">
                  或使用默认封面
                </p>
              )}

              {/* 上传选项弹出 */}
              <AnimatePresence>
                {showCoverOptions && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full left-0 mt-2 bg-[#2A2647] rounded-xl shadow-xl border border-white/10 overflow-hidden z-20 min-w-[140px]"
                  >
                    <button
                      onClick={() => handleCoverUpload('album')}
                      className="w-full px-4 py-3 text-left text-sm text-white hover:bg-white/5 transition-colors flex items-center gap-2"
                    >
                      <Upload size={16} />
                      从相册选择
                    </button>
                    <button
                      onClick={() => handleCoverUpload('camera')}
                      className="w-full px-4 py-3 text-left text-sm text-white hover:bg-white/5 transition-colors flex items-center gap-2"
                    >
                      <Camera size={16} />
                      拍照上传
                    </button>
                    {!formData.coverImage && (
                      <button
                        onClick={handleUseDefaultCover}
                        className="w-full px-4 py-3 text-left text-sm text-white/60 hover:bg-white/5 transition-colors border-t border-white/5"
                      >
                        使用默认封面
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* ---- 2. 搭搭目的（必填）---- */}
        <div
          ref={(el) => {
            fieldRefs.current['purpose'] = el;
          }}
          className="space-y-2"
        >
          <label className="text-sm text-white/70">
            搭搭目的
            <span className="text-red-500 ml-0.5">*</span>
          </label>
          <div className="relative">
            <motion.button
              onClick={() => setShowPurposePicker(!showPurposePicker)}
              animate={shakeFields.has('purpose') ? shakeAnimation : {}}
              className={`w-full px-4 py-3 rounded-xl text-left text-sm transition-all ${
                errors.purpose
                  ? 'bg-red-500/10 border-2 border-red-500 text-red-400'
                  : formData.purpose
                    ? 'bg-white/5 border border-[#B39EEB]/30 text-white'
                    : 'bg-white/5 border border-white/10 text-white/50'
              }`}
            >
              {formData.purpose ? (
                <span className="flex items-center gap-2">
                  {
                    PURPOSE_OPTIONS.find(
                      (opt) => opt.value === formData.purpose
                    )?.emoji
                  }{' '}
                  {
                    PURPOSE_OPTIONS.find(
                      (opt) => opt.value === formData.purpose
                    )?.label
                  }
                </span>
              ) : (
                '请选择搭搭目的'
              )}
            </motion.button>

            {/* 错误提示 */}
            <AnimatePresence>
              {errors.purpose && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-1.5 text-xs text-red-400 flex items-center gap-1"
                >
                  <AlertCircle size={12} />
                  {errors.purpose}
                </motion.p>
              )}
            </AnimatePresence>

            {/* 目的选项列表：挂到 body，避免父级 transform 导致 fixed 遮罩无法全屏关闭 */}
            {typeof document !== 'undefined' &&
              createPortal(
                <AnimatePresence>
                  {showPurposePicker && (
                    <>
                      <motion.div
                        key="purpose-backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 z-[100] bg-black/40"
                        onClick={() => setShowPurposePicker(false)}
                      />
                      <motion.div
                        key="purpose-sheet"
                        initial={{ opacity: 0, y: 50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 50 }}
                        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
                        className="fixed bottom-0 left-0 right-0 z-[110] mx-auto max-w-[430px] bg-[#2A2647] rounded-t-2xl p-4 max-h-[50vh] overflow-y-auto"
                      >
                        <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-4" />
                        <div className="grid grid-cols-2 gap-2">
                          {PURPOSE_OPTIONS.map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => handlePurposeSelect(option.value)}
                              className={`px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                                formData.purpose === option.value
                                  ? 'bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white'
                                  : 'bg-white/5 text-white/80 hover:bg-white/10'
                              }`}
                            >
                              {option.emoji} {option.label}
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>,
                document.body
              )}
          </div>
        </div>

        {/* ---- 3. 搭搭名称（必填）---- */}
        <div
          ref={(el) => {
            fieldRefs.current['name'] = el;
          }}
          className="space-y-2"
        >
          <label className="text-sm text-white/70">
            搭搭名称
            <span className="text-red-500 ml-0.5">*</span>
          </label>
          <div className="relative">
            <motion.input
              type="text"
              value={formData.name}
              onChange={(e) =>
                updateForm('name', e.target.value.slice(0, 20))
              }
              placeholder="最多20字"
              maxLength={20}
              animate={shakeFields.has('name') ? shakeAnimation : {}}
              className={`w-full px-4 py-3 pr-14 rounded-xl bg-white/5 border text-sm text-white placeholder-white/30 outline-none transition-all ${
                errors.name
                  ? 'border-red-500 bg-red-500/10'
                  : 'border-white/10 focus:border-[#B39EEB]/50'
              }`}
            />
            <span
              className={`absolute right-3 top-1/2 -translate-y-1/2 text-xs ${
                formData.name.length > 17 ? 'text-orange-400' : 'text-white/30'
              }`}
            >
              {formData.name.length}/20
            </span>
          </div>
          <AnimatePresence>
            {errors.name && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="text-xs text-red-400 flex items-center gap-1"
              >
                <AlertCircle size={12} />
                {errors.name}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* ---- 4. 搭搭时间（必填）---- */}
        <div
          ref={(el) => {
            fieldRefs.current['time'] = el;
          }}
          className="space-y-2"
        >
          <label className="text-sm text-white/70">
            搭搭时间
            <span className="text-red-500 ml-0.5">*</span>
          </label>
          <div className="relative">
            <motion.button
              type="button"
              onClick={openTimePicker}
              animate={shakeFields.has('time') ? shakeAnimation : {}}
              className={`w-full px-4 py-3 rounded-xl text-left text-sm transition-all ${
                errors.time
                  ? 'bg-red-500/10 border-2 border-red-500 text-red-400'
                  : formData.time
                    ? 'bg-white/5 border border-[#B39EEB]/30 text-white'
                    : 'bg-white/5 border border-white/10 text-white/50'
              }`}
            >
              {formData.time
                ? formatDateTime(formData.time)
                : '请选择搭搭时间'}
            </motion.button>

            <AnimatePresence>
              {errors.time && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-1.5 text-xs text-red-400 flex items-center gap-1"
                >
                  <AlertCircle size={12} />
                  {errors.time}
                </motion.p>
              )}
            </AnimatePresence>

            {/* 时间选择器：美化版 - 挂到 body，避免父级 transform 导致遮罩无法关闭 */}
            {typeof document !== 'undefined' &&
              createPortal(
                <AnimatePresence>
                  {showTimePicker && (
                    <>
                      <motion.div
                        key="time-backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
                        onClick={() => setShowTimePicker(false)}
                      />
                      <motion.div
                        key="time-sheet"
                        initial={{ opacity: 0, y: '100%' }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="fixed bottom-0 left-0 right-0 z-[110] mx-auto max-w-[430px] rounded-t-[32px] bg-gradient-to-b from-[#2d2a4a] to-[#1e1b38] shadow-2xl overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {/* 顶部拖动条 */}
                        <div className="flex justify-center pt-3 pb-2">
                          <div className="w-10 h-1 bg-white/20 rounded-full" />
                        </div>

                        {/* 标题区域 */}
                        <div className="px-5 pb-4">
                          <div className="flex items-center gap-3 mb-1">
                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] shadow-lg shadow-[#B39EEB]/30">
                              {timePickerTab === 'date' ? (
                                <Calendar size={22} className="text-white" />
                              ) : (
                                <Clock size={22} className="text-white" />
                              )}
                            </div>
                            <div>
                              <h3 className="text-lg font-bold text-white">选择搭搭时间</h3>
                              <p className="text-xs text-white/50">须晚于当前时间至少 30 分钟</p>
                            </div>
                          </div>
                        </div>

                        {/* 已选时间预览 */}
                        <div className="mx-5 mb-4 p-4 rounded-2xl bg-gradient-to-r from-[#B39EEB]/20 to-[#F1A7C5]/20 border border-[#B39EEB]/30">
                          <div className="text-[10px] uppercase tracking-wider text-[#D4BAF5] mb-1">已选择</div>
                          <div className="flex items-center gap-2 text-white">
                            <span className="text-lg font-semibold">{formatDateDisplay(selectedDate)}</span>
                            <span className="text-white/40">|</span>
                            <span className="text-xl font-bold text-[#F1A7C5]">{formatTimeDisplay(selectedDate)}</span>
                          </div>
                        </div>

                        {/* 快捷选项 */}
                        <div className="px-5 mb-4">
                          <div className="flex flex-wrap gap-2">
                            {[
                              { label: '明天中午', action: () => applyQuickTimePreset('tomorrow_noon') },
                              { label: '明天晚上', action: () => applyQuickTimePreset('tomorrow_eve') },
                              { label: '后天上午', action: () => applyQuickTimePreset('day_after_morn') },
                              { label: '本周末', action: () => applyQuickTimePreset('weekend') },
                            ].map((option, idx) => (
                              <motion.button
                                key={idx}
                                type="button"
                                onClick={option.action}
                                whileTap={{ scale: 0.95 }}
                                className="px-4 py-2 rounded-full bg-white/[0.08] border border-white/10 text-xs font-medium text-white/90 hover:bg-gradient-to-r hover:from-[#B39EEB]/30 hover:to-[#F1A7C5]/30 hover:border-[#B39EEB]/40 transition-all"
                              >
                                {option.label}
                              </motion.button>
                            ))}
                          </div>
                        </div>

                        {/* Tab 切换 */}
                        <div className="px-5 mb-4">
                          <div className="flex p-1 rounded-xl bg-white/[0.06] border border-white/10">
                            <button
                              onClick={() => setTimePickerTab('date')}
                              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                                timePickerTab === 'date'
                                  ? 'bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white shadow-lg'
                                  : 'text-white/60 hover:text-white/80'
                              }`}
                            >
                              <Calendar size={16} />
                              日期
                            </button>
                            <button
                              onClick={() => setTimePickerTab('time')}
                              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
                                timePickerTab === 'time'
                                  ? 'bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white shadow-lg'
                                  : 'text-white/60 hover:text-white/80'
                              }`}
                            >
                              <Clock size={16} />
                              时间
                            </button>
                          </div>
                        </div>

                        {/* 日期/时间选择面板 */}
                        <AnimatePresence mode="wait">
                          {timePickerTab === 'date' ? (
                            <motion.div
                              key="date-panel"
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -20 }}
                              transition={{ duration: 0.2 }}
                              className="px-5 pb-4"
                            >
                              {/* 月份导航 */}
                              <div className="flex items-center justify-between mb-4">
                                <button
                                  onClick={() => changeMonth(-1)}
                                  className="p-2 rounded-xl bg-white/[0.06] border border-white/10 text-white/70 hover:bg-white/10 transition-colors"
                                >
                                  <ChevronLeft size={20} />
                                </button>
                                <div className="text-center">
                                  <div className="text-lg font-bold text-white">{currentMonth.getFullYear()}年</div>
                                  <div className="text-sm text-[#B39EEB] font-medium">
                                    {['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'][currentMonth.getMonth()]}
                                  </div>
                                </div>
                                <button
                                  onClick={() => changeMonth(1)}
                                  className="p-2 rounded-xl bg-white/[0.06] border border-white/10 text-white/70 hover:bg-white/10 transition-colors"
                                >
                                  <ChevronRight size={20} />
                                </button>
                              </div>

                              {/* 星期标题 */}
                              <div className="grid grid-cols-7 mb-2">
                                {['日', '一', '二', '三', '四', '五', '六'].map((day) => (
                                  <div key={day} className="text-center text-xs font-medium text-white/40 py-2">{day}</div>
                                ))}
                              </div>

                              {/* 日期网格 */}
                              <div className="grid grid-cols-7 gap-1">
                                {(() => {
                                  const year = currentMonth.getFullYear();
                                  const month = currentMonth.getMonth();
                                  const daysInMonth = getDaysInMonth(year, month);
                                  const firstDay = getFirstDayOfMonth(year, month);
                                  const days: { date: number; isCurrentMonth: boolean; fullDate: Date }[] = [];
                                  
                                  const prevMonthDays = getDaysInMonth(year, month - 1);
                                  for (let i = firstDay - 1; i >= 0; i--) {
                                    days.push({ date: prevMonthDays - i, isCurrentMonth: false, fullDate: new Date(year, month - 1, prevMonthDays - i) });
                                  }
                                  for (let i = 1; i <= daysInMonth; i++) {
                                    days.push({ date: i, isCurrentMonth: true, fullDate: new Date(year, month, i) });
                                  }
                                  const remainingDays = 42 - days.length;
                                  for (let i = 1; i <= remainingDays; i++) {
                                    days.push({ date: i, isCurrentMonth: false, fullDate: new Date(year, month + 1, i) });
                                  }
                                  
                                  return days.map((day, idx) => {
                                    const isSelected =
                                      selectedDate.getDate() === day.date &&
                                      selectedDate.getMonth() === day.fullDate.getMonth() &&
                                      selectedDate.getFullYear() === day.fullDate.getFullYear();
                                    const isToday =
                                      new Date().getDate() === day.date &&
                                      new Date().getMonth() === day.fullDate.getMonth() &&
                                      new Date().getFullYear() === day.fullDate.getFullYear();

                                    return (
                                      <motion.button
                                        key={idx}
                                        onClick={() => selectDate(day.date, day.isCurrentMonth, day.fullDate)}
                                        whileTap={{ scale: 0.9 }}
                                        className={`
                                          aspect-square flex items-center justify-center rounded-xl text-sm font-medium transition-all
                                          ${isSelected
                                            ? 'bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] text-white shadow-lg shadow-[#B39EEB]/30'
                                            : isToday
                                            ? 'bg-[#B39EEB]/20 text-[#B39EEB] border border-[#B39EEB]/40'
                                            : day.isCurrentMonth
                                            ? 'text-white/90 hover:bg-white/10'
                                            : 'text-white/30 hover:bg-white/5'
                                          }
                                        `}
                                      >
                                        {day.date}
                                      </motion.button>
                                    );
                                  });
                                })()}
                              </div>
                            </motion.div>
                          ) : (
                            <motion.div
                              key="time-panel"
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: 20 }}
                              transition={{ duration: 0.2 }}
                              className="px-5 pb-4"
                            >
                              {/* 时间选择器 */}
                              <div className="grid grid-cols-4 gap-2 max-h-[280px] overflow-y-auto pr-1 custom-scrollbar">
                                {(() => {
                                  const options: { hour: number; minute: number; label: string }[] = [];
                                  for (let h = 0; h < 24; h++) {
                                    for (let m = 0; m < 60; m += 30) {
                                      options.push({ hour: h, minute: m, label: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}` });
                                    }
                                  }
                                  return options.map((time) => {
                                    const isSelected = selectedHour === time.hour && selectedMinute === time.minute;
                                    return (
                                      <motion.button
                                        key={time.label}
                                        onClick={() => selectTime(time.hour, time.minute)}
                                        whileTap={{ scale: 0.95 }}
                                        className={`
                                          py-3 rounded-xl text-sm font-medium transition-all
                                          ${isSelected
                                            ? 'bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] text-white shadow-lg shadow-[#B39EEB]/30'
                                            : 'bg-white/[0.06] border border-white/10 text-white/80 hover:bg-white/10'
                                          }
                                        `}
                                      >
                                        {time.label}
                                      </motion.button>
                                    );
                                  });
                                })()}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* 底部按钮 */}
                        <div className="flex gap-3 px-5 pb-6 pt-2">
                          <motion.button
                            type="button"
                            onClick={() => setShowTimePicker(false)}
                            whileTap={{ scale: 0.98 }}
                            className="flex-1 py-3.5 rounded-2xl border border-white/20 text-white/80 text-sm font-semibold hover:bg-white/5 transition-colors"
                          >
                            取消
                          </motion.button>
                          <motion.button
                            type="button"
                            onClick={handleTimeConfirm}
                            whileTap={{ scale: 0.98 }}
                            className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white text-sm font-bold shadow-lg shadow-[#B39EEB]/30"
                          >
                            确定
                          </motion.button>
                        </div>
                      </motion.div>

                      {/* 自定义滚动条样式 */}
                      <style>{`
                        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
                        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.05); border-radius: 2px; }
                        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(179, 158, 235, 0.5); border-radius: 2px; }
                        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(179, 158, 235, 0.7); }
                      `}</style>
                    </>
                  )}
                </AnimatePresence>,
                document.body
              )}
          </div>
        </div>

        {/* ---- 5. 搭搭地址（必填）---- */}
        <div
          ref={(el) => {
            fieldRefs.current['address'] = el;
          }}
          className="space-y-2"
        >
          <label className="text-sm text-white/70">
            搭搭地址
            <span className="text-red-500 ml-0.5">*</span>
          </label>
          <motion.button
            type="button"
            onClick={openAddressPicker}
            animate={shakeFields.has('address') ? shakeAnimation : {}}
            className={`w-full px-4 py-3 rounded-xl text-left text-sm flex items-center gap-2 transition-all ${
              errors.address
                ? 'bg-red-500/10 border-2 border-red-500 text-red-400'
                : formData.address
                  ? 'bg-white/5 border border-[#B39EEB]/30 text-white'
                  : 'bg-white/5 border border-white/10 text-white/50'
            }`}
          >
            <MapPin size={16} className="flex-shrink-0" />
            <span className="truncate">
              {formData.address || '请选择地址'}
            </span>
          </motion.button>
          <AnimatePresence>
            {errors.address && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="text-xs text-red-400 flex items-center gap-1"
              >
                <AlertCircle size={12} />
                {errors.address}
              </motion.p>
            )}
          </AnimatePresence>

          {typeof document !== 'undefined' &&
            createPortal(
              <AnimatePresence>
                {showAddressPicker && (
                  <>
                    <motion.div
                      key="addr-backdrop"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="fixed inset-0 z-[100] bg-black/55 backdrop-blur-[2px]"
                      onClick={() => setShowAddressPicker(false)}
                    />
                    <motion.div
                      key="addr-sheet"
                      initial={{ opacity: 0, y: 56 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 56 }}
                      transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
                      className="fixed bottom-0 left-0 right-0 z-[110] mx-auto flex max-h-[88vh] max-w-[430px] flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#252142] shadow-2xl"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setShowAddressPicker(false)}
                          className="text-sm text-white/60 hover:text-white"
                        >
                          取消
                        </button>
                        <span className="text-sm font-semibold text-white">
                          地图选点
                        </span>
                        <button
                          type="button"
                          onClick={confirmAddressSelection}
                          className="text-sm font-semibold text-[#D4BAF5]"
                        >
                          完成
                        </button>
                      </div>

                      <div className="shrink-0 px-4 pt-2 pb-2">
                        <div className="relative">
                          <Search
                            className="pointer-events-none absolute left-3 top-1/2 z-[1] -translate-y-1/2 text-white/35"
                            size={18}
                          />
                          <input
                            type="text"
                            value={addrSearchQuery}
                            onChange={(e) => runAddressSearch(e.target.value)}
                            placeholder="搜索地点、商圈、地标"
                            className="w-full rounded-2xl border border-white/12 bg-[#1a1730] py-2.5 pl-10 pr-9 text-sm text-white placeholder:text-white/35 outline-none focus:border-[#B39EEB]/45"
                          />
                          {addrSearchQuery ? (
                            <button
                              type="button"
                              onClick={() => {
                                setAddrSearchQuery('');
                                setAddrSearchResults([]);
                              }}
                              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/40 hover:bg-white/10 hover:text-white"
                              aria-label="清除"
                            >
                              <X size={16} />
                            </button>
                          ) : null}
                        </div>
                        {addrSearchQuery.trim() ? (
                          <div className="mt-2 max-h-36 overflow-y-auto rounded-xl border border-white/10 bg-[#1e1b38]">
                            {addrSearching ? (
                              <div className="px-4 py-3 text-center text-xs text-white/40">
                                搜索中…
                              </div>
                            ) : addrSearchResults.length > 0 ? (
                              addrSearchResults.map((item) => (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => selectAddressSearchItem(item)}
                                  className="flex w-full items-start gap-2 border-b border-white/5 px-3 py-2.5 text-left last:border-0 hover:bg-white/5"
                                >
                                  <MapPin size={16} className="mt-0.5 shrink-0 text-[#F1A7C5]" />
                                  <div className="min-w-0 flex-1">
                                    <div className="text-sm font-medium text-white">{item.name}</div>
                                    <div className="truncate text-xs text-white/45">
                                      {item.address}
                                      {item.distance != null ? ` · ${formatPoiDistance(item.distance)}` : ''}
                                    </div>
                                  </div>
                                </button>
                              ))
                            ) : (
                              <div className="px-4 py-3 text-center text-xs text-white/40">
                                未找到相关地点，试试地图点击
                              </div>
                            )}
                          </div>
                        ) : (
                          <>
                            {/* 热门地点 */}
                            <div className="mt-3">
                              <div className="flex items-center gap-1.5 mb-2">
                                <Star size={12} className="text-[#B39EEB]" />
                                <span className="text-xs text-white/50">热门地点</span>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {DEFAULT_LOCATION_PRESETS.map((preset) => (
                                  <button
                                    key={preset.id}
                                    type="button"
                                    onClick={() => {
                                      setPickerLat(preset.lat);
                                      setPickerLng(preset.lng);
                                      setPickerTitle(preset.name);
                                      setPickerSubtitle(preset.address);
                                    }}
                                    className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs text-white/80 hover:bg-white/10 hover:border-[#B39EEB]/30 transition-colors"
                                  >
                                    {preset.icon === 'star' && <Star size={14} className="text-[#B39EEB]" />}
                                    {preset.icon === 'landmark' && <Landmark size={14} className="text-[#B39EEB]" />}
                                    {preset.icon === 'shopping' && <ShoppingBag size={14} className="text-[#B39EEB]" />}
                                    {preset.icon === 'coffee' && <Coffee size={14} className="text-[#B39EEB]" />}
                                    {preset.icon === 'building' && <Building2 size={14} className="text-[#B39EEB]" />}
                                    {preset.name}
                                  </button>
                                ))}
                              </div>

                              {/* 当前位置按钮 */}
                              <motion.button
                                type="button"
                                onClick={handleUseCurrentLocation}
                                disabled={addrLocating}
                                whileTap={{ scale: 0.98 }}
                                className="w-full mt-3 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#B39EEB]/20 to-[#F1A7C5]/20 border border-[#B39EEB]/30 text-sm font-medium text-white/90 hover:from-[#B39EEB]/30 hover:to-[#F1A7C5]/30 transition-all disabled:opacity-50"
                              >
                                <Navigation size={16} className={addrLocating ? 'animate-pulse' : ''} />
                                {addrLocating ? '定位中...' : '使用当前位置'}
                              </motion.button>

                              {/* 附近地点列表 */}
                              <div className="mt-4">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center gap-1.5">
                                    <MapPin size={12} className="text-[#F1A7C5]" />
                                    <span className="text-xs text-white/50">附近地点</span>
                                  </div>
                                  <span className="text-[10px] text-white/30">{DADA_POI_LIST.length} 个</span>
                                </div>
                                <div className="max-h-36 overflow-y-auto rounded-xl border border-white/10 bg-[#1e1b38]/50">
                                  {DADA_POI_LIST.slice(0, 10).map((item) => (
                                    <button
                                      key={item.id}
                                      type="button"
                                      onClick={() => selectAddressSearchItem(item)}
                                      className="flex w-full items-start gap-2 border-b border-white/5 px-3 py-2 text-left last:border-0 hover:bg-white/5 transition-colors"
                                    >
                                      <MapPin size={15} className="mt-0.5 shrink-0 text-[#F1A7C5]" />
                                      <div className="min-w-0 flex-1">
                                        <div className="text-sm font-medium text-white">{item.name}</div>
                                        <div className="truncate text-xs text-white/45">
                                          {item.address}
                                          {item.distance != null ? ` · 约${formatPoiDistance(item.distance)}` : ''}
                                        </div>
                                      </div>
                                    </button>
                                  ))}
                                </div>
                              </div>
                          </>
                        )}
                      </div>

                      <div
                        role="presentation"
                        onClick={handleMapAreaClick}
                        className="relative mx-4 min-h-[240px] flex-1 cursor-crosshair overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#2d2650] to-[#1a1730]"
                      >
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
                        <svg
                          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
                          aria-hidden
                        >
                          <line x1="0" y1="33%" x2="100%" y2="33%" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
                          <line x1="0" y1="66%" x2="100%" y2="66%" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
                          <line x1="33%" y1="0" x2="33%" y2="100%" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
                          <line x1="66%" y1="0" x2="66%" y2="100%" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
                        </svg>
                        
                        {/* 范围圆圈 */}
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                          <div className="h-48 w-48 rounded-full border border-[#B39EEB]/25 bg-[#B39EEB]/5" />
                        </div>

                        {/* POI 标记点 */}
                        {DEFAULT_LOCATION_PRESETS.map((poi, index) => {
                          const centerLat = DEFAULT_MAP_CENTER.lat;
                          const centerLng = DEFAULT_MAP_CENTER.lng;
                          const latDiff = (poi.lat - centerLat) * 8000;
                          const lngDiff = (poi.lng - centerLng) * 8000;
                          const left = `calc(50% + ${lngDiff}px)`;
                          const top = `calc(50% - ${latDiff}px)`;
                          
                          return (
                            <motion.button
                              key={poi.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPickerLat(poi.lat);
                                setPickerLng(poi.lng);
                                setPickerTitle(poi.name);
                                setPickerSubtitle(poi.address);
                              }}
                              initial={{ scale: 0, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ delay: index * 0.05 }}
                              className="absolute z-[1] -translate-x-1/2 -translate-y-1/2 group"
                              style={{ left, top }}
                            >
                              <div className="relative">
                                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#F1A7C5] to-[#B39EEB] shadow-lg shadow-[#F1A7C5]/30 group-hover:scale-110 transition-transform">
                                  <MapPin size={14} className="text-white" fill="white" />
                                </div>
                                <div className="absolute -bottom-1 left-1/2 h-0 w-0 -translate-x-1/2 border-l-[5px] border-r-[5px] border-t-[7px] border-l-transparent border-r-transparent border-t-[#F1A7C5]" />
                                <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded bg-black/60 text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity">
                                  {poi.name}
                                </div>
                              </div>
                            </motion.button>
                          );
                        })}

                        {/* 中心选中标记 */}
                        <div className="pointer-events-none absolute left-1/2 top-1/2 z-[2] -translate-x-1/2 -translate-y-1/2">
                          <div className="relative">
                            <motion.div 
                              className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] shadow-xl shadow-[#B39EEB]/40"
                              animate={{ scale: [1, 1.08, 1] }}
                              transition={{ duration: 2, repeat: Infinity }}
                            >
                              <MapPin size={22} className="text-white" fill="white" />
                            </motion.div>
                            <div className="absolute -bottom-1 left-1/2 h-0 w-0 -translate-x-1/2 border-l-[8px] border-r-[8px] border-t-[10px] border-l-transparent border-r-transparent border-t-[#F1A7C5]" />
                            <div className="absolute inset-0 rounded-full bg-[#B39EEB]/30 animate-ping" />
                          </div>
                        </div>

                        <p className="pointer-events-none absolute bottom-2 left-0 right-0 text-center text-[10px] text-white/35">
                          点击地图移动锚点 · 经纬度 {pickerLat.toFixed(4)},{' '}
                          {pickerLng.toFixed(4)}
                        </p>

                        {/* 定位按钮 */}
                        <motion.button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUseCurrentLocation();
                          }}
                          disabled={addrLocating}
                          className="absolute bottom-4 right-3 z-[3] flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#1a1730]/90 text-white shadow-lg backdrop-blur-sm disabled:opacity-50 hover:bg-[#1a1730] transition-colors"
                          whileTap={{ scale: 0.94 }}
                          title="使用当前位置"
                        >
                          <Navigation size={17} className={addrLocating ? 'animate-pulse' : ''} />
                        </motion.button>

                        {/* 重置按钮 */}
                        <motion.button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPickerLat(DEFAULT_MAP_CENTER.lat);
                            setPickerLng(DEFAULT_MAP_CENTER.lng);
                            setPickerTitle('');
                            setPickerSubtitle('搜索或在地图上点击选点');
                          }}
                          className="absolute bottom-4 left-3 z-[3] flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#1a1730]/90 text-white shadow-lg backdrop-blur-sm hover:bg-[#1a1730] transition-colors"
                          whileTap={{ scale: 0.94 }}
                          title="重置位置"
                        >
                          <MapPin size={17} />
                        </motion.button>
                      </div>

                      <div className="shrink-0 space-y-3 px-4 pb-6 pt-3">
                        <div className="rounded-2xl border border-white/10 bg-[#1a1730]/90 px-3 py-3">
                          <div className="text-[10px] font-medium uppercase tracking-wide text-white/40">
                            选中位置
                          </div>
                          <div className="mt-1 line-clamp-2 text-sm font-medium text-white">
                            {pickerTitle || '尚未选点'}
                          </div>
                          {pickerSubtitle ? (
                            <div className="mt-0.5 line-clamp-2 text-xs text-white/50">
                              {pickerSubtitle}
                            </div>
                          ) : null}
                        </div>
                        <button
                          type="button"
                          onClick={confirmAddressSelection}
                          className="w-full rounded-2xl bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#B39EEB]/20"
                        >
                          确认选点
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>,
              document.body
            )}
        </div>

        {/* ---- 6. 搭搭介绍（必填）---- */}
        <div
          ref={(el) => {
            fieldRefs.current['introduction'] = el;
          }}
          className="space-y-2 pb-4"
        >
          <label className="text-sm text-white/70">
            搭搭介绍
            <span className="text-red-500 ml-0.5">*</span>
          </label>
          <div className="relative">
            <motion.textarea
              value={formData.introduction}
              onChange={(e) =>
                updateForm('introduction', e.target.value.slice(0, 200))
              }
              placeholder="介绍一下你的搭搭..."
              maxLength={200}
              rows={4}
              animate={shakeFields.has('introduction') ? shakeAnimation : {}}
              className={`w-full px-4 py-3 pr-14 rounded-xl bg-white/5 border text-sm text-white placeholder-white/30 outline-none resize-none transition-all ${
                errors.introduction
                  ? 'border-red-500 bg-red-500/10'
                  : formData.introduction.length >= 200
                    ? 'border-orange-400'
                    : 'border-white/10 focus:border-[#B39EEB]/50'
              }`}
            />
            <span
              className={`absolute right-3 bottom-3 text-xs ${
                formData.introduction.length > 180
                  ? 'text-orange-400'
                  : formData.introduction.length >= 200
                    ? 'text-red-400'
                    : 'text-white/30'
              }`}
            >
              {formData.introduction.length}/200
            </span>
          </div>
          <AnimatePresence>
            {errors.introduction && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="text-xs text-red-400 flex items-center gap-1"
              >
                <AlertCircle size={12} />
                {errors.introduction}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* 发布积分默认 10，不在表单展示 */}
      </div>

      {/* ============ 底部操作栏（高于全屏弹层 z-[110]，避免被遮罩挡住点击） ============ */}
      <div className="relative z-[200] flex flex-col border-t border-white/10 bg-[#1E1B38] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
        {formHint ? (
          <p className="mb-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-center text-xs text-amber-100">
            {formHint}
          </p>
        ) : null}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="px-6 py-3 rounded-xl border border-white/20 text-white/70 text-sm font-medium hover:bg-white/5 transition-colors"
          >
            重置
          </button>
          <button
            type="button"
            onClick={handlePreview}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            下一步
            <span>→</span>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
