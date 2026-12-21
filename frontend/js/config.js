/**
 * 前端配置文件 —— 前后端分离部署时，只需要改这一个文件。
 *
 * 三种部署方式：
 *  1) 本地开发（推荐）：前端用静态服务器打开，后端跑在 8080 —— 保持默认即可，脚本会自动指向本机后端。
 *  2) 同域部署：用 Nginx 把 /api 反向代理到后端，前后端同一个域名 —— 把 API_BASE 设为 ''。
 *  3) 完全分离部署：前端放 GitHub Pages / 对象存储，后端独立域名 —— 把 API_BASE 设为后端完整地址，
 *     例如 'https://api.example.com'（注意后端需允许该来源跨域，见后端 application.yml 的 cors.allowed-origins）。
 */
(function () {
  // 从这里指定后端地址；留空 '' 表示同源（依赖 Nginx 反代 /api）。
  var MANUAL_BASE = '';

  var autoBase = '';
  var isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  // 直接双击打开(html) 或 前端跑在非 8080 端口时，自动连本机后端
  if (location.protocol === 'file:' || (isLocal && location.port !== '8080')) {
    autoBase = 'http://localhost:8080';
  }

  window.API_BASE = MANUAL_BASE || autoBase;
})();
