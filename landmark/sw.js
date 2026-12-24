/* 오프라인 재생. 빌드마다 캐시 이름과 목록이 바뀐다. */
'use strict';
const HASH = 'c09bf257e53e', FILES = [
 "./",
 "assets/about.5aeb467933.js",
 "assets/game.62ef245356.js",
 "assets/host.47478ad6f1.js",
 "assets/style.5e06fd8f5d.css",
 "assets/three-r128.9274bbcec8.min.js",
 "fonts/fonts.a6fd9d59f1.css",
 "fonts/jua-400.008d87add3.woff2",
 "fonts/jua-400.0430748065.woff2",
 "fonts/jua-400.095eb4aa89.woff2",
 "fonts/jua-400.0a175bbc5e.woff2",
 "fonts/jua-400.0b8c80d993.woff2",
 "fonts/jua-400.1e62cc8d72.woff2",
 "fonts/jua-400.22662f1bdb.woff2",
 "fonts/jua-400.2490790e98.woff2",
 "fonts/jua-400.282eafddcf.woff2",
 "fonts/jua-400.2e6a7e9c45.woff2",
 "fonts/jua-400.30cadeee6f.woff2",
 "fonts/jua-400.365382eb7b.woff2",
 "fonts/jua-400.4032a916fa.woff2",
 "fonts/jua-400.494c7fabc5.woff2",
 "fonts/jua-400.4ba9748f66.woff2",
 "fonts/jua-400.549ca8bc36.woff2",
 "fonts/jua-400.552c36a52e.woff2",
 "fonts/jua-400.6646ee34f7.woff2",
 "fonts/jua-400.6e10ba7ae4.woff2",
 "fonts/jua-400.71ca7df86a.woff2",
 "fonts/jua-400.72b13e2343.woff2",
 "fonts/jua-400.7db2743e1c.woff2",
 "fonts/jua-400.807d80a717.woff2",
 "fonts/jua-400.8948e4abe4.woff2",
 "fonts/jua-400.9375110304.woff2",
 "fonts/jua-400.9cab09350b.woff2",
 "fonts/jua-400.a2691ce76c.woff2",
 "fonts/jua-400.a317499f46.woff2",
 "fonts/jua-400.a3ccde3a93.woff2",
 "fonts/jua-400.a948c07e7d.woff2",
 "fonts/jua-400.af9bd273a3.woff2",
 "fonts/jua-400.c3d0bdf34e.woff2",
 "fonts/jua-400.cbceaea6ce.woff2",
 "fonts/jua-400.d50ad03046.woff2",
 "fonts/jua-400.e680b3c36f.woff2",
 "fonts/jua-400.ed377fbddd.woff2",
 "fonts/nanumgothic-700.0309db8bc9.woff2",
 "fonts/nanumgothic-700.046ad9d6d9.woff2",
 "fonts/nanumgothic-700.06fd4df506.woff2",
 "fonts/nanumgothic-700.0c1748c8ee.woff2",
 "fonts/nanumgothic-700.0d1b8ee1c4.woff2",
 "fonts/nanumgothic-700.1afdc97df9.woff2",
 "fonts/nanumgothic-700.33a239afec.woff2",
 "fonts/nanumgothic-700.3dd94111b5.woff2",
 "fonts/nanumgothic-700.46a58f9827.woff2",
 "fonts/nanumgothic-700.4aeb7d568a.woff2",
 "fonts/nanumgothic-700.5088e736f7.woff2",
 "fonts/nanumgothic-700.626d7f0b95.woff2",
 "fonts/nanumgothic-700.6a266afd73.woff2",
 "fonts/nanumgothic-700.6fb664648a.woff2",
 "fonts/nanumgothic-700.83028d9314.woff2",
 "fonts/nanumgothic-700.848aa779f2.woff2",
 "fonts/nanumgothic-700.8735ddc916.woff2",
 "fonts/nanumgothic-700.89149d17cf.woff2",
 "fonts/nanumgothic-700.93b1396c7a.woff2",
 "fonts/nanumgothic-700.95668a1c63.woff2",
 "fonts/nanumgothic-700.9700155ea5.woff2",
 "fonts/nanumgothic-700.971a2ddc42.woff2",
 "fonts/nanumgothic-700.9df757d4fa.woff2",
 "fonts/nanumgothic-700.a037e25cee.woff2",
 "fonts/nanumgothic-700.a379b1c96e.woff2",
 "fonts/nanumgothic-700.a7f507a6c4.woff2",
 "fonts/nanumgothic-700.a98b4ff15d.woff2",
 "fonts/nanumgothic-700.a9f267bcac.woff2",
 "fonts/nanumgothic-700.ab035c489d.woff2",
 "fonts/nanumgothic-700.ab5eeea313.woff2",
 "fonts/nanumgothic-700.b48b90f3b7.woff2",
 "fonts/nanumgothic-700.b91ab00d4e.woff2",
 "fonts/nanumgothic-700.bd95869735.woff2",
 "fonts/nanumgothic-700.cbf689b32a.woff2",
 "fonts/nanumgothic-700.cbfd23fe93.woff2",
 "fonts/nanumgothic-700.d64dc8838f.woff2",
 "fonts/nanumgothic-700.dbb27ac950.woff2",
 "fonts/nanumgothic-800.033ad82bc2.woff2",
 "fonts/nanumgothic-800.0bca6a0360.woff2",
 "fonts/nanumgothic-800.0ecc8975d0.woff2",
 "fonts/nanumgothic-800.15250efaff.woff2",
 "fonts/nanumgothic-800.1b4568da24.woff2",
 "fonts/nanumgothic-800.1e3aa5e5ce.woff2",
 "fonts/nanumgothic-800.2266c03bf9.woff2",
 "fonts/nanumgothic-800.2363f6571f.woff2",
 "fonts/nanumgothic-800.270442678d.woff2",
 "fonts/nanumgothic-800.32891b88c6.woff2",
 "fonts/nanumgothic-800.3c70f3f10e.woff2",
 "fonts/nanumgothic-800.3e454e7aad.woff2",
 "fonts/nanumgothic-800.4d5f67df94.woff2",
 "fonts/nanumgothic-800.4da09c6c94.woff2",
 "fonts/nanumgothic-800.4fb00b7526.woff2",
 "fonts/nanumgothic-800.54e9fbf219.woff2",
 "fonts/nanumgothic-800.612335b77d.woff2",
 "fonts/nanumgothic-800.63ff9b592d.woff2",
 "fonts/nanumgothic-800.68db2a7bd0.woff2",
 "fonts/nanumgothic-800.69abcb8d99.woff2",
 "fonts/nanumgothic-800.6befd79924.woff2",
 "fonts/nanumgothic-800.7b85ceff78.woff2",
 "fonts/nanumgothic-800.85d996303b.woff2",
 "fonts/nanumgothic-800.95aeb27b0a.woff2",
 "fonts/nanumgothic-800.9643ca8a04.woff2",
 "fonts/nanumgothic-800.9ced6b3a8c.woff2",
 "fonts/nanumgothic-800.bb9a4da0d0.woff2",
 "fonts/nanumgothic-800.bf4eca84f2.woff2",
 "fonts/nanumgothic-800.c24aea5677.woff2",
 "fonts/nanumgothic-800.cafd14a8e0.woff2",
 "fonts/nanumgothic-800.ced82eb8af.woff2",
 "fonts/nanumgothic-800.d97f7e7bca.woff2",
 "fonts/nanumgothic-800.e5afd4b3ba.woff2",
 "fonts/nanumgothic-800.e76a7acceb.woff2",
 "fonts/nanumgothic-800.e8a26dffa5.woff2",
 "fonts/nanumgothic-800.f5b9f92cb0.woff2",
 "fonts/nanumgothic-800.f5c512b8f4.woff2",
 "icons/favicon-32.png",
 "icons/icon-192.png",
 "licenses/Jua-OFL.txt",
 "licenses/NanumGothic-OFL.txt",
 "licenses/three-MIT.txt",
 "manifest.webmanifest"
];
const ROOT = new URL('./', self.location.href), NAME = 'landmark:' + ROOT.pathname + ':', CACHE = NAME + HASH;
const LIST = new Map(FILES.map(f => [new URL(f, ROOT).href, 1])), HOME = ROOT.href, WAIT = 4000;
/* a host may answer with a redirect (/index.html to /); a redirected copy cannot be served for a page load */
const plain = async r => r.redirected ? new Response(await r.blob(), { status: r.status, headers: r.headers }) : r;
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await Promise.all([...LIST.keys()].map(async u => { const r = await fetch(u, { cache: u.includes('/assets/') || u.includes('/fonts/') ? 'default' : 'no-cache' }); if (!r.ok) throw new Error(r.status + ' ' + u); await c.put(u, await plain(r)); }));
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(NAME) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
const kept = u => caches.open(CACHE).then(c => c.match(u, { ignoreVary: true }));
/* the page itself: the network first, the kept copy when it is slow or gone. The kept copy is never replaced here, so it always matches the kept scripts. */
async function page(q) {
  const net = fetch(q), old = await kept(HOME); if (!old) return net;
  let t; const late = new Promise(r => { t = setTimeout(r, WAIT); }); net.catch(() => {});
  try { const r = await Promise.race([net, late]); return r && r.status < 500 ? r : old; } catch (x) { return old; } finally { clearTimeout(t); }
}
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || !u.href.startsWith(ROOT.href)) return;
  const bare = u.origin + u.pathname;
  if (bare === HOME || bare === HOME + 'index.html') { if (q.mode === 'navigate') e.respondWith(page(q)); return; }
  if (LIST.has(bare)) e.respondWith(kept(bare).then(r => r || fetch(q)));
});
