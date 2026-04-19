# 长按录音Bug修复计划

## 发现的Bug

### Bug 1: 定时器未正确清理导致内存泄漏
**问题**: `startRecording` 中调用的 `stopRecording` 在定时器设置之前就存在，但 `stopRecording` 依赖的 `recordingTimerRef` 和 `volumeIntervalRef` 在 `startRecording` 开始时才被设置。

**代码位置**: 第472-480行
```typescript
recordingTimerRef.current = setInterval(() => {
  setRecordingTime((prev) => {
    if (prev >= 60) {
      stopRecording(); // 这里调用时，定时器可能还没返回
      return prev;
    }
    return prev + 1;
  });
}, 1000);
```

### Bug 2: 重复启动录音的问题
**问题**: 如果用户快速多次点击/触摸麦克风按钮，`startRecording` 会被多次调用，导致：
- 多个定时器同时运行
- 语音识别多次启动报错
- 状态混乱

### Bug 3: 触摸事件和鼠标事件冲突
**问题**: 同时绑定了 `onMouseDown/onMouseUp` 和 `onTouchStart/onTouchEnd`，在移动设备上可能导致：
- 事件被触发两次
- 录音状态异常

### Bug 4: 组件卸载时定时器未清理
**问题**: 虽然useEffect返回了清理函数，但如果录音正在进行时组件卸载，可能清理不彻底。

## 修复方案

### 修复1: 添加录音状态检查
在 `startRecording` 开始处检查是否已经在录音，防止重复启动。

### 修复2: 改进定时器管理
- 在设置新定时器前确保清理旧定时器
- 使用 `useRef` 追踪录音状态

### 修复3: 统一事件处理
创建一个统一的事件处理函数，区分鼠标和触摸事件，防止重复触发。

### 修复4: 添加错误边界
为语音识别添加更完善的错误处理。

## 具体实现步骤

### Step 1: 添加录音状态Ref
```typescript
const isRecordingRef = useRef(false);
```

### Step 2: 修改 startRecording
```typescript
const startRecording = useCallback(() => {
  // 防止重复启动
  if (isRecordingRef.current) return;
  isRecordingRef.current = true;
  
  // 清理可能存在的旧定时器
  if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
  if (volumeIntervalRef.current) clearInterval(volumeIntervalRef.current);
  
  setIsRecording(true);
  setRecordingTime(0);
  setRecognizedText("");
  
  // ... rest of the code
}, []);
```

### Step 3: 修改 stopRecording
```typescript
const stopRecording = useCallback(() => {
  if (!isRecordingRef.current) return;
  isRecordingRef.current = false;
  
  setIsRecording(false);
  setVolume(0);
  
  // 清理定时器
  if (recordingTimerRef.current) {
    clearInterval(recordingTimerRef.current);
    recordingTimerRef.current = null;
  }
  if (volumeIntervalRef.current) {
    clearInterval(volumeIntervalRef.current);
    volumeIntervalRef.current = null;
  }
  
  // ... rest of the code
}, [recognizedText]);
```

### Step 4: 统一事件处理
```typescript
// 防止同时触发鼠标和触摸事件
const handleStart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
  e.preventDefault();
  startRecording();
}, [startRecording]);

const handleEnd = useCallback((e: React.MouseEvent | React.TouchEvent) => {
  e.preventDefault();
  stopRecording();
}, [stopRecording]);
```

然后在按钮上使用：
```typescript
onMouseDown={handleStart}
onMouseUp={handleEnd}
onMouseLeave={handleEnd}  // 添加鼠标离开事件
onTouchStart={handleStart}
onTouchEnd={handleEnd}
```

### Step 5: 改进语音识别错误处理
```typescript
recognitionRef.current.onerror = (event: any) => {
  console.error("语音识别错误:", event.error);
  // 自动停止录音
  if (isRecordingRef.current) {
    stopRecording();
  }
};
```

## 测试验证

修复后需要验证：
- [ ] 长按录音正常启动和停止
- [ ] 快速点击不会导致重复录音
- [ ] 60秒自动停止功能正常
- [ ] 移动端触摸操作正常
- [ ] 组件卸载时无内存泄漏警告
