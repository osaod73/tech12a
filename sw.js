// غيّر رقم الإصدار عند تعديل أي ملف غير tech12a.csv
const VERSION="tech12a-v1", DATA="tech12a-data", CSV="tech12a.csv";
const FILES=["fonts/AppArabic-400.woff", "fonts/AppLatin-400.woff", "fonts/AppLatin-700.woff", "./", "index.html", "manifest.webmanifest", "assets/about.png", "assets/bin16.png", "assets/bin2.png", "assets/bin24.png", "assets/bin32.png", "assets/bin4.png", "assets/bin48.png", "assets/bin56.png", "assets/bin8.png", "assets/click.mp3", "assets/exceed.png", "assets/exit.png", "assets/f.png", "assets/facebook.png", "assets/fail.mp3", "assets/fail.png", "assets/home.png", "assets/mute.png", "assets/n1.png", "assets/n2.png", "assets/n3.png", "assets/n4.png", "assets/new.png", "assets/next.png", "assets/pass.mp3", "assets/pass.png", "assets/passlogo.png", "assets/prev.png", "assets/q1138.png", "assets/q1219.png", "assets/q1223.png", "assets/result.png", "assets/return.png", "assets/review.png", "assets/speaker.png", "assets/t.png", "assets/tec12acover.jpg", "assets/tech12a.png", "assets/timeless.png", "assets/timer.png", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png"];
const fresh=url=>fetch(url,{cache:"reload"}).then(r=>{if(!r.ok)throw new Error(url);return r});
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const shell=await caches.open(VERSION);
 await Promise.all(FILES.map(async f=>shell.put(f,await fresh(f))));
 await(await caches.open(DATA)).put(CSV,await fresh(CSV));
 await self.skipWaiting()})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith("tech12a-")&&k!==VERSION&&k!==DATA)await caches.delete(k);
 await self.clients.claim()})()));
// الأسئلة: من الخادم أولاً، ومن النسخة المحفوظة عند انقطاع الاتصال أو بطئه
async function data(request){const cache=await caches.open(DATA);
 try{const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),4000);
  const res=await fetch(request.url,{cache:"no-store",signal:ctl.signal}),body=await res.arrayBuffer();clearTimeout(timer);
  const head=new TextDecoder().decode(body.slice(0,200));
  if(!res.ok||!/Ch[^;,]*[;,]\s*Lrn/.test(head))throw new Error("bad data");
  const make=()=>new Response(body,{headers:{"Content-Type":"text/csv; charset=utf-8"}});
  await cache.put(CSV,make());return make()}
 catch(e){return(await cache.match(CSV))||Response.error()}}
// باقي الملفات: من النسخة المحفوظة (مع دعم طلبات الصوت المجزأة في Safari)
async function asset(request){const cache=await caches.open(VERSION);
 const hit=await cache.match(request,{ignoreSearch:true});if(!hit)return fetch(request);
 const m=/bytes=(\d+)-(\d*)/.exec(request.headers.get("range")||"");if(!m)return hit;
 const buf=await hit.arrayBuffer(),start=+m[1],end=m[2]?Math.min(+m[2],buf.byteLength-1):buf.byteLength-1;
 return new Response(buf.slice(start,end+1),{status:206,headers:{"Content-Type":hit.headers.get("Content-Type")||"audio/mpeg","Content-Range":`bytes ${start}-${end}/${buf.byteLength}`,"Content-Length":String(end-start+1)}})}
self.addEventListener("fetch",e=>{const url=new URL(e.request.url);
 if(e.request.method!=="GET")return;
 if(url.origin!==location.origin)return;
 if(url.pathname.endsWith("/"+CSV)){if(!url.searchParams.has("fresh"))e.respondWith(data(e.request));return}
 e.respondWith(asset(e.request))});
