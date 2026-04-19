// ============ 筛选类型 ============
export type FilterType = 'all' | 'dada' | 'activity' | 'encounter';
export type ViewMode = 'map' | 'list';

// ============ 搭搭状态枚举 ============
export enum DadaStatus {
  PENDING_REVIEW = 'pending_review',      // 待审核
  RECRUITING = 'recruiting',              // 报名中
  FULL = 'full',                          // 已满员
  WAITING_APPOINTMENT = 'waiting_appointment', // 待赴约
  IN_PROGRESS = 'in_progress',            // 进行中
  COMPLETED = 'completed',                // 已完成
  CANCELLED = 'cancelled',                // 已取消
  EXPIRED = 'expired',                    // 已过期
}

// ============ 活动状态枚举 ============
export enum ActivityStatus {
  PENDING_REVIEW = 'pending_review',
  RECRUITING = 'recruiting',
  FULL = 'full',
  WAITING_APPOINTMENT = 'waiting_apointment',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  EXPIRED = 'expired',
}

// ============ 报名者状态枚举 ============
export enum ParticipantStatus {
  PENDING = 'pending',        // 待审核
  APPROVED = 'approved',      // 已通过
  REJECTED = 'rejected',      // 已拒绝
}

// ============ 搭搭目的类型 ============
export type DadaPurpose =
  | 'dining'     // 吃饭
  | 'movie'      // 看电影
  | 'sports'     // 运动
  | 'shopping'   // 逛街
  | 'study'      // 学习
  | 'travel'     // 旅行
  | 'other';     // 其他

// ============ 活动类型 ============
export type ActivityType =
  | 'outdoor_sports'    // 户外运动
  | 'culture_art'       // 文化艺术
  | 'food_party'        // 美食聚会
  | 'game_entertainment' // 游戏娱乐
  | 'business'          // 商务交流
  | 'other';            // 其他

// ============ 活动组织类型 ============
export type ActivityOrganization = 'personal' | 'commercial';

// ============ 费用承担方式 ============
export type FeeBearer = 'creator' | 'participant';

// ============ 搭搭数据结构 ============
export interface Dada {
  id: string;
  creatorId: string;
  coverImage?: string;           // 封面图URL
  purpose: DadaPurpose;           // 搭搭目的
  name: string;                   // 名称（≤20字）
  time: Date;                     // 时间
  introduction: string;           // 介绍（≤200字）
  address: string;                // 地址
  latitude: number;               // 纬度
  longitude: number;              // 经度
  pointsCost: number;             // 发布积分（1-999）
  status: DadaStatus;             // 状态
  participantCount: number;       // 已报名人数
  maxParticipants: number;        // 最大人数（默认2）
  createdAt: Date;
  updatedAt: Date;
}

// ============ 活动数据结构 ============
export interface Activity {
  id: string;
  creatorId: string;
  coverImage?: string;
  organization: ActivityOrganization; // 组织类型
  name: string;                   // 名称（≤20字）
  type: ActivityType;             // 活动类型
  startTime: Date;               // 开始时间
  endTime: Date;                 // 结束时间
  deadline: Date;                // 截至报名时间
  maxParticipants: number;        // 最大人数
  address: string;
  latitude: number;
  longitude: number;
  fee: number;                    // 费用（0=免费）
  feeBearer: FeeBearer;           // 承担方式
  pointsCost: number;             // 发布积分
  status: ActivityStatus;
  participantCount: number;
  ageRange?: string;              // 适龄范围
  createdAt: Date;
  updatedAt: Date;
}

// ============ 迹遇打卡数据结构 ============
export interface EncounterCheckIn {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  location: string;               // 打卡位置名称
  latitude: number;
  longitude: number;
  content?: string;               // 打卡文字（≤100字）
  photos?: string[];              // 照片URL数组（最多9张）
  likes: number;                  // 点赞数
  createdAt: Date;
}

// ============ 报名者数据结构 ============
export interface Participant {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  targetId: string;               // 搭搭/活动ID
  targetType: 'dada' | 'activity';
  status: ParticipantStatus;
  appliedAt: Date;
  matchScore?: number;            // Match匹配度
}

// ============ 地图标记点数据结构 ============
export interface MapMarker {
  id: string;
  type: 'dada' | 'activity' | 'encounter';
  latitude: number;
  longitude: number;
  title: string;
  coverImage?: string;
  status?: DadaStatus | ActivityStatus;
}

// ============ 标记聚合数据结构 ============
export interface ClusterMarker {
  latitude: number;
  longitude: number;
  count: number;
  markers: MapMarker[];
}

// ============ 搜索历史 ============
export interface SearchHistory {
  keyword: string;
  searchedAt: Date;
}

// ============ 推荐项数据结构 ============
export interface RecommendItem {
  id: string;
  type: 'dada' | 'activity' | 'user' | 'encounter';
  title: string;
  coverImage?: string;
  subtitle?: string;
  distance?: string;
  matchScore?: number;
}

// ============ 表单数据类型 ============
export interface DadaFormData {
  coverImage?: string;
  purpose?: DadaPurpose;
  name: string;
  time?: Date;
  introduction: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  pointsCost: number;
}

export interface ActivityFormData {
  step: 1 | 2 | 3;
  coverImage?: string;
  organization?: ActivityOrganization;
  name: string;
  type?: ActivityType;
  startTime?: Date;
  endTime?: Date;
  deadline?: Date;
  maxParticipants: number;
  address?: string;
  latitude?: number;
  longitude?: number;
  fee: number;
  feeBearer?: FeeBearer;
  pointsCost: number;
}
