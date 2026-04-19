import React from "react";

/**
 * 社交空间 - 推荐页面
 * 支付成功后展示推荐内容
 */
export default function SocialSpaceRecommendPage({ onBack, onGoHome }: any) {
  return (
    <div className="min-h-screen bg-[#1E1B38] text-white flex flex-col items-center justify-center p-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">推荐</h1>
        <p className="text-white/60 mb-8">该功能正在开发中...</p>
        {onBack && (
          <button
            onClick={onBack}
            className="px-6 py-3 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white font-medium mr-4"
          >
            返回社交空间
          </button>
        )}
        {onGoHome && (
          <button
            onClick={onGoHome}
            className="px-6 py-3 rounded-full bg-blue-500 text-white font-medium"
          >
            回到首页
          </button>
        )}
      </div>
    </div>
  );
}
