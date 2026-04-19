// ============ 统一头像数据管理 ============
// 提供统一的头像获取接口和数据管理（本地 avatar-fallback + v= 防缓存，与 HTML 预览一致）

import { AVATAR_URLS } from './avatar-urls';

const AVATAR_BUST = '20260419b';

/** 按 key 稳定映射到 avatar-fallback-1..4，避免 pravatar 缓存导致「改了像没改」 */
export function pickAvatarFallbackByKey(key: string): string {
  let h = 0;
  const s = String(key);
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  const n = (h % 4) + 1;
  return `./assets/local-images/avatar-fallback-${n}.png?v=${AVATAR_BUST}`;
}

// ============ 接口定义 ============

export interface AvatarData {
  userId: string;
  url: string;
  name?: string;
}

// ============ 核心函数 ============

/**
 * 根据 userId 获取用户头像 URL
 * @param userId - 用户 ID 或用户名
 * @returns 头像 URL 字符串
 */
export function getAvatarUrl(userId: string): string {
  if (!userId || typeof userId !== 'string') {
    return getDefaultAvatar();
  }
  return pickAvatarFallbackByKey(userId.trim());
}

/**
 * 获取默认头像 URL
 * @returns 默认头像 URL
 */
export function getDefaultAvatar(): string {
  return pickAvatarFallbackByKey('__default__');
}

/**
 * 获取完整的 AvatarData 对象
 * @param userId - 用户 ID 或用户名
 * @param name - 用户显示名称（可选）
 * @returns AvatarData 对象
 */
export function getAvatarData(userId: string, name?: string): AvatarData {
  return {
    userId,
    url: getAvatarUrl(userId),
    name,
  };
}

/**
 * 批量获取多个用户的头像数据
 * @param userIds - 用户 ID 数组
 * @returns AvatarData 数组
 */
export function getBatchAvatarUrls(userIds: string[]): AvatarData[] {
  return userIds.map(id => getAvatarData(id));
}

// ============ 导出常量 ============

export { AVATAR_URLS };

export default {
  pickAvatarFallbackByKey,
  getAvatarUrl,
  getDefaultAvatar,
  getAvatarData,
  getBatchAvatarUrls,
  AVATAR_URLS,
};
