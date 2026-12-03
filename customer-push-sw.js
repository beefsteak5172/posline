/* 客人專用 FCM Service Worker，不與店家看板共用 */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{
  let p={};try{p=e.data?e.data.json():{}}catch(x){try{p={data:{body:e.data.text()}}}catch(y){}}
  const d=Object.assign({},p.notification||{},p.data||{});
  const show=self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    for(const c of cs)if(c.visibilityState==='visible'&&c.focused)return;
    return self.registration.showNotification(d.title||'🍽️ 餐點好了！',{body:d.body||'請回店取餐',tag:d.tag||'customer-pickup',renotify:true,requireInteraction:true,vibrate:[300,150,300,150,300],data:{url:d.url||self.registration.scope}});
  });
  e.waitUntil(show);
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();const url=e.notification.data&&e.notification.data.url||self.registration.scope;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs)if('focus'in c)return c.focus();return self.clients.openWindow(url)}));
});
