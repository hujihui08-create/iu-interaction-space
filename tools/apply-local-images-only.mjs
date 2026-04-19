/**
 * 不发起网络请求：若 assets/local-images 下已有对应文件，则将源码中的外链替换为相对路径，
 * 并应用与 download-and-localize-images.mjs 相同的 pravatar 模板改写。
 */
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "assets", "local-images");

const SKIP_DIR_NAMES = new Set(["node_modules", ".git", ".trae"]);
const EXT = [".html", ".tsx", ".ts", ".jsx", ".js"];

const STRICT_URL =
  /https:\/\/(?:images\.unsplash\.com|i\.pravatar\.cc|picsum\.photos|img\.icons8\.com)[a-zA-Z0-9/._?&=%-]+/g;

const PRAVATAR_NUM = /^https:\/\/i\.pravatar\.cc\/150\?img=(\d+)(?:&.*)?$/i;

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const norm = p.split(path.sep).join("/");
    if (norm.includes("/assets/local-images/") || norm.endsWith("/assets/local-images"))
      continue;
    if (name.startsWith(".") && name !== ".") continue;
    const st = fs.statSync(p);
    if (st.isDirectory()) {
      if (SKIP_DIR_NAMES.has(name)) continue;
      walk(p, out);
    } else if (EXT.some((e) => name.endsWith(e))) {
      out.push(p);
    }
  }
  return out;
}

function extractUrls(text) {
  const set = new Set();
  let m;
  while ((m = STRICT_URL.exec(text))) {
    let u = m[0].replace(/[),.;]+$/, "");
    if (u.includes("${") || u.includes("`")) continue;
    set.add(u);
  }
  return set;
}

function fileKeyForUrl(url) {
  const h = crypto.createHash("sha256").update(url).digest("hex").slice(0, 20);
  let ext = ".jpg";
  if (/\.png(\?|$)/i.test(url)) ext = ".png";
  if (/\.webp(\?|$)/i.test(url)) ext = ".webp";
  if (/\.gif(\?|$)/i.test(url)) ext = ".gif";
  if (/icons8\.com/i.test(url)) ext = ".png";
  return `img_${h}${ext}`;
}

function relFromFileToAssets(fileAbs) {
  const fromDir = path.dirname(fileAbs);
  let r = path.relative(fromDir, OUT_DIR).split(path.sep).join("/");
  if (!r.startsWith(".")) r = "./" + r;
  return r;
}

function destForUrl(url) {
  const pm = url.match(PRAVATAR_NUM);
  if (pm) {
    const n = parseInt(pm[1], 10);
    return { fname: `pravatar-${n}.jpg` };
  }
  return { fname: fileKeyForUrl(url) };
}

function applyPravatarTemplates(t, fileAbs) {
  const prefix = relFromFileToAssets(fileAbs);

  t = t.replace(
    /return `https:\/\/i\.pravatar\.cc\/150\?img=\$\{imgId\}`/g,
    `return \`${prefix}/pravatar-\${imgId}.jpg\``
  );
  t = t.replace(
    /return `https:\/\/i\.pravatar\.cc\/150\?img=\$\{\(index % 70\) \+ 1\}`/g,
    `return \`${prefix}/pravatar-\${(index % 70) + 1}.jpg\``
  );
  t = t.replace(
    /return `https:\/\/i\.pravatar\.cc\/150\?img=\$\{i \+ 10\}`/g,
    `return \`${prefix}/pravatar-\${i + 10}.jpg\``
  );
  t = t.replace(
    /`https:\/\/i\.pravatar\.cc\/150\?img=\$\{i \+ 10\}`/g,
    `\`${prefix}/pravatar-\${i + 10}.jpg\``
  );
  t = t.replace(
    /if \(!userId\) return 'https:\/\/i\.pravatar\.cc\/150\?img=68'/g,
    `if (!userId) return '${prefix}/pravatar-68.jpg'`
  );
  t = t.replace(
    /if \(!userId\) return `https:\/\/i\.pravatar\.cc\/150\?img=68`/g,
    `if (!userId) return \`${prefix}/pravatar-68.jpg\``
  );
  t = t.replace(
    /`https:\/\/i\.pravatar\.cc\/150\?img=\$\{(hashCode\([^)]+\)\s*%\s*70\s*\+\s*1)\}`/g,
    `\`${prefix}/pravatar-\${$1}.jpg\``
  );
  t = t.replace(
    /`https:\/\/i\.pravatar\.cc\/150\?img=\$\{Math\.abs\(seed\.split\(''\)\.reduce\(\(a, b\) => a \+ b\.charCodeAt\(0\), 0\) % 70\) \+ 1\}`/g,
    `\`${prefix}/pravatar-\${Math.abs(seed.split('').reduce((a, b) => a + b.charCodeAt(0), 0) % 70) + 1}.jpg\``
  );
  t = t.replace(
    /function avatar\(seed\) \{ return `https:\/\/i\.pravatar\.cc\/150\?img=\$\{Math\.abs\(seed\.split\(''\)\.reduce\(\(a, b\) => a \+ b\.charCodeAt\(0\), 0\) % 70\) \+ 1\}`; \}/g,
    `function avatar(seed) { return \`${prefix}/pravatar-\${Math.abs(seed.split('').reduce((a, b) => a + b.charCodeAt(0), 0) % 70) + 1}.jpg\`; }`
  );
  t = t.replace(
    /return `https:\/\/i\.pravatar\.cc\/150\?img=\$\{Math\.abs\(seed\.split\(''\)\.reduce\(\(a, b\) => a \+ b\.charCodeAt\(0\), 0\) % 70\) \+ 1\}`;?/g,
    `return \`${prefix}/pravatar-\${Math.abs(seed.split('').reduce((a, b) => a + b.charCodeAt(0), 0) % 70) + 1}.jpg\`;`
  );

  t = t.replace(
    /setAvatar\(\s*`https:\/\/i\.pravatar\.cc\/150\?img=\$\{randomId\}`\s*\)/g,
    `setAvatar(\`${prefix}/pravatar-\${randomId}.jpg\`)`
  );

  t = t.replace(
    /src=\{`https:\/\/i\.pravatar\.cc\/150\?u=\$\{encodeURIComponent\(isGroupChat && msg\.avatarSeed \? msg\.avatarSeed : '林小雨'\)\}`\}/g,
    `src={\`${prefix}/pravatar-\${Math.abs((isGroupChat && msg.avatarSeed ? msg.avatarSeed : '林小雨').split('').reduce((a,b) => a + b.charCodeAt(0), 0) % 70) + 1}.jpg\`}`
  );

  t = t.replace(
    /"https:\/\/i\.pravatar\.cc\/150\?img="\s*\+\s*Math\.floor\(Math\.random\(\) \* 70 \+ 1\)/g,
    `"${prefix}/pravatar-" + Math.floor(Math.random() * 70 + 1) + ".jpg"`
  );

  t = t.replace(
    /participants\.push\(`<img class="participant-avatar" src="https:\/\/i\.pravatar\.cc\/150\?img=\$\{30 \+ i\}" alt="">`\);/g,
    `participants.push(\`<img class="participant-avatar" src="${prefix}/pravatar-\${30 + i}.jpg" alt="">\`);`
  );

  if (fileAbs.replace(/\\/g, "/").endsWith("/data/social-circle-mock-data.ts")) {
    t = t.replace(
      /return `https:\/\/images\.unsplash\.com\/\$\{id\}\?w=\$\{width\}&h=\$\{height\}&fit=crop&q=80`;/,
      `return \`${prefix}/cover-default.jpg\`;`
    );
  }

  t = t.replace(
    /return 'https:\/\/images\.unsplash\.com\/' \+ id \+ '\?w=' \+ w \+ '&h=' \+ h \+ '&fit=crop&q=80';/g,
    `return '${prefix}/cover-default.jpg';`
  );

  t = t.replace(
    /const url = `https:\/\/images\.unsplash\.com\/photo-1506905925346-21bda4d32df4\?w=800&h=600&fit=crop&q=80\?text=\$\{encodeURIComponent\(seed\.slice\(0, 16\)\)\}`;/g,
    `const url = \`${prefix}/cover-default.jpg\`;`
  );
  t = t.replace(
    /const url = `https:\/\/images\.unsplash\.com\/photo-1472214103451-9374bd1c798e\?w=800&h=600&fit=crop&q=80\?text=\$\{encodeURIComponent\(seed\.slice\(0, 16\)\)\}`;/g,
    `const url = \`${prefix}/cover-default.jpg\`;`
  );

  return t;
}

function main() {
  if (!fs.existsSync(OUT_DIR)) {
    console.error("Missing", OUT_DIR);
    process.exit(1);
  }
  const files = walk(ROOT);
  const allUrls = new Set();
  for (const f of files) {
    for (const u of extractUrls(fs.readFileSync(f, "utf8"))) allUrls.add(u);
  }
  const sorted = [...allUrls].sort((a, b) => b.length - a.length);
  let replaced = 0;
  for (const f of files) {
    let t = fs.readFileSync(f, "utf8");
    const orig = t;
    const prefix = relFromFileToAssets(f);
    for (const url of sorted) {
      const { fname } = destForUrl(url);
      let dest = path.join(OUT_DIR, fname);
      let useFname = fname;
      if (!fs.existsSync(dest) || fs.statSync(dest).size < 50) {
        const pm = url.match(PRAVATAR_NUM);
        if (pm) {
          useFname = `pravatar-${parseInt(pm[1], 10)}.jpg`;
          dest = path.join(OUT_DIR, useFname);
        }
        if (!fs.existsSync(dest) || fs.statSync(dest).size < 50) {
          useFname = "cover-default.jpg";
        }
      }
      if (!t.includes(url)) continue;
      const local = `${prefix}/${useFname}`.replace(/\/+/g, "/");
      t = t.split(url).join(local);
    }
    t = applyPravatarTemplates(t, f);
    if (t !== orig) {
      fs.writeFileSync(f, t, "utf8");
      replaced++;
      console.log("PATCH", path.relative(ROOT, f));
    }
  }
  console.log("Files patched:", replaced);
}

main();
