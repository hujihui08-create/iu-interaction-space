'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, UserCheck, UserX, Clock } from 'lucide-react';

interface ParticipantsPageProps {
  onBack?: () => void;
}

export default function SocialSpaceParticipantsPage({ onBack }: ParticipantsPageProps) {
  const mockParticipants = [
    { id: '1', name: '小明', avatar: '', time: '2026-04-17 14:30', status: 'approved', matchScore: 92 },
    { id: '2', name: '小红', avatar: '', time: '2026-04-17 15:20', status: 'pending', matchScore: 88 },
    { id: '3', name: '小华', avatar: '', time: '2026-04-17 16:00', status: 'pending', matchScore: 75 },
  ];

  return (
    <div className="min-h-screen bg-[#1E1B38] text-white">
      {/* 顶部导航栏 */}
      <nav className="flex items-center justify-between px-4 py-3 bg-[#1E1B38]/90 backdrop-blur-xl sticky top-0 z-50">
        <button onClick={onBack} className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center active:scale-95 transition-transform">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-semibold">报名者列表</h1>
        <div className="w-10" />
      </nav>

      {/* 报名者列表 */}
      <div className="p-4 space-y-3">
        <p className="text-white/60 text-sm mb-4">共 {mockParticipants.length} 人报名</p>

        {mockParticipants.map((participant, index) => (
          <motion.div
            key={participant.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 flex items-center gap-4"
          >
            {/* 头像 - 可点击跳转 */}
            <div
              className="w-12 h-12 rounded-full bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] flex items-center justify-center text-white font-bold cursor-pointer hover:opacity-80 transition-opacity"
              onClick={() => window.location.href = `other-user-profile-preview.html?userId=${participant.id}`}
            >
              {participant.name[0]}
            </div>

            {/* 信息 */}
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">{participant.name}</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-white/10">
                  Match {participant.matchScore}%
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  participant.status === 'approved' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                }`}>
                  {participant.status === 'approved' ? '已通过' : '待审核'}
                </span>
              </div>
              <div className="flex items-center gap-1 mt-1 text-xs text-white/50">
                <Clock size={12} />
                <span>报名于 {participant.time}</span>
              </div>
            </div>

            {/* 操作按钮 */}
            {participant.status === 'pending' && (
              <div className="flex gap-2">
                <button className="w-9 h-9 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center active:scale-95 transition-transform">
                  <UserCheck size={18} />
                </button>
                <button className="w-9 h-9 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center active:scale-95 transition-transform">
                  <UserX size={18} />
                </button>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
