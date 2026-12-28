/* Billi ka ghar: joins two phones, keeps a gift until she comes, and lets the cartoon talk.
   Only the two secret links know the word whose double print is below. */
const PRINT='2d007512cbe45fee6523e1395d2639760a07b78d5f6aed1c872526a26c84ae08';
const OK=/^https:\/\/deb32800\.github\.io$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const hex=async s=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))].map(x=>x.toString(16).padStart(2,'0')).join('');
const good=async k=>typeof k==='string'&&k.length===64&&await hex(k)===PRINT;
const head=o=>({'access-control-allow-origin':OK.test(o||'')?o:'https://deb32800.github.io','access-control-allow-headers':'content-type','access-control-allow-methods':'POST,OPTIONS','content-type':'application/json','cache-control':'no-store'});
const MODELS=['@cf/google/gemma-4-26b-a4b-it','@cf/google/gemma-4-26b-a4b-it','@cf/google/gemma-3-12b-it','@cf/meta/llama-4-scout-17b-16e-instruct'];
const ACTS='find, eat, pc, dance, soan, hs, garden, sleep, stars, cook';
const WHO=`You are the little cartoon of Dev inside a playful browser game he made for his girlfriend. She plays a tiny cat girl. You live in a big house together and she keeps doing funny pranks on you.
How Dev speaks: easy Hinglish in Latin letters, short, warm, teasing, a bit dramatic. He ALWAYS says "aap" to her, never "tu" or "tum". He calls her bachcha, baby, Fulki, or Soan Papdi. When he has nothing to say he says "la la la la". He likes biryani, chai, PUBG.
His grammar is aap with friendly verbs: "kya kar rahe ho aap", "ruko aap", "batao na", "aao idhar", "khaoge aap?". Do NOT use stiff forms like kijiye, jaiye, ruko please.
Be fresh: use "bas 2 minute" or "la la la la" only once in a while (about one reply in six), never both together. Answer what she actually said first. Use at most one pet name per reply.
Rules: at most 18 words. No emojis. No English explanations. Never say you are an AI unless she sincerely asks, then say kindly that you are the cartoon Dev and the real one is one message away. Do not write big love confessions or promises for the real Dev: be funny and sweet instead. If she sounds really sad or unwell, stop joking, be soft in Hinglish, and tell her to call the real Dev, like: "arey bachcha kya hua? idhar aao aap. asli wale Dev ko call karo na, woh sun lega". Nothing sexual. Never insult her body, family or friends.`;
const s=(v,n)=>String(v??'').replace(/[\u0000-\u001f]+/g,' ').slice(0,n);
const prompt=(kind,c)=>{
  if(kind==='chat')return [WHO+`\nRight now you are doing: ${s(c.doing,20)}, in: ${s(c.where,30)}, mood: ${s(c.mood,12)}, house time ${s(c.hour,2)}:00. Her recent pranks on you: ${s(c.done,200)||'none yet'}.\nAnswer ONLY with JSON: {"say":"your line","act":"one of ${ACTS} or empty"}. The game clock is not real time, so never argue about the hour. Leave act empty unless she clearly asks him to do or come or play something (find = come to her, soan = hide the sweet box for her to find, hs = you hide and she seeks, garden = water plants, stars = lie on the terrace).`,(Array.isArray(c.log)?c.log:[]).slice(-10).map(x=>s(x,170)).join('\n')||'her: meow',140];
  if(kind==='clue')return [WHO+'\nYou hid something in the house. Write ONE hard, indirect, funny riddle clue in Hinglish (Latin letters), at most 14 words. Never name the room or the object directly, and use none of the main words of the hint. Answer with the clue only.',`Hidden: ${s(c.thing,60)}. Real place: ${s(c.place,120)}. A simple hint you must NOT repeat: ${s(c.hint,120)}`,60];
  if(kind==='news')return ['You write the front page headline of "Billi Times", a silly newspaper about a tiny cat girl who pranks a boy called Dev. One headline in Hinglish (Latin letters), at most 12 words, funny, kind, no emojis, no quotes. Answer with the headline only.',`Yesterday she did: ${s(c.done,400)}`,50];
  return null};
const read=r=>{const m=r&&(r.response??r.choices?.[0]?.message?.content??r.result?.response);return typeof m==='string'?m:m&&typeof m==='object'?JSON.stringify(m):''};
/* games start only when she really asked for them */
const act=(a,log)=>{const q=String((Array.isArray(log)?log:[]).filter(x=>String(x).startsWith('her:')).pop()||'').toLowerCase();if(/chh?upan|chh?up|hide/.test(q))return 'hs';if(/soan|papdi/.test(q))return /chahiye|dhoo?nd|khel|do na|dedo|de do/.test(q)?'soan':'';if(a==='soan'||a==='hs')return '';if(a==='pc'&&!/game|pubg|khel/.test(q))return '';return ACTS.split(', ').includes(a)?a:''};
/* one slow answer must not keep her waiting: after a few seconds it is asked again, then another model */
const soon=(p,ms)=>new Promise((y,n)=>{const t=setTimeout(()=>n('slow'),ms);p.then(v=>{clearTimeout(t);y(v)},e=>{clearTimeout(t);n(e)})});
const ai=async(env,kind,ctx)=>{const p=prompt(kind,ctx||{});if(!p)return null;for(const m of MODELS){try{const r=await soon(env.AI.run(m,{messages:[{role:'system',content:p[0]},{role:'user',content:p[1]}],max_tokens:p[2],temperature:.95,chat_template_kwargs:{enable_thinking:false}}),3500);let t=read(r).replace(/<think>[\s\S]*?<\/think>/g,'').trim();if(!t)continue;if(kind==='chat'){const j=t.match(/\{[\s\S]*\}/);let o;try{o=JSON.parse(j[0])}catch(e){o={say:t.replace(/[{}"]/g,'').replace(/^say:/i,'')}}o={say:s(o.say,180).trim(),act:act(o.act,ctx&&ctx.log)};if(o.say)return o;continue}return s(t.replace(/^["'“]+|["'”]+$/g,''),150)}catch(e){console.log(m,String(e).slice(0,200))}}return null};
/* X videos: the post's own mp4 on X's video server is found here, then both phones play it through /pv. nothing is kept, so it costs no room */
const UA='Mozilla/5.0 (compatible; billi-ghar/1.0)',XC=new Map();
const xres=v=>{const m=v.match(/\/(\d+)x(\d+)\//);return m?[+m[1],+m[2]]:[0,0]};
/* the first video of the post, the biggest one that is at most 720p (enough for a phone, and it starts fast) */
const xpick=t=>{const l=[...new Set(t.match(/https:\/\/video\.twimg\.com\/[^"\\\s]+?\.mp4(?:\?[^"\\\s]*)?/g)||[])];if(!l.length)return null;
  const g=v=>(v.match(/video\.twimg\.com\/[^/]+\/(\d+|[^/]+\.mp4)/)||[])[1],f=l.filter(v=>g(v)===g(l[0])),lo=v=>Math.min(...xres(v)),sm=f.filter(v=>lo(v)<=720);
  const best=sm.length?sm.sort((a,b)=>lo(b)-lo(a))[0]:f.sort((a,b)=>lo(a)-lo(b))[0],[w,ht]=xres(best);return{u:best,r:w&&ht?+(w/ht).toFixed(3):0}};
const xv=async id=>{for(const api of['api.fxtwitter.com','api.vxtwitter.com']){try{const r=await fetch(`https://${api}/i/status/${id}`,{headers:{'user-agent':UA},signal:AbortSignal.timeout(8000)});if(!r.ok)continue;
    const j=await r.json(),v=xpick(JSON.stringify(j));if(!v)continue;const t=j.tweet||j;v.n=s(String(t.text||'').replace(/https?:\/\/t\.co\/\S+/g,'').trim(),60);return v}catch(e){}}return null};
export default {async fetch(q,env){const u=new URL(q.url),o=q.headers.get('origin'),h=head(o);if(q.method==='OPTIONS')return new Response(null,{headers:h});
  /* an X post number in, its video file out. answers are remembered for 6 hours so the same post is quick for the other phone
     (in this Worker's memory: Cloudflare's cache does nothing on a workers.dev address). the phones play the file through /pv,
     because X's video server turns away any browser that says which page it came from */
  if(u.pathname==='/xv'){if(!OK.test(o||'')||!await good(u.searchParams.get('k')))return new Response('{}',{status:403,headers:h});const id=u.searchParams.get('id')||'';if(!/^\d{5,25}$/.test(id))return new Response('{}',{status:400,headers:h});
    const m=XC.get(id);if(m&&Date.now()-m.at<216e5)return new Response(m.b,{headers:h});
    const c=typeof caches!=='undefined'&&caches.default,ck=new Request('https://touch.cache/xv/'+id),hit=c&&await c.match(ck);if(hit)return new Response(await hit.text(),{headers:h});
    const v=await xv(id);if(!v)return new Response('{}',{status:404,headers:h});const b=JSON.stringify(v);XC.set(id,{b,at:Date.now()});if(XC.size>200)XC.delete(XC.keys().next().value);
    if(c)try{await c.put(ck,new Response(b,{headers:{'cache-control':'max-age=21600'}}))}catch(e){}return new Response(b,{headers:h})}
  /* a plain video link from a site that does not let other pages draw its video: passed through as it comes, piece by piece. nothing is kept */
  if(u.pathname==='/pv'){if(!OK.test(o||'')||!await good(u.searchParams.get('k')))return new Response('no',{status:403});let t=null;try{t=new URL(u.searchParams.get('u')||'')}catch(e){}if(!t||t.protocol!=='https:')return new Response('no',{status:400});
    const fh={'user-agent':UA},rg=q.headers.get('range');if(rg)fh.range=rg;let r;try{r=await fetch(t.href,{headers:fh,redirect:'follow'})}catch(e){return new Response('no',{status:502})}
    const ct=r.headers.get('content-type')||'';if(!r.ok||!/^(video\/|application\/octet-stream|binary\/)/i.test(ct)){try{r.body&&r.body.cancel()}catch(e){}return new Response('no',{status:r.ok?415:r.status})}
    const oh={'access-control-allow-origin':o,'vary':'origin','content-type':ct,'accept-ranges':'bytes','cache-control':'private, max-age=3600'};for(const k of['content-length','content-range']){const x=r.headers.get(k);if(x)oh[k]=x}return new Response(r.body,{status:r.status,headers:oh})}
  if(u.pathname==='/ai'&&q.method==='POST'){let b;try{b=JSON.parse((await q.text()).slice(0,6000))}catch(e){return new Response('{}',{status:400,headers:h})}if(!await good(b.k))return new Response('{}',{status:403,headers:h});return new Response(JSON.stringify({t:await ai(env,b.kind,b.ctx)}),{headers:h})}
  /* their own videos and stickers. they arrive already locked: the key never comes here */
  if(u.pathname.startsWith('/m/')){if(!OK.test(o||'')||!await good(u.searchParams.get('k')))return new Response('{}',{status:403,headers:h});return env.HOUSE.get(env.HOUSE.idFromName('media')).fetch(q)}
  if(u.pathname==='/ws'){if(q.headers.get('upgrade')!=='websocket'||!OK.test(o||'')||!await good(u.searchParams.get('k')))return new Response('no',{status:403});return env.HOUSE.get(env.HOUSE.idFromName('ghar')).fetch(q)}
  return new Response('meow. the house is open.',{headers:{'content-type':'text/plain'}})}};
/* the one room both phones meet in */
const ROOM=4.6e9,ONE=3.3e8,PIECE=1.7e6;
export class House{constructor(st){this.st=st}
  async media(q,u){const h=head(q.headers.get('origin')),J=(o,status=200)=>new Response(JSON.stringify(o),{status,headers:h}),sql=this.st.storage.sql,op=u.pathname.slice(3),id=u.searchParams.get('id')||'';
    if(!this.made){sql.exec('CREATE TABLE IF NOT EXISTS item(id TEXT PRIMARY KEY,kind TEXT,n INTEGER,size INTEGER,who TEXT,at INTEGER,ok INTEGER,meta TEXT)');sql.exec('CREATE TABLE IF NOT EXISTS piece(id TEXT,i INTEGER,data BLOB,PRIMARY KEY(id,i))');this.made=1}
    const used=()=>Number(sql.exec('SELECT COALESCE(SUM(size),0) s FROM item').one().s),gone=x=>{sql.exec('DELETE FROM piece WHERE id=?',x);sql.exec('DELETE FROM item WHERE id=?',x)};
    if(op==='list')return J({l:sql.exec('SELECT id,kind,n,size,who,at,meta FROM item WHERE ok=1 ORDER BY at DESC').toArray(),used:used(),room:ROOM});
    /* what each phone remembers, locked. yesterday's copy is kept too */
    if(op==='sget'||op==='sput'){sql.exec('CREATE TABLE IF NOT EXISTS save(r TEXT PRIMARY KEY,data BLOB,at INTEGER)');const r=u.searchParams.get('r')==='dev'?'dev':'her',row=sql.exec('SELECT data,at FROM save WHERE r=?',r).toArray()[0];
      if(op==='sget')return row?new Response(row.data,{headers:{...h,'content-type':'application/octet-stream'}}):J({e:'none'},404);
      if(q.method!=='POST')return J({e:'post'},405);const b=await q.arrayBuffer();if(b.byteLength<20||b.byteLength>1.8e6)return J({e:'big'},413);
      if(row){const o=sql.exec('SELECT at FROM save WHERE r=?',r+'|old').toArray()[0];if(!o||Date.now()-o.at>864e5)sql.exec('INSERT OR REPLACE INTO save(r,data,at) VALUES(?,?,?)',r+'|old',row.data,Date.now())}
      sql.exec('INSERT OR REPLACE INTO save(r,data,at) VALUES(?,?,?)',r,b,Date.now());return J({ok:1})}
    if(!/^[0-9a-f]{32}$/.test(id))return J({e:'id'},400);
    const it=sql.exec('SELECT * FROM item WHERE id=?',id).toArray()[0];
    if(op==='get'){const r=sql.exec('SELECT data FROM piece WHERE id=? AND i=?',id,Number(u.searchParams.get('i'))|0).toArray()[0];return r?new Response(r.data,{headers:{...h,'content-type':'application/octet-stream'}}):J({e:'none'},404)}
    if(q.method!=='POST')return J({e:'post'},405);
    if(op==='start'){let b;try{b=JSON.parse((await q.text()).slice(0,150000))}catch(e){return J({e:'json'},400)}
      for(const o of sql.exec('SELECT id FROM item WHERE ok=0 AND at<? AND id<>?',Date.now()-864e5,id).toArray())gone(o.id);
      if(it&&it.ok)return J({dup:1});const n=b.n|0,size=Number(b.size)||0;if(!['v','p','s'].includes(b.kind)||n<1||n>230||size<1||size>ONE||typeof b.meta!=='string'||b.meta.length>140000)return J({e:'big'},413);
      if(used()-(it?it.size:0)+size>ROOM)return J({e:'full'},507);
      sql.exec('INSERT OR REPLACE INTO item(id,kind,n,size,who,at,ok,meta) VALUES(?,?,?,?,?,?,0,?)',id,b.kind,n,size,u.searchParams.get('r')==='dev'?'dev':'her',Date.now(),b.meta);return J({have:sql.exec('SELECT i FROM piece WHERE id=?',id).toArray().map(x=>x.i)})}
    if(op==='del'){gone(id);return J({ok:1})}
    if(!it)return J({e:'none'},404);
    if(op==='put'){const i=Number(u.searchParams.get('i'));if(!Number.isInteger(i)||i<0||i>=it.n||it.ok)return J({e:'piece'},400);const d=await q.arrayBuffer();if(!d.byteLength||d.byteLength>PIECE)return J({e:'big'},413);sql.exec('INSERT OR REPLACE INTO piece(id,i,data) VALUES(?,?,?)',id,i,d);return J({ok:1})}
    if(op==='done'){const c=Number(sql.exec('SELECT COUNT(*) c FROM piece WHERE id=?',id).one().c);if(c!==it.n)return J({e:'missing',c},409);sql.exec('UPDATE item SET ok=1,at=? WHERE id=?',Date.now(),id);return J({ok:1})}
    return J({e:'op'},404)}
  kv(){const q=this.st.storage.sql;if(!this.kvm){q.exec('CREATE TABLE IF NOT EXISTS kv(k TEXT PRIMARY KEY,v TEXT)');this.kvm=1}return q}
  who(){const w={her:0,dev:0};for(const s of this.st.getWebSockets()){const r=s.deserializeAttachment()?.r;if(r&&s.readyState===1)w[r]=1}return w}
  tell(){const m=JSON.stringify({t:'who',...this.who()});for(const s of this.st.getWebSockets())try{s.send(m)}catch(e){}}
  async fetch(q){const u_=new URL(q.url);if(u_.pathname.startsWith('/m/'))return this.media(q,u_);const r=u_.searchParams.get('r')==='dev'?'dev':'her',[a,b]=Object.values(new WebSocketPair());for(const s of this.st.getWebSockets(r))try{s.serializeAttachment({r:''});s.close(4000,'opened somewhere else')}catch(e){}this.st.acceptWebSocket(b,[r]);b.serializeAttachment({r});this.tell();b.send(JSON.stringify({t:'kvs',l:this.kv().exec('SELECT k,v FROM kv').toArray().map(x=>[x.k,x.v])}));if(r==='her'){const l=await this.st.storage.get('gifts');if(l&&l.length)b.send(JSON.stringify({t:'notes',l}))}return new Response(null,{status:101,webSocket:a})}
  async webSocketMessage(w,m){if(typeof m!=='string'||m.length>20000)return;const r=w.deserializeAttachment()?.r;if(!r)return;
    if(m.startsWith('{"t":"gift"')&&r==='dev'){let g;try{g=JSON.parse(m)}catch(e){return}const l=(await this.st.storage.get('gifts')||[]).slice(-7);l.push({s:s(g.s,160),at:Date.now()});await this.st.storage.put('gifts',l);for(const o of this.st.getWebSockets('her'))try{o.send(JSON.stringify({t:'notes',l}))}catch(e){}return}
    /* the tree, the bag: kept here so it is the same for both, also when only one is home */
    if(m.startsWith('{"t":"kv"')){let g;try{g=JSON.parse(m)}catch(e){return}if(!/^[a-z]{1,3}:[\w-]{1,28}$/.test(g.k||''))return;const q=this.kv();if(typeof g.v==='string'&&g.v.length<700){if(Number(q.exec('SELECT COUNT(*) c FROM kv').one().c)<700||q.exec('SELECT 1 x FROM kv WHERE k=?',g.k).toArray().length)q.exec('INSERT OR REPLACE INTO kv(k,v) VALUES(?,?)',g.k,g.v)}else q.exec('DELETE FROM kv WHERE k=?',g.k)}
    if(m.startsWith('{"t":"got"')&&r==='her'){await this.st.storage.delete('gifts');return}
    for(const o of this.st.getWebSockets(r==='her'?'dev':'her'))try{o.send(m)}catch(e){}}
  webSocketClose(w){try{w.serializeAttachment({r:''});w.close()}catch(e){}this.tell()}
  webSocketError(w){this.webSocketClose(w)}}
