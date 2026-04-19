"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useNavigation } from "./navigation-context";
import type {
  PostVisibility,
  TopicMention,
  UserMention,
} from "./types/social-circle";
import { mockTopics, mockUsers } from "./data/social-circle-mock-data";
import {
  X,
  ChevronLeft,
  Camera,
  ImagePlus,
  PenLine,
  MapPin,
  Hash,
  Check,
  Loader2,
  Globe,
  Users,
  Lock,
  AlertCircle,
} from "lucide-react";

// ============ 甯搁噺 ============

const MAX_CONTENT_LENGTH = 500;
const MAX_IMAGES = 9;
const DRAFT_KEY = "social_circle_draft";

// ============ 绫诲瀷瀹氫箟 ============

interface DraftData {
  content: string;
  images: string[];
  topics: TopicMention[];
  mentions: UserMention[];
  visibility: PostVisibility;
}

interface SocialCirclePublishPageProps {
  onBack?: () => void;
  onPublishSuccess?: (data: {
    content: string;
    images: string[];
    topics: TopicMention[];
    mentions: UserMention[];
    visibility: PostVisibility;
    location?: string;
  }) => void;
  [key: string]: any;
}

// ============ 鍙戝竷閫夐」闈㈡澘 ============

interface PublishOptionPanelProps {
  visible: boolean;
  onSelect: (type: "camera" | "album" | "text") => void;
  onClose: () => void;
}

function PublishOptionPanel({ visible, onSelect, onClose }: PublishOptionPanelProps) {
  if (!visible) return null;

  const options = [
    { key: "camera" as const, icon: Camera, label: "鎷嶇収", emoji: "\u{1F4F7}" },
    { key: "album" as const, icon: ImagePlus, label: "浠庣浉鍐岄€夋嫨", emoji: "\u{1F5BC}\uFE0F" },
    { key: "text" as const, icon: PenLine, label: "绾枃瀛?, emoji: "\u270F\uFE0F" },
  ];

  return (
    <div className="fixed inset-0 z-50">
      {/* 钂欏眰 */}
      <div
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />
      {/* 闈㈡澘 */}
      <div
        className="absolute bottom-0 left-0 right-0 rounded-t-2xl bg-[#2A2545] p-6"
        style={{
          animation: "slideUp 0.35s ease-out",
          transformOrigin: "bottom",
        }}
      >
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-6" />
        <h3 className="text-white text-lg font-semibold mb-4">閫夋嫨鍙戝竷鏂瑰紡</h3>
        <div className="space-y-3">
          {options.map((opt) => (
            <button
              key={opt.key}
              onClick={() => {
                onSelect(opt.key);
                onClose();
              }}
              className="w-full flex items-center gap-4 p-4 rounded-xl bg-[#1E1B38]/60 hover:bg-[#1E1B38]/80 transition-colors"
            >
              <span className="text-2xl">{opt.emoji}</span>
              <span className="flex-1 text-left text-white/90 font-medium">
                {opt.label}
              </span>
              <opt.icon size={20} className="text-white/40" />
            </button>
          ))}
        </div>
        <button
          onClick={onClose}
          className="w-full mt-4 py-3 rounded-xl bg-white/5 text-white/60 font-medium hover:bg-white/10 transition-colors"
        >
          鍙栨秷
        </button>
      </div>

      {/* 鍔ㄧ敾 keyframes */}
      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); opacity: 0; }
          to   { transform: translateY(0); opacity: 1; }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-6px); }
          40%, 80% { transform: translateX(6px); }
        }
      `}</style>
    </div>
  );
}

// ============ 鍙鑼冨洿閫夋嫨闈㈡澘 ============

interface VisibilityPanelProps {
  visible: boolean;
  current: PostVisibility;
  onSelect: (v: PostVisibility) => void;
  onClose: () => void;
}

function VisibilityPanel({ visible, current, onSelect, onClose }: VisibilityPanelProps) {
  if (!visible) return null;

  const options: Array<{ value: PostVisibility; label: string; icon: React.ReactNode; desc: string }> = [
    { value: "public", label: "鍏紑", icon: <Globe size={22} />, desc: "鎵€鏈変汉鍙" },
    { value: "friends", label: "濂藉弸鍙", icon: <Users size={22} />, desc: "浠呭ソ鍙嬪彲瑙? },
    { value: "private", label: "浠呰嚜宸卞彲瑙?, icon: <Lock size={22} />, desc: "鍙湁鑷繁鑳界湅鍒? },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div
        className="relative w-full max-w-lg rounded-t-2xl bg-[#2A2545] p-6 pb-8"
        style={{ animation: "slideUp 0.35s ease-out" }}
      >
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-5" />
        <h3 className="text-white text-lg font-semibold mb-3">璁剧疆鍙鑼冨洿</h3>
        <div className="space-y-1">
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => {
                onSelect(opt.value);
                onClose();
              }}
              className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl transition-colors ${
                current === opt.value
                  ? "bg-[#B39EEB]/15 border border-[#B39EEB]/30"
                  : "hover:bg-white/5"
              }`}
            >
              <span className={`${current === opt.value ? "text-[#B39EEB]" : "text-white/50"}`}>
                {opt.icon}
              </span>
              <div className="flex-1 text-left">
                <p className={`font-medium ${current === opt.value ? "text-white" : "text-white/80"}`}>
                  {opt.label}
                </p>
                <p className="text-xs text-white/40 mt-0.5">{opt.desc}</p>
              </div>
              {current === opt.value && (
                <Check size={18} className="text-[#B39EEB]" />
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============ 璇濋鎺ㄨ崘鍒楄〃 ============

interface TopicSuggestionListProps {
  visible: boolean;
  filter: string;
  topics: typeof mockTopics;
  onSelect: (topic: TopicMention) => void;
  onClose: () => void;
}

function TopicSuggestionList({
  visible,
  filter,
  topics,
  onSelect,
  onClose,
}: TopicSuggestionListProps) {
  if (!visible) return null;

  const filtered = filter
    ? topics.filter((t) => t.name.includes(filter))
    : topics;

  return (
    <div className="bg-[#2A2545] rounded-xl overflow-hidden border border-white/5 shadow-xl">
      <div className="max-h-56 overflow-y-auto">
        {filtered.length > 0 ? (
          filtered.map((t) => (
            <button
              key={t.id}
              onClick={() => onSelect(t)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left"
            >
              <Hash size={16} className="text-[#8BB5FF] shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#8BB5FF]">{t.name}</p>
                <p className="text-xs text-white/30 truncate">{t.description}</p>
              </div>
              <span className="text-xs text-white/30 shrink-0">{t.postCount}鏉″姩鎬?/span>
            </button>
          ))
        ) : (
          <p className="px-4 py-6 text-center text-white/30 text-sm">鏃犲尮閰嶈瘽棰?/p>
        )}
      </div>
    </div>
  );
}

// ============ @鐢ㄦ埛鎺ㄨ崘鍒楄〃 ============

interface UserSuggestionListProps {
  visible: boolean;
  filter: string;
  users: typeof mockUsers;
  onSelect: (user: UserMention) => void;
  onClose: () => void;
}

function UserSuggestionList({
  visible,
  filter,
  users,
  onSelect,
  onClose,
}: UserSuggestionListProps) {
  if (!visible) return null;

  const filtered = filter
    ? users.filter((u) => u.name.includes(filter))
    : users;

  return (
    <div className="bg-[#2A2545] rounded-xl overflow-hidden border border-white/5 shadow-xl">
      <div className="max-h-56 overflow-y-auto">
        {filtered.length > 0 ? (
          filtered.map((u) => (
            <button
              key={u.id}
              onClick={() =>
                onSelect({ id: u.id, name: u.name, avatar: u.avatar })
              }
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left"
            >
              <img
                src={u.avatar}
                alt={u.name}
                className="w-8 h-8 rounded-full object-cover shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#8BB5FF]">
                  @{u.name}
                </p>
                <p className="text-xs text-white/30">
                  {u.tags.join(" / ")}
                </p>
              </div>
            </button>
          ))
        ) : (
          <p className="px-4 py-6 text-center text-white/30 text-sm">
            鏃犲尮閰嶅ソ鍙?          </p>
        )}
      </div>
    </div>
  );
}

// ============ 涓荤粍浠?============

export default function SocialCirclePublishPage({
  onBack,
  onPublishSuccess,
}: SocialCirclePublishPageProps) {
  const { goBack } = useNavigation();

  // ---- 鐘舵€?----
  const [content, setContent] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [topics, setTopics] = useState<TopicMention[]>([]);
  const [mentions, setMentions] = useState<UserMention[]>([]);
  const [visibility, setVisibility] = useState<PostVisibility>("public");
  const [location, setLocation] = useState<string | undefined>(undefined);

  // 闈㈡澘鐘舵€?  const [showOptionsPanel, setShowOptionsPanel] = useState(false);
  const [showVisibilityPanel, setShowVisibilityPanel] = useState(false);

  // 杈撳叆杈呭姪鐘舵€?  const [showTopicSuggestions, setShowTopicSuggestions] = useState(false);
  const [showUserSuggestions, setShowUserSuggestions] = useState(false);
  const [topicFilter, setTopicFilter] = useState("");
  const [userFilter, setUserFilter] = useState("");
  const [mentionInputPos, setMentionInputPos] = useState(-1);

  // 鍙戝竷鐘舵€?  const [publishing, setPublishing] = useState(false);
  const [publishSuccess, setPublishSuccess] = useState(false);

  // 鑽夌鐩稿叧
  const [showDraftNotice, setShowDraftNotice] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // 鍥剧墖鍒犻櫎鎶栧姩
  const [shakingImageIndex, setShakingImageIndex] = useState<number | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const hasRestoredDraft = useRef(false);

  // ---- 鑽夌鎭㈠锛堥娆¤繘鍏ワ級 ----
  useEffect(() => {
    if (hasRestoredDraft.current) return;
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const draft: DraftData = JSON.parse(raw);
        if (
          draft.content ||
          draft.images.length > 0 ||
          draft.topics.length > 0 ||
          draft.mentions.length > 0
        ) {
          setContent(draft.content || "");
          setImages(draft.images || []);
          setTopics(draft.topics || []);
          setMentions(draft.mentions || []);
          setVisibility(draft.visibility || "public");
          setShowDraftNotice(true);
          setTimeout(() => setShowDraftNotice(false), 3000);
        }
      }
    } catch {
      // ignore parse error
    }
    hasRestoredDraft.current = true;
  }, []);

  // ---- 鑷姩淇濆瓨鑽夌 ----
  useEffect(() => {
    if (!hasRestoredDraft.current) return;

    const hasContent =
      content.trim().length > 0 ||
      images.length > 0 ||
      topics.length > 0 ||
      mentions.length > 0;

    setHasUnsavedChanges(hasContent);

    try {
      const draft: DraftData = {
        content,
        images,
        topics,
        mentions,
        visibility,
      };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // ignore storage errors
    }
  }, [content, images, topics, mentions, visibility]);

  // ---- 閫€鍑虹‘璁?----
  const handleGoBack = useCallback(() => {
    if (hasUnsavedChanges) {
      const confirmed = window.confirm(
        "鏄惁淇濆瓨涓鸿崏绋匡紵\n\n[纭畾] 淇濆瓨鑽夌骞惰繑鍥瀄n[鍙栨秷] 涓嶄繚瀛樼洿鎺ヨ繑鍥?
      );
      if (confirmed) {
        // already saved in effect above
        goBack();
      } else {
        localStorage.removeItem(DRAFT_KEY);
        goBack();
      }
    } else {
      goBack();
    }
  }, [hasUnsavedChanges, goBack]);

  // ---- 鏀惧純鑽夌 ----
  const handleDiscardDraft = () => {
    localStorage.removeItem(DRAFT_KEY);
    setContent("");
    setImages([]);
    setTopics([]);
    setMentions([]);
    setShowDraftNotice(false);
  };

  // ---- 鏂囧瓧杈撳叆澶勭悊锛堣瘽棰?& @鎻愬強锛?----
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setContent(val);

    // 妫€娴嬪厜鏍囧墠鐨勫瓧绗︼紝鍒ゆ柇鏄惁瑙﹀彂璇濋鎴朄寤鸿
    const cursorPos = e.target.selectionStart;
    const beforeCursor = val.substring(0, cursorPos);

    // 妫€娴?# 瑙﹀彂
    const lastHashIndex = beforeCursor.lastIndexOf("#");
    if (
      lastHashIndex !== -1 &&
      (lastHashIndex === 0 || beforeCursor[lastHashIndex - 1] !== "#")
    ) {
      const afterHash = beforeCursor.substring(lastHashIndex + 1);
      // 濡傛灉 # 鍚庨潰娌℃湁绌烘牸涓旀病鏈夊埌涓嬩竴涓?#
      if (
        afterHash.length >= 0 &&
        !afterHash.includes(" ") &&
        !afterHash.includes("#")
      ) {
        setTopicFilter(afterHash);
        setShowTopicSuggestions(true);
        setShowUserSuggestions(false);
        setMentionInputPos(lastHashIndex);
      } else {
        setShowTopicSuggestions(false);
      }
    } else {
      setShowTopicSuggestions(false);
    }

    // 妫€娴?@ 瑙﹀彂
    const lastAtIndex = beforeCursor.lastIndexOf("@");
    if (
      lastAtIndex !== -1 &&
      (lastAtIndex === 0 || beforeCursor[lastAtIndex - 1] !== "@")
    ) {
      const afterAt = beforeCursor.substring(lastAtIndex + 1);
      if (
        afterAt.length >= 0 &&
        !afterAt.includes(" ") &&
        !afterAt.includes("@")
      ) {
        setUserFilter(afterAt);
        setShowUserSuggestions(true);
        setShowTopicSuggestions(false);
        setMentionInputPos(lastAtIndex);
      } else {
        setShowUserSuggestions(false);
      }
    } else {
      setShowUserSuggestions(false);
    }
  };

  // ---- 閫夋嫨璇濋 ----
  const handleSelectTopic = (topic: TopicMention) => {
    // 妫€鏌ユ槸鍚﹀凡娣诲姞
    if (topics.find((t) => t.id === topic.id)) return;

    // 鍦ㄨ緭鍏ュ唴瀹逛腑鏇挎崲 #xxx 涓?#璇濋鍚?
    const beforeCursor = content.substring(0, mentionInputPos);
    const afterCursor = content.substring(textareaRef.current?.selectionStart ?? content.length);
    // 鎵惧埌浠?# 寮€濮嬪埌鍏夋爣浣嶇疆鐨勫唴瀹?    const hashStart = mentionInputPos;
    const newContent =
      beforeCursor +
      `#${topic.name}#` +
      afterCursor.replace(/^#[^#\s]*|#.*$/, "");

    setContent(newContent);
    setTopics([...topics, topic]);
    setShowTopicSuggestions(false);
    setTopicFilter("");

    // 鑱氱劍鍥瀟extarea
    requestAnimationFrame(() => {
      if (textareaRef.current) {
        const newPos = beforeCursor.length + topic.name.length + 2; // #name#
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(newPos, newPos);
      }
    });
  };

  // ---- 閫夋嫨@鐢ㄦ埛 ----
  const handleSelectUser = (user: UserMention) => {
    if (mentions.find((m) => m.id === user.id)) return;

    const beforeCursor = content.substring(0, mentionInputPos);
    const afterCursor = content.substring(
      textareaRef.current?.selectionStart ?? content.length
    );
    const newContent =
      beforeCursor +
      `@${user.name}` +
      afterCursor.replace(/^@[^@\s]*|@.*$/, "");

    setContent(newContent);
    setMentions([...mentions, user]);
    setShowUserSuggestions(false);
    setUserFilter("");

    requestAnimationFrame(() => {
      if (textareaRef.current) {
        const newPos = beforeCursor.length + user.name.length + 1; // @name
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(newPos, newPos);
      }
    });
  };

  // ---- 鍒犻櫎宸查€夎瘽棰?----
  const handleRemoveTopic = (topicId: string) => {
    const topic = topics.find((t) => t.id === topicId);
    if (!topic) return;
    setTopics(topics.filter((t) => t.id !== topicId));
    // 浠庡唴瀹逛腑绉婚櫎璇ヨ瘽棰樻爣绛?    setContent((prev) => prev.replace(`#${topic.name}#`, ""));
  };

  // ---- 鍒犻櫎宸查€堾鐢ㄦ埛 ----
  const handleRemoveMention = (userId: string) => {
    const user = mentions.find((m) => m.id === userId);
    if (!user) return;
    setMentions(mentions.filter((m) => m.id !== userId));
    setContent((prev) => prev.replace(`@${user.name}`, ""));
  };

  // ---- 娣诲姞鍥剧墖锛堟ā鎷燂級 ----
  const handleAddImage = () => {
    if (images.length >= MAX_IMAGES) return;
    const url = './assets/local-images/cover-default.jpg';
    setImages([...images, url]);
  };

  // ---- 鍒犻櫎鍥剧墖锛堥暱鎸?鍙抽敭锛?----
  const handleRemoveImage = (index: number) => {
    setShakingImageIndex(index);
    setTimeout(() => {
      setImages(images.filter((_, i) => i !== index));
      setShakingImageIndex(null);
    }, 300);
  };

  // ---- 娓叉煋甯﹂珮浜殑鏂囨湰鍐呭 ----
  const renderContentPreview = () => {
    if (!content) return null;

    let parts: React.ReactNode[] = [];
    let remaining = content;

    // 楂樹寒 #璇濋鍚?
    const topicRegex = /#[^#\s]+#/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = topicRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        parts.push(
          <span key={`txt-${lastIndex}`}>
            {content.slice(lastIndex, match.index)}
          </span>
        );
      }
      const topicName = match[0].replace(/^#|#$/g, "");
      parts.push(
        <span
          key={`topic-${match.index}`}
          className="text-[#8BB5FF] font-medium"
        >
          {match[0]}
        </span>
      );
      lastIndex = match.lastIndex;
    }

    // 楂樹寒 @鐢ㄦ埛鍚?    const atRegex = /@[^\s@]+/g;
    remaining = content.slice(lastIndex);
    let atLastIndex = 0;
    let atMatch: RegExpExecArray | null;

    while ((atMatch = atRegex.exec(remaining)) !== null) {
      if (atMatch.index > atLastIndex) {
        parts.push(
          <span key={`at-txt-${atLastIndex}`}>
            {remaining.slice(atLastIndex, atMatch.index)}
          </span>
        );
      }
      parts.push(
        <span
          key={`at-${lastIndex + atMatch.index}`}
          className="text-[#8BB5FF] font-medium"
        >
          {atMatch[0]}
        </span>
      );
      atLastIndex = atMatch.lastIndex;
    }

    if (atLastIndex < remaining.length) {
      parts.push(
        <span key={`at-txt-final`}>{remaining.slice(atLastIndex)}</span>
      );

    }

    if (lastIndex < content.length && !remaining) {
      parts.push(
        <span key={`txt-final`}>{content.slice(lastIndex)}</span>
      );
    }

    return parts;
  };

  // ---- 鍙戝竷鎸夐挳鐘舵€佹満 ----
  const canPublish =
    content.trim().length > 0 &&
    content.length <= MAX_CONTENT_LENGTH &&
    images.length <= MAX_IMAGES;

  const isOverLimit = content.length > MAX_CONTENT_LENGTH;

  // ---- 鎵ц鍙戝竷 ----
  const handlePublish = async () => {
    if (!canPublish || publishing) return;

    setPublishing(true);

    // 妯℃嫙鍙戝竷璇锋眰寤惰繜
    await new Promise((resolve) => setTimeout(resolve, 1200));

    // 娓呴櫎鑽夌
    localStorage.removeItem(DRAFT_KEY);

    setPublishing(false);
    setPublishSuccess(true);

    // 鍥炶皟
    onPublishSuccess?.({
      content,
      images,
      topics,
      mentions,
      visibility,
      location,
    });

    // 鎴愬姛鍚庤繑鍥?    setTimeout(() => {
      goBack();
    }, 300);
  };

  // ---- 鍙鑼冨洿鏄剧ず鏂囧瓧 ----
  const visibilityLabels: Record<PostVisibility, string> = {
    public: "鍏紑",
    friends: "濂藉弸",
    private: "绉佸瘑",
  };

  // ---- 鍙鑼冨洿鍥炬爣 ----
  const VisibilityIcon =
    visibility === "public"
      ? Globe
      : visibility === "friends"
        ? Users
        : Lock;

  // ==================== 娓叉煋 ====================

  return (
    <div className="min-h-screen bg-[#1E1B38] text-white flex flex-col relative">
      {/* ====== 3.1 椤堕儴瀵艰埅鏍?====== */}
      <header className="sticky top-0 z-40 flex items-center justify-between px-4 h-12 bg-[#1E1B38]/95 backdrop-blur-md border-b border-white/5">
        {/* 宸︿晶锛氬叧闂?杩斿洖 */}
        <button
          onClick={handleGoBack}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
        >
          <X size={20} className="text-white/70" />
        </button>

        {/* 涓棿锛氭爣棰?*/}
        <h1 className="text-base font-semibold text-white/90">鍙戝竷鍔ㄦ€?/h1>

        {/* 鍙充晶锛氬彂甯冩寜閽?*/}
        <button
          onClick={handlePublish}
          disabled={!canPublish || publishing}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 ${
            publishSuccess
              ? "bg-green-500/20 text-green-400"
              : canPublish && !isOverLimit
                ? "bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white shadow-md shadow-[#B39EEB]/20"
                : "bg-[#E0E0E0] text-[#999999] cursor-not-allowed"
          } ${publishing ? "opacity-70 pointer-events-none" : ""}`}
        >
          {publishSuccess ? (
            <span className="flex items-center gap-1">
              <Check size={16} /> 宸插彂甯?            </span>
          ) : publishing ? (
            <span className="flex items-center gap-1.5">
              <Loader2 size={14} className="animate-spin" />
              鍙戝竷涓?..
            </span>
          ) : (
            "鍙戝竷"
          )}
        </button>
      </header>

      {/* ====== 鑽夌鎭㈠鎻愮ず鏉?====== */}
      {showDraftNotice && (
        <div className="relative z-30 flex items-center justify-between px-4 py-2.5 bg-[#1E3A5F]/80 backdrop-blur-sm border-b border-[#2A5A8F]/30">
          <div className="flex items-center gap-2">
            <AlertCircle size={14} className="text-[#6BAFFF] shrink-0" />
            <span className="text-xs text-[#6BAFFF]">
              宸叉仮澶嶄笂娆＄紪杈戠殑鑽夌
            </span>
          </div>
          <button
            onClick={handleDiscardDraft}
            className="text-xs text-[#6BAFFF]/70 hover:text-[#6BAFFF] font-medium px-2 py-0.5"
          >
            鏀惧純鑽夌
          </button>
        </div>
      )}

      {/* ====== 涓诲唴瀹瑰尯锛堝彲婊氬姩锛?====== */}
      <main className="flex-1 overflow-y-auto pb-24">
        <div className="px-4 pt-4 space-y-4">

          {/* ====== 3.3 鏂囧瓧杈撳叆鍖?====== */}
          <div className="relative">
            <textarea
              ref={textareaRef}
              value={content}
              onChange={handleInputChange}
              placeholder="鍒嗕韩浣犵殑姝ゅ埢..."
              maxLength={MAX_CONTENT_LENGTH + 100} // 鍏佽绋嶅井瓒呭嚭浠ヤ究鎻愮ず
              className="bg-transparent text-white/90 text-base leading-relaxed resize-none w-full min-h-[120px] outline-none placeholder:text-white/25"
              style={{ caretColor: "#B39EEB" }}
            />

            {/* 瀛楁暟缁熻 */}
            <div className="flex justify-end mt-1">
              <span
                className={`text-xs ${
                  isOverLimit ? "text-[#FF3B30] font-medium" : "text-white/30"
                }`}
              >
                {content.length}/{MAX_CONTENT_LENGTH}
              </span>
            </div>

            {/* 宸查€夎瘽棰樻爣绛惧睍绀?*/}
            {topics.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {topics.map((t) => (
                  <span
                    key={t.id}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#8BB5FF]/10 border border-[#8BB5FF]/20 text-[#8BB5FF] text-xs font-medium"
                  >
                    #{t.name}#
                    <button
                      onClick={() => handleRemoveTopic(t.id)}
                      className="ml-0.5 hover:text-white transition-colors"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* 宸查€堾鐢ㄦ埛灞曠ず */}
            {mentions.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {mentions.map((u) => (
                  <span
                    key={u.id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#8BB5FF]/10 border border-[#8BB5FF]/20 text-[#8BB5FF] text-xs font-medium"
                  >
                    <img
                      src={u.avatar}
                      alt={u.name}
                      className="w-4 h-4 rounded-full object-cover"
                    />
                    @{u.name}
                    <button
                      onClick={() => handleRemoveMention(u.id)}
                      className="hover:text-white transition-colors"
                    >
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* ====== 3.5 璇濋鎺ㄨ崘鍒楄〃 ====== */}
            {showTopicSuggestions && (
              <div className="mt-2">
                <TopicSuggestionList
                  visible={showTopicSuggestions}
                  filter={topicFilter}
                  topics={mockTopics}
                  onSelect={handleSelectTopic}
                  onClose={() => setShowTopicSuggestions(false)}
                />
              </div>
            )}

            {/* ====== 3.6 @鐢ㄦ埛鎺ㄨ崘鍒楄〃 ====== */}
            {showUserSuggestions && (
              <div className="mt-2">
                <UserSuggestionList
                  visible={showUserSuggestions}
                  filter={userFilter}
                  users={mockUsers}
                  onSelect={handleSelectUser}
                  onClose={() => setShowUserSuggestions(false)}
                />
              </div>
            )}
          </div>

          {/* ====== 3.4 鍥剧墖棰勮鍖?====== */}
          {images.length > 0 || true /* always show area when needed */ && (
            <div className="grid grid-cols-3 gap-2">
              {images.map((src, idx) => (
                <div
                  key={idx}
                  className={`relative aspect-square rounded-xl overflow-hidden ${
                    shakingImageIndex === idx ? "animate-shake" : ""
                  }`}
                  style={
                    shakingImageIndex === idx
                      ? { animation: "shake 0.3s ease-in-out" }
                      : undefined
                  }
                  onContextMenu={(e) => {
                    e.preventDefault();
                    handleRemoveImage(idx);
                  }}
                >
                  <img
                    src={src}
                    alt={`鍥剧墖 ${idx + 1}`}
                    className="w-full h-full object-cover"
                    onClick={() => alert(`棰勮鍥剧墖 ${idx + 1}锛堝叏灞忛瑙堝姛鑳斤級`)}
                  />
                  {/* 鍒犻櫎鎸夐挳 */}
                  <button
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/50 flex items-center justify-center hover:bg-black/70 transition-colors"
                  >
                    <X size={12} className="text-white" />
                  </button>
                </div>
              ))}

              {/* 娣诲姞鍥剧墖鎸夐挳 */}
              {images.length < MAX_IMAGES && (
                <button
                  onClick={handleAddImage}
                  className="aspect-square rounded-xl border-2 border-dashed border-white/20 flex flex-col items-center justify-center gap-1 hover:border-white/40 hover:bg-white/5 transition-all"
                >
                  <ImagePlus size={24} className="text-white/30" />
                  <span className="text-[10px] text-white/30">
                    {images.length}/{MAX_IMAGES}
                  </span>
                </button>
              )}
            </div>
          )}

          {/* 鍙鑼冨洿涓庝綅缃俊鎭 */}
          <div className="flex items-center gap-3 pt-2">
            {/* 褰撳墠鍙鑼冨洿 */}
            <button
              onClick={() => setShowVisibilityPanel(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/60 text-xs hover:bg-white/10 transition-colors"
            >
              <VisibilityIcon size={13} />
              {visibilityLabels[visibility]}
            </button>

            {/* 浣嶇疆淇℃伅锛堝鏈夛級 */}
            {location && (
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/50 text-xs">
                <MapPin size={13} />
                {location}
              </span>
            )}
          </div>
        </div>
      </main>

      {/* ====== 3.10 搴曢儴宸ュ叿鏍?====== */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#1E1B38]/95 backdrop-blur-md border-t border-white/10 flex items-center px-2 safe-area-bottom">
        <button
          onClick={() => alert("鎷嶇収鍔熻兘锛堣皟鐢ㄧ郴缁熺浉鏈猴級")}
          className="flex-1 flex flex-col items-center justify-center gap-0.5 hover:bg-white/5 rounded-lg transition-colors py-1"
        >
          <Camera size={20} className="text-white/60" />
          <span className="text-[10px] text-white/40">鎷嶇収</span>
        </button>
        <button
          onClick={handleAddImage}
          className="flex-1 flex flex-col items-center justify-center gap-0.5 hover:bg-white/5 rounded-lg transition-colors py-1"
        >
          <ImagePlus size={20} className="text-white/60" />
          <span className="text-[10px] text-white/40">鐩稿唽</span>
        </button>
        <button
          onClick={() => alert("鍦板浘瀹氫綅鍔熻兘锛堣幏鍙栧綋鍓嶄綅缃級")}
          className="flex-1 flex flex-col items-center justify-center gap-0.5 hover:bg-white/5 rounded-lg transition-colors py-1"
        >
          <MapPin size={20} className="text-white/60" />
          <span className="text-[10px] text-white/40">鍦板浘</span>
        </button>
        <button
          onClick={() => {
            if (textareaRef.current) {
              textareaRef.current.focus();
              // 鎻掑叆#
              const pos = textareaRef.current.selectionStart;
              const newValue =
                content.slice(0, pos) + "#" + content.slice(pos);
              setContent(newValue);
              setTimeout(() => {
                if (textareaRef.current) {
                  textareaRef.current.focus();
                  textareaRef.current.setSelectionRange(
                    pos + 1,
                    pos + 1
                  );
                  setTopicFilter("");
                  setShowTopicSuggestions(true);
                  setMentionInputPos(pos);
                }
              }, 0);
            }
          }}
          className="flex-1 flex flex-col items-center justify-center gap-0.5 hover:bg-white/5 rounded-lg transition-colors py-1"
        >
          <Hash size={20} className="text-white/60" />
          <span className="text-[10px] text-white/40">璇濋</span>
        </button>
      </footer>

      {/* ====== 3.2 鍙戝竷閫夐」闈㈡澘锛堥娆¤繘鍏ワ級 ====== */}
      <PublishOptionPanel
        visible={showOptionsPanel}
        onSelect={(type) => {
          switch (type) {
            case "camera":
              alert("鎷嶇収鍔熻兘锛堣皟鐢ㄧ郴缁熺浉鏈猴級");
              break;
            case "album":
              handleAddImage();
              break;
            case "text":
              textareaRef.current?.focus();
              break;
          }
        }}
        onClose={() => setShowOptionsPanel(false)}
      />

      {/* ====== 3.7 鍙鑼冨洿閫夋嫨闈㈡澘 ====== */}
      <VisibilityPanel
        visible={showVisibilityPanel}
        current={visibility}
        onSelect={setVisibility}
        onClose={() => setShowVisibilityPanel(false)}
      />

      {/* ====== 鍏ㄥ眬鍔ㄧ敾鏍峰紡 ====== */}
      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); opacity: 0; }
          to   { transform: translateY(0); opacity: 1; }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-6px); }
          40%, 80% { transform: translateX(6px); }
        }
        .animate-shake {
          animation: shake 0.3s ease-in-out;
        }
        textarea::-webkit-scrollbar { display: none; }
        textarea { scrollbar-width: none; -ms-overflow-style: none; }
      `}</style>
    </div>
  );
}

