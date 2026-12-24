/* 정보 창 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id), host = window.landmarkHost, box = $('about'), main = $('aboutMain'), ask = $('aboutAsk'); let back = null;
  /* the same switch as in the pause sheet: this one presses that one */
  const amb = () => { let on = true; try { on = localStorage.getItem('landmark.ambient.v1') !== 'off'; } catch (e) { /* private mode */ } const b = $('abAmb'); b.setAttribute('aria-checked', on); b.dataset.c = on ? 'olive' : 'cream'; b.lastChild.data = on ? '켜짐' : '꺼짐'; };
  $('abAmb').addEventListener('click', () => { $('ambSw').click(); amb(); if (host.kit) host.kit.dressIn(box); });
  const show = q => { amb(); main.hidden = q; ask.hidden = !q; box.setAttribute('aria-labelledby', q ? 'aboutAskTitle' : 'aboutTitle'); if (host.kit) host.kit.dressIn(box); (q ? $('aboutKeep') : $('aboutClose')).focus({ preventScroll: true }); };
  const open = () => { back = document.activeElement; box.hidden = false; show(false); box.querySelector('.abtext').scrollTop = 0; };
  const close = () => { box.hidden = true; if (back) back.focus({ preventScroll: true }); };
  for (const b of document.querySelectorAll('.abopen')) b.addEventListener('click', open);
  $('aboutClose').addEventListener('click', close); $('aboutWipe').addEventListener('click', () => show(true)); $('aboutKeep').addEventListener('click', () => show(false));
  $('aboutDrop').addEventListener('click', () => { $('aboutDrop').disabled = true; host.wipe(); });
  box.addEventListener('click', e => { if (e.target === box) close(); });
  /* first in line, so the pause sheet below does not hear the same key */
  window.addEventListener('keydown', e => {
    if (box.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (main.hidden) show(false); else close(); }
    else if (e.key === 'Tab') { e.preventDefault(); e.stopImmediatePropagation(); const l = [...box.querySelectorAll('button,a[href]')].filter(b => b.offsetWidth), i = l.indexOf(document.activeElement); l[(i + (e.shiftKey ? -1 : 1) + l.length) % l.length].focus(); }
  }, true);
})();
