/**
 * 本地 SVG data URI 占位图（零外网请求，避免 picsum/fastly/placehold 被拦截）
 */
export function svgPreviewDataUrl(width: number, height: number, label = "预览"): string {
  const t = String(label).slice(0, 48);
  const fs = Math.max(10, Math.min(width, height) / 18);
  const esc = (s: string) =>
    s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#1E1B38"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#B39EEB" font-family="system-ui,sans-serif" font-size="${fs}">${esc(t)}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
