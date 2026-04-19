"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Star, Smartphone, Lock, Check, Eye, EyeOff, X } from "lucide-react";

// ============ 动画配置常量 ============
// 根据 animation-spec.md 第3节缓动函数
const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };
const SPRING_BOUNCY = { type: "spring" as const, stiffness: 400, damping: 20 };
const SPRING_SOFT = { type: "spring" as const, stiffness: 300, damping: 30 };
const EASE_OUT_BACK = [0.175, 0.885, 0.32, 1.275];

// 根据 animation-spec.md 第2节动画时长标准
const DURATION_INSTANT = 0.2;
const DURATION_FAST = 0.25;
const DURATION_STANDARD = 0.3;
const DURATION_SLOW = 0.7;

// ============ 第三方登录图标组件 ============
const WechatIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
    <path d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 0 1 .598.082l1.584.926a.272.272 0 0 0 .14.047c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 0 1-.023-.156.49.49 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.27-.027-.407-.03zm-2.53 3.274c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.969-.982z" />
  </svg>
);

const QQIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
    <path d="M12.003 2c-2.265 0-6.29 1.364-6.29 7.325v1.195S3.55 14.96 3.55 17.474c0 .665.17 1.025.281 1.025.114 0 .902-.484 1.748-2.072 0 0-.18 2.197 1.904 3.967 0 0-1.77.495-1.77 1.182 0 .686 4.078.43 6.29.43 2.21 0 6.287.257 6.287-.43 0-.687-1.768-1.182-1.768-1.182 2.085-1.77 1.905-3.967 1.905-3.967.845 1.588 1.634 2.072 1.746 2.072.111 0 .283-.36.283-1.025 0-2.514-2.166-6.954-2.166-6.954V9.325C18.29 3.364 14.268 2 12.003 2z" />
  </svg>
);

const WeiboIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
    <path d="M10.098 20.323c-3.977.391-7.414-1.406-7.672-4.02-.259-2.609 2.759-5.047 6.74-5.441 3.979-.394 7.413 1.404 7.671 4.018.259 2.6-2.759 5.049-6.737 5.439l-.002.004zM9.05 17.219c-.384.616-1.208.884-1.829.602-.612-.279-.793-.991-.406-1.593.379-.595 1.176-.861 1.793-.601.622.263.82.972.442 1.592zm1.27-1.627c-.141.237-.449.353-.689.253-.236-.09-.313-.361-.177-.586.138-.227.436-.346.672-.24.239.09.315.36.18.573h.014zm.176-2.719c-1.893-.493-4.033.45-4.857 2.118-.836 1.704-.026 3.591 1.886 4.21 1.983.64 4.318-.341 5.132-2.179.8-1.793-.201-3.642-2.161-4.149zm7.563-1.224c-.346-.105-.579-.18-.401-.649.386-1.031.425-1.922.008-2.557-.781-1.19-2.924-1.126-5.354-.034 0 0-.767.334-.571-.271.378-1.207.32-2.217-.267-2.8-1.333-1.32-4.878.047-7.915 3.052C1.525 10.461 0 12.746 0 14.714c0 3.775 4.841 6.073 9.579 6.073 6.215 0 10.347-3.607 10.347-6.47 0-1.729-1.46-2.712-2.867-3.068zm.574-5.779c.609-.665.885-1.514.77-2.39-.03-.229-.246-.39-.475-.36-.229.03-.391.246-.36.475.078.604-.107 1.196-.519 1.646-.413.45-.989.684-1.593.648a.375.375 0 0 0-.405.344.375.375 0 0 0 .344.405c.865.054 1.714-.273 2.323-.888l-.085-.08zm2.094-2.238c1.178-1.284 1.711-2.925 1.488-4.619-.038-.282-.287-.479-.569-.441-.282.038-.479.287-.441.569.175 1.307-.24 2.587-1.145 3.574-.905.987-2.176 1.513-3.487 1.45a.5.5 0 0 0-.531.469.5.5 0 0 0 .469.531c1.674.08 3.306-.594 4.484-1.878l-.268-.065z" />
  </svg>
);

// ============ 背景动画组件 ============

// 流星效果 - 根据 animation-spec.md 6.5 流星效果
const ShootingStar = ({ delay }: { delay: number }) => (
  <motion.div
    className="absolute w-1 h-1 bg-white rounded-full"
    style={{
      boxShadow: "0 0 6px 2px rgba(255,255,255,0.8), 0 0 20px 4px rgba(179,158,235,0.4)",
    }}
    initial={{ x: 300, y: -100, opacity: 0 }}
    animate={{ x: -400, y: 400, opacity: [0, 1, 0] }}
    transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 4, delay }}
  />
);

// 星星闪烁 - 根据 animation-spec.md 6.4 星星闪烁
const TwinkleStar = ({ top, left, size = 4, delay = 0 }: { top: string; left: string; size?: number; delay?: number }) => (
  <motion.div
    className="absolute"
    style={{ top, left }}
    animate={{ opacity: [0.1, 0.5, 0.1], scale: [0.8, 1.2, 0.8] }}
    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay }}
  >
    <svg width={size} height={size} viewBox="0 0 24 24" fill="white">
      <path d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z" />
    </svg>
  </motion.div>
);

// 呼吸缩放背景 - 根据 animation-spec.md 6.1 呼吸缩放
const BreathingGlow = () => (
  <motion.div
    className="absolute inset-0 rounded-full bg-gradient-to-br from-[#B39EEB] to-[#F1A7C5] blur-xl opacity-40"
    animate={{ scale: [1, 1.2, 1] }}
    transition={{ duration: 4, repeat: Infinity }}
  />
);

// ============ 协议弹窗组件 ============
interface AgreementModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  content: string;
}

const AgreementModal = ({ isOpen, onClose, title, content }: AgreementModalProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* 背景遮罩 - 淡入 200ms */}
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          {/* 弹窗内容 - 从底部上滑 300ms ease-out */}
          <motion.div
            className="fixed inset-x-0 bottom-0 z-50 flex justify-center"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <div className="w-full max-w-[420px] bg-[#1E1B38] rounded-t-[32px] border border-white/[0.06] shadow-2xl overflow-hidden">
              {/* 弹窗头部 */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
                <h3 className="text-lg font-bold text-white">{title}</h3>
                <button
                  onClick={onClose}
                  className="w-8 h-8 rounded-full bg-white/[0.06] flex items-center justify-center text-white/60 hover:text-white hover:bg-white/[0.1] transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
              {/* 弹窗内容区域 */}
              <div className="px-6 py-5 max-h-[60vh] overflow-y-auto">
                <div className="text-sm text-white/70 leading-relaxed whitespace-pre-line">
                  {content}
                </div>
              </div>
              {/* 弹窗底部 */}
              <div className="px-6 py-4 border-t border-white/[0.06]">
                <button
                  onClick={onClose}
                  className="w-full py-3 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white font-bold text-sm hover:opacity-90 transition-opacity"
                >
                  我知道了
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// 用户协议内容
const USER_AGREEMENT_CONTENT = `欢迎使用IU交互空间！本协议是您与IU交互空间之间关于使用本平台服务的协议。

一、服务条款
1.1 您确认在您完成注册程序或以其他方式实际使用本平台服务时，您应当是具备完全民事权利能力和完全民事行为能力的自然人、法人或其他组织。
1.2 您同意遵守中华人民共和国相关法律法规，包括但不限于《中华人民共和国网络安全法》《中华人民共和国个人信息保护法》等。

二、账号注册与安全
2.1 您承诺以真实身份注册，并保证所提供的个人资料真实、准确、完整、合法有效。
2.2 您有义务妥善保管账号及密码，并对该账号下的所有行为承担法律责任。
2.3 如发现任何未经授权使用您账号的情况，您应立即通知我们。

三、用户行为规范
3.1 您在使用本平台服务时，必须遵守法律法规，不得利用本平台从事违法违规行为。
3.2 您不得发布、传播任何违法、违规、侵权或不良信息。
3.3 您应尊重其他用户的合法权益，不得进行任何形式的骚扰或侵害行为。

四、知识产权
4.1 本平台的所有内容，包括但不限于文字、图片、音频、视频、软件、程序、布局等，均受知识产权保护。
4.2 未经我们书面许可，您不得擅自使用、复制、修改、传播本平台内容。

五、免责声明
5.1 我们将尽力维护平台的正常运行，但不保证服务不会中断，对服务的及时性、安全性、准确性不作担保。
5.2 因不可抗力或第三方原因导致的服务中断或数据丢失，我们不承担责任。

六、协议修改
6.1 我们有权根据需要不时修改本协议条款，修改后的协议将在平台上公布。
6.2 如您不同意修改后的协议，您有权停止使用本平台服务。

七、其他
7.1 本协议的订立、执行和解释及争议的解决均适用中华人民共和国法律。
7.2 如双方就本协议内容发生争议，应友好协商解决；协商不成的，任何一方均可向本平台所在地有管辖权的人民法院提起诉讼。`;

// 隐私政策内容
const PRIVACY_POLICY_CONTENT = `IU交互空间非常重视您的隐私保护。本隐私政策将帮助您了解我们如何收集、使用、存储和保护您的个人信息。

一、信息收集
1.1 我们收集的信息包括：
    - 您提供的信息：如手机号、昵称、头像等注册信息。
    - 设备信息：如设备型号、操作系统版本、唯一设备标识符等。
    - 日志信息：如您使用服务时产生的访问记录、IP地址等。
    - 位置信息：经您授权后获取的地理位置信息。

二、信息使用
2.1 我们使用您的信息用于：
    - 提供、维护和改进我们的服务。
    - 向您发送服务通知、安全验证信息等。
    - 进行数据分析和研究，以改善用户体验。
    - 预防欺诈和保障账号安全。

三、信息共享
3.1 我们不会向第三方出售您的个人信息。
3.2 在以下情况下，我们可能会共享您的信息：
    - 获得您的明确同意。
    - 根据法律法规要求或政府部门的合法要求。
    - 与我们的关联公司共享，以提供更好的服务。
    - 与合作伙伴共享，但仅限于为您提供特定服务所必需。

四、信息保护
4.1 我们采用行业标准的加密技术保护您的个人信息安全。
4.2 我们建立了完善的数据安全管理制度，严格限制信息访问权限。
4.3 我们定期对系统进行安全评估和漏洞修复。

五、您的权利
5.1 您有权访问、更正、删除您的个人信息。
5.2 您有权撤回对我们收集使用您信息的授权。
5.3 您有权注销您的账号。

六、Cookie和类似技术
6.1 我们使用Cookie和类似技术来提升您的使用体验。
6.2 您可以通过浏览器设置管理Cookie偏好。

七、未成年人保护
7.1 我们非常重视对未成年人个人信息的保护。
7.2 如果您是未满18周岁的未成年人，请在监护人的指导下使用我们的服务。

八、政策更新
8.1 我们可能会根据业务发展和法律要求更新本隐私政策。
8.2 更新后的政策将在平台上公布，重大变更我们会另行通知您。

九、联系我们
9.1 如果您对本隐私政策有任何疑问或建议，请通过以下方式联系我们：
    - 客服邮箱：privacy@iu-space.com
    - 客服电话：400-XXX-XXXX`;

// ============ 组件属性 ============
interface LoginPageProps {
  onLoginSuccess?: (isNewUser: boolean) => void;
  onForgotPassword?: () => void;
  onThirdPartyLogin?: (platform: string) => void;
}

// ============ 主组件 ============
export default function LoginPage({ 
  onLoginSuccess, 
  onForgotPassword, 
  onThirdPartyLogin 
}: LoginPageProps = {}) {
  const [loginMode, setLoginMode] = useState<"code" | "password">("code");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [modalContent, setModalContent] = useState("");

  // 获取验证码
  const handleGetCode = () => {
    if (countdown > 0 || !phone) return;
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // 提交登录
  const handleSubmit = () => {
    if (!agreed) return;
    
    // 模拟登录成功，默认视为新用户
    const isNewUser = true; // 实际应从后端获取
    
    if (onLoginSuccess) {
      onLoginSuccess(isNewUser);
    } else {
      // 默认跳转行为
      if (isNewUser) {
        window.location.href = "onboarding-preview.html";
      } else {
        window.location.href = "home-preview.html";
      }
    }
  };

  // 处理忘记密码
  const handleForgotPassword = () => {
    if (onForgotPassword) {
      onForgotPassword();
    } else {
      window.location.href = "forgot-password-preview.html";
    }
  };

  // 处理第三方登录
  const handleThirdPartyLogin = (platform: string) => {
    if (onThirdPartyLogin) {
      onThirdPartyLogin(platform);
    } else {
      // 模拟第三方登录，跳转到手机号绑定
      window.location.href = "phone-bind-preview.html";
    }
  };

  // 判断是否可以登录
  const canSubmit = agreed && phone && (loginMode === "code" ? code : password);

  // 打开用户协议弹窗
  const openUserAgreement = () => {
    setModalTitle("用户协议");
    setModalContent(USER_AGREEMENT_CONTENT);
    setModalOpen(true);
  };

  // 打开隐私政策弹窗
  const openPrivacyPolicy = () => {
    setModalTitle("隐私政策");
    setModalContent(PRIVACY_POLICY_CONTENT);
    setModalOpen(true);
  };

  // 关闭弹窗
  const closeModal = () => {
    setModalOpen(false);
  };

  return (
    <div className="relative w-full min-h-screen bg-[#1E1B38] text-white flex overflow-hidden">
      {/* ========== 全局背景 ========== */}
      <div className="fixed inset-0 bg-gradient-to-br from-[#1C1936] via-[#2B2455] to-[#16142E] pointer-events-none z-0" />

      {/* 装饰光晕 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-32 -left-32 w-[600px] h-[600px] bg-[#F1A7C5]/10 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-[#A3D9E8]/10 rounded-full blur-[140px]" />
        <div className="absolute -bottom-40 left-0 w-96 h-96 bg-[#B39EEB]/15 rounded-full blur-[100px]" />
      </div>

      {/* 流星 - 根据 animation-spec.md 6.5 */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <ShootingStar delay={0} />
        <ShootingStar delay={2} />
        <ShootingStar delay={4} />
      </div>

      {/* ========== 内容区域 ========== */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-[360px]">
          {/* 顶部小星星 - 根据 animation-spec.md 4.4 弹窗入场 + 6.8 心跳效果 */}
          <motion.div
            className="flex justify-center mb-4"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ ...SPRING_SOFT, delay: 0 }}
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <Star size={20} className="text-[#FDE0A6]" fill="#FDE0A6" />
            </motion.div>
          </motion.div>

          {/* 星球插画 - 根据 animation-spec.md 4.2 缩放淡入 */}
          <motion.div
            className="flex justify-center mb-6"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ ...SPRING_STANDARD, delay: 0.1 }}
          >
            <div className="relative">
              {/* 轨道线 - 根据 animation-spec.md 6.9 行星轨道 */}
              <motion.div
                className="absolute inset-0 -m-8"
                style={{
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "50%",
                }}
                animate={{ rotate: 360 }}
                transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
              />
              
              {/* 星球光晕 - 根据 animation-spec.md 6.1 呼吸缩放 */}
              <BreathingGlow />
              
              {/* 星球主体 */}
              <div
                className="relative w-[180px] h-[180px] rounded-full overflow-hidden"
                style={{
                  background: "linear-gradient(135deg, #F1A7C5 0%, #B39EEB 100%)",
                  boxShadow: "0 0 60px rgba(179,158,235,0.5), inset -20px -20px 40px rgba(0,0,0,0.2)",
                }}
              >
                {/* 星球纹理 */}
                <div className="absolute inset-0 opacity-30">
                  <div className="absolute top-8 left-6 w-16 h-8 bg-white/20 rounded-full blur-md" />
                  <div className="absolute bottom-12 right-8 w-12 h-6 bg-white/15 rounded-full blur-sm" />
                  <div className="absolute top-1/2 left-1/3 w-8 h-4 bg-white/10 rounded-full blur-sm" />
                </div>
                
                {/* 旋转的小装饰 - 根据 animation-spec.md 6.9 行星轨道 */}
                <motion.div
                  className="absolute inset-0"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                >
                  <div className="absolute top-4 left-1/2 w-2 h-2 bg-white/40 rounded-full" />
                  <div className="absolute bottom-8 right-6 w-1.5 h-1.5 bg-white/30 rounded-full" />
                </motion.div>
              </div>

              {/* 环绕的小星星 - 根据 animation-spec.md 6.4 星星闪烁 */}
              <TwinkleStar top="-10%" left="20%" size={6} delay={0} />
              <TwinkleStar top="10%" left="-5%" size={4} delay={0.5} />
              <TwinkleStar top="80%" left="-8%" size={5} delay={1} />
              <TwinkleStar top="90%" left="70%" size={4} delay={1.5} />
              <TwinkleStar top="20%" left="105%" size={5} delay={2} />
            </div>
          </motion.div>

          {/* 标题 - 根据 animation-spec.md 4.1 淡入上移 */}
          <motion.div
            className="text-center mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.2, ease: EASE_OUT_BACK }}
          >
            <h1 className="text-2xl font-extrabold text-white mb-2">IU交互空间</h1>
            <p className="text-white/60 text-sm">在柔和的星系中，遇见治愈的灵魂</p>
          </motion.div>

          {/* 登录表单卡片 - 根据 animation-spec.md 4.2 缩放淡入 */}
          <motion.div
            className="rounded-[32px] bg-white/[0.03] backdrop-blur-xl border border-white/[0.06] p-6 shadow-xl"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ ...SPRING_STANDARD, delay: 0.3 }}
          >
            {/* Tab 切换 - 根据 animation-spec.md 7.1 Tab下划线共享布局 */}
            <div className="relative flex mb-6 bg-white/[0.04] rounded-full p-1">
              <motion.div
                className="absolute top-1 bottom-1 rounded-full bg-white/[0.1]"
                layoutId="activeTab"
                style={{
                  width: "calc(50% - 4px)",
                  left: loginMode === "code" ? "4px" : "calc(50%)",
                }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
              <button
                className={`relative z-10 flex-1 py-2 text-sm font-medium transition-colors duration-200 ${
                  loginMode === "code" ? "text-white" : "text-white/50"
                }`}
                onClick={() => setLoginMode("code")}
              >
                验证码登录
              </button>
              <button
                className={`relative z-10 flex-1 py-2 text-sm font-medium transition-colors duration-200 ${
                  loginMode === "password" ? "text-white" : "text-white/50"
                }`}
                onClick={() => setLoginMode("password")}
              >
                密码登录
              </button>
            </div>

            {/* 输入框区域 - 根据 animation-spec.md 8.2 滑动切换 */}
            <AnimatePresence mode="wait">
              <motion.div
                key={loginMode}
                initial={{ opacity: 0, x: loginMode === "code" ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: loginMode === "code" ? 20 : -20 }}
                transition={{ duration: DURATION_FAST }}
                className="space-y-4"
              >
                {/* 手机号输入框 */}
                <motion.div
                  className="flex items-center gap-3 rounded-[24px] px-5 py-4 border border-white/[0.06] bg-white/[0.02] transition-all duration-300 focus-within:border-[#B39EEB]/50 focus-within:bg-white/[0.06] focus-within:shadow-[0_0_24px_rgba(179,158,235,0.15)]"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <Smartphone size={20} className="text-[#B39EEB]/70 shrink-0" />
                  <input
                    type="tel"
                    placeholder="请输入手机号"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="flex-1 bg-transparent text-white placeholder-white/25 outline-none font-medium text-base"
                    maxLength={11}
                  />
                </motion.div>

                {/* 验证码/密码输入框 */}
                <motion.div
                  className="flex items-center gap-3 rounded-[24px] px-5 py-4 border border-white/[0.06] bg-white/[0.02] transition-all duration-300 focus-within:border-[#B39EEB]/50 focus-within:bg-white/[0.06] focus-within:shadow-[0_0_24px_rgba(179,158,235,0.15)]"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <Lock size={20} className="text-[#B39EEB]/70 shrink-0" />
                  <input
                      type={loginMode === "password" && !showPassword ? "password" : "text"}
                      placeholder={loginMode === "code" ? "请输入验证码" : "请输入密码"}
                      value={loginMode === "code" ? code : password}
                      onChange={(e) =>
                        loginMode === "code" ? setCode(e.target.value) : setPassword(e.target.value)
                      }
                      className="bg-transparent text-white placeholder-white/25 outline-none font-medium text-base w-[150px]"
                      maxLength={loginMode === "code" ? 6 : 20}
                    />
                  {loginMode === "code" ? (
                    <motion.button
                      onClick={handleGetCode}
                      disabled={countdown > 0 || !phone}
                      className={`ml-2 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 w-[88px] ${
                        countdown > 0 || !phone
                          ? "text-white/30 bg-transparent"
                          : "text-white bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] shadow-[0_2px_8px_rgba(179,158,235,0.3)]"
                      }`}
                      whileTap={countdown > 0 || !phone ? {} : { scale: 0.95 }}
                      whileHover={countdown > 0 || !phone ? {} : { scale: 1.05 }}
                    >
                      <AnimatePresence mode="wait">
                        {countdown > 0 ? (
                          <motion.span
                            key="countdown"
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            transition={{ duration: 0.2 }}
                            className="font-mono"
                          >
                            {countdown}s
                          </motion.span>
                        ) : (
                          <motion.span
                            key="text"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                          >
                            获取验证码
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  ) : (
                    <button
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-white/40 hover:text-white/60 transition-colors"
                    >
                      <motion.div
                        animate={{ rotate: showPassword ? 180 : 0 }}
                        transition={{ duration: 0.18 }}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </motion.div>
                    </button>
                  )}
                </motion.div>
              </motion.div>
            </AnimatePresence>

            {/* 协议勾选 */}
            <motion.div
              className="flex items-start gap-2 mt-4 mb-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <motion.button
                onClick={() => setAgreed(!agreed)}
                className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center transition-all duration-200 ${
                  agreed
                    ? "bg-[#B39EEB] border-[#B39EEB]"
                    : "border-white/30 hover:border-white/50"
                }`}
                whileTap={{ scale: 0.9 }}
              >
                <AnimatePresence>
                  {agreed && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    >
                      <Check size={10} className="text-white" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
              <span className="text-xs text-white/50 leading-relaxed">
                我已阅读并同意
                <span 
                  className="text-[#B39EEB] cursor-pointer hover:underline"
                  onClick={openUserAgreement}
                >
                  《用户协议》
                </span>
                和
                <span 
                  className="text-[#B39EEB] cursor-pointer hover:underline"
                  onClick={openPrivacyPolicy}
                >
                  《隐私政策》
                </span>
              </span>
            </motion.div>

            {/* 登录按钮 - 根据 animation-spec.md 5.1 按钮点击 + 5.2 悬停效果 */}
            <motion.button
              onClick={handleSubmit}
              disabled={!canSubmit}
              className={`w-full py-3.5 rounded-full text-sm font-bold transition-all duration-200 ${
                canSubmit
                  ? "bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white shadow-[0_8px_32px_rgba(179,158,235,0.4)]"
                  : "bg-white/10 text-white/40 cursor-not-allowed"
              }`}
              whileTap={canSubmit ? { scale: 0.97 } : {}}
              whileHover={canSubmit ? { scale: 1.02, y: -2 } : {}}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              进入星球
            </motion.button>

            {/* 忘记密码 - 仅在密码登录模式显示 */}
            <AnimatePresence>
              {loginMode === "password" && (
                <motion.div
                  className="text-center mt-4"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: DURATION_FAST }}
                >
                  <button 
                    className="text-xs text-white/40 hover:text-white/60 transition-colors"
                    onClick={handleForgotPassword}
                  >
                    忘记密码？
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* 其他登录方式 - 根据 animation-spec.md 4.1 淡入上移 */}
          <motion.div
            className="mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: DURATION_SLOW, delay: 0.6 }}
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-xs text-white/40">其他方式漫游</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            <div className="flex justify-center gap-8">
              {/* 微信登录 */}
              <motion.button
                className="flex flex-col items-center gap-2 group"
                whileHover={{ scale: 1.05, y: -4 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                onClick={() => handleThirdPartyLogin("wechat")}
              >
                <div className="w-12 h-12 rounded-full bg-[#22D59C]/10 border border-[#22D59C]/20 flex items-center justify-center text-[#22D59C] group-hover:bg-[#22D59C]/20 transition-colors duration-200">
                  <WechatIcon />
                </div>
                <span className="text-xs text-white/50">微信</span>
              </motion.button>

              {/* QQ登录 */}
              <motion.button
                className="flex flex-col items-center gap-2 group"
                whileHover={{ scale: 1.05, y: -4 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                onClick={() => handleThirdPartyLogin("qq")}
              >
                <div className="w-12 h-12 rounded-full bg-[#00A4FF]/10 border border-[#00A4FF]/20 flex items-center justify-center text-[#00A4FF] group-hover:bg-[#00A4FF]/20 transition-colors duration-200">
                  <QQIcon />
                </div>
                <span className="text-xs text-white/50">QQ</span>
              </motion.button>

              {/* 微博登录 */}
              <motion.button
                className="flex flex-col items-center gap-2 group"
                whileHover={{ scale: 1.05, y: -4 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9 }}
                onClick={() => handleThirdPartyLogin("weibo")}
              >
                <div className="w-12 h-12 rounded-full bg-[#E6162D]/10 border border-[#E6162D]/20 flex items-center justify-center text-[#E6162D] group-hover:bg-[#E6162D]/20 transition-colors duration-200">
                  <WeiboIcon />
                </div>
                <span className="text-xs text-white/50">微博</span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      </main>

      {/* 协议弹窗 */}
      <AgreementModal
        isOpen={modalOpen}
        onClose={closeModal}
        title={modalTitle}
        content={modalContent}
      />
    </div>
  );
}
