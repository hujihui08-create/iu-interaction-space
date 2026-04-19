/**
 * 保证 assets/local-images 下有可用头像：
 * - 若存在 avatar-fallback-1.png～4.png，则按序轮换写入 pravatar-1.jpg～70（覆盖极小占位图）
 * - 否则写入内置极小 JPEG
 * - 生成 cover-default.jpg
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, "..", "assets", "local-images");
const BUILTIN_JPEG = Buffer.from(
  "ffd8ffe000104a46494600010100000100010000ffdb00430008060607060508070707090908090a0d0b0a0c0a0b0b0f0b0c0c0c0c0f0c0d0e0f0e0b0e0c0e0e0e0e0e0f101312141211111111111111111111111111111111111111111111111111ffc4013f00000105010101010101000000000000000102030405060708090a0bffc401a2000211030310030302010304020305040203020504010203060405060405020709080709060a0a08080a090a090a0a0c09090a090a0a0a0a090a0a0a0a0a0a0a0a0a0affda0008010100003f00a9ffd9",
  "hex"
);

fs.mkdirSync(OUT, { recursive: true });

const fbPaths = [1, 2, 3, 4].map((n) => path.join(OUT, `avatar-fallback-${n}.png`));
const haveFour = fbPaths.every((p) => fs.existsSync(p) && fs.statSync(p).size > 500);

for (let i = 1; i <= 70; i++) {
  const pj = path.join(OUT, `pravatar-${i}.jpg`);
  const cur = fs.existsSync(pj) ? fs.statSync(pj).size : 0;
  const isTinyPlaceholder = cur < 2000;
  if (haveFour && (!cur || isTinyPlaceholder)) {
    fs.copyFileSync(fbPaths[(i - 1) % 4], pj);
  } else if (!cur || cur < 200) {
    fs.writeFileSync(pj, BUILTIN_JPEG);
  }
}

const cd = path.join(OUT, "cover-default.jpg");
if (haveFour) {
  if (!fs.existsSync(cd) || fs.statSync(cd).size < 500) fs.copyFileSync(fbPaths[0], cd);
} else {
  const imgs = fs
    .readdirSync(OUT)
    .filter((f) => /^img_.*\.(jpg|png)$/i.test(f) && fs.statSync(path.join(OUT, f)).size > 200);
  const src = imgs.length ? path.join(OUT, imgs[0]) : path.join(OUT, "pravatar-1.jpg");
  if (!fs.existsSync(cd) || fs.statSync(cd).size < 200) fs.copyFileSync(src, cd);
}

console.log(
  haveFour
    ? "OK placeholders (pravatar 1–70 from avatar-fallback 1–4 rotation)"
    : "OK placeholders (builtin JPEG; add avatar-fallback-1..4.png for custom avatars)",
  OUT
);
