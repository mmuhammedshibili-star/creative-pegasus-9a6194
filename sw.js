// MISRIYYA push notifications
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',event=>{
  let d={};try{d=event.data?event.data.json():{};}catch(_){d={title:'പുതിയ ബിൽ',body:event.data?event.data.text():''};}
  const title=d.title||'പുതിയ ബിൽ';
  const login=d.kind==='staff-login'||d.kind==='outside-punch',outside=d.kind==='outside-punch';
  event.waitUntil(Promise.all([
    self.registration.showNotification(title,{
      body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',
      tag:d.tag||'new-bill',renotify:true,vibrate:login?[80,60,80,60,400]:[200,100,200,100,200],requireInteraction:outside||d.kind==='low-stock',data:{url:d.url||'./',kind:d.kind||''}
    }),
    // V139: an open app plays its own staff-login sound
    login?self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>list.forEach(c=>c.postMessage({type:'staff-login',title,body:d.body||''}))):null
  ]));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const u=(event.notification.data&&event.notification.data.url)||'./';
  if(/^https:\/\/(www\.)?google\.com\/maps/.test(u)){event.waitUntil(self.clients.openWindow(u));return;}
  const low=event.notification.data&&event.notification.data.kind==='low-stock';
  event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list){if('focus' in c){if(low)c.postMessage({type:'open-low'});return c.focus();}}
    return self.clients.openWindow(low?'./?low=1':'./');
  }));
});
