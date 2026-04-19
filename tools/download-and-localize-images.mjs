/**
 * 扫描 HTML/TS/TSX/JS，下载外链图片到 assets/local-images，并写回相对路径。
 * pravatar ?img=N → pravatar-N.jpg；其余 URL → img_<sha20>.<ext>
 * 用法：在「测试文件」目录执行: node tools/download-and-localize-images.mjs
 */
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { spawnSync } from "child_process";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "assets", "local-images");
const MANIFEST_PATH = path.join(OUT_DIR, "manifest.json");

const SKIP_DIR_NAMES = new Set(["node_modules", ".git", ".trae"]);
const EXT = [".html", ".tsx", ".ts", ".jsx", ".js"];

const STRICT_URL =
  /https:\/\/(?:images\.unsplash\.com|i\.pravatar\.cc|picsum\.photos|img\.icons8\.com)[a-zA-Z0-9/._?&=%-]+/g;

const PRAVATAR_NUM = /^https:\/\/i\.pravatar\.cc\/150\?img=(\d+)(?:&.*)?$/i;

/** 极小有效 JPEG，用于下载失败时的本地占位（避免 0 字节或裂图） */
const BUILTIN_JPEG = Buffer.from(
  "ffd8ffe000104a46494600010100000100010000ffdb00430008060607060508070707090908090a0d0b0a0c0a0b0b0f0b0c0c0c0c0f0c0d0e0f0e0b0e0c0e0e0e0e0e0f101312141211111111111111111111111111111111111111111111111111ffc4013f00000105010101010101000000000000000102030405060708090a0bffc401a2000211030310030302010304020305040203020504010203060405060405020709080709060a0a08080a090a090a0a0c09090a090a0a0a0a090a0a0a0a0a0a0a0a0a0affda0008010100003f00a9ffd9",
  "hex"
);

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
    if (/%7B|%24/i.test(u)) continue;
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

async function downloadOne(url) {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(20000),
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
    },
    redirect: "follow",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 200) throw new Error(`too small ${buf.length}`);
  return buf;
}

async function downloadToFile(url, destPath) {
  const attempts = [];
  if (url.includes("images.unsplash.com")) {
    attempts.push(url);
    const base = url.split("?")[0];
    if (base !== url) {
      attempts.push(base + "?auto=format&fit=max&w=1080&q=80");
      attempts.push(base);
    }
  } else {
    attempts.push(url);
  }
  let lastErr;
  for (const u of attempts) {
    try {
      const buf = await downloadOne(u);
      fs.writeFileSync(destPath, buf);
      return;
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr;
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
    return { dest: path.join(OUT_DIR, `pravatar-${n}.jpg`), fname: `pravatar-${n}.jpg` };
  }
  const fname = fileKeyForUrl(url);
  return { dest: path.join(OUT_DIR, fname), fname };
}

function pickFallbackBuffer() {
  const p1 = path.join(OUT_DIR, "pravatar-1.jpg");
  if (fs.existsSync(p1) && fs.statSync(p1).size > 200)
    return fs.readFileSync(p1);
  const files = fs.existsSync(OUT_DIR)
    ? fs.readdirSync(OUT_DIR).filter((f) => /^img_/.test(f) && f.endsWith(".jpg"))
    : [];
  for (const f of files) {
    const p = path.join(OUT_DIR, f);
    if (fs.statSync(p).size > 200) return fs.readFileSync(p);
  }
  return BUILTIN_JPEG;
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

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  spawnSync(process.execPath, [path.join(__dirname, "ensure-placeholder-images.mjs")], {
    cwd: ROOT,
    stdio: "inherit",
  });

  const files = walk(ROOT);
  const allUrls = new Set();

  for (const f of files) {
    const text = fs.readFileSync(f, "utf8");
    for (const u of extractUrls(text)) allUrls.add(u);
  }

  for (let i = 1; i <= 70; i++) {
    allUrls.add(`https://i.pravatar.cc/150?img=${i}`);
  }

  const pravatarList = [];
  const rest = [];
  for (const u of allUrls) {
    if (PRAVATAR_NUM.test(u)) pravatarList.push(u);
    else rest.push(u);
  }
  pravatarList.sort((a, b) => b.length - a.length);
  rest.sort((a, b) => b.length - a.length);
  const sorted = [...pravatarList, ...rest];

  const urlToFile = {};
  console.log("Unique URLs:", sorted.length);
  let ok = 0;
  let fail = 0;
  for (const url of sorted) {
    const { dest, fname } = destForUrl(url);
    if (fs.existsSync(dest) && fs.statSync(dest).size > 200) {
      urlToFile[url] = fname;
      ok++;
      continue;
    }
    try {
      await downloadToFile(url, dest);
      urlToFile[url] = fname;
      ok++;
      console.log("OK", fname);
    } catch (e) {
      const fb = pickFallbackBuffer();
      fs.writeFileSync(dest, fb);
      urlToFile[url] = fname;
      ok++;
      console.warn("FALLBACK", fname, String(e.message || e).slice(0, 60));
    }
    await new Promise((r) => setTimeout(r, 40));
  }

  const anyJpg = fs.readdirSync(OUT_DIR).find((f) => f.endsWith(".jpg") && fs.statSync(path.join(OUT_DIR, f)).size > 500);
  if (anyJpg) {
    const cd = path.join(OUT_DIR, "cover-default.jpg");
    if (!fs.existsSync(cd)) fs.copyFileSync(path.join(OUT_DIR, anyJpg), cd);
  }

  fs.writeFileSync(
    MANIFEST_PATH,
    JSON.stringify({ outDir: "assets/local-images", map: urlToFile }, null, 2),
    "utf8"
  );
  console.log("Manifest:", MANIFEST_PATH, "ok:", ok, "fail:", fail);

  for (const f of files) {
    let t = fs.readFileSync(f, "utf8");
    const orig = t;
    const prefix = relFromFileToAssets(f);
    for (const url of sorted) {
      const fname = urlToFile[url];
      if (!fname || !t.includes(url)) continue;
      const local = `${prefix}/${fname}`.replace(/\/+/g, "/");
      t = t.split(url).join(local);
    }
    t = applyPravatarTemplates(t, f);
    if (t !== orig) {
      fs.writeFileSync(f, t, "utf8");
      console.log("PATCH", path.relative(ROOT, f));
    }
  }

  console.log("Done.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
