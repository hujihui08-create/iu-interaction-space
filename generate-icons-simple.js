const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

// 图标尺寸
const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

// SVG 图标内容
const svgContent = `
<svg width="512" height="512" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#B39EEB;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#F1A7C5;stop-opacity:1" />
    </linearGradient>
  </defs>
  
  <!-- 圆角背景 -->
  <rect x="0" y="0" width="512" height="512" rx="100" ry="100" fill="url(#grad)"/>
  
  <!-- IU 字母 -->
  <g>
    <!-- 字母 I -->
    <rect x="190" y="140" width="40" height="232" rx="20" fill="white" opacity="0.95"/>
    
    <!-- 字母 U -->
    <path d="M 280 140 L 280 270 C 280 310 300 330 340 330 C 380 330 400 310 400 270 L 400 140 L 360 140 L 360 270 C 360 290 350 300 340 300 C 330 300 320 290 320 270 L 320 140 Z" fill="white" opacity="0.95"/>
  </g>
  
  <!-- 装饰星星 -->
  <polygon points="120,100 128,116 144,116 132,128 136,144 120,136 104,144 108,128 96,116 112,116" fill="white" opacity="0.4"/>
  <polygon points="400,380 406,392 418,392 410,400 414,412 400,404 386,412 390,400 382,392 394,392" fill="white" opacity="0.4"/>
</svg>
`;

async function generateIcons() {
  console.log('🎨 开始生成 PWA 图标...\n');
  
  const outputDir = './assets/local-images';
  
  // 确保输出目录存在
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  for (const size of sizes) {
    const outputPath = path.join(outputDir, `pwa-icon-${size}.png`);
    
    try {
      // 调整 SVG 大小并转换为 PNG
      const resizedSvg = svgContent
        .replace('width="512"', `width="${size}"`)
        .replace('height="512"', `height="${size}"`);
      
      await sharp(Buffer.from(resizedSvg))
        .resize(size, size)
        .png()
        .toFile(outputPath);
      
      console.log(`✅ 已生成：${size}x${size} - ${outputPath}`);
    } catch (error) {
      console.log(`❌ 生成失败 ${size}x${size}:`, error.message);
    }
  }
  
  console.log('\n✅ PWA 图标生成完成！');
  console.log('\n所有图标已保存到 assets/local-images/ 目录');
  console.log('\n下一步：');
  console.log('1. 在浏览器中打开 http://localhost:8080');
  console.log('2. 按 F12 打开开发者工具');
  console.log('3. 查看 Application > Manifest 确认图标加载');
  console.log('4. 测试添加到主屏幕功能');
}

// 运行生成
generateIcons().catch(console.error);
