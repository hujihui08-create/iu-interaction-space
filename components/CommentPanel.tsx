'use client';

import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
  createContext,
  useContext,
} from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, LayoutGroup } from 'motion/react';
import { Heart, MessageCircle, X, Send, Loader2, ChevronDown } from 'lucide-react';
import type { Comment, CommentSort } from '../types/social-circle';

// ============ 内嵌模拟数据 ============

function avatar(seed: string): string {
  return `../assets/local-images/pravatar-${Math.abs(seed.split('').reduce((a, b) => a + b.charCodeAt(0), 0) % 70) + 1}.jpg`;
}

function timeAgo(minutesAgo: number): Date {
  return new Date(Date.now() - minutesAgo * 60 * 1000);
}

const EMBEDDED_COMMENTS: Comment[] = [
  {
    id: 'comment-001-1',
    postId: 'post-demo',
    authorId: 'user-005',
    authorName: '许安然',
    authorAvatar: avatar('xuanran'),
    content: '我也喜欢在书店待着！最近在看《百年孤独》，你呢？',
    likeCount: 12,
    isLiked: false,
    createdAt: timeAgo(20),
    replies: [
      {
        id: 'comment-001-1-r1',
        postId: 'post-demo',
        authorId: 'user-001',
        authorName: '林小鹿',
        authorAvatar: avatar('linxiaolu'),
        content: '《百年孤独》太经典了！我之前看过，马尔克斯的文笔真的很棒',
        parentId: 'comment-001-1',
        replyToUserName: '许安然',
        likeCount: 5,
        isLiked: false,
        createdAt: timeAgo(18),
      },
      {
        id: 'comment-001-1-r2',
        postId: 'post-demo',
        authorId: 'user-007',
        authorName: '夏浅浅',
        authorAvatar: avatar('xiaqianqian'),
        content: '推荐《小王子》，每次重读都有新的感悟~',
        parentId: 'comment-001-1',
        replyToUserName: '许安然',
        likeCount: 8,
        isLiked: true,
        createdAt: timeAgo(15),
      },
    ],
  },
  {
    id: 'comment-001-2',
    postId: 'post-demo',
    authorId: 'user-009',
    authorName: '唐糖',
    authorAvatar: avatar('tangtang'),
    content: '慢下来真的很重要，现在的生活节奏太快了，有时候需要停下来感受一下身边的小美好。',
    likeCount: 7,
    isLiked: false,
    createdAt: timeAgo(10),
  },
  {
    id: 'comment-001-3',
    postId: 'post-demo',
    authorId: 'user-011',
    authorName: '宋雨桐',
    authorAvatar: avatar('songyutong'),
    content: '在重读《月亮与六便士》，每次都有不同的感受。毛姆对人性的洞察真的太深刻了',
    likeCount: 9,
    isLiked: true,
    createdAt: timeAgo(5),
    replies: [
      {
        id: 'comment-001-3-r1',
        postId: 'post-demo',
        authorId: 'user-001',
        authorName: '林小鹿',
        authorAvatar: avatar('linxiaolu'),
        content: '毛姆的书都很耐读！这本我看过两遍了',
        parentId: 'comment-001-3',
        replyToUserName: '宋雨桐',
        likeCount: 3,
        isLiked: false,
        createdAt: timeAgo(3),
      },
    ],
  },
  {
    id: 'comment-001-4',
    postId: 'post-demo',
    authorId: 'user-002',
    authorName: '陈思远',
    authorAvatar: avatar('chensiyuan'),
    content: '刚跑完10公里！虽然累但感觉整个人都通透了，推荐大家都试试运动~',
    likeCount: 15,
    isLiked: false,
    createdAt: timeAgo(40),
    replies: [
      {
        id: 'comment-001-4-r1',
        postId: 'post-demo',
        authorId: 'user-006',
        authorName: '顾北辰',
        authorAvatar: avatar('gubeichen'),
        content: '大佬！10公里太强了，我才跑到5公里就喘得不行',
        parentId: 'comment-001-4',
        replyToUserName: '陈思远',
        likeCount: 6,
        isLiked: false,
        createdAt: timeAgo(38),
      },
    ],
  },
  {
    id: 'comment-001-5',
    postId: 'post-demo',
    authorId: 'user-014',
    authorName: '赵星辰',
    authorAvatar: avatar('zhaoxingchen'),
    content: '跑步确实能分泌多巴胺！我也打算明天开始晨跑了，一起加油！',
    likeCount: 11,
    isLiked: false,
    createdAt: timeAgo(35),
  },
  {
    id: 'comment-001-6',
    postId: 'post-demo',
    authorId: 'user-013',
    authorName: '方小萌',
    authorAvatar: avatar('fangxiaomeng'),
    content: '今天的日落也太美了吧！下班路上随手拍了一张，分享给大家~',
    likeCount: 24,
    isLiked: true,
    createdAt: timeAgo(170),
    replies: [
      {
        id: 'comment-001-6-r1',
        postId: 'post-demo',
        authorId: 'user-005',
        authorName: '许安然',
        authorAvatar: avatar('xuanran'),
        content: '谢谢夸奖！其实只是随手拍的，光线太好啦',
        parentId: 'comment-001-6',
        replyToUserName: '方小萌',
        likeCount: 8,
        isLiked: false,
        createdAt: timeAgo(165),
      },
      {
        id: 'comment-001-6-r2',
        postId: 'post-demo',
        authorId: 'user-001',
        authorName: '林小鹿',
        authorAvatar: avatar('linxiaolu'),
        content: '曲江池的日落确实是一绝，上次去也拍了好多',
        parentId: 'comment-001-6',
        replyToUserName: '方小萌',
        likeCount: 5,
        isLiked: false,
        createdAt: timeAgo(160),
      },
    ],
  },
  {
    id: 'comment-001-7',
    postId: 'post-demo',
    authorId: 'user-003',
    authorName: '苏晴',
    authorAvatar: avatar('suqing'),
    content: '深夜emo时刻：为什么周末总是过得这么快？有没有人和我一样的感觉？',
    likeCount: 19,
    isLiked: false,
    createdAt: timeAgo(90),
  },
  {
    id: 'comment-001-8',
    postId: 'post-demo',
    authorId: 'user-004',
    authorName: '周子墨',
    authorAvatar: avatar('zhouzimo'),
    content: '今天终于把那个困扰了我三天的bug修掉了！代码这东西真的是又爱又恨啊',
    likeCount: 22,
    isLiked: false,
    createdAt: timeAgo(120),
  },
];

// ============ 工具函数 ============

/** 格式化相对时间 */
function formatRelativeTime(dateStr: Date | string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffSec < 60) return '刚刚';
  if (diffMin < 60) return `${diffMin}分钟前`;
  if (diffHour < 24) return `${diffHour}小时前`;
  if (diffDay === 1) return '昨天';
  if (diffDay < 30) return `${diffDay}天前`;

  const m = date.getMonth() + 1;
  const d = date.getDate();
  return `${m}-${d}`;
}

/** 统计评论总数（含子回复） */
function countTotalComments(comments: Comment[]): number {
  let total = 0;
  for (const c of comments) {
    total += 1;
    if (c.replies && c.replies.length > 0) {
      total += countTotalComments(c.replies);
    }
  }
  return total;
}

// ============ 类型定义 ============

interface CommentPanelProps {
  visible: boolean;
  onClose: () => void;
  postId?: string;
}

type InputState =
  | 'default'
  | 'focused'
  | 'replying'
  | 'typing'
  | 'exceeded'
  | 'sending'
  | 'success';

// ============ 主组件 ============

export default function CommentPanel({
  visible,
  onClose,
  postId = 'post-demo',
}: CommentPanelProps) {
  // ---- 状态 ----
  const [comments, setComments] = useState<Comment[]>(EMBEDDED_COMMENTS);
  const [sortType, setSortType] = useState<CommentSort>('time');
  const [inputText, setInputText] = useState('');
  const [replyTarget, setReplyTarget] = useState<{ commentId: string; userName: string } | null>(null);
  const [isSending, setIsSending] = useState(false);

  // 拖拽关闭
  const panelRef = useRef<HTMLDivElement>(null);
  const dragStartY = useRef<number>(0);
  const dragCurrentY = useRef<number>(0);
  const isDragging = useRef<boolean>(false);

  // ---- 排序后的评论列表 ----
  const sortedComments = useMemo(() => {
    const sorted = [...comments];
    if (sortType === 'time') {
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else {
      sorted.sort((a, b) => b.likeCount - a.likeCount);
    }
    return sorted;
  }, [comments, sortType]);

  const totalCount = useMemo(() => countTotalComments(comments), [comments]);

  // ---- 输入状态机 ----
  const inputState: InputState = (() => {
    if (isSending) return 'sending';
    if (inputText.length > 200) return 'exceeded';
    if (inputText.length > 0 && replyTarget) return 'replying';
    if (inputText.length > 0) return 'typing';
    if (replyTarget) return 'replying';
    return 'default';
  })();

  const canSend = inputText.trim().length > 0 && inputText.length <= 200;

  // ---- 点赞切换 ----
  const handleLike = useCallback(
    (commentId: string) => {
      setComments((prev) =>
        prev.map((c) => {
          if (c.id === commentId) {
            return {
              ...c,
              isLiked: !c.isLiked,
              likeCount: c.isLiked ? c.likeCount - 1 : c.likeCount + 1,
            };
          }
          if (c.replies) {
            return {
              ...c,
              replies: c.replies.map((r) => {
                if (r.id === commentId) {
                  return {
                    ...r,
                    isLiked: !r.isLiked,
                    likeCount: r.isLiked ? r.likeCount - 1 : r.likeCount + 1,
                  };
                }
                return r;
              }),
            };
          }
          return c;
        })
      );
    },
    []
  );

  // ---- 回复 ----
  const handleReply = useCallback(
    (commentId: string, userName: string) => {
      setReplyTarget({ commentId, userName });
    },
    []
  );

  const cancelReply = useCallback(() => {
    setReplyTarget(null);
  }, []);

  // ---- 发送评论 ----
  const handleSend = useCallback(() => {
    const text = inputText.trim();
    if (!text || text.length > 200 || isSending) return;

    setIsSending(true);

    // 模拟发送延迟
    setTimeout(() => {
      const now = new Date();

      if (replyTarget) {
        // 二级回复：追加到目标评论的 replies 中
        setComments((prev) =>
          prev.map((c) => {
            if (c.id === replyTarget.commentId) {
              const newReply: Comment = {
                id: `reply-${Date.now()}`,
                postId,
                authorId: 'user-me',
                authorName: '我',
                authorAvatar: avatar('me'),
                content: text,
                parentId: c.id,
                replyToUserName: replyTarget.userName,
                likeCount: 0,
                isLiked: false,
                createdAt: now,
              };
              return {
                ...c,
                replies: [...(c.replies || []), newReply],
              };
            }
            return c;
          })
        );
      } else {
        // 一级评论：插入到列表顶部
        const newComment: Comment = {
          id: `comment-${Date.now()}`,
          postId,
          authorId: 'user-me',
          authorName: '我',
          authorAvatar: avatar('me'),
          content: text,
          likeCount: 0,
          isLiked: false,
          createdAt: now,
        };
        setComments((prev) => [newComment, ...prev]);
      }

      setInputText('');
      setReplyTarget(null);
      setIsSending(false);
    }, 600);
  }, [inputText, replyTarget, isSending, postId]);

  // ---- 输入框内容变化 ----
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputText(e.target.value);
  };

  // ---- 键盘事件 ----
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ---- 拖拽关闭逻辑 ----
  const handleDragStart = (e: React.TouchEvent | React.MouseEvent) => {
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    dragStartY.current = clientY;
    dragCurrentY.current = clientY;
    isDragging.current = true;
  };

  const handleDragMove = (e: React.TouchEvent | React.MouseEvent) => {
    if (!isDragging.current) return;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    dragCurrentY.current = clientY;
    const delta = dragCurrentY.current - dragStartY.current;
    if (delta > 0 && panelRef.current) {
      panelRef.current.style.transform = `translateY(${delta}px)`;
    }
  };

  const handleDragEnd = () => {
    if (!isDragging.current) return;
    isDragging.current = false;
    const delta = dragCurrentY.current - dragStartY.current;
    if (panelRef.current) {
      panelRef.current.style.transform = '';
    }
    // 超过20%高度（约120px）则关闭
    if (delta > 120) {
      onClose();
    }
  };

  // ---- 渲染 ----
  return createPortal(
    <AnimatePresence>
      {visible && (
        <>
          {/* 蒙层 */}
          <motion.div
            className="fixed inset-0 bg-black/40 z-[50]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />

          {/* 面板 */}
          <motion.div
            ref={panelRef}
            className="fixed bottom-0 left-0 right-0 rounded-t-2xl bg-[#1E1B38] z-[50] flex flex-col max-h-[80vh]"
            style={{ height: '60vh' }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{
              type: 'spring',
              damping: 30,
              stiffness: 300,
              duration: 0.35,
            }}
            onTouchStart={handleDragStart}
            onMouseDown={handleDragStart}
            onTouchMove={handleDragMove}
            onMouseMove={handleDragMove}
            onTouchEnd={handleDragEnd}
            onMouseUp={handleDragEnd}
            onMouseLeave={() => {
              if (isDragging.current) {
                isDragging.current = false;
                if (panelRef.current) panelRef.current.style.transform = '';
              }
            }}
          >
            {/* ====== 头部 ====== */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 shrink-0">
              {/* 拖拽指示条 */}
              <div className="absolute top-1.5 left-1/2 -translate-x-1/2 w-10 h-1 rounded-full bg-white/20" />
              {/* 标题 */}
              <div className="w-full flex items-center justify-between pt-1">
                <h2 className="font-semibold text-white text-base">
                  评论 ({totalCount})
                </h2>
                {/* 排序切换 */}
                <LayoutGroup>
                  <div className="flex items-center gap-1 relative">
                    {(['time', 'hot'] as CommentSort[]).map((type) => (
                      <button
                        key={type}
                        onClick={() => setSortType(type)}
                        className={`relative px-2.5 py-1 text-xs transition-colors cursor-pointer ${
                          sortType === type ? 'text-white font-medium' : 'text-white/50 hover:text-white/70'
                        }`}
                      >
                        {type === 'time' ? '按时间' : '按热度'}
                        {sortType === type && (
                          <motion.div
                            layoutId="sort-indicator"
                            className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5]"
                            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </LayoutGroup>
              </div>
            </div>

            {/* ====== 评论列表 ====== */}
            <div className="overflow-y-auto flex-1 px-4 py-3 space-y-4 scroll-smooth" style={{ overscrollBehavior: 'contain' }}>
              {sortedComments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  onLike={handleLike}
                  onReply={handleReply}
                />
              ))}

              {sortedComments.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-white/30">
                  <MessageCircle size={40} strokeWidth={1.5} />
                  <p className="mt-3 text-sm">暂无评论，快来抢沙发吧~</p>
                </div>
              )}
            </div>

            {/* ====== 底部输入区 ====== */}
            <div className="shrink-0 border-t border-white/5 px-4 py-3 bg-[#1E1B38]">
              {/* 回复前缀 */}
              {replyTarget && (
                <div className="flex items-center gap-2 mb-2 px-1">
                  <span className="text-xs text-[#B39EEB] bg-[#B39EEB]/10 px-2 py-1 rounded-md flex items-center gap-1.5 max-w-[80%] truncate">
                    回复 @{replyTarget.userName}：
                    <button
                      onClick={cancelReply}
                      className="ml-0.5 text-[#B39EEB]/60 hover:text-[#B39EEB] transition-colors cursor-pointer"
                    >
                      <X size={12} />
                    </button>
                  </span>
                </div>
              )}

              {/* 输入行 */}
              <div className="flex items-end gap-2">
                <div
                  className={`flex-1 relative rounded-xl border transition-colors ${
                    inputState === 'focused' || inputState === 'typing' || inputState === 'replying'
                      ? 'border-[#B39EEB]/50 bg-[#2A2545]'
                      : inputState === 'exceeded'
                      ? 'border-red-500/50 bg-[#2A2545]'
                      : 'border-white/10 bg-[#2A2545]'
                  }`}
                >
                  <textarea
                    value={inputText}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    onFocus={() => {}}
                    placeholder={
                      replyTarget ? `回复 @${replyTarget.userName}...` : '写评论...'
                    }
                    disabled={isSending}
                    rows={Math.min(3, Math.max(1, Math.ceil(inputText.length / 20)))}
                    maxLength={201}
                    className={`w-full bg-transparent text-sm text-white placeholder:text-white/30 px-3 py-2.5 resize-none outline-none rounded-xl disabled:opacity-50 ${
                      inputState === 'exceeded' ? 'pr-16' : ''
                    }`}
                  />
                  {/* 字数统计 */}
                  {(inputState === 'typing' || inputState === 'replying' || inputState === 'exceeded') && (
                    <span
                      className={`absolute right-2 bottom-1.5 text-[10px] ${
                        inputState === 'exceeded' ? 'text-[#FF3B30]' : 'text-white/30'
                      }`}
                    >
                      {inputText.length}/200
                    </span>
                  )}
                </div>

                {/* 发送按钮 */}
                <button
                  onClick={handleSend}
                  disabled={!canSend || isSending}
                  className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                    canSend && !isSending
                      ? 'bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white shadow-lg shadow-[#B39EEB]/20'
                      : 'bg-white/5 text-white/20'
                  }`}
                >
                  {isSending ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Send size={16} />
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
}

// ============ 子组件：单条评论 ============

interface CommentItemProps {
  comment: Comment;
  onLike: (id: string) => void;
  onReply: (id: string, name: string) => void;
}

function CommentItem({ comment, onLike, onReply }: CommentItemProps) {
  const [likedAnim, setLikedAnim] = useState(false);

  const handleLikeClick = () => {
    setLikedAnim(true);
    onLike(comment.id);
    setTimeout(() => setLikedAnim(false), 200);
  };

  return (
    <div className="space-y-2.5">
      {/* 一级评论 */}
      <div className="flex gap-2.5">
        {/* 头像 */}
        <img
          src={comment.authorAvatar}
          alt={comment.authorName}
          className="w-8 h-8 rounded-full shrink-0 object-cover bg-[#2A2545]"
        />
        {/* 内容区 */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="font-medium text-sm text-white truncate">
              {comment.authorName}
            </span>
            <span className="text-xs text-white/40 shrink-0">
              {formatRelativeTime(comment.createdAt)}
            </span>
          </div>
          <p className="text-sm text-white/70 leading-relaxed line-clamp-3 break-words">
            {comment.content}
          </p>
          {/* 操作栏 */}
          <div className="flex items-center gap-3 mt-1.5">
            {/* 点赞 */}
            <button
              onClick={handleLikeClick}
              className="flex items-center gap-1 cursor-pointer group"
            >
              <motion.span
                animate={likedAnim ? { scale: [1, 1.2, 1] } : {}}
                transition={{ duration: 0.2 }}
              >
                <Heart
                  size={14}
                  className={`transition-colors ${
                    comment.isLiked
                      ? 'fill-[#F1A7C5] text-[#F1A7C5]'
                      : 'fill-none text-white/40 group-hover:text-white/60'
                  }`}
                />
              </motion.span>
              <span className="text-xs text-white/40">{comment.likeCount}</span>
            </button>
            {/* 回复 */}
            <button
              onClick={() => onReply(comment.id, comment.authorName)}
              className="text-xs text-white/40 hover:text-white/60 transition-colors cursor-pointer"
            >
              回复
            </button>
          </div>
        </div>
      </div>

      {/* 二级回复 */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="pl-6 ml-10 border-l-2 border-white/10 space-y-2.5">
          {comment.replies.map((reply) => (
            <SubReply key={reply.id} reply={reply} onLike={onLike} onReply={onReply} parentAuthor={comment.authorName} />
          ))}
        </div>
      )}
    </div>
  );
}

// ============ 子组件：二级回复 ============

interface SubReplyProps {
  reply: Comment;
  onLike: (id: string) => void;
  onReply: (id: string, name: string) => void;
  parentAuthor: string;
}

function SubReply({ reply, onLike, onReply, parentAuthor }: SubReplyProps) {
  const [likedAnim, setLikedAnim] = useState(false);

  const handleLikeClick = () => {
    setLikedAnim(true);
    onLike(reply.id);
    setTimeout(() => setLikedAnim(false), 200);
  };

  return (
    <div className="flex gap-2">
      <img
        src={reply.authorAvatar}
        alt={reply.authorName}
        className="w-7 h-7 rounded-full shrink-0 object-cover bg-[#2A2545]"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="font-medium text-sm text-white truncate">{reply.authorName}</span>
          <span className="text-xs text-white/40 shrink-0">
            {formatRelativeTime(reply.createdAt)}
          </span>
        </div>
        <p className="text-sm text-white/70 leading-relaxed line-clamp-2 break-words">
          {reply.replyToUserName && (
            <span className="text-[#B39EEB] text-xs mr-1">@{reply.replyToUserName}</span>
          )}
          {reply.content}
        </p>
        <div className="flex items-center gap-3 mt-1">
          <button onClick={handleLikeClick} className="flex items-center gap-1 cursor-pointer group">
            <motion.span
              animate={likedAnim ? { scale: [1, 1.2, 1] } : {}}
              transition={{ duration: 0.2 }}
            >
              <Heart
                size={13}
                className={`transition-colors ${
                  reply.isLiked
                    ? 'fill-[#F1A7C5] text-[#F1A7C5]'
                    : 'fill-none text-white/40 group-hover:text-white/60'
                }`}
              />
            </motion.span>
            <span className="text-xs text-white/40">{reply.likeCount}</span>
          </button>
          <button
            onClick={() => onReply(reply.parentId || '', reply.authorName)}
            className="text-xs text-white/40 hover:text-white/60 transition-colors cursor-pointer"
          >
            回复
          </button>
        </div>
      </div>
    </div>
  );
}
