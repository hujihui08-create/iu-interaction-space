// ============ 社友圈模块类型定义 (M05) ============

// ============ 动态相关类型 ============

/** 话题提及 */
export interface TopicMention {
  id: string;
  name: string; // 如 "周末出游"
}

/** 用户@提及 */
export interface UserMention {
  id: string;
  name: string;
  avatar: string;
}

/** 可见范围 */
export type PostVisibility = 'public' | 'friends' | 'private';

/** 社交动态 */
export interface SocialPost {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorTags?: string[]; // 用户标签如 ['音乐', '摄影']
  content: string;
  images?: string[]; // 图片URL数组（最多9张）
  video?: { url: string; coverUrl: string; duration: number }; // 视频
  topics?: TopicMention[]; // 话题标签
  mentions?: UserMention[]; // @提及用户
  location?: string; // 位置信息
  visibility: PostVisibility; // 可见范围
  likeCount: number;
  commentCount: number;
  shareCount: number;
  createdAt: Date | string;
  editedAt?: Date | string; // 编辑时间（有值表示已编辑）
  isLiked?: boolean; // 当前用户是否点赞
}

// ============ 评论相关类型 ============

/** 评论 */
export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  parentId?: string; // 父评论ID（二级回复）
  replyToUserName?: string; // 回复的用户名
  likeCount: number;
  isLiked?: boolean;
  createdAt: Date | string;
  replies?: Comment[]; // 子回复列表
}

/** 评论排序方式 */
export type CommentSort = 'time' | 'hot';

// ============ 话题相关类型 ============

/** 话题 */
export interface Topic {
  id: string;
  name: string;
  description?: string;
  postCount: number;
  followerCount: number;
  isFollowed?: boolean;
  hotUsers?: Array<{ id: string; name: string; avatar: string }>;
}

// ============ 搜索相关类型 ============

/** 搜索历史项 */
export interface SearchHistoryItem {
  keyword: string;
  searchedAt: Date | string;
}

/** 搜索分类 */
export type SearchCategory = 'posts' | 'topics' | 'users';

/** 搜索结果 */
export interface SearchResult {
  category: SearchCategory;
  items: any[];
}

// ============ 举报相关类型 ============

/** 举报原因 */
export type ReportReason = 'spam' | 'pornographic' | 'fake' | 'harassment' | 'copyright';

/** 举报数据 */
export interface ReportData {
  targetId: string;
  targetType: 'post' | 'comment' | 'user';
  reason: ReportReason;
  description?: string;
}

// ============ 分享相关类型 ============

/** 分享渠道 */
export type ShareChannel = 'wechat' | 'moments' | 'qq' | 'weibo' | 'link' | 'poster';

// ============ 传纸条预设消息 ============

/** 传纸条预设消息列表 */
export const NOTE_PRESET_MESSAGES = [
  '嗨，你好呀~',
  '你的动态好有趣！',
  '交个朋友吧！',
  '你也喜欢这个呀~',
  '好巧，我也在这里！',
] as const;

// ============ Tab 类型 ============

/** 社友圈主页Tab */
export type SocialCircleTab = 'recommend' | 'latest' | 'following';
