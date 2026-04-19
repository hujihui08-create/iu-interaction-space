/**
 * 浏览器内联脚本可复用：零网络占位图（SVG data URI）
 * 用法：previewSvgDataUrl(800, 600, '封面')
 */
(function (g) {
  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  g.previewSvgDataUrl = function (w, h, label) {
    var t = esc((label != null ? label : "预览").toString().slice(0, 48));
    var wi = +w;
    var hi = +h;
    var fs = Math.max(10, Math.min(wi, hi) / 18);
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
      wi +
      '" height="' +
      hi +
      '"><rect width="100%" height="100%" fill="#1E1B38"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#B39EEB" font-family="system-ui,sans-serif" font-size="' +
      fs +
      '">' +
      t +
      "</text></svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  };
})(typeof window !== "undefined" ? window : globalThis);
