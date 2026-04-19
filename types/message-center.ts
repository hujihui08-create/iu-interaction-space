// ============ 消息中心模块类型定义 (M09) ============

export enum MessageType {
  TEXT = 'text',
  VOICE = 'voice',
  IMAGE = 'image',
  VIDEO = 'video',
  LOCATION = 'location',
  DADA_INVITE = 'dada_invite',
  SYSTEM = 'system',
  GIFT = 'gift'
}

export enum ConversationType {
  DADA = 'dada',
  ACTIVITY = 'activity',
  FRIEND = 'friend',
  SYSTEM = 'system',
  NOTE = 'note'
}

export enum SystemMessageType {
  ACTIVITY_NOTIFICATION = 'activity_notification',
  PLATFORM_ANNOUNCEMENT = 'platform_announcement',
  SECURITY_REMINDER = 'security_reminder',
  FRIEND_NOTIFICATION = 'friend_notification',
  REVIEW_NOTIFICATION = 'review_notification',
  PAYMENT_NOTIFICATION = 'payment_notification'
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  type: MessageType;
  content: string;
  mediaUrl?: string;
  duration?: number;
  location?: {
    latitude: number;
    longitude: number;
    address: string;
  };
  dadaInvite?: {
    title: string;
    time: string;
    location: string;
    isExpired?: boolean;
    isFull?: boolean;
  };
  giftInfo?: {
    icon: string;
    name: string;
    points?: number;
    amount?: number;
  };
  quotedMessageId?: string;
  quotedMessagePreview?: string;
  isPinned?: boolean;
  isRecalled?: boolean;
  isDeleted?: boolean;
  isRead?: boolean;
  sendFailed?: boolean;
  timestamp: Date;
  createdAt: Date;
}

export interface Conversation {
  id: string;
  type: ConversationType;
  name: string;
  avatar: string;
  lastMessage: string;
  lastMessageTime: Date;
  lastMessageType?: MessageType;
  unreadCount: number;
  isPinned?: boolean;
  isMuted?: boolean;
  pinnedTime?: Date;
  memberCount?: number;
  isFriend?: boolean;
  friendRequestSent?: boolean;
  migratedToFriend?: boolean;
}

export interface SystemMessage {
  id: string;
  type: SystemMessageType;
  title: string;
  content: string;
  activityId?: string;
  activityTitle?: string;
  participantCount?: number;
  maxParticipants?: number;
  registerTime?: Date;
  isRead: boolean;
  timestamp: Date;
}

export interface FriendRequest {
  id: string;
  fromUserId: string;
  fromUserName: string;
  fromUserAvatar: string;
  toUserId: string;
  message: string;
  status: 'pending' | 'accepted' | 'rejected';
  source: 'dada' | 'note';
  createdAt: Date;
  updatedAt?: Date;
}

export interface GroupMember {
  userId: string;
  userName: string;
  userAvatar: string;
  role: 'owner' | 'admin' | 'member';
  isFriend?: boolean;
  joinedAt: Date;
}

export interface ChatDetailPageProps {
  conversationId: string;
  conversationType: ConversationType;
  targetUserId?: string;
  targetUserName?: string;
  targetUserAvatar?: string;
  groupName?: string;
  groupMemberCount?: number;
  isFriend?: boolean;
  onBack: () => void;
  onNavigate: (path: string) => void;
  onViewGroupMembers?: () => void;
  onSendNote?: () => void;
}
