"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigation, ROUTES } from "./navigation-context";
import { ChevronLeft, Plus, X, Check, Camera, Upload } from "lucide-react";

const SPRING_STANDARD = { type: "spring" as const, stiffness: 300, damping: 25 };

const categories = [
  { id: "food", label: "美食饮品" },
  { id: "beauty", label: "美妆护肤" },
  { id: "entertainment", label: "休闲娱乐" },
  { id: "life", label: "生活服务" },
  { id: "sports", label: "运动健身" },
  { id: "education", label: "教育培训" },
  { id: "gift", label: "礼品定制" },
  { id: "other", label: "其他" },
];

interface MerchantRegisterProps {
  onBack: () => void;
}

export default function MerchantRegisterPage({ onBack }: MerchantRegisterProps) {
  const { navigate } = useNavigation();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    shopName: "",
    shopLogo: "",
    category: "",
    contactName: "",
    contactPhone: "",
    phoneCode: "",
    businessLicense: [] as string[],
    idCardFront: "",
    idCardBack: "",
    otherCerts: [] as string[],
    agreed: false,
    scrolledToEnd: false,
    paymentMethod: "wechat" as "wechat" | "alipay",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [countdown, setCountdown] = useState(0);
  const [shakeField, setShakeField] = useState<string | null>(null);
  const protocolRef = useRef<HTMLDivElement>(null);

  const shakeAnimation = useCallback((field: string) => {
    setShakeField(field);
    setTimeout(() => setShakeField(null), 600);
  }, []);

  const handleSendCode = () => {
    if (!formData.contactPhone || formData.contactPhone.length !== 11) {
      setErrors(prev => ({ ...prev, contactPhone: "请输入正确的手机号" }));
      shakeField("contactPhone");
      return;
    }
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const validateStep1 = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (formData.shopName.length < 2 || formData.shopName.length > 20) {
      newErrors.shopName = "店铺名称为2-20字";
      shakeField("shopName");
    }
    if (!formData.category) {
      newErrors.category = "请选择经营类目";
    }
    if (!formData.contactName) {
      newErrors.contactName = "请输入联系人姓名";
      shakeField("contactName");
    }
    if (!formData.contactPhone || formData.contactPhone.length !== 11) {
      newErrors.contactPhone = "请输入正确的手机号";
      shakeField("contactPhone");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (formData.businessLicense.length === 0) {
      newErrors.businessLicense = "请上传营业执照";
    }
    if (!formData.idCardFront) {
      newErrors.idCardFront = "请上传身份证正面";
    }
    if (!formData.idCardBack) {
      newErrors.idCardBack = "请上传身份证反面";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    } else if (step === 3 && formData.agreed) {
      setStep(4);
    }
  };

  const handleSubmit = () => {
    navigate(ROUTES.MERCHANT_AUDIT, {
      shopName: formData.shopName,
      category: formData.category,
      contactName: formData.contactName,
      contactPhone: formData.contactPhone,
      auditStatus: "pending",
    });
  };

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollTop + clientHeight >= scrollHeight - 10) {
      setFormData(prev => ({ ...prev, scrolledToEnd: true }));
    }
  };

  return (
    <div className="min-h-screen bg-[#1E1B38] text-white">
      {/* 导航栏 */}
      <div className="flex items-center px-4 py-3 border-b border-white/10">
        <button onClick={onBack} className="p-2 -ml-2">
          <ChevronLeft size={24} className="text-white" />
        </button>
        <h1 className="flex-1 text-center text-lg font-bold">商家入驻</h1>
        <div className="w-10" />
      </div>

      {/* 步骤指示器 */}
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {[
            { num: 1, label: "基本信息" },
            { num: 2, label: "资质上传" },
            { num: 3, label: "协议" },
            { num: 4, label: "保证金" },
          ].map((s, index) => (
            <div key={s.num} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step === s.num
                      ? "bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white"
                      : step > s.num
                      ? "bg-[#22D59C] text-white"
                      : "bg-white/10 text-white/30"
                  }`}
                >
                  {step > s.num ? <Check size={14} /> : s.num}
                </div>
                <span className={`text-[10px] mt-1 ${
                  step === s.num ? "text-white" : step > s.num ? "text-[#22D59C]" : "text-white/30"
                }`}>
                  {s.label}
                </span>
              </div>
              {index < 3 && (
                <div className={`flex-1 h-0.5 mx-2 ${
                  step > s.num ? "bg-[#22D59C]" : "bg-white/10"
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 步骤内容 */}
      <AnimatePresence mode="wait">
        {/* 步骤1：基本信息 */}
        {step === 1 && (
          <motion.div
            key="step1"
            className="px-4 pb-24"
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "-100%", opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          >
            <h2 className="text-sm font-medium text-white/60 mb-4">基本信息</h2>

            {/* 店铺名称 */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">
                店铺名称 <span className="text-[#FF3B30]">(必填)</span>
              </label>
              <motion.div
                className={`p-3 rounded-xl bg-white/5 border ${
                  errors.shopName ? "border-[#FF3B30]" : "border-white/10"
                } ${shakeField === "shopName" ? "animate-pulse" : ""}`}
                animate={shakeField === "shopName" ? { x: [-4, 4, -4, 4, 0] } : undefined}
                transition={{ duration: 0.3 }}
              >
                <input
                  type="text"
                  placeholder="请输入店铺名称(2-20字)"
                  className="w-full bg-transparent text-sm text-white placeholder-white/30 outline-none"
                  value={formData.shopName}
                  onChange={(e) => {
                    setFormData(prev => ({ ...prev, shopName: e.target.value }));
                    if (errors.shopName) setErrors(prev => ({ ...prev, shopName: "" }));
                  }}
                  maxLength={20}
                />
                <div className="text-right text-xs text-white/30 mt-1">{formData.shopName.length}/20</div>
              </motion.div>
              {errors.shopName && <p className="text-xs text-[#FF3B30] mt-1">{errors.shopName}</p>}
            </div>

            {/* 经营类目 */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">
                经营类目 <span className="text-[#FF3B30]">(必填)</span>
              </label>
              <button
                className={`w-full p-3 rounded-xl bg-white/5 border text-left flex items-center justify-between ${
                  errors.category ? "border-[#FF3B30]" : "border-white/10"
                }`}
                onClick={() => {
                  const next = prompt("请输入经营类目 (food/beauty/entertainment/life/sports/education/gift/other)");
                  if (next) {
                    setFormData(prev => ({ ...prev, category: next }));
                    if (errors.category) setErrors(prev => ({ ...prev, category: "" }));
                  }
                }}
              >
                <span className={formData.category ? "text-white" : "text-white/30"}>
                  {formData.category ? categories.find(c => c.id === formData.category)?.label : "请选择经营类目"}
                </span>
                <ChevronLeft size={16} className="text-white/40 rotate-180" />
              </button>
              {errors.category && <p className="text-xs text-[#FF3B30] mt-1">{errors.category}</p>}
            </div>

            {/* 联系人姓名 */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">
                联系人姓名 <span className="text-[#FF3B30]">(必填)</span>
              </label>
              <motion.div
                className={`p-3 rounded-xl bg-white/5 border ${
                  errors.contactName ? "border-[#FF3B30]" : "border-white/10"
                }`}
                animate={shakeField === "contactName" ? { x: [-4, 4, -4, 4, 0] } : undefined}
                transition={{ duration: 0.3 }}
              >
                <input
                  type="text"
                  placeholder="请输入联系人姓名"
                  className="w-full bg-transparent text-sm text-white placeholder-white/30 outline-none"
                  value={formData.contactName}
                  onChange={(e) => {
                    setFormData(prev => ({ ...prev, contactName: e.target.value }));
                    if (errors.contactName) setErrors(prev => ({ ...prev, contactName: "" }));
                  }}
                />
              </motion.div>
              {errors.contactName && <p className="text-xs text-[#FF3B30] mt-1">{errors.contactName}</p>}
            </div>

            {/* 联系电话 */}
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">
                联系电话 <span className="text-[#FF3B30]">(必填)</span>
              </label>
              <motion.div
                className={`p-3 rounded-xl bg-white/5 border ${
                  errors.contactPhone ? "border-[#FF3B30]" : "border-white/10"
                }`}
                animate={shakeField === "contactPhone" ? { x: [-4, 4, -4, 4, 0] } : undefined}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="tel"
                    placeholder="请输入手机号"
                    className="flex-1 bg-transparent text-sm text-white placeholder-white/30 outline-none"
                    value={formData.contactPhone}
                    onChange={(e) => {
                      setFormData(prev => ({ ...prev, contactPhone: e.target.value.replace(/\D/g, "").slice(0, 11) }));
                      if (errors.contactPhone) setErrors(prev => ({ ...prev, contactPhone: "" }));
                    }}
                    maxLength={11}
                  />
                  <button
                    className={`px-3 py-1 rounded-full text-xs ${
                      countdown > 0 ? "bg-white/10 text-white/30" : "bg-[#B39EEB]/20 text-[#B39EEB]"
                    }`}
                    disabled={countdown > 0}
                    onClick={handleSendCode}
                  >
                    {countdown > 0 ? `${countdown}s` : "获取验证码"}
                  </button>
                </div>
              </motion.div>
              {errors.contactPhone && <p className="text-xs text-[#FF3B30] mt-1">{errors.contactPhone}</p>}
            </div>

            <motion.button
              className="fixed bottom-6 left-4 right-4 py-3 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white font-medium"
              whileTap={{ scale: 0.97 }}
              onClick={nextStep}
            >
              下一步
            </motion.button>
          </motion.div>
        )}

        {/* 步骤2：资质上传 */}
        {step === 2 && (
          <motion.div
            key="step2"
            className="px-4 pb-24"
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "-100%", opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          >
            <h2 className="text-sm font-medium text-white/60 mb-4">资质认证</h2>

            {/* 营业执照 */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">
                营业执照 <span className="text-[#FF3B30]">(必填)</span>
              </label>
              <div className="flex gap-3">
                {formData.businessLicense.map((img, idx) => (
                  <div key={idx} className="relative">
                    <div className="w-24 h-24 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl">
                      📄
                    </div>
                    <button
                      className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#FF3B30] flex items-center justify-center"
                      onClick={() => {
                        setFormData(prev => ({
                          ...prev,
                          businessLicense: prev.businessLicense.filter((_, i) => i !== idx),
                        }));
                      }}
                    >
                      <X size={12} className="text-white" />
                    </button>
                  </div>
                ))}
                {formData.businessLicense.length < 2 && (
                  <button
                    className={`w-24 h-24 rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-1 ${
                      errors.businessLicense ? "border-[#FF3B30]" : "border-white/20"
                    }`}
                    onClick={() => {
                      setFormData(prev => ({
                        ...prev,
                        businessLicense: [...prev.businessLicense, "uploaded"],
                      }));
                      if (errors.businessLicense) setErrors(prev => ({ ...prev, businessLicense: "" }));
                    }}
                  >
                    <Plus size={24} className="text-white/40" />
                    <span className="text-xs text-white/40">上传</span>
                  </button>
                )}
              </div>
              <p className="text-xs text-white/30 mt-2">
                示例：请上传清晰的营业执照正本照片，确保文字可辨认
              </p>
              {errors.businessLicense && <p className="text-xs text-[#FF3B30] mt-1">{errors.businessLicense}</p>}
            </div>

            {/* 身份证正面 */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">
                法人身份证正面 <span className="text-[#FF3B30]">(必填)</span>
              </label>
              <button
                className={`w-full h-24 rounded-xl border-2 border-dashed flex items-center justify-center gap-2 ${
                  formData.idCardFront ? "border-[#22D59C] bg-[#22D59C]/5" : errors.idCardFront ? "border-[#FF3B30]" : "border-white/20"
                }`}
                onClick={() => {
                  setFormData(prev => ({ ...prev, idCardFront: "uploaded" }));
                  if (errors.idCardFront) setErrors(prev => ({ ...prev, idCardFront: "" }));
                }}
              >
                {formData.idCardFront ? (
                  <>
                    <Check size={24} className="text-[#22D59C]" />
                    <span className="text-sm text-[#22D59C]">已上传</span>
                  </>
                ) : (
                  <>
                    <Upload size={24} className="text-white/40" />
                    <span className="text-sm text-white/40">点击上传</span>
                  </>
                )}
              </button>
              {errors.idCardFront && <p className="text-xs text-[#FF3B30] mt-1">{errors.idCardFront}</p>}
            </div>

            {/* 身份证反面 */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">
                法人身份证反面 <span className="text-[#FF3B30]">(必填)</span>
              </label>
              <button
                className={`w-full h-24 rounded-xl border-2 border-dashed flex items-center justify-center gap-2 ${
                  formData.idCardBack ? "border-[#22D59C] bg-[#22D59C]/5" : errors.idCardBack ? "border-[#FF3B30]" : "border-white/20"
                }`}
                onClick={() => {
                  setFormData(prev => ({ ...prev, idCardBack: "uploaded" }));
                  if (errors.idCardBack) setErrors(prev => ({ ...prev, idCardBack: "" }));
                }}
              >
                {formData.idCardBack ? (
                  <>
                    <Check size={24} className="text-[#22D59C]" />
                    <span className="text-sm text-[#22D59C]">已上传</span>
                  </>
                ) : (
                  <>
                    <Upload size={24} className="text-white/40" />
                    <span className="text-sm text-white/40">点击上传</span>
                  </>
                )}
              </button>
              {errors.idCardBack && <p className="text-xs text-[#FF3B30] mt-1">{errors.idCardBack}</p>}
            </div>

            {/* 其他资质证明（选填） */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">
                其他资质证明 <span className="text-white/30">(选填)</span>
              </label>
              <div className="flex gap-3 flex-wrap">
                {formData.otherCerts.map((img, idx) => (
                  <div key={idx} className="relative">
                    <div className="w-20 h-20 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-2xl">
                      📋
                    </div>
                    <button
                      className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#FF3B30] flex items-center justify-center"
                      onClick={() => {
                        setFormData(prev => ({
                          ...prev,
                          otherCerts: prev.otherCerts.filter((_, i) => i !== idx),
                        }));
                      }}
                    >
                      <X size={12} className="text-white" />
                    </button>
                  </div>
                ))}
                {formData.otherCerts.length < 3 && (
                  <button
                    className="w-20 h-20 rounded-xl border-2 border-dashed border-white/20 flex flex-col items-center justify-center gap-1"
                    onClick={() => {
                      setFormData(prev => ({
                        ...prev,
                        otherCerts: [...prev.otherCerts, "uploaded"],
                      }));
                    }}
                  >
                    <Plus size={20} className="text-white/40" />
                    <span className="text-[10px] text-white/40">上传</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex gap-3 fixed bottom-6 left-4 right-4">
              <motion.button
                className="flex-1 py-3 rounded-full bg-white/10 text-white font-medium"
                whileTap={{ scale: 0.97 }}
                onClick={() => setStep(1)}
              >
                上一步
              </motion.button>
              <motion.button
                className="flex-1 py-3 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white font-medium"
                whileTap={{ scale: 0.97 }}
                onClick={nextStep}
              >
                下一步
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* 步骤3：入驻协议 */}
        {step === 3 && (
          <motion.div
            key="step3"
            className="px-4 pb-24"
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "-100%", opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          >
            <h2 className="text-sm font-medium text-white/60 mb-4">入驻协议</h2>

            <div
              ref={protocolRef}
              className="h-96 overflow-y-auto p-4 rounded-xl bg-white/5 border border-white/10 mb-4 text-sm text-white/70 leading-relaxed"
              onScroll={handleScroll}
            >
              <h3 className="text-base font-bold text-white mb-4">《平台商家入驻协议》</h3>
              <p className="mb-4">第一章 总则</p>
              <p className="mb-2">1.1 本协议是商家与平台之间就商家入驻平台经营所订立的协议。</p>
              <p className="mb-2">1.2 商家应遵守国家法律法规及平台规则。</p>
              <p className="mb-4">第二章 商家权利与义务</p>
              <p className="mb-2">2.1 商家有权在平台发布商品、处理订单、获得收益。</p>
              <p className="mb-2">2.2 商家应保证商品质量，遵守平台规则，不得发布违规商品。</p>
              <p className="mb-4">第三章 保证金制度</p>
              <p className="mb-2">3.1 商家需缴纳保证金，最低金额为100元。</p>
              <p className="mb-2">3.2 保证金用于消费者退款保障和违规处罚。</p>
              <p className="mb-2">3.3 商家主动退出平台时，无未处理纠纷可全额退还保证金。</p>
              <p className="mb-4">第四章 商品管理</p>
              <p className="mb-2">4.1 商家发布的商品需经平台审核通过后方可上架。</p>
              <p className="mb-2">4.2 商品下架后立即从礼物列表中移除。</p>
              <p className="mb-4">第五章 结算机制</p>
              <p className="mb-2">5.1 结算周期为T+7（订单完成后第7个自然日结算）。</p>
              <p className="mb-2">5.2 平台手续费为订单实付金额的5%。</p>
              <p className="mb-4">第六章 违约责任</p>
              <p className="mb-2">6.1 商家违反本协议，平台有权扣除保证金或终止合作。</p>
              <p className="mb-2">6.2 商家应对其发布的商品信息真实性负责。</p>
              <div className="h-20" />
            </div>

            <div className="flex items-start gap-2 p-3 rounded-xl bg-white/5 border border-white/10 mb-4">
              <button
                className="mt-0.5 w-5 h-5 rounded border-2 border-white/30 flex items-center justify-center flex-shrink-0"
                onClick={() => {
                  if (!formData.scrolledToEnd) return;
                  setFormData(prev => ({ ...prev, agreed: !prev.agreed }));
                }}
                style={{
                  borderColor: formData.agreed ? "#B39EEB" : "rgba(255,255,255,0.3)",
                  backgroundColor: formData.agreed ? "#B39EEB" : "transparent",
                }}
              >
                {formData.agreed && <Check size={14} className="text-white" />}
              </button>
              <div>
                <p className="text-sm text-white/70">
                  我已阅读并同意
                  <button className="text-[#B39EEB]">《平台商家入驻协议》</button>
                  和
                  <button className="text-[#B39EEB]">《平台保证金管理规则》</button>
                </p>
                {!formData.scrolledToEnd && (
                  <p className="text-xs text-[#FF9500] mt-1">请阅读完整协议</p>
                )}
              </div>
            </div>

            <div className="flex gap-3 fixed bottom-6 left-4 right-4">
              <motion.button
                className="flex-1 py-3 rounded-full bg-white/10 text-white font-medium"
                whileTap={{ scale: 0.97 }}
                onClick={() => setStep(2)}
              >
                上一步
              </motion.button>
              <motion.button
                className={`flex-1 py-3 rounded-full font-medium ${
                  formData.agreed ? "bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white" : "bg-white/10 text-white/30"
                }`}
                disabled={!formData.agreed}
                whileTap={formData.agreed ? { scale: 0.97 } : undefined}
                onClick={nextStep}
              >
                下一步
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* 步骤4：保证金缴纳 */}
        {step === 4 && (
          <motion.div
            key="step4"
            className="px-4 pb-24"
            initial={{ x: "100%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "-100%", opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
          >
            <h2 className="text-sm font-medium text-white/60 mb-4">保证金缴纳</h2>

            <div className="p-6 rounded-2xl bg-gradient-to-br from-[#B39EEB]/10 to-[#F1A7C5]/10 border border-[#B39EEB]/20 text-center mb-6">
              <p className="text-sm text-white/50 mb-2">应缴保证金金额</p>
              <p className="text-4xl font-bold text-[#B39EEB] mb-2">¥100.00</p>
              <p className="text-xs text-white/40">(最低保证金)</p>
            </div>

            {/* 支付方式 */}
            <h3 className="text-sm font-medium text-white/60 mb-3">选择支付方式</h3>
            <div className="space-y-3 mb-6">
              <button
                className={`w-full p-4 rounded-xl border text-left ${
                  formData.paymentMethod === "wechat"
                    ? "border-[#22D59C] bg-[#22D59C]/5"
                    : "border-white/10 bg-white/5"
                }`}
                onClick={() => setFormData(prev => ({ ...prev, paymentMethod: "wechat" }))}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    formData.paymentMethod === "wechat" ? "border-[#22D59C]" : "border-white/30"
                  }`}>
                    {formData.paymentMethod === "wechat" && <div className="w-2.5 h-2.5 rounded-full bg-[#22D59C]" />}
                  </div>
                  <div>
                    <div className="text-sm font-medium">微信支付</div>
                    <div className="text-xs text-white/40">推荐使用，即时到账</div>
                  </div>
                </div>
              </button>
              <button
                className={`w-full p-4 rounded-xl border text-left ${
                  formData.paymentMethod === "alipay"
                    ? "border-[#1677FF] bg-[#1677FF]/5"
                    : "border-white/10 bg-white/5"
                }`}
                onClick={() => setFormData(prev => ({ ...prev, paymentMethod: "alipay" }))}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    formData.paymentMethod === "alipay" ? "border-[#1677FF]" : "border-white/30"
                  }`}>
                    {formData.paymentMethod === "alipay" && <div className="w-2.5 h-2.5 rounded-full bg-[#1677FF]" />}
                  </div>
                  <div>
                    <div className="text-sm font-medium">支付宝</div>
                    <div className="text-xs text-white/40">支持花呗分期</div>
                  </div>
                </div>
              </button>
            </div>

            {/* 保证金说明 */}
            <div className="p-4 rounded-xl bg-[#FF9500]/10 border border-[#FF9500]/20 mb-6">
              <h4 className="text-sm font-medium text-[#FF9500] mb-2">保证金说明</h4>
              <ul className="text-xs text-white/50 space-y-1">
                <li>· 用于消费者退款保障</li>
                <li>· 退出平台时无纠纷可全额退还</li>
                <li>· 余额不足时需及时补缴</li>
              </ul>
            </div>

            <div className="flex gap-3 fixed bottom-6 left-4 right-4">
              <motion.button
                className="flex-1 py-3 rounded-full bg-white/10 text-white font-medium"
                whileTap={{ scale: 0.97 }}
                onClick={() => setStep(3)}
              >
                上一步
              </motion.button>
              <motion.button
                className="flex-1 py-3 rounded-full bg-gradient-to-r from-[#B39EEB] to-[#F1A7C5] text-white font-medium"
                whileTap={{ scale: 0.97 }}
                onClick={handleSubmit}
              >
                立即缴纳
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}