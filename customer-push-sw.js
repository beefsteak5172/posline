/* 訂單看板推播 service worker — 版本 2026-12-05-v23-autoclean（店家看板＋客人共用）
 * 放在看板頁／進度頁同一個資料夾（board-push-sw.js 與 customer-push-sw.js 內容相同，兩個檔名都要放）。
 * 不載入 Firebase SDK：後端（LineAll.gs）送的是「純資料」推播，這裡收到 push 事件後自己顯示通知。
 * v23：通知每天自動清除 —— 通知用 requireInteraction 會一直留著，一單一則（tag 不同）會越疊越多。
 *      現在每次收到推播、每次啟用、每次頁面叫它時，都把「不是今天（台北時間）」的舊通知關掉。 */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(cleanOld().then(function () { return self.clients.claim(); })); });

function dayKey(t) { return Math.floor((t + 8 * 3600000) / 86400000); }   // 台北時間（UTC+8）的第幾天
function cleanOld() {
  var today = dayKey(Date.now());
  return self.registration.getNotifications().then(function (list) {
    list.forEach(function (n) { if (!n.timestamp || dayKey(n.timestamp) < today) n.close(); });
  }).catch(function () {});
}
self.addEventListener('message', function (e) { if (e.data === 'clean') e.waitUntil(cleanOld()); });

self.addEventListener('push', function (e) {
  var p = {};
  try { p = e.data ? e.data.json() : {}; }
  catch (err) { try { p = { data: { body: e.data.text() } }; } catch (err2) {} }
  // FCM 網頁推播的內容在 p.data（有些包法會放在 p.notification），兩邊都收
  var d = Object.assign({}, p.notification || {}, p.data || {});
  var title = d.title || '🔔 新訂單';

  var opts = {
    body: d.body || '請看訂單看板',
    tag: d.tag || 'board',
    renotify: true,              // 同一個 tag 再來一則也要再響一次
    requireInteraction: true,    // 通知會一直留著，直到點掉；隔天第一則推播或開啟看板時自動清掉
    silent: false,
    timestamp: Date.now(),
    vibrate: [300, 150, 300, 150, 300],
    data: { url: d.url || '' }
  };

  // 客人推播（kind=cust）：客人的頁面正開著且在前景時，頁面自己會響鈴，這裡不再重複跳通知
  if (d.kind === 'cust') {
    title = d.title || '🍽️ 餐點好了';
    opts.body = d.body || '餐點好了';
    opts.tag = d.tag || 'cust';
    e.waitUntil(cleanOld().then(function () {
      return self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
        for (var i = 0; i < list.length; i++) {
          if (list[i].visibilityState === 'visible' && list[i].focused) return;
        }
        return self.registration.showNotification(title, opts);
      });
    }));
    return;
  }

  e.waitUntil(cleanOld().then(function () { return self.registration.showNotification(title, opts); }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if ('focus' in list[i]) return list[i].focus(); }
    return self.clients.openWindow(url);
  }));
});
