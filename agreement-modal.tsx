import React, { useState, useEffect } from 'react';

interface AgreementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAgree: () => void;
}

const AgreementModal: React.FC<AgreementModalProps> = ({ isOpen, onClose, onAgree }) => {
  const [userAgreementChecked, setUserAgreementChecked] = useState(false);
  const [privacyPolicyChecked, setPrivacyPolicyChecked] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const canAgree = userAgreementChecked && privacyPolicyChecked;

  useEffect(() => {
    if (isOpen) {
      // 延迟显示，触发过渡动画
      const timer = setTimeout(() => setIsVisible(true), 10);
      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      // 禁止背景滚动
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleDisagree = () => {
    setIsVisible(false);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  const handleAgree = () => {
    if (canAgree) {
      setIsVisible(false);
      setTimeout(() => {
        onAgree();
      }, 300);
    }
  };

  const showUserAgreement = () => {
    alert('《用户协议》\n\n本用户协议是您与我们之间关于使用本服务所订立的协议。请您仔细阅读并充分理解本协议的全部内容，特别是免除或者限制责任的条款、法律适用和争议解决条款。\n\n1. 服务条款的确认和接纳\n\n1.1 我们提供的各项服务的所有权和运作权归我们所有。用户同意所有注册协议条款并完成注册程序，才能成为我们的正式用户。\n\n1.2 用户确认：本协议条款是处理双方权利义务的契约，始终有效，法律另有强制性规定或双方另有特别约定的，依其规定。\n\n2. 服务简介\n\n2.1 我们运用自己的操作系统通过国际互联网络为用户提供各项服务。用户必须自行配备上网的所需设备，并承担个人上网所支付的与此服务有关的电话费用、网络费用。\n\n2.2 考虑到我们产品服务的重要性，用户同意提供及时、详尽及准确的个人资料。\n\n3. 用户隐私制度\n\n3.1 尊重用户个人隐私是我们的一项基本政策。所以，我们一定不会公开、编辑或透露用户的注册资料及保存在我们各项服务中的非公开内容。\n\n4. 用户的帐号、密码和安全性\n\n4.1 您一旦注册成功成为用户，您将得到一个密码和帐号。如果您未保管好自己的帐号和密码而对您、我们或第三方造成的损害，您将负全部责任。\n\n5. 有限责任\n\n5.1 我们对直接、间接、偶然、特殊及继起的损害不负责任，这些损害来自：不正当使用产品服务，在网上购买商品或类似服务，在网上进行交易，非法使用服务或用户传送的信息有所变动。');
  };

  const showPrivacyPolicy = () => {
    alert('《隐私政策》\n\n我们非常重视您的隐私保护，在您使用我们的服务时，我们可能会收集和使用您的相关信息。我们希望通过本隐私政策向您说明我们在您使用我们的服务时如何收集、使用、保存、共享和转让这些信息。\n\n1. 信息的收集\n\n1.1 您向我们提供的信息\n当您注册我们的账户及您在使用我们的相关服务时填写或提交的信息，包括但不限于您的姓名、性别、出生年月日、身份证号码、电话号码、电子邮箱、地址及相关附加信息。\n\n1.2 在您使用服务过程中收集的信息\n为了提供并优化您需要的服务，我们可能会收集关于您使用服务的相关信息，这类信息包括：\n- 设备信息：我们会根据您在软件安装及使用中授予的具体权限，接收并记录您所使用的设备相关信息。\n- 日志信息：当您使用我们的服务时，我们可能会自动收集您对我们服务的详细使用情况，作为有关网络日志保存。\n\n2. 信息的使用\n\n2.1 向您提供服务。\n\n2.2 在我们提供服务时，用于身份验证、安全防范、诈骗监测、存档和备份用途，确保我们向您提供的产品和服务的安全性。\n\n2.3 让您参与有关我们产品和服务的调查。\n\n3. 信息的共享\n\n3.1 我们不会与其他任何公司、组织和个人分享您的个人信息，但以下情形除外：\n- 事先获得您的明确同意或授权；\n- 根据适用的法律法规、法律程序的要求、强制性的行政或司法要求所必须的情况进行提供；\n- 在法律要求或允许的范围内，为了保护我们、其他用户或社会公众的利益、财产或安全免遭损害而有必要提供。\n\n4. 信息的保护\n\n4.1 我们已使用符合业界标准的安全防护措施保护您提供的个人信息，防止数据遭到未经授权的访问、公开披露、使用、修改、损坏或丢失。\n\n5. 未成年人保护\n\n5.1 我们非常重视对未成年人个人信息的保护。若您是18周岁以下的未成年人，在使用我们的服务前，应事先取得您家长或法定监护人的书面同意。');
  };

  if (!isOpen) return null;

  return (
    <div className="agreement-modal-overlay" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'center',
      zIndex: 1000,
      opacity: isVisible ? 1 : 0,
      transition: 'opacity 200ms ease-out',
    }}>
      <div className="agreement-modal-content" style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px 16px 0 0',
        width: '100%',
        maxWidth: '500px',
        maxHeight: '80vh',
        display: 'flex',
        flexDirection: 'column',
        transform: isVisible ? 'translateY(0)' : 'translateY(100%)',
        transition: 'transform 300ms ease-out',
        boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.1)',
      }}>
        {/* 标题 */}
        <div style={{
          padding: '20px 24px 16px',
          borderBottom: '1px solid #f0f0f0',
        }}>
          <h2 style={{
            margin: 0,
            fontSize: '18px',
            fontWeight: 600,
            color: '#1a1a1a',
            textAlign: 'center',
          }}>
            用户协议与隐私政策
          </h2>
        </div>

        {/* 协议内容滚动区域 */}
        <div style={{
          padding: '16px 24px',
          overflowY: 'auto',
          flex: 1,
          maxHeight: '300px',
        }}>
          <div style={{
            fontSize: '14px',
            lineHeight: '1.8',
            color: '#666666',
          }}>
            <p style={{ margin: '0 0 12px 0' }}>
              欢迎使用我们的服务！在使用前，请您仔细阅读以下协议内容：
            </p>
            <p style={{ margin: '0 0 12px 0' }}>
              <strong>《用户协议》</strong>是您与我们之间关于使用本服务所订立的协议。请您仔细阅读并充分理解本协议的全部内容，特别是免除或者限制责任的条款。本协议条款是处理双方权利义务的契约，始终有效。
            </p>
            <p style={{ margin: '0 0 12px 0' }}>
              <strong>《隐私政策》</strong>说明我们在您使用我们的服务时如何收集、使用、保存、共享和转让您的相关信息。我们非常重视您的隐私保护，已使用符合业界标准的安全防护措施保护您提供的个人信息。
            </p>
            <p style={{ margin: 0 }}>
              请您务必审慎阅读、充分理解各条款内容，特别是免除或者限制责任的条款、法律适用和争议解决条款。如您不同意本协议或隐私政策中的任何条款，您应立即停止使用我们的服务。
            </p>
          </div>
        </div>

        {/* 勾选区域 */}
        <div style={{
          padding: '16px 24px',
          borderTop: '1px solid #f0f0f0',
        }}>
          {/* 用户协议勾选框 */}
          <label style={{
            display: 'flex',
            alignItems: 'flex-start',
            marginBottom: '12px',
            cursor: 'pointer',
          }}>
            <input
              type="checkbox"
              checked={userAgreementChecked}
              onChange={(e) => setUserAgreementChecked(e.target.checked)}
              style={{
                width: '18px',
                height: '18px',
                marginTop: '2px',
                marginRight: '8px',
                cursor: 'pointer',
                accentColor: '#1890ff',
              }}
            />
            <span style={{
              fontSize: '14px',
              color: '#333333',
              lineHeight: '1.5',
            }}>
              我已阅读并同意
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  showUserAgreement();
                }}
                style={{
                  color: '#1890ff',
                  textDecoration: 'none',
                  marginLeft: '4px',
                }}
              >
                《用户协议》
              </a>
            </span>
          </label>

          {/* 隐私政策勾选框 */}
          <label style={{
            display: 'flex',
            alignItems: 'flex-start',
            cursor: 'pointer',
          }}>
            <input
              type="checkbox"
              checked={privacyPolicyChecked}
              onChange={(e) => setPrivacyPolicyChecked(e.target.checked)}
              style={{
                width: '18px',
                height: '18px',
                marginTop: '2px',
                marginRight: '8px',
                cursor: 'pointer',
                accentColor: '#1890ff',
              }}
            />
            <span style={{
              fontSize: '14px',
              color: '#333333',
              lineHeight: '1.5',
            }}>
              我已阅读并同意
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  showPrivacyPolicy();
                }}
                style={{
                  color: '#1890ff',
                  textDecoration: 'none',
                  marginLeft: '4px',
                }}
              >
                《隐私政策》
              </a>
            </span>
          </label>
        </div>

        {/* 按钮区域 */}
        <div style={{
          padding: '16px 24px 24px',
          display: 'flex',
          gap: '12px',
        }}>
          {/* 不同意按钮 */}
          <button
            onClick={handleDisagree}
            style={{
              flex: 1,
              padding: '12px 24px',
              border: '1px solid #d9d9d9',
              borderRadius: '8px',
              backgroundColor: '#ffffff',
              color: '#666666',
              fontSize: '15px',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 200ms ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#1890ff';
              e.currentTarget.style.color = '#1890ff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#d9d9d9';
              e.currentTarget.style.color = '#666666';
            }}
          >
            不同意
          </button>

          {/* 同意并继续按钮 */}
          <button
            onClick={handleAgree}
            disabled={!canAgree}
            style={{
              flex: 1,
              padding: '12px 24px',
              border: 'none',
              borderRadius: '8px',
              background: canAgree
                ? 'linear-gradient(135deg, #1890ff 0%, #096dd9 100%)'
                : 'linear-gradient(135deg, #d9d9d9 0%, #bfbfbf 100%)',
              color: '#ffffff',
              fontSize: '15px',
              fontWeight: 500,
              cursor: canAgree ? 'pointer' : 'not-allowed',
              transition: 'all 200ms ease',
              boxShadow: canAgree ? '0 2px 8px rgba(24, 144, 255, 0.3)' : 'none',
            }}
          >
            同意并继续
          </button>
        </div>
      </div>
    </div>
  );
};

export default AgreementModal;
