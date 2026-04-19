# Tasks - 个人中心模块 (M10)

## 阶段一：核心页面（高优先级）

- [x] Task 1: **创建他人个人资料页 (other-user-profile-preview.html)** [高优先级 - 全局统一页面]
  - [x] SubTask 1.1: 实现顶部区域（对方背景图+返回按钮+更多操作"... "按钮）
  - [x] SubTask 1.2: 实现用户信息区（头像+昵称+年龄性别+在线状态●/○+简介+兴趣标签最多5个）
  - [x] SubTask 1.3: 实现迹遇展示区（标题"TA的迹遇"+最近3条打卡动态+查看更多>）
  - [x] SubTask 1.4: 实现社友圈展示区（标题"TA的动态"+最近3条动态+查看更多>）
  - [x] SubTask 1.5: 实现底部操作区（陌生人:传纸条+送礼物 / 已关注:已关注标签+传纸条+送礼物 / 好友:发消息+送礼物 / 自己:不显示）
  - [x] SubTask 1.6: 实现页面从右侧滑入350ms动画
  - [x] SubTask 1.7: 支持距离信息显示字段（M03身边人特有）

- [x] Task 2: 创建个人主页 (personal-center-preview.html)
  - [x] SubTask 2.1: 实现顶部展示区（背景图+头像可点击大图/长按更换+昵称+简介+兴趣标签横向滚动）
  - [x] SubTask 2.2: 实现右上角SOS快捷图标🚨（1次点击直达报警页）
  - [x] SubTask 2.3: 实现功能入口列表：设置/好友/关注/访客(谁看过我)/收赠记录/充值/报警(SOS)/客服/地址管理/消息记录
  - [x] SubTask 2.4: 配置所有入口的页面跳转链接

## 阶段二：个人信息与设置

- [x] Task 3: 创建个人资料编辑页 (profile-edit-preview.html)
  - [x] SubTask 3.1: 实现固定顶部（返回+标题+保存）+头像区域（80px居中+更换按钮）
  - [x] SubTask 3.2: 实现基本信息卡片（昵称必填2-20字符/性别/生日滚轮/星座自动计算+12星座选择/血型/城市省市区三级联动）
  - [x] SubTask 3.3: 实现个人简介卡片（多行文本200字限制+实时字数统计）
  - [x] SubTask 3.4: 实现兴趣标签卡片（最多10个/预设选择+自定义2-8字符/删除缩小动画200ms）
  - [x] SubTask 3.5: 实现表单验证（昵称必填/字数限制）+未保存修改确认弹窗

- [x] Task 4: 创建设置页 (settings-preview.html)
  - [x] SubTask 4.1: 实现账号与安全卡片（修改密码/设备管理/异常提醒开关/账号注销二次确认）
  - [x] SubTask 4.2: 实现隐私设置卡片（在线状态可见开关/访客记录权限[所有人|关注的人|关闭]/距离显示开关→影响M03）
  - [x] SubTask 4.3: 实现通知设置卡片（消息推送开关/活动提醒开关，滑动动画200ms）
  - [x] SubTask 4.4: 实现通用设置卡片（语言切换/字体大小[小中大]/清除缓存显示MB）
  - [x] SubTask 4.5: 实现退出登录红色按钮+二次确认弹窗

## 阶段三：社交关系管理

- [x] Task 5: 创建好友列表页 (friend-list-preview.html)
  - [x] SubTask 5.1: 实现搜索框（实时过滤）+添加好友按钮
  - [x] SubTask 5.2: 实现按字母分组好友列表(A-Z+#) + 右侧字母索引条
  - [x] SubTask 5.3: 实现字母索引触摸反馈（放大气泡+平滑滚动定位）
  - [x] SubTask 5.4: 实现搜索框联动（获得焦点隐藏索引条/失去焦点恢复）
  - [x] SubTask 5.5: 实现左滑删除（>60pt触发红色按钮+确认弹窗）
  - [x] SubTask 5.6: 点击好友跳转他人个人资料页

- [x] Task 6: 创建关注列表页 (follow-list-preview.html)
  - [x] SubTask 6.1: 实现"我的关注"/"我的粉丝"双Tab（数量角标+下划线滑动200ms）
  - [x] SubTask 6.2: 实现用户列表（头像+昵称+简介+[已关注]/[+关注]按钮）
  - [x] SubTask 6.3: 实现关注/取关操作（达上限500人置灰提示）
  - [x] SubTask 6.4: 点击头像跳转他人个人资料页

- [x] Task 7: 创建访客记录页 (visitor-record-preview.html)
  - [x] SubTask 7.1: 实现"谁看过我"/"我看过谁"双Tab（下划线滑动200ms+列表溶解300ms）
  - [x] SubTask 7.2: 实现"谁看过我"按时间分组（今天/昨天/更早），保留30天
  - [x] SubTask 7.3: 实现回访功能（点击→变灰"已回访"→跳转对方主页）
  - [x] SubTask 7.4: 实现分页加载（每页20条）+底部常驻提示"仅展示近30天访客记录"
  - [x] SubTask 7.5: 实现空状态设计（两个Tab不同插图和文案）

## 阶段四：消费与安全

- [x] Task 8: 创建充值页面 (recharge-preview.html) [M07/M11依赖]
  - [x] SubTask 8.1: 实现当前积分余额大字号居中展示 + 运营活动Banner位
  - [x] SubTask 8.2: 实现充值档位宫格2x3（¥6/30[推荐]/68[热门]/128/328/648对应60-6480积分）
  - [x] SubTask 8.3: 实现自定义金额输入框（正整数1-9999元，单日上限5000元）
  - [x] SubTask 8.4: 实现支付方式平台差异（iOS仅Apple Pay+安全提示 / Android微信+支付宝）
  - [x] SubTask 8.5: 实现充值成功撒花粒子动画2秒 + 积分实时更新 + toast提示
  - [x] SubTask 8.6: 实现底部安全提示文案

- [x] Task 9: 创建一键报警页 (sos-preview.html)
  - [x] SubTask 9.1: 实现全屏红色警告界面布局
  - [x] SubTask 9.2: 实现SOS长按进度环（0°→360°填充3秒，浅红→深红渐变）
  - [x] SubTask 9.3: 实现倒计时"3...2...1..." + 震动反馈模拟
  - [x] SubTask 9.4: 实现二次确认弹窗 + 短按/松手归零逻辑
  - [x] SubTask 9.5: 实现紧急联系人信息展示（上方汇总+底部详细列表）
  - [x] SubTask 9.6: 实现首次使用引导弹窗（未设置联系人时弹出）

- [x] Task 10: 创建紧急联系人管理页 (emergency-contact-preview.html)
  - [x] SubTask 10.1: 实现联系人列表（姓名/手机号脱敏/关系/排序序号）
  - [x] SubTask 10.2: 实现添加/编辑表单（姓名/手机号+短信验证码60s倒计时/关系选择）
  - [x] SubTask 10.3: 实现左滑删除（至少保留1位时不可删除）
  - [x] SubTask 10.4: 实现拖拽排序（长按0.3秒浮起+蓝色横线指示器+完成后toast）
  - [x] SubTask 10.5: 实现数量限制（最多3位，达上限置灰提示）

## 阶段五：辅助功能

- [x] Task 11: 创建收赠记录页 (gift-record-preview.html) [M11关联]
  - [x] SubTask 11.1: 实现"收到的礼物"/"送出的礼物"Tab（数量角标+下划线滑动200ms）
  - [x] SubTask 11.2: 实现礼物记录列表（48x48px缩略图圆角8px+名称+赠送者+时间）
  - [x] SubTask 11.3: 实现虚拟[紫色]/现实[绿色]礼物标签区分+物流状态
  - [x] SubTask 11.4: 实现礼物缩略图点击→详情弹窗（大图+名称+积分价值+赠送者+时间）
  - [x] SubTask 11.5: 实现分页加载（每页20条）+空状态设计

- [x] Task 12: 创建在线客服页 (customer-service-preview.html)
  - [x] SubTask 12.1: 实现"AI客服"/"人工客服"Tab切换
  - [x] SubTask 12.2: 实现AI客服对话界面（打字机效果每字30ms+快捷问题标签）
  - [x] SubTask 12.3: 实现人工客服界面（排队提示+服务时间9:00-22:00）
  - [x] SubTask 12.4: 实现底部输入框+发送按钮+[+]图片按钮

- [x] Task 13: 创建收货地址管理页 (address-manage-preview.html) [M11支持]
  - [x] SubTask 13.1: 实现地址列表（收件人/电话脱敏/省市区详细地址/邮编/[默认]橙色置顶标签）
  - [x] SubTask 13.2: 实现新增/编辑表单（所有字段+省市区三级联动+设为默认开关）
  - [x] SubTask 13.3: 实现左滑删除（200ms露出红色按钮+确认弹窗）
  - [x] SubTask 13.4: 实现数量限制（最多20个，达上限提示）

## 阶段六：集成与展示

- [x] Task 14: 更新 index.html 添加个人中心模块
  - [x] SubTask 14.1: 新增"👤 个人中心模块(M10)"section
  - [x] SubTask 14.2: 添加所有13个子页面链接卡片
  - [x] SubTask 14.3: 在已实现功能列表中添加个人中心模块条目
  - [x] SubTask 14.4: 配置跨模块跳转链接（M03/M04/M05/M06等→他人个人资料页；个人中心↔消息中心/社友圈/社交空间）

## 阶段七：全局统一跳转链接

- [x] Task 15: 替换所有旧的个人资料页链接为统一他人资料页
  - [x] SubTask 15.1: 替换 nearby-result-preview.html 中的 third-party-profile-preview.html → other-user-profile-preview.html
  - [x] SubTask 15.2: 替换 encounter-feed-preview.html 中的 encounter-user-profile-preview.html → other-user-profile-preview.html
  - [x] SubTask 15.3: 替换 encounter-preview.html 中的 encounter-user-profile-preview.html → other-user-profile-preview.html
  - [x] SubTask 15.4: 替换 nearby-result-page.tsx 中的 third-party-profile-preview.html → other-user-profile-preview.html
  - [x] SubTask 15.5: 更新 index.html 中的链接

- [x] Task 16: 创建传纸条页 (note-paper-preview.html)
  - [x] SubTask 16.1: 实现书写纸张风格输入区（带横线）
  - [x] SubTask 16.2: 实现预设消息快捷选择
  - [x] SubTask 16.3: 实现返回来源页面功能（history.back()）
  - [x] SubTask 16.4: 实现发送后"纸条已发送"动画

# Task Dependencies
- [Task 9] depends on [Task 10] （一键报警依赖紧急联系人管理）
- [Task 14] depends on [Task 1] to [Task 13] （index集成依赖所有页面完成）
