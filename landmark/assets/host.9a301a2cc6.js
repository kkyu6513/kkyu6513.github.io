/* 게임이 기대하는 '상태 보관소'를 브라우저 저장소로 구현한다. 기록·내 땅·랜드마크마다의 진행(쉬움~장인)은 게임이 직접 저장하고, 여기서는 닫을 때 화면에 있던 판과 소리·하늘 상태만 맡는다. */
(() => {
  'use strict';
  const KEY = 'landmark.session.v1', OURS = /^landmark\.(done\.v1|splash|quality\.v1|ambient\.v1|story\.v1|turnTip|easy\.coach|session\.v1|world\.(v1|at|coach|left)|master\.v1\.(sagrada|paris_gothic|seoul_gate|beijing_temple|london_bridge|himeji_castle|washington_capitol|paris_tower)|play\.(at|v1\.(sagrada|paris_gothic|seoul_gate|beijing_temple|london_bridge|himeji_castle|washington_capitol|paris_tower)))$|^(sagradafamilia|sagrada|paris_gothic|seoul_gate|beijing_temple|london_bridge|himeji_castle|washington_capitol|paris_tower)\.best(1|\.l\d\.o\w+)$/;      // the ids are filled in by the build
  let data, take = null, armed = false, timer = 0;
  try { const d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && typeof d === 'object') data = d; } catch (e) { /* private mode, or not ours */ }
  function save() {
    clearTimeout(timer); timer = 0; if (!armed || !take) return;
    try {
      const s = take(), live = s.phase === 'play' && s.placed.length > 0;      // a master site has its own save and an empty list here
      const o = live ? s : { cyc: s.cyc, muted: s.muted };
      if (live) { delete o.masters; delete o.plays; delete o.story; delete o.land; delete o.landAt; delete o.done; }
      localStorage.setItem(KEY, JSON.stringify(o));
    } catch (e) { /* private mode, or full */ }
  }
  const soon = () => { if (!timer) timer = setTimeout(save, 1200); };
  window.landmarkHost = {
    hot: { data, snapshot: f => { take = f; } },
    /* only this game's keys: other pages may share the origin */
    wipe() {
      armed = false; clearTimeout(timer);
      for (const st of ['localStorage', 'sessionStorage']) try { const s = window[st]; Object.keys(s).filter(k => OURS.test(k)).forEach(k => s.removeItem(k)); } catch (e) { /* private mode */ }
      try { Storage.prototype.setItem = () => {}; } catch (e) { /* nothing more to do */ }      // the game saves once more on the way out; this page is done writing
      location.reload();
    }
  };
  window.addEventListener('load', () => { armed = true; });
  for (const e of ['pointerup', 'keyup']) window.addEventListener(e, soon, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  window.addEventListener('pagehide', save);
  if (window.landmarkSplash) window.landmarkSplash.progress(0.4);      // three.js is in
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || local && location.protocol === 'http:')) window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => { /* the game runs without it */ }); });
})();
