'use client';

import React, { useState, useCallback } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Info, Users, MessageSquare, VolumeX, ShieldCheck } from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */
export interface GroupRules {
  allowInvite: boolean;
  viewHistory: boolean;
  muteAll: boolean;
  messageReview: boolean;
}

export interface GroupRulesPageProps {
  onBack?: () => void;
  initialRules?: GroupRules;
  onRuleChange?: (ruleKey: keyof GroupRules, value: boolean) => void;
}

/* ------------------------------------------------------------------ */
/*  Default values                                                     */
/* ------------------------------------------------------------------ */
const DEFAULT_RULES: GroupRules = {
  allowInvite: true,
  viewHistory: true,
  muteAll: false,
  messageReview: false,
};

/* ------------------------------------------------------------------ */
/*  Toggle switch component                                           */
/* ------------------------------------------------------------------ */
interface ToggleSwitchProps {
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}

function ToggleSwitch({ checked, onChange, disabled = false }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-all duration-200 ease-in-out ${
        disabled ? 'cursor-not-allowed opacity-40' : ''
      } ${checked ? 'bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5]' : 'bg-white/15'}`}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className={`inline-block h-5.5 w-5.5 rounded-full bg-white shadow-md ${
          checked ? 'translate-x-[22px]' : 'translate-x-[4px]'
        }`}
        style={{
          width: 22,
          height: 22,
          transform: checked ? 'translateX(22px)' : 'translateX(4px)',
          transition: 'transform 200ms ease-in-out',
        }}
      />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Rule card item                                                     */
/* ------------------------------------------------------------------ */
interface RuleCardProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  index: number;
  danger?: boolean;
}

function RuleCard({ icon, title, description, checked, onChange, index, danger }: RuleCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.06 + index * 0.07 }}
      className={`overflow-hidden rounded-2xl bg-white/[0.07] backdrop-blur-sm ${
        danger && checked ? 'ring-1 ring-red-500/30' : ''
      }`}
    >
      <div className="flex items-start gap-3.5 px-4 py-4">
        {/* 图标 */}
        <div
          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            danger
              ? checked
                ? 'bg-red-500/15 text-red-400'
                : 'bg-white/[0.06] text-white/40'
              : checked
                ? 'bg-[#B39EEB]/15 text-[#B39EEB]'
                : 'bg-white/[0.06] text-white/40'
          }`}
        >
          {icon}
        </div>

        {/* 文字区域 */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={`text-sm font-semibold ${danger && checked ? 'text-red-300' : 'text-white'}`}>
              {title}
            </span>
          </div>
          {description && (
            <p className="mt-1 text-xs leading-relaxed text-white/40">{description}</p>
          )}
        </div>

        {/* 开关 */}
        <ToggleSwitch checked={checked} onChange={onChange} />
      </div>

      {/* 危险规则底部警示线 */}
      {danger && checked && (
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.3 }}
          className="h-0.5 origin-left bg-gradient-to-r from-red-500 to-red-500/50"
        />
      )}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
export default function SocialSpaceGroupRulesPage({
  onBack,
  initialRules = DEFAULT_RULES,
  onRuleChange,
}: GroupRulesPageProps) {
  const [rules, setRules] = useState<GroupRules>(initialRules);

  /* ---- 规则切换处理 ---- */
  const handleRuleChange = useCallback(
    (key: keyof GroupRules, value: boolean) => {
      setRules((prev) => ({ ...prev, [key]: value }));
      onRuleChange?.(key, value);
    },
    [onRuleChange]
  );

  /* ---- 规则配置列表 ---- */
  const ruleItems: Array<{
    key: keyof GroupRules;
    icon: React.ReactNode;
    title: string;
    description?: string;
    danger?: boolean;
  }> = [
    {
      key: 'allowInvite',
      icon: <Users size={18} />,
      title: '允许成员邀请好友',
    },
    {
      key: 'viewHistory',
      icon: <MessageSquare size={18} />,
      title: '新成员可查看历史消息',
    },
    {
      key: 'muteAll',
      icon: <VolumeX size={18} />,
      title: '全员禁言',
      description: '开启后所有成员无法发送消息',
      danger: true,
    },
    {
      key: 'messageReview',
      icon: <ShieldCheck size={18} />,
      title: '消息审核',
      description: '开启后新成员前3条消息需审核',
      danger: true,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#1E1B38] text-white">
      <motion.div
        key="group-rules-page"
        initial={{ opacity: 0, x: 60 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -60 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="flex flex-1 flex-col"
      >
        {/* ========== 顶部导航栏 ========== */}
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-white/10 bg-[#1E1B38]/90 px-4 py-3 backdrop-blur-md">
          <button
            type="button"
            onClick={onBack}
            className="rounded-full p-1.5 hover:bg-white/10 active:scale-95 transition-colors"
          >
            <ArrowLeft size={22} />
          </button>
          <h1 className="text-lg font-semibold">群规则设置</h1>
        </header>

        {/* ========== 规则列表 ========== */}
        <main className="flex-1 space-y-3 p-4 pb-6 overflow-y-auto">
          {ruleItems.map((item, index) => (
            <RuleCard
              key={item.key}
              index={index}
              icon={item.icon}
              title={item.title}
              description={item.description}
              checked={rules[item.key]}
              onChange={(val) => handleRuleChange(item.key, val)}
              danger={item.danger}
            />
          ))}

          {/* ---- 提示区域 ---- */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="flex items-start gap-2.5 rounded-2xl bg-blue-500/10 border border-blue-500/15 px-4 py-3.5"
          >
            <Info size={16} className="mt-0.5 shrink-0 text-blue-400" />
            <p className="text-xs leading-relaxed text-blue-300/85">
              修改群规则后，群聊内将自动发送系统通知告知所有成员
            </p>
          </motion.div>
        </main>
      </motion.div>
    </div>
  );
}
