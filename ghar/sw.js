/* keeps the house on the phone: opens fast, and works without internet after the first time */
const C='ghar-1',root=new URL('./',location).href;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const keep=async(q,r)=>{if(!r.ok||r.status!==200)return;try{const c=await caches.open(C),u=new URL(q);for(const k of await c.keys()){const o=new URL(k.url);if(o.pathname===u.pathname&&o.search!==u.search)await c.delete(k)}await c.put(q,r)}catch(e){}};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||!u.href.startsWith(root)||q.headers.has('range'))return;
  const page=q.mode==='navigate'||u.pathname.endsWith('/')||/\.(html|txt|json)$/.test(u.pathname),id=page&&!/\.(txt|json)$/.test(u.pathname)?root:u.href;
  e.respondWith((async()=>{const old=()=>caches.open(C).then(c=>c.match(id));if(!page){const o=await old();if(o)return o}
    try{const r=await(page?fetch(q.url,{cache:'no-cache'}):fetch(q));e.waitUntil(keep(id,r.clone()));return r}catch(x){const o=await old();if(o)return o;throw x}})())});
