"use client";

import { useState } from "react";
import { getAvatarUrl } from "./avatar-data";

/**
 * 头像组件：优先显示传入的 src，失败时使用真实头像 fallback，最终降级为首字母
 */
export function SocialSpaceAvatar({
  src,
  name,
  userId,
  className = "",
}: {
  src?: string | null;
  name: string;
  userId?: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const url = src?.trim();
  const showImg = Boolean(url) && !failed;

  if (showImg) {
    return (
      <img
        src={url}
        alt=""
        className={className}
        onError={() => setFailed(true)}
      />
    );
  }

  // 使用真实头像作为 fallback（基于 userId 或 name）
  const fallbackUrl = userId ? getAvatarUrl(userId) : getAvatarUrl(name);

  if (!failed && (userId || name)) {
    return (
      <img
        src={fallbackUrl}
        alt=""
        className={className}
        onError={() => setFailed(true)}
      />
    );
  }

  // 最终降级：显示首字母
  const initial = (name?.trim() || "?").charAt(0);

  return (
    <div
      className={`flex items-center justify-center bg-gradient-to-br from-[#B39EEB]/45 to-[#F1A7C5]/45 text-sm font-semibold text-white ${className}`}
      aria-hidden
    >
      {initial}
    </div>
  );
}
