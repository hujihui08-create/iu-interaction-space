"use client";

import React, { createContext, useContext, useState, useCallback, ReactNode } from "react";

// ============ 类型定义 ============

export interface NavigationState {
  isLoggedIn: boolean;
  isNewUser: boolean;
  thirdPartyInfo?: {
    platform: string;
    avatar?: string;
    nickname?: string;
  } | null;
  userProfile?: {
    avatar?: string;
    nickname?: string;
    gender?: string;
    birthday?: { year: number; month: number; day: number };
    tags?: string[];
  } | null;
}

export interface PageHistory {
  path: string;
  state?: Record<string, unknown>;
}

interface NavigationContextType {
  // 当前状态
  currentPath: string;
  navigationState: NavigationState;
  history: PageHistory[];
  
  // 导航方法
  navigate: (path: string, state?: Record<string, unknown>) => void;
  navigateReplace: (path: string, state?: Record<string, unknown>) => void;
  goBack: () => void;
  goBackTo: (path: string) => void;
  
  // 状态管理
  setLoggedIn: (value: boolean) => void;
  setNewUser: (value: boolean) => void;
  setThirdPartyInfo: (info: NavigationState["thirdPartyInfo"]) => void;
  setUserProfile: (profile: NavigationState["userProfile"]) => void;
  updateNavigationState: (updates: Partial<NavigationState>) => void;
  
  // 守卫检查
  canAccess: (path: string) => boolean;
}

// ============ 路由配置 ============

export const ROUTES = {
  LOGIN: "/login",
  ONBOARDING: "/onboarding",
  PROFILE_SETUP: "/profile-setup",
  HOME: "/home-preview.html",  // ✅ 修复：添加 .html 扩展名
  FORGOT_PASSWORD: "/forgot-password",
  PHONE_BIND: "/phone-bind",
  THIRD_PARTY_PROFILE: "/third-party-profile",
  ACCOUNT_DELETE: "/account-delete",
  COMMUNITY: "/community",
  MESSAGE: "/message",
  PROFILE: "/profile",
  // 功能页面
  SONG_MATCH: "/song-match",
  MOVIE_QUOTE: "/movie-quote",
  CONDITION_MATCH: "/condition-match",
  // 身边人模块
  NEARBY: "/nearby",
  NEARBY_SEARCH: "/nearby-search",
  NEARBY_RESULT: "/nearby-result",
  // 迹遇模块
  ENCOUNTER: "/encounter",
  ENCOUNTER_CHECKIN: "/encounter/checkin",
  ENCOUNTER_FEED: "/encounter/feed",
  ENCOUNTER_MAP_PICKER: "/encounter/map-picker",
  // 烦恼粉碎机模块
  WORRY_CRUSHER: "/worry-crusher",
  WORRY_CRUSHER_FOOD: "/worry-crusher/food",
  WORRY_CRUSHER_ENTERTAINMENT: "/worry-crusher/entertainment",
  WORRY_CRUSHER_MUSIC: "/worry-crusher/music",
  WORRY_CRUSHER_MOVIE: "/worry-crusher/movie",
  SOCIAL_SPACE: "/social-space",
  // 社交空间子页面
  SOCIAL_SPACE_DADA_PUBLISH: "/social-space/dada-publish",
  SOCIAL_SPACE_ACTIVITY_PUBLISH: "/social-space/activity-publish",
  SOCIAL_SPACE_PREVIEW: "/social-space/preview",
  SOCIAL_SPACE_PAYMENT: "/social-space/payment",
  SOCIAL_SPACE_RECOMMEND: "/social-space/recommend",
  SOCIAL_SPACE_DADA_DETAIL: "/social-space/dada-detail",
  SOCIAL_SPACE_ACTIVITY_DETAIL: "/social-space/activity-detail",
  SOCIAL_SPACE_MANAGE: "/social-space/manage",
  SOCIAL_SPACE_PARTICIPANTS: "/social-space/participants",
  SOCIAL_SPACE_CHECKIN: "/social-space/checkin",
  SOCIAL_SPACE_ENCOUNTER_DETAIL: "/social-space/encounter-detail",
  SOCIAL_SPACE_SEARCH: "/social-space/search",
  // 社交空间扩展子页面
  SOCIAL_SPACE_RECORDS: "/social-space/records",
  SOCIAL_SPACE_CHECKIN_V3: "/social-space/checkin-v3",
  SOCIAL_SPACE_GROUP_MANAGE: "/social-space/group-manage",
  SOCIAL_SPACE_GROUP_ADD_MEMBER: "/social-space/group-add-member",
  SOCIAL_SPACE_GROUP_ANNOUNCEMENT: "/social-space/group-announcement",
  SOCIAL_SPACE_GROUP_RULES: "/social-space/group-rules",
  SOCIAL_SPACE_GROUP_MEMBERS: "/social-space/group-members",
  SOCIAL_SPACE_QR_CHECKIN: "/social-space/qr-checkin",
  SOCIAL_SPACE_GPS_GUIDE: "/social-space/gps-guide",
  SOCIAL_SPACE_REFUND: "/social-space/refund",
  // 社友圈子页面路由 (M05)
  SOCIAL_CIRCLE_PUBLISH: "/social-circle/publish",
  SOCIAL_CIRCLE_EDIT: "/social-circle/edit",
  SOCIAL_CIRCLE_DETAIL: "/social-circle/detail",
  SOCIAL_CIRCLE_SEARCH: "/social-circle/search",
  SOCIAL_CIRCLE_TOPIC: "/social-circle/topic",
  // 消息中心模块 (M09)
  MESSAGE_CENTER: "/message/center",
  CHAT_DETAIL: "/message/chat",
  SYSTEM_MESSAGE: "/message/system",
  FRIEND_VERIFY: "/message/friend-verify",
  FORWARD_SELECT: "/message/forward",
  GROUP_MEMBERS: "/message/group-members",
  // 礼物赠送模块 (M11)
  GIFT_VIRTUAL: "/gift/virtual",
  GIFT_REAL: "/gift/real",
  GIFT_REAL_DETAIL: "/gift/real/detail",
  GIFT_ORDER_CONFIRM: "/gift/order-confirm",
  GIFT_QR_CODE: "/gift/qr-code",
  GIFT_RECORD: "/gift/record",
  GIFT_PENDING: "/gift/pending",
  GIFT_LOGISTICS: "/gift/logistics",
  // 商家入驻模块 (M12)
  MERCHANT_REGISTER: "/merchant/register",
  MERCHANT_AUDIT: "/merchant/audit",
  MERCHANT_BACKEND: "/merchant/backend",
} as const;

// 公开路由（无需登录）
const PUBLIC_ROUTES = [
  ROUTES.LOGIN,
  ROUTES.FORGOT_PASSWORD,
];

// 新用户流程路由
const NEW_USER_FLOW_ROUTES = [
  ROUTES.ONBOARDING,
  ROUTES.PROFILE_SETUP,
  ROUTES.PHONE_BIND,
  ROUTES.THIRD_PARTY_PROFILE,
];

// ============ Context 创建 ============

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

// ============ Provider 组件 ============

interface NavigationProviderProps {
  children: ReactNode;
  initialPath?: string;
}

export function NavigationProvider({ children, initialPath }: NavigationProviderProps) {
  const getHashPath = (): string | null => {
    if (typeof window === "undefined") return null;
    const hash = window.location.hash;
    if (hash && hash.startsWith("#/") && hash.length > 2) {
      return hash.slice(1);
    }
    return null;
  };

  const resolvedInitialPath = getHashPath() || initialPath || ROUTES.LOGIN;
  const [currentPath, setCurrentPath] = useState(resolvedInitialPath);
  const [history, setHistory] = useState<PageHistory[]>([{ path: resolvedInitialPath }]);
  const [navigationState, setNavigationState] = useState<NavigationState>({
    isLoggedIn: false,
    isNewUser: false,
    thirdPartyInfo: null,
    userProfile: null,
  });

  React.useEffect(() => {
    const handleHashChange = () => {
      const hashPath = getHashPath();
      if (hashPath && hashPath !== currentPath) {
        setCurrentPath(hashPath);
        setHistory((prev) => [...prev, { path: hashPath }]);
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [currentPath]);

  // 导航到指定页面
  const navigate = useCallback((path: string, state?: Record<string, unknown>) => {
    // 检查是否可以访问
    if (!canAccessCheck(path, navigationState)) {
      console.warn(`Access denied to ${path}`);
      return;
    }

    setCurrentPath(path);
    setHistory((prev) => [...prev, { path, state }]);
    
    // 更新URL（在预览模式下使用hash）
    if (typeof window !== "undefined") {
      window.location.hash = path;
    }
  }, [navigationState]);

  // 替换当前页面
  const navigateReplace = useCallback((path: string, state?: Record<string, unknown>) => {
    if (!canAccessCheck(path, navigationState)) {
      console.warn(`Access denied to ${path}`);
      return;
    }

    setCurrentPath(path);
    setHistory((prev) => {
      const newHistory = [...prev];
      newHistory[newHistory.length - 1] = { path, state };
      return newHistory;
    });
    
    if (typeof window !== "undefined") {
      window.location.hash = path;
    }
  }, [navigationState]);

  // 返回上一页
  const goBack = useCallback(() => {
    setHistory((prev) => {
      if (prev.length <= 1) return prev;
      const newHistory = prev.slice(0, -1);
      const previousPage = newHistory[newHistory.length - 1];
      setCurrentPath(previousPage.path);
      
      if (typeof window !== "undefined") {
        window.location.hash = previousPage.path;
      }
      
      return newHistory;
    });
  }, []);

  // 返回到指定页面
  const goBackTo = useCallback((path: string) => {
    setHistory((prev) => {
      const index = prev.findIndex((h) => h.path === path);
      if (index === -1) {
        // 如果历史中没有，直接导航
        setCurrentPath(path);
        if (typeof window !== "undefined") {
          window.location.hash = path;
        }
        return [...prev, { path }];
      }
      
      const newHistory = prev.slice(0, index + 1);
      setCurrentPath(path);
      
      if (typeof window !== "undefined") {
        window.location.hash = path;
      }
      
      return newHistory;
    });
  }, []);

  // 更新登录状态
  const setLoggedIn = useCallback((value: boolean) => {
    setNavigationState((prev) => ({ ...prev, isLoggedIn: value }));
  }, []);

  // 更新新用户状态
  const setNewUser = useCallback((value: boolean) => {
    setNavigationState((prev) => ({ ...prev, isNewUser: value }));
  }, []);

  // 更新第三方登录信息
  const setThirdPartyInfo = useCallback((info: NavigationState["thirdPartyInfo"]) => {
    setNavigationState((prev) => ({ ...prev, thirdPartyInfo: info }));
  }, []);

  // 更新用户资料
  const setUserProfile = useCallback((profile: NavigationState["userProfile"]) => {
    setNavigationState((prev) => ({ ...prev, userProfile: profile }));
  }, []);

  // 批量更新导航状态
  const updateNavigationState = useCallback((updates: Partial<NavigationState>) => {
    setNavigationState((prev) => ({ ...prev, ...updates }));
  }, []);

  // 检查是否可以访问页面
  const canAccess = useCallback((path: string): boolean => {
    return canAccessCheck(path, navigationState);
  }, [navigationState]);

  // 辅助函数：检查访问权限
  function canAccessCheck(path: string, state: NavigationState): boolean {
    // 公开路由始终可访问
    if (PUBLIC_ROUTES.includes(path as any)) {
      return true;
    }

    // 社交空间模块：允许未登录访问，便于本地/HTML 预览与 Figma Make 中走通「发布→预览→支付」
    if (path.startsWith("/social-space")) {
      return true;
    }

    // 礼物赠送模块(M11)：允许未登录访问，便于预览测试
    if (path.startsWith("/gift/")) {
      return true;
    }

    // 商家入驻模块(M12)：允许未登录访问，便于预览测试
    if (path.startsWith("/merchant/")) {
      return true;
    }

    // 需要登录的路由
    if (!state.isLoggedIn) {
      return false;
    }

    // 新用户流程路由检查
    if (NEW_USER_FLOW_ROUTES.includes(path as any)) {
      // 这些页面只能在新用户流程中访问
      return true;
    }

    // 如果用户是新用户且未完成资料，只能访问新用户流程页面
    if (state.isNewUser && !isProfileComplete(state)) {
      return NEW_USER_FLOW_ROUTES.includes(path as any);
    }

    return true;
  }

  // 辅助函数：检查资料是否完善
  function isProfileComplete(state: NavigationState): boolean {
    return !!state.userProfile?.nickname && !!state.userProfile?.avatar;
  }

  const value: NavigationContextType = {
    currentPath,
    navigationState,
    history,
    navigate,
    navigateReplace,
    goBack,
    goBackTo,
    setLoggedIn,
    setNewUser,
    setThirdPartyInfo,
    setUserProfile,
    updateNavigationState,
    canAccess,
  };

  return (
    <NavigationContext.Provider value={value}>
      {children}
    </NavigationContext.Provider>
  );
}

// ============ 自定义 Hook ============

export function useNavigation(): NavigationContextType {
  const context = useContext(NavigationContext);
  if (context === undefined) {
    throw new Error("useNavigation must be used within a NavigationProvider");
  }
  return context;
}

// ============ 便捷 Hook ============

export function useRouteGuard(requiredAuth: boolean = false, requiredNewUser: boolean = false) {
  const { navigationState, currentPath, navigate } = useNavigation();

  React.useEffect(() => {
    if (requiredAuth && !navigationState.isLoggedIn) {
      navigate(ROUTES.LOGIN);
      return;
    }

    if (requiredNewUser && !navigationState.isNewUser) {
      navigate(ROUTES.HOME);
      return;
    }

    // 如果用户是新用户但未完成资料，强制进入新用户流程
    if (navigationState.isNewUser && !requiredNewUser && !isProfileComplete(navigationState)) {
      if (!NEW_USER_FLOW_ROUTES.includes(currentPath as any)) {
        navigate(ROUTES.ONBOARDING);
      }
    }
  }, [navigationState, currentPath, navigate, requiredAuth, requiredNewUser]);

  function isProfileComplete(state: NavigationState): boolean {
    return !!state.userProfile?.nickname && !!state.userProfile?.avatar;
  }
}

export default NavigationContext;
