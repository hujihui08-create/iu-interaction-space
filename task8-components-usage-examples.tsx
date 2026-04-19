/**
 * Task 8 组件使用示例
 * 展示如何在项目中使用 V3.0 规范增强的确认弹窗和交互组件
 * 
 * 文件路径: c:\Users\Chzy1\Desktop\测试文件\social-space-manage-page.tsx
 */

import React, { useState } from 'react';
import {
  CancelConfirmModal,
  EditConfirmModal,
  DismissCountdownBanner,
  LockedField,
} from './social-space-manage-page';

/* ================================================================== */
/*  示例1: 使用取消活动确认弹窗 (CancelConfirmModal)                  */
/* ================================================================== */
function ExampleCancelModal() {
  const [showCancelModal, setShowCancelModal] = useState(false);
  // 模拟支付中订单状态（实际应从API获取）
  const [hasPayingOrders] = useState(false);

  return (
    <div>
      <button onClick={() => setShowCancelModal(true)}>
        取消活动
      </button>

      <CancelConfirmModal
        itemType="activity" // 或 'dada'
        itemName="一起吃火锅呀！"
        open={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        onConfirmCancel={(reason) => {
          console.log('取消原因:', reason);
          // 调用取消API...
        }}
        hasPayingOrders={hasPayingOrders} // 支付中订单拦截
      />
    </div>
  );
}

/* ================================================================== */
/*  示例2: 使用编辑活动确认弹窗 (EditConfirmModal)                     */
/* ================================================================== */
function ExampleEditModal() {
  const [showEditModal, setShowEditModal] = useState(false);
  const participantCount = 3; // 已有参与者数量

  return (
    <div>
      <button onClick={() => setShowEditModal(true)}>
        保存修改
      </button>

      <EditConfirmModal
        open={showEditModal}
        participantCount={participantCount}
        onClose={() => setShowEditModal(false)}
        onConfirm={() => {
          console.log('确认保存');
          // 调用保存API...
        }}
      />
    </div>
  );
}

/* ================================================================== */
/*  示例3: 使用群聊解散倒计时横幅 (DismissCountdownBanner)              */
/* ================================================================== */
function ExampleDismissBanner() {
  // 设置解散时间为当前时间 + 50分钟（用于测试第三级提醒）
  const dismissAt = new Date(Date.now() + 50 * 60 * 1000);

  return (
    <div>
      <DismissCountdownBanner
        dismissAt={dismissAt}
        visible={true} // 由父组件控制是否显示
        onAddFriend={() => {
          console.log('添加好友');
          // 跳转到添加好友页面...
        }}
        onDismiss={() => {
          console.log('忽略提醒');
          // 用户主动关闭横幅...
        }}
      />
      
      {/* 页面内容 */}
      <div style={{ marginTop: '60px' }}>
        <h1>群聊内容区域</h1>
        {/* 群聊消息列表... */}
      </div>
    </div>
  );
}

/* ================================================================== */
/*  示例4: 使用锁定字段组件 (LockedField)                               */
/* ================================================================== */
function ExampleLockedFields() {
  return (
    <div className="space-y-6 p-4">
      <h2 className="text-lg font-semibold text-white">编辑活动</h2>

      {/* 普通可编辑字段 */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-white/70">活动名称</label>
        <input
          type="text"
          defaultValue="一起吃火锅呀！"
          className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5 text-sm text-white outline-none focus:border-[#B39EEB]/50"
        />
      </div>

      {/* 锁定字段 - 活动类型（不可修改） */}
      <LockedField
        label="活动类型"
        value="[搭搭] [吃饭]"
        hint="(不可修改)"
        iconColor="text-yellow-500"
      />

      {/* 锁定字段 - 发布积分（支付后不可修改） */}
      <LockedField
        label="发布积分"
        value="50积分"
        hint="(支付后不可修改)"
        iconColor="text-yellow-500"
      />

      {/* 普通可编辑字段 */}
      <div className="space-y-1.5">
        <label className="text-sm font-medium text-white/70">活动介绍</label>
        <textarea
          defaultValue="一起吃火锅，聊天交朋友~"
          rows={3}
          className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5 text-sm text-white outline-none focus:border-[#B39EEB]/50"
        />
      </div>
    </div>
  );
}

/* ================================================================== */
/*  完整示例: 编辑活动页面                                             */
/* ================================================================== */
function ExampleEditActivityPage() {
  const [showEditModal, setShowEditModal] = useState(false);
  const [hasParticipants] = useState(true); // 是否已有参与者
  const participantCount = 3;

  const handleSave = () => {
    if (hasParticipants) {
      // 已有参与者时，弹出确认弹窗
      setShowEditModal(true);
    } else {
      // 无参与者，直接保存
      console.log('直接保存');
    }
  };

  return (
    <div className="min-h-screen bg-[#1E1B38] text-white">
      {/* 顶部导航栏 */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/10 bg-[#1E1B38]/90 px-4 py-3 backdrop-blur-md">
        <button className="rounded-full p-1.5 hover:bg-white/10">← 返回</button>
        <h1 className="text-lg font-semibold">编辑活动</h1>
        <button 
          onClick={handleSave}
          className="rounded-lg bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] px-4 py-1.5 text-sm font-semibold text-white"
        >
          保存
        </button>
      </header>

      {/* 表单内容 */}
      <main className="space-y-6 p-4">
        {/* 可编辑字段 */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-white/70">活动名称</label>
          <input
            type="text"
            defaultValue="一起吃火锅呀！"
            className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5 text-sm text-white outline-none focus:border-[#B39EEB]/50"
          />
        </div>

        {/* 锁定字段 */}
        <LockedField
          label="活动类型"
          value="[搭搭] [吃饭]"
          hint="(不可修改)"
        />

        <LockedField
          label="发布积分"
          value="50积分"
          hint="(支付后不可修改)"
        />

        {/* 其他可编辑字段... */}
      </main>

      {/* 编辑确认弹窗 */}
      <EditConfirmModal
        open={showEditModal}
        participantCount={participantCount}
        onClose={() => setShowEditModal(false)}
        onConfirm={() => {
          console.log('执行保存操作');
          setShowEditModal(false);
          // API调用成功后...
        }}
      />
    </div>
  );
}

export {
  ExampleCancelModal,
  ExampleEditModal,
  ExampleDismissBanner,
  ExampleLockedFields,
  ExampleEditActivityPage,
};
