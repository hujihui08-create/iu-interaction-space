"use client";

import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigation, ROUTES } from "./navigation-context";

// ============ 页面导入 ============
import LoginPage from "./login-page";
import OnboardingPage from "./onboarding-page";
import ProfileSetupPage from "./profile-setup-page";
import HomePage from "./home-page";
import ForgotPasswordPage from "./forgot-password-page";
import PhoneBindPage from "./phone-bind-page";
import ThirdPartyProfilePage from "./third-party-profile-page";
import AccountDeletePage from "./account-delete-page";
import CommunityPage from "./community-page";
import NearbyPage from "./nearby-page";
import NearbySearchPage from "./nearby-search-page";
import NearbyResultPage from "./nearby-result-page";
import EncounterHomePage from "./encounter-home-page";
import EncounterCheckInPage from "./encounter-checkin-page";
import EncounterFeedPage from "./encounter-feed-page";
import EncounterMapPickerPage from "./encounter-map-picker-page";
// 烦恼粉碎机模块
import WorryCrusherPage from "./worry-crusher-page";
import WorryCrusherFoodPage from "./worry-crusher-food-page";
import WorryCrusherEntertainmentPage from "./worry-crusher-entertainment-page";
import WorryCrusherMusicPage from "./worry-crusher-music-page";
import WorryCrusherMoviePage from "./worry-crusher-movie-page";

// 社交空间模块
import SocialSpaceMapPage from "./social-space-map-page";
import SocialSpaceDadaPublishPage from "./social-space-dada-publish-page";
import SocialSpaceActivityPublishPage from "./social-space-activity-publish-page";
import SocialSpacePaymentPage from "./social-space-payment-page";
import SocialSpaceDadaDetailPage from "./social-space-dada-detail-page";
import SocialSpaceActivityDetailPage from "./social-space-activity-detail-page";
import SocialSpaceManagePage from "./social-space-manage-page";
import SocialSpaceSearchPage from "./social-space-search-page";
import SocialSpaceCheckInPage from "./social-space-checkin-page";
import SocialSpaceEncounterDetailPage from "./social-space-encounter-detail-page";
import SocialSpacePreviewPage from "./social-space-preview-page";
import SocialSpaceRecommendPage from "./social-space-recommend-page";
import SocialSpaceParticipantsPage from "./social-space-participants-page";
// 匹配结果页面
import ConditionMatchResultPage from "./condition-match-result-page";
import MovieQuoteResultPage from "./movie-quote-result-page";
import SongMatchResultPage from "./song-match-result-page";
// 消息中心模块
import MessageCenterPage from "./MessageCenterPage";
// 礼物赠送模块 (M11)
import VirtualGiftPanel from "./m11-virtual-gift-panel";
import RealGiftListPage from "./m11-real-gift-list";
import RealGiftDetailPage from "./m11-real-gift-detail";
import OrderConfirmPage from "./m11-order-confirm";
import QRCodePage from "./m11-qr-code-page";
import GiftRecordPage from "./m11-gift-record";
// 商家入驻模块 (M12)
import MerchantRegisterPage from "./m12-merchant-register";
import MerchantAuditPage from "./m12-merchant-audit";
import MerchantBackendPage from "./m12-merchant-backend";
// 状态管理与打卡模块
import SocialSpaceRecordsPage from "./social-space-records-page";
import SocialSpaceCheckinV3Page from "./social-space-checkin-v3-page";
import SocialSpaceGroupManagePage from "./social-space-group-manage-page";
import SocialSpaceGroupAddMemberPage from "./social-space-group-add-member-page";
import SocialSpaceGroupAnnouncementPage from "./social-space-group-announcement-page";
import SocialSpaceGroupRulesPage from "./social-space-group-rules-page";
import SocialSpaceGroupMembersPage from "./social-space-group-members-page";
import SocialSpaceQrCheckinPage from "./social-space-qr-checkin-page";
import SocialSpaceGpsGuidePage from "./social-space-gps-guide-page";
import SocialSpaceRefundPage from "./social-space-refund-page";
// 社友圈模块 (M05)
import SocialCirclePublishPage from "./social-circle-publish-page";
import SocialCircleEditPage from "./social-circle-edit-page";
import SocialCircleDetailPage from "./social-circle-detail-page";
import SocialCircleSearchPage from "./social-circle-search-page";
import SocialCircleTopicPage from "./social-circle-topic-page";
import type { DadaFormData, ActivityFormData } from "./types/social-space";
import {
  mergePreviewFromHistoryAndStorage,
  savePreviewDraft,
  markReturnFromPreview,
  clearReturnFromPreviewFlag,
} from "./social-space-preview-bridge";

// ============ 页面组件映射 ============

const pageComponents: Record<string, React.ComponentType<any>> = {
  [ROUTES.LOGIN]: LoginPage,
  [ROUTES.ONBOARDING]: OnboardingPage,
  [ROUTES.PROFILE_SETUP]: ProfileSetupPage,
  [ROUTES.HOME]: HomePage,
  [ROUTES.FORGOT_PASSWORD]: ForgotPasswordPage,
  [ROUTES.PHONE_BIND]: PhoneBindPage,
  [ROUTES.THIRD_PARTY_PROFILE]: ThirdPartyProfilePage,
  [ROUTES.ACCOUNT_DELETE]: AccountDeletePage,
  [ROUTES.COMMUNITY]: CommunityPage,
  // 迹遇模块
  [ROUTES.ENCOUNTER]: EncounterHomePage,
  [ROUTES.ENCOUNTER_CHECKIN]: EncounterCheckInPage,
  [ROUTES.ENCOUNTER_FEED]: EncounterFeedPage,
  [ROUTES.ENCOUNTER_MAP_PICKER]: EncounterMapPickerPage,
  // 身边人模块
  [ROUTES.NEARBY]: NearbyPage,
  [ROUTES.NEARBY_SEARCH]: NearbySearchPage,
  [ROUTES.NEARBY_RESULT]: NearbyResultPage,
  // 烦恼粉碎机模块
  [ROUTES.WORRY_CRUSHER]: WorryCrusherPage,
  [ROUTES.WORRY_CRUSHER_FOOD]: WorryCrusherFoodPage,
  [ROUTES.WORRY_CRUSHER_ENTERTAINMENT]: WorryCrusherEntertainmentPage,
  [ROUTES.WORRY_CRUSHER_MUSIC]: WorryCrusherMusicPage,
  [ROUTES.WORRY_CRUSHER_MOVIE]: WorryCrusherMoviePage,
  // 占位页面 - 尚未开发
  [ROUTES.MESSAGE]: () => <PlaceholderPage title="消息" />,
  [ROUTES.PROFILE]: () => <PlaceholderPage title="我的" />,
  // 匹配结果页面
  [ROUTES.SONG_MATCH]: SongMatchResultPage,
  [ROUTES.MOVIE_QUOTE]: MovieQuoteResultPage,
  [ROUTES.CONDITION_MATCH]: ConditionMatchResultPage,
  [ROUTES.SOCIAL_SPACE]: SocialSpaceMapPage,
  // 社交空间子页面
  [ROUTES.SOCIAL_SPACE_DADA_PUBLISH]: SocialSpaceDadaPublishPage,
  [ROUTES.SOCIAL_SPACE_ACTIVITY_PUBLISH]: SocialSpaceActivityPublishPage,
  [ROUTES.SOCIAL_SPACE_PREVIEW]: SocialSpacePreviewPage,
  [ROUTES.SOCIAL_SPACE_PAYMENT]: SocialSpacePaymentPage,
  [ROUTES.SOCIAL_SPACE_RECOMMEND]: SocialSpaceRecommendPage,
  [ROUTES.SOCIAL_SPACE_DADA_DETAIL]: SocialSpaceDadaDetailPage,
  [ROUTES.SOCIAL_SPACE_ACTIVITY_DETAIL]: SocialSpaceActivityDetailPage,
  [ROUTES.SOCIAL_SPACE_MANAGE]: SocialSpaceManagePage,
  [ROUTES.SOCIAL_SPACE_PARTICIPANTS]: SocialSpaceParticipantsPage,
  [ROUTES.SOCIAL_SPACE_CHECKIN]: SocialSpaceCheckInPage,
  [ROUTES.SOCIAL_SPACE_ENCOUNTER_DETAIL]: SocialSpaceEncounterDetailPage,
  [ROUTES.SOCIAL_SPACE_SEARCH]: SocialSpaceSearchPage,
  // 社交空间扩展子页面（新开发）
  [ROUTES.SOCIAL_SPACE_RECORDS]: SocialSpaceRecordsPage,
  [ROUTES.SOCIAL_SPACE_CHECKIN_V3]: SocialSpaceCheckinV3Page,
  [ROUTES.SOCIAL_SPACE_GROUP_MANAGE]: SocialSpaceGroupManagePage,
  [ROUTES.SOCIAL_SPACE_GROUP_ADD_MEMBER]: SocialSpaceGroupAddMemberPage,
  [ROUTES.SOCIAL_SPACE_GROUP_ANNOUNCEMENT]: SocialSpaceGroupAnnouncementPage,
  [ROUTES.SOCIAL_SPACE_GROUP_RULES]: SocialSpaceGroupRulesPage,
  [ROUTES.SOCIAL_SPACE_GROUP_MEMBERS]: SocialSpaceGroupMembersPage,
  [ROUTES.SOCIAL_SPACE_QR_CHECKIN]: SocialSpaceQrCheckinPage,
  [ROUTES.SOCIAL_SPACE_GPS_GUIDE]: SocialSpaceGpsGuidePage,
  [ROUTES.SOCIAL_SPACE_REFUND]: SocialSpaceRefundPage,
  // 社友圈模块 (M05)
  [ROUTES.SOCIAL_CIRCLE_PUBLISH]: SocialCirclePublishPage,
  [ROUTES.SOCIAL_CIRCLE_EDIT]: SocialCircleEditPage,
  [ROUTES.SOCIAL_CIRCLE_DETAIL]: SocialCircleDetailPage,
  [ROUTES.SOCIAL_CIRCLE_SEARCH]: SocialCircleSearchPage,
  [ROUTES.SOCIAL_CIRCLE_TOPIC]: SocialCircleTopicPage,
  // 消息中心模块 (M09)
  [ROUTES.MESSAGE_CENTER]: MessageCenterPage,
  [ROUTES.CHAT_DETAIL]: () => <PlaceholderPage title="聊天详情" />,
  [ROUTES.SYSTEM_MESSAGE]: () => <PlaceholderPage title="系统消息" />,
  [ROUTES.FRIEND_VERIFY]: () => <PlaceholderPage title="好友验证" />,
  [ROUTES.FORWARD_SELECT]: () => <PlaceholderPage title="转发选择" />,
  [ROUTES.GROUP_MEMBERS]: () => <PlaceholderPage title="群成员" />,
  // 礼物赠送模块 (M11)
  [ROUTES.GIFT_VIRTUAL]: VirtualGiftPanel,
  [ROUTES.GIFT_REAL]: RealGiftListPage,
  [ROUTES.GIFT_REAL_DETAIL]: RealGiftDetailPage,
  [ROUTES.GIFT_ORDER_CONFIRM]: OrderConfirmPage,
  [ROUTES.GIFT_QR_CODE]: QRCodePage,
  [ROUTES.GIFT_RECORD]: GiftRecordPage,
  // 商家入驻模块 (M12)
  [ROUTES.MERCHANT_REGISTER]: MerchantRegisterPage,
  [ROUTES.MERCHANT_AUDIT]: MerchantAuditPage,
  [ROUTES.MERCHANT_BACKEND]: MerchantBackendPage,
};

// ============ 占位页面组件 ============

function PlaceholderPage({ title }: { title: string }) {
  const { goBack } = useNavigation();

  return (
    <div className="min-h-screen bg-[#1E1B38] text-white flex flex-col items-center justify-center p-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">{title}</h1>
        <p className="text-white/60 mb-8">该功能正在开发中...</p>
        <button
          onClick={goBack}
          className="px-6 py-3 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white font-medium"
        >
          返回
        </button>
      </div>
    </div>
  );
}

// ============ 页面过渡动画配置 ============

const pageTransitionVariants = {
  initial: (direction: number) => ({
    x: direction > 0 ? "100%" : "-100%",
    opacity: 0,
  }),
  animate: {
    x: 0,
    opacity: 1,
    transition: {
      duration: 0.35,
      ease: [0.25, 0.1, 0.25, 1],
    },
  },
  exit: (direction: number) => ({
    x: direction < 0 ? "100%" : "-100%",
    opacity: 0,
    transition: {
      duration: 0.35,
      ease: [0.25, 0.1, 0.25, 1],
    },
  }),
};

// ============ 路由渲染组件 ============

export function Router() {
  const {
    currentPath,
    history,
    navigationState,
    navigate,
    goBack,
    setLoggedIn,
    setNewUser,
    setUserProfile,
  } = useNavigation();
  const [direction, setDirection] = React.useState(1);
  const prevPathRef = React.useRef(currentPath);

  // 监听路径变化，确定动画方向
  React.useEffect(() => {
    const pathOrder = [
      ROUTES.LOGIN,
      ROUTES.ONBOARDING,
      ROUTES.PROFILE_SETUP,
      ROUTES.HOME,
    ];
    
    const prevIndex = pathOrder.indexOf(prevPathRef.current);
    const currentIndex = pathOrder.indexOf(currentPath);
    
    if (prevIndex !== -1 && currentIndex !== -1) {
      setDirection(currentIndex > prevIndex ? 1 : -1);
    }
    
    prevPathRef.current = currentPath;
  }, [currentPath]);

  // 获取当前页面组件
  const CurrentPage = pageComponents[currentPath] || pageComponents[ROUTES.LOGIN];

  // 页面属性映射
  const getPageProps = () => {
    const baseProps = {
      key: currentPath,
      custom: direction,
      variants: pageTransitionVariants,
      initial: "initial",
      animate: "animate",
      exit: "exit",
    };

    switch (currentPath) {
      case ROUTES.LOGIN:
        return {
          ...baseProps,
          onLoginSuccess: (isNewUser: boolean) => {
            setLoggedIn(true);
            setNewUser(isNewUser);
            if (isNewUser) {
              navigate(ROUTES.ONBOARDING);
            } else {
              navigate(ROUTES.HOME);
            }
          },
        };

      case ROUTES.ONBOARDING:
        return {
          ...baseProps,
          onComplete: () => navigate(ROUTES.PROFILE_SETUP),
          onSkip: () => navigate(ROUTES.PROFILE_SETUP),
          onBack: () => goBack(),
        };

      case ROUTES.PROFILE_SETUP:
        return {
          ...baseProps,
          thirdPartyInfo: navigationState.thirdPartyInfo,
          onComplete: (profile: any) => {
            setUserProfile(profile);
            setNewUser(false);
            navigate(ROUTES.HOME);
          },
          onBack: () => goBack(),
        };

      case ROUTES.HOME:
        return {
          ...baseProps,
          onNavigate: navigate,
        };

      case ROUTES.FORGOT_PASSWORD:
        return {
          ...baseProps,
          onBack: () => goBack(),
          onSuccess: () => goBack(),
        };

      case ROUTES.PHONE_BIND:
        return {
          ...baseProps,
          onComplete: () => navigate(ROUTES.THIRD_PARTY_PROFILE),
          onBack: () => goBack(),
        };

      case ROUTES.THIRD_PARTY_PROFILE:
        return {
          ...baseProps,
          onComplete: () => navigate(ROUTES.HOME),
          onBack: () => goBack(),
        };

      case ROUTES.ACCOUNT_DELETE:
        return {
          ...baseProps,
          onBack: () => goBack(),
          onDeleted: () => {
            setLoggedIn(false);
            setUserProfile(null);
            navigate(ROUTES.LOGIN);
          },
        };

      case ROUTES.ENCOUNTER:
        return {
          ...baseProps,
          onBack: () => goBack(),
          onViewFeed: () => navigate(ROUTES.ENCOUNTER_FEED),
          onCheckIn: () => navigate(ROUTES.ENCOUNTER_CHECKIN),
          onViewProfile: (userId: string) => {
            console.log("查看用户资料:", userId);
            // 可以导航到用户资料页
          },
          onChangeLocation: () => navigate(ROUTES.ENCOUNTER_MAP_PICKER),
        };

      case ROUTES.ENCOUNTER_CHECKIN:
        return {
          ...baseProps,
          onBack: () => goBack(),
          onPublish: (data: any) => {
            console.log("发布打卡:", data);
            // 发布成功后返回迹遇主页
            navigate(ROUTES.ENCOUNTER);
          },
          onChangeLocation: () => navigate(ROUTES.ENCOUNTER_MAP_PICKER),
          onChangePOI: () => {
            console.log("切换POI");
          },
        };

      case ROUTES.ENCOUNTER_FEED:
        return {
          ...baseProps,
          onBack: () => goBack(),
          onViewProfile: (userId: string) => {
            console.log("查看用户资料:", userId);
          },
          onSendNote: (userId: string, checkInId: string) => {
            console.log("发送纸条:", userId, checkInId);
            navigate(ROUTES.MESSAGE_CENTER, { defaultTab: "note" });
          },
          onChangeLocation: () => navigate(ROUTES.ENCOUNTER_MAP_PICKER),
        };

      case ROUTES.ENCOUNTER_MAP_PICKER:
        return {
          ...baseProps,
          onBack: () => goBack(),
          onConfirm: (location: any) => {
            console.log("确认位置:", location);
            goBack();
          },
        };

      case ROUTES.WORRY_CRUSHER:
        return {
          ...baseProps,
          onBack: () => goBack(),
          onNavigate: (path: string) => navigate(path),
        };

      case ROUTES.WORRY_CRUSHER_FOOD:
        return {
          ...baseProps,
          onBack: () => goBack(),
        };

      case ROUTES.WORRY_CRUSHER_ENTERTAINMENT:
        return {
          ...baseProps,
          onBack: () => goBack(),
        };

      case ROUTES.WORRY_CRUSHER_MUSIC:
        return {
          ...baseProps,
          onBack: () => goBack(),
        };

      case ROUTES.WORRY_CRUSHER_MOVIE:
        return {
          ...baseProps,
          onBack: () => goBack(),
        };

      // ============ 匹配结果页面 ============

      case ROUTES.SONG_MATCH:
        return {
          ...baseProps,
          onBack: () => goBack(),
          onNavigate: (path: string) => navigate(path),
          onSendNote: (userId: string, checkInId: string) => {
            console.log("发送纸条:", userId, checkInId);
            navigate(ROUTES.MESSAGE_CENTER, { defaultTab: "note" });
          },
        };

      case ROUTES.MOVIE_QUOTE:
        return {
          ...baseProps,
          onBack: () => goBack(),
          onNavigate: (path: string) => navigate(path),
          onSendNote: (userId: string, checkInId: string) => {
            console.log("发送纸条:", userId, checkInId);
            navigate(ROUTES.MESSAGE_CENTER, { defaultTab: "note" });
          },
        };

      case ROUTES.CONDITION_MATCH:
        return {
          ...baseProps,
          onBack: () => goBack(),
          onNavigate: (path: string) => navigate(path),
          onSendNote: (userId: string, checkInId: string) => {
            console.log("发送纸条:", userId, checkInId);
            navigate(ROUTES.MESSAGE_CENTER, { defaultTab: "note" });
          },
        };

      // ============ 社交空间模块 ============

      case ROUTES.SOCIAL_SPACE:
        return {
          ...baseProps,
          onBack: () => goBack(),
          onNavigate: (path: string) => navigate(path),
          onPublishDada: () => navigate(ROUTES.SOCIAL_SPACE_DADA_PUBLISH),
          onPublishActivity: () => navigate(ROUTES.SOCIAL_SPACE_ACTIVITY_PUBLISH),
          onCheckIn: () => navigate(ROUTES.SOCIAL_SPACE_CHECKIN),
          onViewRecords: () => navigate(ROUTES.SOCIAL_SPACE_RECORDS),
          onViewDetail: (type: 'dada' | 'activity' | 'encounter', id: string) => {
            if (type === 'dada') navigate(ROUTES.SOCIAL_SPACE_DADA_DETAIL);
            else if (type === 'activity') navigate(ROUTES.SOCIAL_SPACE_ACTIVITY_DETAIL);
            else navigate(ROUTES.SOCIAL_SPACE_ENCOUNTER_DETAIL);
          },
        };

      case ROUTES.SOCIAL_SPACE_DADA_PUBLISH:
        return {
          ...baseProps,
          onBack: () => goBack(),
          onPreview: (data: DadaFormData) => {
            savePreviewDraft({ previewKind: "dada", dadaForm: data });
            markReturnFromPreview("dada");
            navigate(ROUTES.SOCIAL_SPACE_PREVIEW, {
              previewKind: "dada",
              dadaForm: data,
            });
          },
        };

      case ROUTES.SOCIAL_SPACE_ACTIVITY_PUBLISH:
        return {
          ...baseProps,
          onBack: () => goBack(),
          onPreview: (data: ActivityFormData) => {
            savePreviewDraft({ previewKind: "activity", activityForm: data });
            markReturnFromPreview("activity");
            navigate(ROUTES.SOCIAL_SPACE_PREVIEW, {
              previewKind: "activity",
              activityForm: data,
            });
          },
        };

      case ROUTES.SOCIAL_SPACE_PREVIEW: {
        const merged = mergePreviewFromHistoryAndStorage(
          history[history.length - 1]?.state as
            | Record<string, unknown>
            | undefined
        );
        return {
          ...baseProps,
          onBack: () => goBack(),
          previewKind: merged?.previewKind,
          dadaForm: merged?.dadaForm,
          activityForm: merged?.activityForm,
          onPay: () => {
            clearReturnFromPreviewFlag();
            const payMerged = mergePreviewFromHistoryAndStorage(
              history[history.length - 1]?.state as
                | Record<string, unknown>
                | undefined
            );
            if (payMerged?.previewKind === "dada" && payMerged.dadaForm) {
              const d = payMerged.dadaForm;
              navigate(ROUTES.SOCIAL_SPACE_PAYMENT, {
                itemType: "dada",
                itemName: d.name,
                pointsCost: d.pointsCost,
              });
            } else if (
              payMerged?.previewKind === "activity" &&
              payMerged.activityForm
            ) {
              const a = payMerged.activityForm;
              navigate(ROUTES.SOCIAL_SPACE_PAYMENT, {
                itemType: "activity",
                itemName: a.name,
                pointsCost: a.pointsCost,
              });
            } else {
              navigate(ROUTES.SOCIAL_SPACE_PAYMENT);
            }
          },
        };
      }

      case ROUTES.SOCIAL_SPACE_PAYMENT: {
        const payState = history[history.length - 1]?.state as
          | {
              itemType?: "dada" | "activity";
              itemName?: string;
              pointsCost?: number;
            }
          | undefined;
        return {
          ...baseProps,
          onBack: () => goBack(),
          itemType: payState?.itemType ?? "dada",
          itemName: payState?.itemName,
          pointsCost: payState?.pointsCost,
          onPaySuccess: () => navigate(ROUTES.SOCIAL_SPACE_RECOMMEND),
          onRecharge: () => console.log("去充值"),
        };
      }

      case ROUTES.SOCIAL_SPACE_RECOMMEND:
        return {
          ...baseProps,
          onBack: () => navigate(ROUTES.SOCIAL_SPACE),
          onGoHome: () => navigate(ROUTES.HOME),
        };

      case ROUTES.SOCIAL_SPACE_DADA_DETAIL:
        return {
          ...baseProps,
          onBack: () => {
            if (history.length > 1) goBack();
            else navigate(ROUTES.SOCIAL_SPACE);
          },
          onJoin: () => console.log('参与搭搭报名'),
          onManage: () => navigate(ROUTES.SOCIAL_SPACE_MANAGE),
          onViewParticipants: () => navigate(ROUTES.SOCIAL_SPACE_PARTICIPANTS),
          onSendNote: (userId: string) => {
            console.log('传纸条给:', userId);
            navigate(ROUTES.MESSAGE_CENTER, { defaultTab: "note" });
          },
          onShare: () => console.log('分享搭搭'),
          onCollect: () => console.log('收藏搭搭'),
          onEnterGroup: () => navigate(ROUTES.SOCIAL_SPACE_GROUP_MANAGE),
          onCheckInV3: () => navigate(ROUTES.SOCIAL_SPACE_CHECKIN_V3, { itemId: 'dada-001' }),
          onGpsGuide: () => navigate(ROUTES.SOCIAL_SPACE_GPS_GUIDE),
          onRefund: () => navigate(ROUTES.SOCIAL_SPACE_REFUND),
        };

      case ROUTES.SOCIAL_SPACE_ACTIVITY_DETAIL:
        return {
          ...baseProps,
          onBack: () => {
            if (history.length > 1) goBack();
            else navigate(ROUTES.SOCIAL_SPACE);
          },
          onJoin: () => console.log('参与活动报名'),
          onManage: () => navigate(ROUTES.SOCIAL_SPACE_MANAGE),
          onViewParticipants: () => navigate(ROUTES.SOCIAL_SPACE_PARTICIPANTS),
          onSendNote: (userId: string) => {
            console.log('[Router] 活动详情页纸条发送给:', userId);
            navigate(ROUTES.MESSAGE_CENTER, { defaultTab: "note" });
          },
          onShare: () => console.log('分享活动'),
          onCollect: () => console.log('收藏活动'),
          onEnterGroup: () => navigate(ROUTES.SOCIAL_SPACE_GROUP_MANAGE),
          onCheckInV3: () => navigate(ROUTES.SOCIAL_SPACE_CHECKIN_V3, { itemId: 'activity-001' }),
          onGpsGuide: () => navigate(ROUTES.SOCIAL_SPACE_GPS_GUIDE),
          onRefund: () => navigate(ROUTES.SOCIAL_SPACE_REFUND),
        };

      case ROUTES.SOCIAL_SPACE_MANAGE:
        return {
          ...baseProps,
          onBack: () => goBack(),
          onEdit: () => console.log('编辑'),
          onCancel: () => console.log('取消确认'),
          onViewParticipants: () => navigate(ROUTES.SOCIAL_SPACE_PARTICIPANTS),
        };

      case ROUTES.SOCIAL_SPACE_PARTICIPANTS:
        return {
          ...baseProps,
          onBack: () => goBack(),
        };

      case ROUTES.SOCIAL_SPACE_SEARCH:
        return {
          ...baseProps,
          onBack: () => goBack(),
          onItemClick: (type: string, id: string) => {
            if (type === 'dada') navigate(ROUTES.SOCIAL_SPACE_DADA_DETAIL);
            else if (type === 'activity') navigate(ROUTES.SOCIAL_SPACE_ACTIVITY_DETAIL);
            else navigate(ROUTES.SOCIAL_SPACE_ENCOUNTER_DETAIL);
          },
        };

      case ROUTES.SOCIAL_SPACE_CHECKIN:
        return {
          ...baseProps,
          onBack: () => goBack(),
          onPublish: (data: any) => {
            console.log('发布打卡:', data);
            navigate(ROUTES.SOCIAL_SPACE);
          },
        };

      case ROUTES.SOCIAL_SPACE_ENCOUNTER_DETAIL:
        return {
          ...baseProps,
          onBack: () => {
            if (history.length > 1) goBack();
            else navigate(ROUTES.SOCIAL_SPACE);
          },
          onLike: () => console.log('点赞'),
          onComment: () => console.log('评论'),
        };

      // ============ 社交空间扩展子页面 ============

      case ROUTES.SOCIAL_SPACE_RECORDS:
        return {
          ...baseProps,
          onBack: () => goBack(),
          onNavigate: (path: string) => navigate(path),
          onCheckIn: (itemId: string) => navigate(ROUTES.SOCIAL_SPACE_CHECKIN_V3, { itemId }),
          onViewDetail: (itemId: string, itemType: string) => {
            if (itemType === 'dada') navigate(ROUTES.SOCIAL_SPACE_DADA_DETAIL);
            else navigate(ROUTES.SOCIAL_SPACE_ACTIVITY_DETAIL);
          },
          onManage: (action: string, itemId: string) => {
            if (action === 'edit') console.log('编辑活动:', itemId);
            else if (action === 'cancel') console.log('取消活动:', itemId);
          },
          onPublish: (type: string) => {
            if (type === 'dada') navigate(ROUTES.SOCIAL_SPACE_DADA_PUBLISH);
            else navigate(ROUTES.SOCIAL_SPACE_ACTIVITY_PUBLISH);
          },
        };

      case ROUTES.SOCIAL_SPACE_CHECKIN_V3:
        return {
          ...baseProps,
          onBack: () => goBack(),
          activityInfo: {
            id: 'activity-001',
            name: '周末户外徒步',
            type: 'activity',
            startTime: new Date(Date.now() + 30 * 60 * 1000), // 30分钟后
            endTime: new Date(Date.now() + 5.5 * 60 * 60 * 1000), // 5.5小时后
            location: {
              latitude: 34.2195,
              longitude: 108.9648,
              address: '西安市雁塔区大唐不夜城',
            },
          },
          onCheckInSuccess: () => {
            console.log('打卡成功');
            goBack();
          },
          onCheckInFail: (reason: string) => console.log('打卡失败:', reason),
          onNavigate: (path: string) => navigate(path),
        };

      case ROUTES.SOCIAL_SPACE_GROUP_MANAGE:
        return {
          ...baseProps,
          onBack: () => goBack(),
          currentUserId: 'user-001',
          currentUserRole: 'owner' as const,
          groupData: {
            id: 'group-001',
            name: '周末户外徒步-群聊',
            isTemp: true,
            dismissAt: new Date(Date.now() + 1.5 * 60 * 60 * 1000),
            type: 'activity' as const,
            memberCount: 8,
          },
          onAddMember: () => navigate(ROUTES.SOCIAL_SPACE_GROUP_ADD_MEMBER),
          onEditAnnouncement: () => navigate(ROUTES.SOCIAL_SPACE_GROUP_ANNOUNCEMENT),
          onEditRules: () => navigate(ROUTES.SOCIAL_SPACE_GROUP_RULES),
          onDismissGroup: () => console.log('解散群聊'),
        };

      case ROUTES.SOCIAL_SPACE_GROUP_ADD_MEMBER:
        return {
          ...baseProps,
          onBack: () => goBack(),
          groupId: 'group-001',
          onMemberAdded: (userId: string) => console.log('添加成员:', userId),
          onViewProfile: (userId: string) => console.log('查看用户资料:', userId),
        };

      case ROUTES.SOCIAL_SPACE_GROUP_ANNOUNCEMENT:
        return {
          ...baseProps,
          onBack: () => goBack(),
          groupId: 'group-001',
          currentAnnouncement: '欢迎参加周末户外徒步活动！请准时到达集合地点。',
          onSave: (content: string) => {
            console.log('保存群公告:', content);
            goBack();
          },
        };

      case ROUTES.SOCIAL_SPACE_GROUP_RULES:
        return {
          ...baseProps,
          onBack: () => goBack(),
          groupId: 'group-001',
          currentRules: [
            '准时到达集合地点',
            '保持团队行动，不要单独离队',
            '爱护环境，不乱扔垃圾',
            '互相帮助，照顾队友',
          ],
          onSave: (rules: string[]) => {
            console.log('保存群规则:', rules);
            goBack();
          },
        };

      case ROUTES.SOCIAL_SPACE_GROUP_MEMBERS:
        return {
          ...baseProps,
          onBack: () => goBack(),
          groupId: 'group-001',
          currentUserId: 'user-001',
          currentUserRole: 'owner' as const,
          onRemoveMember: (userId: string) => console.log('移除成员:', userId),
          onTransferOwner: (userId: string) => console.log('转让群主:', userId),
          onViewProfile: (userId: string) => console.log('查看用户资料:', userId),
        };

      case ROUTES.SOCIAL_SPACE_QR_CHECKIN:
        return {
          ...baseProps,
          onBack: () => goBack(),
          activityId: 'activity-001',
          activityName: '周末户外徒步',
          onCheckInSuccess: () => {
            console.log('二维码打卡成功');
            goBack();
          },
          onCheckInFail: (reason: string) => console.log('二维码打卡失败:', reason),
          onUseGpsCheckin: () => navigate(ROUTES.SOCIAL_SPACE_CHECKIN_V3),
        };

      case ROUTES.SOCIAL_SPACE_GPS_GUIDE:
        return {
          ...baseProps,
          onBack: () => goBack(),
          targetLocation: {
            latitude: 34.2195,
            longitude: 108.9648,
            address: '西安市雁塔区大唐不夜城',
          },
          onGpsEnabled: () => {
            console.log('GPS已开启');
            goBack();
          },
          onSkip: () => goBack(),
        };

      case ROUTES.SOCIAL_SPACE_REFUND:
        return {
          ...baseProps,
          onBack: () => goBack(),
          orderInfo: {
            id: 'order-001',
            itemType: 'activity',
            itemName: '周末户外徒步',
            paidAmount: 50,
            payTime: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1天前
          },
          onSubmitRefund: (reason: string) => {
            console.log('提交退款申请:', reason);
            goBack();
          },
          onCancel: () => goBack(),
        };

      // ============ 消息中心模块 ============

      case ROUTES.MESSAGE_CENTER: {
        const messageState = history[history.length - 1]?.state as
          | { defaultTab?: string }
          | undefined;
        return {
          ...baseProps,
          onBack: () => goBack(),
          defaultTab: messageState?.defaultTab,
        };
      }

      // ============ 礼物赠送模块 (M11) ============

      case ROUTES.GIFT_VIRTUAL:
        return {
          ...baseProps,
          onClose: () => goBack(),
        };

      case ROUTES.GIFT_REAL:
        return {
          ...baseProps,
          onBack: () => goBack(),
        };

      case ROUTES.GIFT_REAL_DETAIL:
        return {
          ...baseProps,
          onBack: () => goBack(),
        };

      case ROUTES.GIFT_ORDER_CONFIRM:
        return {
          ...baseProps,
          onBack: () => goBack(),
        };

      case ROUTES.GIFT_QR_CODE:
        return {
          ...baseProps,
          onBack: () => goBack(),
        };

      case ROUTES.GIFT_RECORD:
        return {
          ...baseProps,
          onBack: () => goBack(),
        };

      // ============ 商家入驻模块 (M12) ============

      case ROUTES.MERCHANT_REGISTER:
        return {
          ...baseProps,
          onBack: () => goBack(),
        };

      case ROUTES.MERCHANT_AUDIT: {
        const auditState = history[history.length - 1]?.state as
          | { auditStatus?: string; shopName?: string }
          | undefined;
        return {
          ...baseProps,
          onBack: () => goBack(),
          auditStatus: auditState?.auditStatus || "pending",
          shopName: auditState?.shopName || "我的店铺",
        };
      }

      case ROUTES.MERCHANT_BACKEND:
        return {
          ...baseProps,
          onBack: () => goBack(),
        };

      default:
        return baseProps;
    }
  };

  return (
    <div className="relative w-full min-h-screen overflow-hidden">
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={currentPath}
          custom={direction}
          variants={pageTransitionVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="absolute inset-0"
        >
          <CurrentPage {...getPageProps()} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ============ 应用入口组件 ============

export function App() {
  return (
    <div className="w-full min-h-screen bg-[#1E1B38]">
      <Router />
    </div>
  );
}

export default Router;
