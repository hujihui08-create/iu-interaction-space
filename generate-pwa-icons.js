const fs = require('fs');
const path = require('path');

// 检查是否安装了 sharp
let sharp;
try {
  sharp = require('sharp');
} catch (e) {
  console.log('❌ 未安装 sharp，请先运行：npm install sharp');
  console.log('\n或者使用在线工具生成图标：https://realfavicongenerator.net/');
  process.exit(1);
}

// 图标尺寸
const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

// 源图标（需要一个 512x512 的基础图标）
const sourceIcon = './assets/local-images/pwa-icon-512-source.png';

// 检查源图标是否存在
if (!fs.existsSync(sourceIcon)) {
  console.log('❌ 未找到源图标文件：', sourceIcon);
  console.log('\n请先准备一个 512x512 的 PNG 图标，命名为 pwa-icon-512-source.png');
  console.log('并放到 assets/local-images/ 目录中');
  console.log('\n或者创建一个简单的占位图标...');
  
  // 创建一个简单的占位图标（需要安装 canvas 或 jimp）
  createPlaceholderIcon();
  return;
}

async function generateIcons() {
  console.log('🎨 开始生成 PWA 图标...\n');
  
  for (const size of sizes) {
    const outputPath = `./assets/local-images/pwa-icon-${size}.png`;
    
    try {
      await sharp(sourceIcon)
        .resize(size, size)
        .toFile(outputPath);
      
      console.log(`✅ 已生成：${size}x${size} - ${outputPath}`);
    } catch (error) {
      console.log(`❌ 生成失败 ${size}x${size}:`, error.message);
    }
  }
  
  console.log('\n✅ PWA 图标生成完成！');
  console.log('\n请在 manifest.json 中确认图标路径正确');
}

// 创建占位图标函数（使用纯色）
async function createPlaceholderIcon() {
  console.log('\n正在创建占位图标...');
  
  // 创建一个紫色渐变图标
  const size = 512;
  const svg = `
    <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:#B39EEB;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#F1A7C5;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${size}" height="${size}" fill="url(#grad)"/>
      <text x="50%" y="50%" font-family="Arial" font-size="256" fill="white" text-anchor="middle" dominant-baseline="middle">IU</text>
    </svg>
  `;
  
  try {
    await sharp(Buffer.from(svg))
      .resize(512, 512)
      .png()
      .toFile('./assets/local-images/pwa-icon-512-source.png');
    
    console.log('✅ 已创建占位图标：pwa-icon-512-source.png');
    console.log('现在可以运行：node generate-pwa-icons.js\n');
    
    // 直接生成所有尺寸
    await generateIconsFromSvg(svg);
  } catch (error) {
    console.log('❌ 创建占位图标失败:', error.message);
    console.log('\n请使用在线工具生成图标：https://realfavicongenerator.net/');
  }
}

async function generateIconsFromSvg(svg) {
  console.log('\n🎨 开始生成 PWA 图标...\n');
  
  for (const size of sizes) {
    const outputPath = `./assets/local-images/pwa-icon-${size}.png`;
    
    try {
      const resizedSvg = svg.replace('width="512"', `width="${size}"`)
                           .replace('height="512"', `height="${size}"`)
                           .replace('font-size="256"', `font-size="${Math.floor(size / 2)}"`);
      
      await sharp(Buffer.from(resizedSvg))
        .resize(size, size)
        .toFile(outputPath);
      
      console.log(`✅ 已生成：${size}x${size} - ${outputPath}`);
    } catch (error) {
      console.log(`❌ 生成失败 ${size}x${size}:`, error.message);
    }
  }
  
  console.log('\n✅ PWA 图标生成完成！');
  console.log('\n所有图标已保存到 assets/local-images/ 目录');
}

// 运行生成
generateIcons().catch(console.error);
