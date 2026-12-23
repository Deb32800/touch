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
export default {async fetch(q,env){const u=new URL(q.url),o=q.headers.get('origin'),h=head(o);if(q.method==='OPTIONS')return new Response(null,{headers:h});
  if(u.pathname==='/ai'&&q.method==='POST'){let b;try{b=JSON.parse((await q.text()).slice(0,6000))}catch(e){return new Response('{}',{status:400,headers:h})}if(!await good(b.k))return new Response('{}',{status:403,headers:h});return new Response(JSON.stringify({t:await ai(env,b.kind,b.ctx)}),{headers:h})}
  if(u.pathname==='/ws'){if(q.headers.get('upgrade')!=='websocket'||!OK.test(o||'')||!await good(u.searchParams.get('k')))return new Response('no',{status:403});return env.HOUSE.get(env.HOUSE.idFromName('ghar')).fetch(q)}
  return new Response('meow. the house is open.',{headers:{'content-type':'text/plain'}})}};
/* the one room both phones meet in */
export class House{constructor(st){this.st=st}
  who(){const w={her:0,dev:0};for(const s of this.st.getWebSockets()){const r=s.deserializeAttachment()?.r;if(r&&s.readyState===1)w[r]=1}return w}
  tell(){const m=JSON.stringify({t:'who',...this.who()});for(const s of this.st.getWebSockets())try{s.send(m)}catch(e){}}
  async fetch(q){const r=new URL(q.url).searchParams.get('r')==='dev'?'dev':'her',[a,b]=Object.values(new WebSocketPair());for(const s of this.st.getWebSockets(r))try{s.serializeAttachment({r:''});s.close(4000,'opened somewhere else')}catch(e){}this.st.acceptWebSocket(b,[r]);b.serializeAttachment({r});this.tell();if(r==='her'){const l=await this.st.storage.get('gifts');if(l&&l.length)b.send(JSON.stringify({t:'notes',l}))}return new Response(null,{status:101,webSocket:a})}
  async webSocketMessage(w,m){if(typeof m!=='string'||m.length>20000)return;const r=w.deserializeAttachment()?.r;if(!r)return;
    if(m.startsWith('{"t":"gift"')&&r==='dev'){let g;try{g=JSON.parse(m)}catch(e){return}const l=(await this.st.storage.get('gifts')||[]).slice(-7);l.push({s:s(g.s,160),at:Date.now()});await this.st.storage.put('gifts',l);for(const o of this.st.getWebSockets('her'))try{o.send(JSON.stringify({t:'notes',l}))}catch(e){}return}
    if(m.startsWith('{"t":"got"')&&r==='her'){await this.st.storage.delete('gifts');return}
    for(const o of this.st.getWebSockets(r==='her'?'dev':'her'))try{o.send(m)}catch(e){}}
  webSocketClose(w){try{w.serializeAttachment({r:''});w.close()}catch(e){}this.tell()}
  webSocketError(w){this.webSocketClose(w)}}
