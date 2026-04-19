// ============ 身边人模块类型定义 ============

/**
 * 用户位置信息
 */
export interface UserLocation {
  /** 纬度 */
  latitude: number;
  /** 经度 */
  longitude: number;
  /** 地址名称 */
  address?: string;
  /** 距离（米） */
  distance?: number;
}

/**
 * 附近用户信息
 */
export interface NearbyUser {
  /** 用户ID */
  id: string | number;
  /** 用户头像URL */
  avatar: string;
  /** 用户名 */
  username: string;
  /** 年龄 */
  age?: number;
  /** 性别 */
  gender?: 'male' | 'female' | 'other';
  /** 是否在线 */
  isOnline: boolean;
  /** 个人简介 */
  bio: string;
  /** 兴趣标签 */
  tags: string[];
  /** 用户位置 */
  location: UserLocation;
  /** 匹配度百分比 (0-100) */
  matchPercent?: number;
}

/**
 * 星系点（地理位置聚合）
 */
export interface GalaxyPoint {
  /** 星系点ID */
  id: string;
  /** 位置名称 */
  name: string;
  /** 位置信息 */
  location: UserLocation;
  /** 该位置的用户列表 */
  users: NearbyUser[];
  /** 相邻星系点ID列表 */
  adjacentGalaxyIds: string[];
}

/**
 * 附近地点（POI）
 */
export interface NearbyPlace {
  /** 地点ID */
  id: string;
  /** 地点名称 */
  name: string;
  /** 地点类型 */
  type: string;
  /** 位置信息 */
  location: UserLocation;
  /** 距离（米） */
  distance: number;
  /** 图标 */
  icon?: string;
}

/**
 * 距离筛选选项
 */
export type DistanceFilter = '500m' | '1km' | '3km' | '5km' | '10km' | 'all';

/**
 * 距离筛选配置
 */
export interface DistanceFilterOption {
  /** 选项值 */
  value: DistanceFilter;
  /** 显示文本 */
  label: string;
  /** 距离值（米） */
  distance: number;
}

/**
 * 搜索状态
 */
export type SearchStatus = 'idle' | 'locating' | 'searching' | 'completed' | 'error';

/**
 * 加载状态
 */
export type LoadingState = 'idle' | 'locating' | 'searching' | 'complete';

/**
 * 纸条消息
 */
export interface NoteMessage {
  /** 消息ID */
  id: string;
  /** 发送者ID */
  senderId: string;
  /** 接收者ID */
  receiverId: string;
  /** 消息内容 */
  content: string;
  /** 发送时间 */
  timestamp: number;
  /** 是否已读 */
  isRead: boolean;
}

/**
 * 定位权限状态
 */
export type LocationPermissionStatus = 'granted' | 'denied' | 'prompt' | 'unavailable';

/**
 * 错误类型
 */
export type NearbyErrorType = 
  | 'location_permission_denied'
  | 'location_failed'
  | 'network_error'
  | 'no_users_found'
  | 'profile_load_failed'
  | 'note_send_failed'
  | 'location_picker_failed'
  | 'timeout';

/**
 * 错误信息
 */
export interface NearbyError {
  /** 错误类型 */
  type: NearbyErrorType;
  /** 错误消息 */
  message: string;
  /** 是否可重试 */
  retryable: boolean;
}

/**
 * 搜索参数
 */
export interface SearchParams {
  /** 中心位置 */
  centerLocation: UserLocation;
  /** 搜索半径（米） */
  radius: number;
  /** 排除的用户ID列表（去重） */
  excludeUserIds?: (string | number)[];
  /** 返回数量限制 */
  limit?: number;
}

/**
 * 搜索结果
 */
export interface SearchResult {
  /** 星系点列表 */
  galaxyPoints: GalaxyPoint[];
  /** 总用户数 */
  totalUsers: number;
  /** 搜索时间戳 */
  timestamp: number;
  /** 是否还有更多 */
  hasMore: boolean;
}

/**
 * 刷新配置
 */
export interface RefreshConfig {
  /** 冷却时间（秒） */
  cooldownSeconds: number;
  /** 每次刷新加载数量 */
  batchSize: number;
  /** 去重时间（小时） */
  deduplicationHours: number;
}

/**
 * 默认刷新配置
 */
export const DEFAULT_REFRESH_CONFIG: RefreshConfig = {
  cooldownSeconds: 10,
  batchSize: 12,
  deduplicationHours: 24,
};

/**
 * 距离筛选选项列表
 */
export const DISTANCE_FILTER_OPTIONS: DistanceFilterOption[] = [
  { value: '500m', label: '500米', distance: 500 },
  { value: '1km', label: '1公里', distance: 1000 },
  { value: '3km', label: '3公里', distance: 3000 },
  { value: '5km', label: '5公里', distance: 5000 },
  { value: '10km', label: '10公里', distance: 10000 },
  { value: 'all', label: '全部', distance: Infinity },
];

/**
 * 默认搜索半径（米）
 */
export const DEFAULT_SEARCH_RADIUS = 300;

/**
 * 最大位置选择范围（米）
 */
export const MAX_LOCATION_PICKER_RANGE = 300;

/**
 * 加载超时时间（毫秒）
 */
export const LOADING_TIMEOUT = 8000;

/**
 * 最大纸条字数
 */
export const MAX_NOTE_LENGTH = 200;
