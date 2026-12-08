/* 全螢幕＋螢幕喚醒（電腦／手機共用）
 * 進入全螢幕 → 保持螢幕不熄；退出全螢幕 → 釋放，螢幕恢復依裝置設定自動休眠。
 * 網頁無法「強制關閉螢幕」，只能釋放喚醒鎖讓系統自己休眠。
 * 用法：<script src="fs-wake.js"></script>；加 data-btn 會在右下角放一顆 ⛶ 全螢幕按鈕（瀏覽器不支援時自動不顯示）。
 */
(function () {
  'use strict';
  var root = document.documentElement, wl = null, want = false;
  var canFs = !!(root.requestFullscreen || root.webkitRequestFullscreen);
  var inFs = function () { return !!(document.fullscreenElement || document.webkitFullscreenElement); };

  function lock() {
    want = true;
    try {
      if (!navigator.wakeLock || wl) return;
      navigator.wakeLock.request('screen').then(function (l) {
        wl = l;
        l.addEventListener('release', function () { wl = null; });
        if (!want) release();
      }).catch(function () {});
    } catch (e) {}
  }
  function release() {
    want = false;
    try { if (wl) { wl.release(); wl = null; } } catch (e) {}
  }
  function sync() { if (inFs()) lock(); else release(); paint(); }

  ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) { document.addEventListener(ev, sync); });
  // 切回分頁時瀏覽器會自動收回喚醒鎖，全螢幕中要重新取得
  document.addEventListener('visibilitychange', function () { if (!document.hidden && inFs()) lock(); });

  function toggle() {
    try {
      if (inFs()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else { var r = (root.requestFullscreen || root.webkitRequestFullscreen).call(root); if (r && r.catch) r.catch(function () {}); }
    } catch (e) {}
  }
  window.fsWakeToggle = toggle;

  var btn = null;
  function paint() { if (btn) btn.textContent = inFs() ? '⤢' : '⛶'; if (btn) btn.setAttribute('aria-label', inFs() ? '退出全螢幕' : '全螢幕'); }
  var me = document.currentScript;
  if (canFs && me && me.hasAttribute('data-btn')) {
    var make = function () {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.style.cssText = 'position:fixed;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));z-index:9999;width:48px;height:48px;border-radius:50%;border:1px solid #5e4a29;background:#1d1a17;color:#e6cf9c;font-size:22px;line-height:1;cursor:pointer;opacity:.85';
      btn.addEventListener('click', toggle);
      document.body.appendChild(btn); paint();
    };
    if (document.body) make(); else document.addEventListener('DOMContentLoaded', make);
  }
  sync();
})();
