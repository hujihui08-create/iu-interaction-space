import React, { useState, useEffect } from 'react';
import './account-delete-page.css';

interface AccountDeletePageProps {
  onBack?: () => void;
  onSubmit?: (reason: string) => void;
}

const deleteReasons = [
  { id: 'no-longer-use', label: '不再使用该应用' },
  { id: 'privacy-concern', label: '隐私担忧' },
  { id: 'security-issue', label: '安全问题' },
  { id: 'other', label: '其他' },
];

const dataDeletionItems = [
  '个人资料',
  '好友关系',
  '聊天记录',
  '搭搭活动参与记录',
  '社友圈发布内容',
];

export const AccountDeletePage: React.FC<AccountDeletePageProps> = ({
  onBack,
  onSubmit,
}) => {
  const [selectedReason, setSelectedReason] = useState<string>('');
  const [confirmText, setConfirmText] = useState<string>('');
  const [errors, setErrors] = useState<{ reason?: string; confirmText?: string }>({});
  const [isVisible, setIsVisible] = useState(false);
  const [warningVisible, setWarningVisible] = useState(false);

  useEffect(() => {
    // Trigger slide-in animation
    const timer = setTimeout(() => setIsVisible(true), 50);
    // Trigger warning fade-in animation
    const warningTimer = setTimeout(() => setWarningVisible(true), 400);
    return () => {
      clearTimeout(timer);
      clearTimeout(warningTimer);
    };
  }, []);

  const validateForm = (): boolean => {
    const newErrors: { reason?: string; confirmText?: string } = {};

    if (!selectedReason) {
      newErrors.reason = '请选择注销原因';
    }

    if (confirmText !== '确认注销') {
      newErrors.confirmText = '请输入"确认注销"以继续';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onSubmit?.(selectedReason);
    }
  };

  const handleBack = () => {
    onBack?.();
  };

  return (
    <div className={`account-delete-page ${isVisible ? 'slide-in' : ''}`}>
      {/* Header */}
      <div className="account-delete-header">
        <button className="back-button" onClick={handleBack} aria-label="返回">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M15 18L9 12L15 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <h1 className="page-title">账号注销</h1>
        <div className="header-spacer" />
      </div>

      {/* Main Content */}
      <div className="account-delete-content">
        {/* Delete Reason Section */}
        <section className="form-section">
          <h2 className="section-title">注销原因</h2>
          <div className="reason-options">
            {deleteReasons.map((reason) => (
              <label
                key={reason.id}
                className={`reason-option ${selectedReason === reason.id ? 'selected' : ''}`}
              >
                <input
                  type="radio"
                  name="deleteReason"
                  value={reason.id}
                  checked={selectedReason === reason.id}
                  onChange={(e) => {
                    setSelectedReason(e.target.value);
                    setErrors((prev) => ({ ...prev, reason: undefined }));
                  }}
                  className="reason-radio"
                />
                <span className="reason-label">{reason.label}</span>
                <span className="radio-indicator">
                  {selectedReason === reason.id && (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <circle cx="8" cy="8" r="4" fill="currentColor" />
                    </svg>
                  )}
                </span>
              </label>
            ))}
          </div>
          {errors.reason && <span className="error-message">{errors.reason}</span>}
        </section>

        {/* Warning Section */}
        <section className={`warning-section ${warningVisible ? 'fade-in pulse' : ''}`}>
          <div className="warning-header">
            <svg
              className="warning-icon"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 9V13M12 17H12.01M10.615 3.89251L2.39019 18.0983C1.93398 18.8863 1.70588 19.2803 1.73953 19.6017C1.76907 19.8859 1.91677 20.1429 2.14613 20.3088C2.40908 20.5 2.86449 20.5 3.77531 20.5H20.2247C21.1355 20.5 21.5909 20.5 21.8539 20.3088C22.0832 20.1429 22.2309 19.8859 22.2605 19.6017C22.2941 19.2803 22.066 18.8863 21.6098 18.0983L13.385 3.89251C12.9264 3.10215 12.6971 2.70697 12.4063 2.58211C12.1522 2.47354 11.8478 2.47354 11.5937 2.58211C11.3029 2.70697 11.0736 3.10215 10.615 3.89251Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="warning-title">注销后果</span>
          </div>
          <div className="warning-content">
            <p className="cooling-period">
              注销后将有 <strong>15天冷静期</strong>，期间您可以随时取消注销。
            </p>
            <div className="data-deletion-list">
              <p className="deletion-title">以下数据将被永久删除：</p>
              <ul className="deletion-items">
                {dataDeletionItems.map((item, index) => (
                  <li key={index} className="deletion-item">
                    <span className="deletion-bullet">•</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Confirmation Input Section */}
        <section className="form-section">
          <h2 className="section-title">确认注销</h2>
          <p className="confirm-hint">
            请输入 <strong>"确认注销"</strong> 以继续
          </p>
          <input
            type="text"
            value={confirmText}
            onChange={(e) => {
              setConfirmText(e.target.value);
              setErrors((prev) => ({ ...prev, confirmText: undefined }));
            }}
            placeholder="确认注销"
            className={`confirm-input ${errors.confirmText ? 'error' : ''}`}
          />
          {errors.confirmText && <span className="error-message">{errors.confirmText}</span>}
        </section>
      </div>

      {/* Footer */}
      <div className="account-delete-footer">
        <button
          className="delete-account-button"
          onClick={handleSubmit}
          disabled={!selectedReason || confirmText !== '确认注销'}
        >
          注销账号
        </button>
      </div>
    </div>
  );
};

export default AccountDeletePage;
