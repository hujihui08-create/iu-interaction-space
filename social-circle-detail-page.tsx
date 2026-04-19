"use client";

import React, { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigation, ROUTES } from "./navigation-context";
import type {
  SocialPost,
  Comment,
  CommentSort,
} from "./types/social-circle";
import { mockComments } from "./data/social-circle-mock-data";
import { getAvatarUrl } from "./avatar-data";
import {
  ChevronLeft,
  MoreVertical,
  Heart,
  MessageCircle,
  Share2,
  Play,
  Send,
  Edit3,
  Trash2,
  AlertTriangle,
  Ban,
  X,
} from "lucide-react";

// ============ 类型定义 ============

interface SocialCircleDetailPageProps {
  postId?: string;
  onBack?: () => void;
  [key: string]: any;
}

// ============ 相对时间格式化 ============

function formatRelativeTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes}分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}小时前`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "昨天";
  if (days <= 7) return `${days}天前`;
  if (days <= 365) return `${date.getMonth() + 1}-${date.getDate()}`;
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

function formatVideoDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

// ============ 图片网格布局组件 ============

interface ImageGridProps {
  images: string[];
}

function ImageGrid({ images }: ImageGridProps) {
  const count = images.length;

  // 单图
  if (count === 1) {
    return (
      <div className="w-full">
        <img
          src={images[0]}
          alt=""
          className="w-full max-h-80 object-cover rounded-lg"
        />
      </div>
    );
  }

  // 双图 - 横排
  if (count === 2) {
    return (
      <div className="grid grid-cols-2 gap-1.5">
        {images.map((img, i) => (
          <img
            key={i}
            src={img}
            alt=""
            className="w-full aspect-square object-cover rounded-lg"
          />
        ))}
      </div>
    );
  }

  // 三图 - 一大两小
  if (count === 3) {
    return (
      <div className="grid grid-cols-2 gap-1.5">
        <img
          src={images[0]}
          alt=""
          className="w-full row-span-2 aspect-[3/4] object-cover rounded-lg"
        />
        <img
          src={images[1]}
          alt=""
          className="w-full aspect-square object-cover rounded-lg"
        />
        <img
          src={images[2]}
          alt=""
          className="w-full aspect-square object-cover rounded-lg"
        />
      </div>
    );
  }

  // 四图 - 2x2
  if (count === 4) {
    return (
      <div className="grid grid-cols-2 gap-1.5">
        {images.map((img, i) => (
          <img
            key={i}
            src={img}
            alt=""
            className="w-full aspect-square object-cover rounded-lg"
          />
        ))}
      </div>
    );
  }

  // 五图 - 上二下三
  if (count === 5) {
    return (
      <div className="grid grid-cols-3 gap-1.5">
        <img
          src={images[0]}
          alt=""
          className="col-span-2 w-full aspect-[2/1] object-cover rounded-lg"
        />
        <img
          src={images[1]}
          alt=""
          className="w-full aspect-square object-cover rounded-lg"
        />
        {images.slice(2).map((img, i) => (
          <img
            key={`r-${i}`}
            src={img}
            alt=""
            className="w-full aspect-square object-cover rounded-lg"
          />
        ))}
      </div>
    );
  }

  // 六图 - 2x3 或 3x2
  if (count === 6) {
    return (
      <div className="grid grid-cols-3 gap-1.5">
        {images.map((img, i) => (
          <img
            key={i}
            src={img}
            alt=""
            className="w-full aspect-square object-cover rounded-lg"
          />
        ))}
      </div>
    );
  }

  // 七~九图 - 3xN
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {images.map((img, i) => (
        <img
          key={i}
          src={img}
          alt=""
          className="w-full aspect-square object-cover rounded-lg"
        />
      ))}
    </div>
  );
}

// ============ 视频播放器组件 ============

interface VideoPlayerProps {
  coverUrl: string;
  url: string;
  duration: number;
}

function VideoPlayer({ coverUrl, duration }: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlay = () => {
    setIsPlaying(true);
  };

  return (
    <div className="w-full max-h-80 rounded-lg overflow-hidden relative bg-black/20">
      {!isPlaying ? (
        <>
          <img
            src={coverUrl}
            alt="视频封面"
            className="w-full h-full object-cover"
          />
          {/* 播放按钮 */}
          <button
            onClick={handlePlay}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="w-14 h-14 rounded-full bg-black/40 flex items-center justify-center backdrop-blur-sm">
              <Play size={24} className="text-white ml-0.5" fill="white" />
            </div>
          </button>
          {/* 时长标签 */}
          <span className="absolute bottom-2 right-2 bg-black/60 px-2 py-0.5 rounded text-xs text-white">
            {formatVideoDuration(duration)}
          </span>
        </>
      ) : (
        <div className="w-full h-64 flex items-center justify-center bg-black/30">
          <p className="text-white/60 text-sm">视频播放功能</p>
        </div>
      )}
    </div>
  );
}

// ============ 内容渲染（含话题和@提及） ============

interface ContentRendererProps {
  content: string;
  topics?: SocialPost["topics"];
  mentions?: SocialPost["mentions"];
  expanded: boolean;
  onToggleExpand: () => void;
  editedAt?: string | Date;
}

function ContentRenderer({
  content,
  topics,
  mentions,
  expanded,
  onToggleExpand,
  editedAt,
}: ContentRendererProps) {
  // 计算内容行数（粗略估算：每行约18个中文字符）
  const estimatedLines = Math.ceil(content.length / 18);
  const needsExpand = estimatedLines > 6;

  // 解析内容中的话题和@提及
  const renderContent = () => {
    let result = content;

    // 替换话题 #话题名# 为可点击标签
    if (topics && topics.length > 0) {
      topics.forEach((topic) => {
        const regex = new RegExp(`#${topic.name}#`, "g");
        result = result.replace(
          regex,
          `<span class="text-[#8BB5FF] font-medium cursor-pointer hover:underline topic-link" data-topic-id="${topic.id}">#${topic.name}#</span>`
        );
      });
    }

    // 替换 @用户名 为可点击标签
    if (mentions && mentions.length > 0) {
      mentions.forEach((mention) => {
        const regex = new RegExp(`@${mention.name}`, "g");
        result = result.replace(
          regex,
          `<span class="text-[#8BB5FF] font-medium cursor-pointer mention-link" data-user-id="${mention.id}">@${mention.name}</span>`
        );
      });
    });

    return result;
  };

  return (
    <div className="relative">
      {/* 文字内容 */}
      <p
        className={`text-sm text-white/85 leading-relaxed whitespace-pre-wrap break-words ${
          !expanded && needsExpand ? "line-clamp-6" : ""
        }`}
        dangerouslySetInnerHTML={{ __html: renderContent() }}
      />

      {/* 展开全文 / 收起按钮 */}
      {needsExpand && (
        <button
          onClick={onToggleExpand}
          className="mt-1 text-sm text-[#8BB5FF] font-medium"
        >
          {expanded ? "收起" : "展开全文"}
        </button>
      )}

      {/* 已编辑标注 */}
      {editedAt && (
        <span className="text-xs text-white/30 ml-2">已编辑</span>
      )}
    </div>
  );
}

// ============ 评论项组件 ============

interface CommentItemProps {
  comment: Comment;
  onReply?: (comment: Comment) => void;
  onLike?: (commentId: string) => void;
  onAvatarClick?: (userId: string, event: React.MouseEvent) => void;
}

function CommentItem({ comment, onReply, onLike, onAvatarClick }: CommentItemProps) {
  const [liked, setLiked] = useState(comment.isLiked || false);
  const [likeCount, setLikeCount] = useState(comment.likeCount);

  const handleLike = () => {
    setLiked(!liked);
    setLikeCount(liked ? likeCount - 1 : likeCount + 1);
    onLike?.(comment.id);
  };

  const handleAvatarClickInternal = (e: React.MouseEvent<HTMLImageElement>) => {
    if (onAvatarClick) {
      onAvatarClick(comment.authorId, e);
    }
  };

  return (
    <div className="py-3 border-b border-white/5 last:border-b-0">
      <div className="flex gap-3">
        {/* 头像 */}
        <img
          src={comment.authorAvatar}
          alt={comment.authorName}
          className="w-8 h-8 rounded-full shrink-0 cursor-pointer"
          onClick={handleAvatarClickInternal}
        />
        {/* 内容区 */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-medium text-sm text-white">
              {comment.authorName}
            </span>
            {comment.replyToUserName && (
              <span className="text-xs text-white/30">回复 @{comment.replyToUserName}</span>
            )}
          </div>
          <p className="text-sm text-white/70 leading-relaxed line-clamp-3 mb-1.5">
            {comment.content}
          </p>
          <div className="flex items-center gap-3">
            <span className="text-xs text-white/40">
              {formatRelativeTime(String(comment.createdAt))}
            </span>
            <button
              onClick={handleLike}
              className="flex items-center gap-1 text-xs transition-colors"
            >
              <Heart
                size={12}
                className={
                  liked ? "fill-red-500 text-red-500" : "text-white/40"
                }
              />
              <span className={liked ? "text-red-500" : "text-white/40"}>
                {likeCount > 0 ? likeCount : ""}
              </span>
            </button>
            {onReply && (
              <button
                onClick={() => onReply(comment)}
                className="text-xs text-white/40 hover:text-white/60 transition-colors"
              >
                回复
              </button>
            )}
          </div>

          {/* 子回复列表 */}
          {comment.replies && comment.replies.length > 0 && (
            <div className="ml-0 mt-2 space-y-2 pl-3 border-l border-white/10">
              {comment.replies.map((reply) => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  onReply={onReply}
                  onLike={onLike}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============ 更多操作菜单 ============

interface MoreMenuProps {
  visible: boolean;
  isOwnPost: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onReport: () => void;
  onBlock: () => void;
}

function MoreMenu({
  visible,
  isOwnPost,
  onClose,
  onEdit,
  onDelete,
  onReport,
  onBlock,
}: MoreMenuProps) {
  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* 蒙层 */}
          <div
            className="fixed inset-0 z-40"
            onClick={onClose}
          />
          {/* 菜单面板 */}
          <motion.div
            initial={{ scaleY: 0.95, opacity: 0 }}
            animate={{ scaleY: 1, opacity: 1 }}
            exit={{ scaleY: 0.95, opacity: 0 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            style={{ originY: 0, originX: 1 }}
            className="fixed right-4 top-14 z-50 bg-[#2A2545] rounded-xl overflow-hidden shadow-xl shadow-black/30 w-44"
          >
            {isOwnPost ? (
              <>
                <button
                  onClick={() => {
                    onEdit();
                    onClose();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white/90 hover:bg-white/5 transition-colors"
                >
                  <Edit3 size={16} />
                  编辑动态
                </button>
                <div className="border-t border-white/5 my-1" />
                <button
                  onClick={() => {
                    onDelete();
                    onClose();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#FF3B30] hover:bg-white/5 transition-colors"
                >
                  <Trash2 size={16} />
                  删除动态
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => {
                    onReport();
                    onClose();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-white/90 hover:bg-white/5 transition-colors"
                >
                  <AlertTriangle size={16} />
                  举报
                </button>
                <div className="border-t border-white/5 my-1" />
                <button
                  onClick={() => {
                    onBlock();
                    onClose();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-[#FF3B30] hover:bg-white/5 transition-colors"
                >
                  <Ban size={16} />
                  屏蔽该用户
                </button>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ============ 删除确认弹窗 ============

interface DeleteConfirmModalProps {
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

function DeleteConfirmModal({
  visible,
  onConfirm,
  onCancel,
}: DeleteConfirmModalProps) {
  return (
    <AnimatePresence>
      {visible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* 蒙层 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60"
            onClick={onCancel}
          />
          {/* 内容卡片 */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="bg-[#2A2545] rounded-2xl p-6 mx-6 max-w-sm relative z-10"
          >
            <h3 className="text-base font-semibold text-white text-center mb-2">
              确定删除这条动态？
            </h3>
            <p className="text-sm text-white/50 text-center mb-6">
              删除后无法恢复
            </p>
            <div className="flex gap-3">
              <button
                onClick={onCancel}
                className="flex-1 py-2.5 rounded-full bg-white/10 text-white/70 text-sm font-medium hover:bg-white/15 transition-colors"
              >
                取消
              </button>
              <button
                onClick={onConfirm}
                className="flex-1 py-2.5 rounded-full bg-[#FF3B30] text-white text-sm font-medium hover:bg-[#E63428] transition-colors"
              >
                确定删除
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// ============ 主页面组件 ============

export default function SocialCircleDetailPage({
  postId = "post-009",
  onBack,
  ...props
}: SocialCircleDetailPageProps) {
  const { goBack, navigate } = useNavigation();

  // ---- 状态管理 ----
  const [contentExpanded, setContentExpanded] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [commentSort, setCommentSort] = useState<CommentSort>("time");
  const [commentText, setCommentText] = useState("");
  const [comments, setComments] = useState<Comment[]>([]);

  // 获取动态数据（使用mock数据，实际应从API获取）
  // 这里使用 post-009 作为默认展示（多图+位置信息，内容丰富）
  const mockPostData: Record<string, SocialPost> = {
    'post-001': { id:'post-001', authorId:'user-001', authorName:'林小鹿', authorAvatar:getAvatarUrl('user-001'), authorTags:['音乐','摄影'], content:'今天在书店待了一整个下午，翻到了一本很久以前就想读的书。有时候觉得，慢下来的时光才是最珍贵的。大家最近在读什么书呀？', visibility:'public' as const, likeCount:128, commentCount:23, shareCount:5, createdAt:new Date(Date.now()-25*60*1000) },
    'post-002': { id:'post-002', authorId:'user-002', authorName:'陈思远', authorAvatar:getAvatarUrl('user-002'), content:'刚跑完10公里！虽然累但感觉整个人都通透了。坚持运动真的会让人心情变好，推荐大家都试试~', visibility:'public' as const, likeCount:86, commentCount:14, shareCount:3, createdAt:new Date(Date.now()-45*60*1000), isLiked:true },
    'post-009': { id:'post-009', authorId:'user-009', authorName:'唐糖', authorAvatar:getAvatarUrl('user-009'), authorTags:['旅行','摄影'], content:'上周末和朋友们去了华山看日出！凌晨四点开始爬，虽然腿都要断了，但看到日出的那一刻一切都值了。附上沿途风景照~这次旅行真的太难忘啦，推荐大家有机会一定要去体验一下，那种站在山顶看着太阳从云海中升起的感觉，真的是无法用言语形容的震撼。', images:['./assets/local-images/img_765b31c403d49e618783.jpg','./assets/local-images/img_ee30020064741c247020.jpg','./assets/local-images/img_de0d0592325bfe536223.jpg','./assets/local-images/img_550ab8affb3a8428beba.jpg','./assets/local-images/img_6bb0b94fb037c4ab5f4f.jpg'], location:'渭南·华山', visibility:'public' as const, likeCount:891, commentCount:76, shareCount:34, createdAt:new Date(Date.now()-480*60*1000) },
    'post-012': { id:'post-012', authorId:'user-012', authorName:'韩宇轩', authorAvatar:getAvatarUrl('user-012'), authorTags:['音乐','吉他'], content:'今天练了一下午的新歌，感觉越来越顺手了！分享一下我的练习日常 #音乐推荐 #周末出游', images:['./assets/local-images/img_26ab98536c600f259af4.jpg']
      video:{ url:'https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4', coverUrl:'./assets/local-images/img_d46dc2a173e4862ee3d9.jpg', duration:85 }, topics:[{ id:'topic-001', name:'音乐推荐' },{ id:'topic-002', name:'周末出游' }], visibility:'public' as const, likeCount:445, commentCount:62, shareCount:19, createdAt:new Date(Date.now()-900*60*1000) },
    'post-014': { id:'post-014', authorId:'user-001', authorName:'林小鹿', authorAvatar:getAvatarUrl('user-001'), authorTags:['音乐','摄影'], content:'昨天和 @陈思远 @许安然 一起去看了展，真的太有意思了！下次还要约~这个展览的主题是关于城市记忆的，每个展区都有不同的互动装置，特别适合拍照打卡。强烈推荐大家去看看！', images:['./assets/local-images/img_1e0d43415e905abea4f2.jpg','./assets/local-images/cover-default.jpg'], mentions:[{ id:'user-002', name:'陈思远', avatar:getAvatarUrl('user-002') },{ id:'user-005', name:'许安然', avatar:getAvatarUrl('user-005') }], location:'西安·陕西历史博物馆', visibility:'public' as const, likeCount:234, commentCount:41, shareCount:11, createdAt:new Date(Date.now()-1320*60*1000) },
    'post-017': { id:'post-017', authorId:'user-015', authorName:'钱多多', authorAvatar:getAvatarUrl('user-015'), authorTags:['投资','阅读'], content:'更新一下读书进度：《原则》这本书真的值得反复读。最近对投资有了新的理解，分享几点心得：1. 做决策要基于事实而非情绪 2. 系统化思考很重要 3. 持续学习是唯一的护城河 4. 保持开放心态接受不同观点 5. 定期复盘自己的决策过程', images:['./assets/local-images/cover-default.jpg'], visibility:'public' as const, likeCount:189, commentCount:33, shareCount:16, createdAt:new Date(Date.now()-1920*60*1000), editedAt:new Date(Date.now()-180*60*1000) },
  };

  const post = mockPostData[postId] || mockPostData['post-009'];

  // 初始化状态
  React.useEffect(() => {
    setIsLiked(post.isLiked || false);
    setLikeCount(post.likeCount);
    // 加载评论数据
    const postComments = mockComments[postId];
    if (postComments) {
      setComments(postComments);
    } else {
      // 如果没有对应评论，使用默认评论
      setComments(mockComments['post-009'] || []);
    }
  }, [postId, post.isLiked, post.likeCount]);

  // 是否为自己的动态（模拟：假设当前用户是 user-001）
  const isOwnPost = post.authorId === "user-001";

  // ---- 事件处理 ----
  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      goBack();
    }
  };

  const handleLike = () => {
    setIsLiked(!isLiked);
    setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
  };

  const handleSendNote = () => {
    console.log("传纸条给:", post.authorId);
  };

  const handleTopicClick = (topicId: string) => {
    navigate(ROUTES.SOCIAL_CIRCLE_TOPIC, { topicId });
  };

  const handleEdit = () => {
    navigate(ROUTES.SOCIAL_CIRCLE_EDIT, { postId: post.id });
  };

  const handleDeleteConfirm = () => {
    setShowDeleteModal(false);
    console.log("删除动态:", post.id);
    goBack();
  };

  const handleReport = () => {
    console.log("举报动态:", post.id);
  };

  const handleBlockUser = () => {
    console.log("屏蔽用户:", post.authorId);
  };

  const handleSendComment = () => {
    if (!commentText.trim()) return;
    console.log("发送评论:", commentText);
    setCommentText("");
  };

  const handleReplyComment = (comment: Comment) => {
    console.log("回复评论:", comment.id);
  };

  const handleSortChange = () => {
    setCommentSort(commentSort === "time" ? "hot" : "time");
  };

  // 头像点击事件 - 跳转到其他用户主页
  const handleAvatarClick = (userId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    window.location.href = `other-user-profile-preview.html?userId=${userId}`;
  };

  // 底部安全区域padding
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  return (
    <div className="min-h-screen bg-[#1E1B38] text-white flex flex-col relative">
      {/* ========== 4.1 顶部导航栏 ========== */}
      <header className="sticky top-0 z-30 bg-[#1E1B38]/95 backdrop-blur-md flex items-center justify-between px-4 h-12 shrink-0">
        {/* 左侧返回按钮 */}
        <button
          onClick={handleBack}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 active:bg-white/10 transition-colors"
        >
          <ChevronLeft size={22} className="text-white" />
        </button>

        {/* 中间标题 */}
        <h1 className="text-base font-semibold text-white absolute left-1/2 -translate-x-1/2">
          动态详情
        </h1>

        {/* 右侧更多操作按钮 */}
        <button
          onClick={() => setShowMoreMenu(true)}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/5 active:bg-white/10 transition-colors relative"
        >
          <MoreVertical size={20} className="text-white/80" />
        </button>
      </header>

      {/* ========== 可滚动内容区 ========== */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto pb-16">
        {/* ========== 4.2 用户信息区 ========== */}
        <div className="flex items-center gap-3 px-4 py-3">
          {/* 头像 - 渐变描边 */}
          <div className="p-0.5 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5]">
            <img
              src={post.authorAvatar}
              alt={post.authorName}
              className="w-11 h-11 rounded-full object-cover border-2 border-[#1E1B38] cursor-pointer"
              onClick={(e) => handleAvatarClick(post.authorId, e)}
            />
          </div>

          {/* 用户信息 */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="font-semibold text-white text-base truncate">
                {post.authorName}
              </span>
              {/* 用户标签 */}
              {post.authorTags &&
                post.authorTags.map((tag) => (
                  <span
                    key={tag}
                    className="bg-white/10 px-2 py-0.5 rounded-full text-xs text-white/60 shrink-0"
                  >
                    {tag}
                  </span>
                ))}
            </div>
            <span className="text-xs text-white/40">
              {formatRelativeTime(String(post.createdAt))}
            </span>
          </div>

          {/* 右侧传纸条按钮 */}
          <button
            onClick={handleSendNote}
            className="rounded-full px-3 py-1 text-xs border border-[#B39EEB]/50 text-[#B39EEB] hover:bg-[#B39EEB]/10 active:bg-[#B39EEB]/20 transition-colors shrink-0"
          >
            传纸条
          </button>
        </div>

        {/* ========== 4.3 互动数据栏 ========== */}
        <div className="flex items-center justify-center gap-4 py-3 border-b border-white/5">
          <div className="flex items-center gap-1.5">
            <Heart
              size={16}
              className={isLiked ? "fill-red-500 text-red-500" : "text-white/50"}
            />
            <span className="text-sm text-white/70">{likeCount}</span>
          </div>
          <span className="text-white/10">|</span>
          <div className="flex items-center gap-1.5">
            <MessageCircle size={16} className="text-white/50" />
            <span className="text-sm text-white/70">{post.commentCount}</span>
          </div>
          <span className="text-white/10">|</span>
          <div className="flex items-center gap-1.5">
            <Share2 size={16} className="text-white/50" />
            <span className="text-sm text-white/70">{post.shareCount}</span>
          </div>
        </div>

        {/* ========== 4.4 内容展示区 ========== */}
        <div className="px-4 py-4">
          {/* 位置信息（如有） */}
          {post.location && (
            <div className="flex items-center gap-1 mb-3 text-xs text-white/40">
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>{post.location}</span>
            </div>
          )}

          {/* 文字内容（含话题/@/展开/已编辑） */}
          <ContentRenderer
            content={post.content}
            topics={post.topics}
            mentions={post.mentions}
            expanded={contentExpanded}
            onToggleExpand={() => setContentExpanded(!contentExpanded)}
            editedAt={post.editedAt ? String(post.editedAt) : undefined}
          />

          {/* 图片网格（如有） */}
          {post.images && post.images.length > 0 && (
            <div className="mt-3">
              <ImageGrid images={post.images} />
            </div>
          )}

          {/* 视频播放器（如有） */}
          {post.video && (
            <div className="mt-3">
              <VideoPlayer
                coverUrl={post.video.coverUrl}
                url={post.video.url}
                duration={post.video.duration}
              />
            </div>
          )}
        </div>

        {/* ========== 4.5 评论区 ========== */}
        <div className="mt-2">
          {/* 标题区 */}
          <div className="flex items-center justify-between px-4 py-3">
            <span className="font-semibold text-white">
              评论 ({comments.length})
            </span>
            <button
              onClick={handleSortChange}
              className="text-xs text-white/50 hover:text-white/70 transition-colors"
            >
              {commentSort === "time" ? "按时间" : "按热度"}
            </button>
          </div>

          {/* 评论列表 */}
          <div className="px-4">
            {comments.length > 0 ? (
              comments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  onReply={handleReplyComment}
                  onAvatarClick={handleAvatarClick}
                />
              ))
            ) : (
              <div className="py-8 text-center text-sm text-white/30">
                暂无评论，快来抢沙发~
              </div>
            )}
          </div>
        </div>

        {/* 底部留白（给固定操作栏腾空间） */}
        <div className="h-4" />
      </div>

      {/* ========== 4.6 底部操作栏 ========== */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#1E1B38]/95 backdrop-blur-md border-t border-white/10 z-40 safe-area-inset-bottom">
        <div className="h-14 flex items-center gap-3 px-4">
          {/* 评论输入框 */}
          <input
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="写评论..."
            className="flex-1 bg-[#2A2545] rounded-full px-4 py-2 text-sm text-white placeholder:text-white/40 outline-none focus:ring-1 focus:ring-[#B39EEB]/50 transition-shadow"
          />

          {/* 点赞按钮 */}
          <button
            onClick={handleLike}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/5 active:bg-white/10 transition-colors"
          >
            <Heart
              size={20}
              className={
                isLiked
                  ? "fill-red-500 text-red-500"
                  : "text-white/50"
              }
            />
          </button>

          {/* 发送按钮（输入内容时显示） */}
          {commentText.trim().length > 0 && (
            <button
              onClick={handleSendComment}
              className="w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] hover:opacity-90 active:opacity-80 transition-opacity"
            >
              <Send size={16} className="text-white" />
            </button>
          )}
        </div>
      </div>

      {/* ========== 4.7 更多操作菜单 ========== */}
      <MoreMenu
        visible={showMoreMenu}
        isOwnPost={isOwnPost}
        onClose={() => setShowMoreMenu(false)}
        onEdit={handleEdit}
        onDelete={() => setShowDeleteModal(true)}
        onReport={handleReport}
        onBlock={handleBlockUser}
      />

      {/* ========== 4.8 删除二次确认弹窗 ========== */}
      <DeleteConfirmModal
        visible={showDeleteModal}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setShowDeleteModal(false)}
      />
    </div>
  );
}
