(() => {
'use strict';
const $ = id => document.getElementById(id);
if (!window.THREE) { $('fail').hidden = false; return; }

/* =========================================================
   1. The basilica on its little island, sculpted from smooth bevelled forms
      x: Glory façade (−) → apse (+), y: up, z: Passion (−) → Nativity (+).
      1 unit ≈ 1.15 m, so tower heights keep the real hierarchy. Every piece is one merged geometry;
      colour is baked per vertex as (palette role, shade). The 'glow' weight is 0..1 for emitters,
      −1 for coursed stone blocks and −2 for coursed drums (joints are drawn in the shader).
   ========================================================= */
/* A landmark is one object of this shape; the engine reads everything through LM, the chosen one. */
const SAGRADA = { id: 'sagrada', displayName: '바르셀로나의 첨탑 대성당', lede: '백 년 넘게 지어 온 첨탑 숲 대성당.<br>마지막 조각은 당신 차례입니다.', view: 1.98,
COUNTS: [[77, 126, 199], [108, 204, 309]],
MODEL_H: 156,
COLOR_KEYS: ['main', 'nat', 'roof', 'accent'],
ROLE_KEYS: ['main', 'base', 'dark', 'accent', 'roof', 'glass', 'grass', 'leaf', 'soil', 'rock', 'glow', 'nat', 'white', 'orange', 'purple', 'cool', 'cypress', 'pane', 'slot', 'pas'],
PALETTES: [
  { id:'day', main:'#cf9f5c', base:'#dfb878', dark:'#3f2a22', accent:'#f5a900', roof:'#c92a1c', glass:'#1597dc', grass:'#5fb52c', leaf:'#23853a', soil:'#74421f', rock:'#8f8069', glow:'#ff9420', nat:'#a8682f', white:'#ece0c2', pas:'#bcc0ba', orange:'#ee6a12', purple:'#7a33a6', cool:'#1478b4', cypress:'#1c7038', pane:'#47566a', slot:'#4f3828',
    sun:'#ffe9c4', sunI:1.22, sky:'#bcd8ff', ground:'#8a6240', hemiI:0.42, rim:'#ffd9a0', rimI:0.28, glowK:0.4, lamp:0.4, exposure:1 },
  { id:'dusk', main:'#cf9f62', base:'#dfb67c', dark:'#40262a', accent:'#ffc22e', roof:'#bc2c22', glass:'#2c80c4', grass:'#78b030', leaf:'#467f28', soil:'#683822', rock:'#927360', glow:'#ff8a1c', nat:'#9c5f3c', white:'#f0dabc', pas:'#bfb8ac', orange:'#ec6414', purple:'#7a2f94', cool:'#2f74b0', cypress:'#2c6c38', pane:'#dc7a24', slot:'#74382a',
    sun:'#ffd8ac', sunI:1.28, sky:'#e2c6b8', ground:'#8a5a40', hemiI:0.46, rim:'#ffa262', rimI:0.36, glowK:0.8, lamp:1, exposure:1 },
  { id:'night', main:'#a08f78', base:'#b5a68f', dark:'#28221f', accent:'#ffc93a', roof:'#93332a', glass:'#2f86b4', grass:'#40682f', leaf:'#2a5a30', soil:'#473628', rock:'#6b645a', glow:'#ffa030', nat:'#855f40', white:'#c6c0b2', pas:'#a2a49f', orange:'#c5642c', purple:'#644088', cool:'#2a6f98', cypress:'#235236', pane:'#ffac38', slot:'#8a5630',
    sun:'#e0e4ea', sunI:0.8, sky:'#99a2b4', ground:'#7a6048', hemiI:0.55, rim:'#a9bbdc', rimI:0.26, glowK:1.1, lamp:2, exposure:1 }
],
ORDERS: [{ stages: [
  { name: '섬과 광장',         panels: ['isle'] },
  { name: '회랑과 성구실',     panels: ['cloister', 'sacristy'] },
  { name: '측랑과 신랑',       panels: ['aisle', 'nave'] },
  { name: '익랑과 후진',       panels: ['arm', 'crossing', 'choir', 'chapel'] },
  { name: '지붕',              panels: ['roof', 'roofArm', 'roofApse'] },
  { name: '세 파사드',       panels: ['nativity', 'passion', 'pasPorch', 'pasGal', 'glory', 'gloPorch'] },
  { name: '열두 종탑',         panels: ['bell'] },
  { name: '첨탑 장식',         panels: ['pinn', 'cypress'] },
  { name: '네 귀 탑과 별 탑',  panels: ['evan', 'mary', 'star'] },
  { name: '중앙 탑과 십자가',  panels: ['jesus', 'cross'] }
] }, { stages: [                      // how a masonry church goes up on site, trade by trade
  { name: '부지와 터파기',     cap: '땅을 고르고 건물이 앉을 자리를 파냅니다.' },
  { name: '기초와 지하 성당',  cap: '건물의 무게를 땅에 전하는 기초를 놓습니다.' },
  { name: '기둥과 버팀벽',     cap: '기둥과 버팀벽이 먼저 서서 하중을 받습니다.' },
  { name: '벽체',              cap: '기둥 사이에 벽을 쌓고 창 자리는 비워 둡니다.' },
  { name: '볼트와 지붕',       cap: '벽 위에 볼트를 얹고 지붕을 덮습니다.' },
  { name: '파사드 구조',       cap: '출입구와 박공이 있는 정면을 세웁니다.' },
  { name: '종탑 몸체',         cap: '종탑을 아래에서부터 한 단씩 쌓아 올립니다.' },
  { name: '가운데 탑들',       cap: '건물 한가운데 위로 높은 탑들을 올립니다.' },
  { name: '창호와 색유리',     cap: '비워 둔 창 자리에 창틀과 색유리를 끼웁니다.' },
  { name: '첨탑 장식과 조각',  cap: '꼭대기 장식과 조각을 올립니다.' },
  { name: '회랑과 조경',       cap: '둘레 건물을 짓고 길과 나무를 정돈합니다.' }
] }],
TRADE_NAME: { ground: '땅', foundation: '기초', frame: '기둥', wall: '벽', roof: '지붕', facade: '구조', tower: '몸체', central: '몸체', glazing: '창호', ornament: '장식', site: '', kerb: '경계석' },
PANEL_NAME: { isle:'섬과 광장', cloister:'회랑', sacristy:'성구실', aisle:'측랑', nave:'신랑', arm:'익랑', crossing:'교차부', choir:'성가대석', chapel:'후진 경당',
  roof:'신랑 지붕', roofArm:'익랑 지붕', roofApse:'후진 지붕', nativity:'동쪽 파사드', passion:'서쪽 파사드', pasPorch:'서쪽 파사드 기둥', pasGal:'서쪽 파사드 박공 회랑', glory:'남쪽 정면', gloPorch:'남쪽 정면 현관',
  bell:'종탑', pinn:'모자이크 첨탑', cypress:'사이프러스 나무', evan:'네 귀 탑', mary:'별 탑', star:'열두 꼭지 별', jesus:'중앙 탑', cross:'십자가' } };
const LEVELS = [{ name: '쉬움', hints: 3 }, { name: '보통', hints: 2 }, { name: '어려움', hints: 1 }, { name: '장인', hints: 1 }];
let STAGES = SAGRADA.ORDERS[0].stages;
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function h3(x, y, z) {                                // cheap integer hash → 0..1
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0;
  n = Math.imul(n ^ (n >>> 13), 1103515245);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function buildModel(level, order, hook) {
  const M = 0, B = 1, D = 2, A = 3, R = 4, G = 5, GR = 6, LF = 7, SO = 8, RK = 9, GL = 10, NA = 11, W = 12, OR = 13, PU = 14, CO = 15, CY = 16, PN = 17, SL = 18, PA = 19;
  const STONE = { [M]: 1, [B]: 1, [NA]: 1, [W]: 1, [PA]: 1 };        // roles that get stone courses in the shader
  const TAU = Math.PI * 2, Y0 = 5;
  let seed = 20261223;
  const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rr = (a, b) => a + (b - a) * rnd();
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  /* ---------- a tiny sculpting kit ---------- */
  const pieces = [];
  let cur = null;
  const piece = (part, panel, key) => { cur = { part, panel, key: key || part, p: [], n: [], r: [], s: [], g: [], b: [], halos: [], lamp: null, ox: 0, oy: 0, oz: 0, ry: 0, td: 0.9 }; pieces.push(cur); return cur; };
  /* a prototype is sculpted once around its own origin; every repeat shares that geometry */
  const protos = [];
  const proto = fn => { cur = { p: [], n: [], r: [], s: [], g: [], b: [], halos: [] }; protos.push(cur); fn(); return cur; };
  const inst = (part, panel, key, src, ox, oz, ry, oy) => { const q = { part, panel, key, src, halos: src.halos, lamp: null, ox, oy: oy || 0, oz, ry: ry || 0, td: 0.9 }; pieces.push(q); return q; };
  /* every element carries the trade that puts it up on site */
  let T = null;
  const tag = (t, fn) => { const was = T; T = t; fn(); T = was; };
  const begin = () => cur.b.push({ s: cur.s.length, t: cur.lock || (DEF[cur.panel] === 'site' && 'site') || T || DEF[cur.panel] || 'wall' });
  const DEF = { roof: 'roof', roofArm: 'roof', roofApse: 'roof', nativity: 'facade', passion: 'facade', pasPorch: 'facade', pasGal: 'facade', glory: 'facade', gloPorch: 'facade', bell: 'tower', pinn: 'ornament', cypress: 'ornament', evan: 'central', mary: 'central', jesus: 'central', star: 'ornament', cross: 'ornament', cloister: 'site', sacristy: 'site' };
  const ground = y => 0.8 + 0.2 * sstep(-3, 16, y);
  const fnv = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  /* one triangle; winding is fixed against the supplied normals so nothing ends up inside out */
  function tri(a, b, c, na, nb, nc, role, sa, sb, sc, glow) {
    e1.subVectors(b, a); e2.subVectors(c, a); fnv.crossVectors(e1, e2);
    if (fnv.lengthSq() < 1e-10) return;
    fnv.normalize();
    if (na) { if (fnv.x * (na.x + nb.x + nc.x) + fnv.y * (na.y + nb.y + nc.y) + fnv.z * (na.z + nb.z + nc.z) < 0) { let t = b; b = c; c = t; t = nb; nb = nc; nc = t; t = sb; sb = sc; sc = t; } }
    else na = nb = nc = fnv;
    cur.p.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    cur.n.push(na.x, na.y, na.z, nb.x, nb.y, nb.z, nc.x, nc.y, nc.z);
    cur.r.push(role, role, role); cur.s.push(sa, sb, sc); cur.g.push(glow, glow, glow);
  }
  const mat = (pos, rot, scl) => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    if (rot) q.setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2], 'YXZ'));
    const s = scl == null ? V(1, 1, 1) : typeof scl === 'number' ? V(scl, scl, scl) : V(scl[0], scl[1], scl[2]);
    return m.compose(V(pos[0], pos[1], pos[2]), q, s);
  };
  /* add any three.js geometry: bakes a bottom-to-top gradient, lighter tops, darker undersides,
     a per-element tint (hand-painted blocks) and a darker band near the ground */
  function add(geo, m, role, o) {
    o = o || {}; begin();
    const src = geo.index ? geo.toNonIndexed() : geo, P = src.attributes.position, Nn = o.smooth ? src.attributes.normal : null;
    const n = P.count, pts = new Array(n), nrm = Nn ? new Array(n) : null, nm = Nn ? new THREE.Matrix3().getNormalMatrix(m) : null;
    let y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < n; i++) {
      const v = pts[i] = V(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(m);
      if (v.y < y0) y0 = v.y; if (v.y > y1) y1 = v.y;
      if (Nn) nrm[i] = V(Nn.getX(i), Nn.getY(i), Nn.getZ(i)).applyMatrix3(nm).normalize();
    }
    const span = Math.max(0.001, y1 - y0), glow = o.glow || (STONE[role] && !o.plain && span > 2.2 ? -1 : 0);
    const tint = (o.shade || 1) * (o.tint != null ? o.tint : 0.955 + 0.09 * rnd());
    const lo = o.lo != null ? o.lo : span < 3 ? 0.93 : 0.8, hi = o.hi != null ? o.hi : 1.06;
    const sh = (v, ny) => glow >= 1 ? (o.shade || 1) * (0.92 + 0.16 * (v.y - y0) / span)
      : tint * (lo + (hi - lo) * (v.y - y0) / span) * (ny > 0.55 ? 1.09 : ny < -0.55 ? 0.72 : 1) * ground(v.y);
    for (let i = 0; i < n; i += 3) {
      const a = pts[i], b = pts[i + 1], c = pts[i + 2];
      if (Nn) tri(a, b, c, nrm[i], nrm[i + 1], nrm[i + 2], role, sh(a, nrm[i].y), sh(b, nrm[i + 1].y), sh(c, nrm[i + 2].y), glow);
      else {
        e1.subVectors(b, a); e2.subVectors(c, a); const ny = e1.z * e2.x - e1.x * e2.z, l = Math.hypot(e1.y * e2.z - e1.z * e2.y, ny, e1.x * e2.y - e1.y * e2.x) || 1;
        tri(a, b, c, null, null, null, role, sh(a, ny / l), sh(b, ny / l), sh(c, ny / l), glow);
      }
    }
  }
  /* chamfered box: 6 faces, 12 edge bevels, 8 corner facets */
  const boxCache = {};
  function cboxGeo(w, h, d, c) {
    const k = w + '|' + h + '|' + d + '|' + c;
    if (boxCache[k]) return boxCache[k];
    c = Math.min(c, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01);
    const hx = w / 2, hy = h / 2, hz = d / 2, out = [];
    const face = pts => {
      const cx = pts.reduce((s, p) => s + p[0], 0), cy = pts.reduce((s, p) => s + p[1], 0), cz = pts.reduce((s, p) => s + p[2], 0);
      for (let i = 1; i < pts.length - 1; i++) {
        let a = pts[0], b = pts[i], q = pts[i + 1];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = q[0] - a[0], vy = q[1] - a[1], vz = q[2] - a[2];
        if ((uy * vz - uz * vy) * cx + (uz * vx - ux * vz) * cy + (ux * vy - uy * vx) * cz < 0) { const t = b; b = q; q = t; }
        out.push(a[0], a[1], a[2], b[0], b[1], b[2], q[0], q[1], q[2]);
      }
    };
    const X = (s, a, b) => [s * hx, a * (hy - c), b * (hz - c)], Y = (s, a, b) => [a * (hx - c), s * hy, b * (hz - c)], Z = (s, a, b) => [a * (hx - c), b * (hy - c), s * hz];
    for (const s of [-1, 1]) {
      face([X(s, -1, -1), X(s, 1, -1), X(s, 1, 1), X(s, -1, 1)]);
      face([Y(s, -1, -1), Y(s, 1, -1), Y(s, 1, 1), Y(s, -1, 1)]);
      face([Z(s, -1, -1), Z(s, 1, -1), Z(s, 1, 1), Z(s, -1, 1)]);
      for (const t of [-1, 1]) {
        face([X(s, t, -1), X(s, t, 1), Y(t, s, 1), Y(t, s, -1)]);
        face([X(s, -1, t), X(s, 1, t), Z(t, s, 1), Z(t, s, -1)]);
        face([Y(s, -1, t), Y(s, 1, t), Z(t, 1, s), Z(t, -1, s)]);
        for (const u of [-1, 1]) face([X(s, t, u), Y(t, s, u), Z(u, s, t)]);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
    return boxCache[k] = g;
  }
  const box = (w, h, d, c, pos, role, o, rot) => add(cboxGeo(w, h, d, c), mat(pos, rot), role, o);
  /* lathe: profile rows are [radius, y, role?]; a role holds until the next one given */
  function lathe(cx, cz, prof, segs, o) {
    o = o || {}; begin();
    prof = prof.reduce((out, p) => {                    // drop repeated points, keeping the role change
      const q = out[out.length - 1];
      if (q && Math.abs(q[0] - p[0]) < 1e-6 && Math.abs(q[1] - p[1]) < 1e-6) { if (p[2] != null) q[2] = p[2]; } else out.push(p.slice());
      return out;
    }, []);
    const n = prof.length, nr = [], ao = [];
    let y0 = Infinity, y1 = -Infinity;
    for (const p of prof) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let i = 0; i < n; i++) {
      const a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)];
      let dr = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dr, dy) || 1;
      nr.push([dy / l, -dr / l]);
      const bend = i > 0 && i < n - 1 ? (a[0] + b[0]) / 2 - prof[i][0] : 0;      // crease → darker, ridge → lighter
      ao.push(1 - 0.22 * clamp01(bend / 0.5) + 0.07 * clamp01(-bend / 0.5));
    }
    const span = Math.max(0.001, y1 - y0), tint = (o.shade || 1) * (0.97 + 0.06 * rnd()), ph = o.phase || 0, id = Math.floor(rnd() * 9999);
    const P = (i, j) => { const a = ph + j / segs * TAU; return V(cx + prof[i][0] * Math.cos(a), prof[i][1], cz + prof[i][0] * Math.sin(a)); };
    const Nv = (i, j) => { const a = ph + j / segs * TAU; return V(nr[i][0] * Math.cos(a), nr[i][1], nr[i][0] * Math.sin(a)); };
    const S = (i, j) => tint * ao[i] * (0.8 + 0.27 * (prof[i][1] - y0) / span) * (nr[i][1] > 0.55 ? 1.08 : 1) * ground(prof[i][1]) * (0.955 + 0.09 * h3(i, j % segs, id));
    let role = o.role != null ? o.role : M;
    for (let i = 0; i < n - 1; i++) {
      if (prof[i][2] != null) role = prof[i][2];
      for (let j = 0; j < segs; j++) {
        const rl = o.roleFn ? o.roleFn(i, j, role) : role;
        const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
        const na = Nv(i, j), nb = Nv(i + 1, j), nc = Nv(i + 1, j + 1), nd = Nv(i, j + 1);
        const sa = S(i, j), sb = S(i + 1, j), sc = S(i + 1, j + 1), sd = S(i, j + 1);
        tri(a, b, c, na, nb, nc, rl, sa, sb, sc, STONE[rl] && !o.plain ? -2 : 0);
        tri(a, c, d, na, nc, nd, rl, sa, sc, sd, STONE[rl] && !o.plain ? -2 : 0);
      }
    }
  }
  /* extruded outline with a bevel; pts are [u, y]; the solid runs from d = 0 to depth */
  function extrude(pts, holes, depth, bevel, m, role, o) {
    const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
    for (const h of holes || []) sh.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1]))));
    const g = new THREE.ExtrudeGeometry(sh, { depth: depth - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1, curveSegments: 4 });
    g.translate(0, 0, bevel);
    add(g, m, role, o);
    g.dispose();
  }
  const frame = (o, u, y, d) => new THREE.Matrix4().makeBasis(u, y, d).setPosition(o);
  const UP = V(0, 1, 0);
  /* a horizontal slab from an outline in plan: pts are [x, z] */
  const slab = (pts, y0, h, bevel, role, o) => extrude(pts.map(p => [p[0], -p[1]]), null, h, bevel, frame(V(0, y0, 0), V(1, 0, 0), V(0, 0, -1), UP), role, o);
  const ball = (r, pos, role, o, scl) => add(new THREE.IcosahedronGeometry(r, 1), mat(pos, null, scl), role, o);
  const gem = (r, pos, role, o, scl, rot) => add(new THREE.OctahedronGeometry(r, 0), mat(pos, rot, scl), role, o);
  const cone = (r, h, segs, pos, role, o, rot) => add(new THREE.ConeGeometry(r, h, segs), mat(pos, rot), role, o);
  const cyl = (r0, r1, h, segs, pos, role, o, rot) => add(new THREE.CylinderGeometry(r1, r0, h, segs), mat(pos, rot), role, Object.assign({ smooth: true }, o));
  const torus = (r, t, pos, role, o, rot) => add(new THREE.TorusGeometry(r, t, 6, 18), mat(pos, rot || [Math.PI / 2, 0, 0]), role, Object.assign({ smooth: true }, o));

  /* a wall-plane frame at (x, z) facing plan angle a: local axes are along the wall, up, outward */
  const face = (x, z, a, y) => frame(V(x, y || 0, z), V(Math.sin(a), 0, -Math.cos(a)), UP, V(Math.cos(a), 0, Math.sin(a)));
  const mv = (F, u, y, d) => F.clone().multiply(new THREE.Matrix4().makeTranslation(u, y, d));
  const lbox = (F, w, h, dp, c, u, y, d, role, o, rot) => add(cboxGeo(w, h, dp, c), F.clone().multiply(mat([u, y, d], rot)), role, o);
  /* 시공 순서 only: the dark empty opening a wall shows until its glass arrives; the glass then covers it exactly */
  const ring = (u, y, r) => Array.from({ length: 10 }, (_, i) => [u + r * 0.94 * Math.cos(i / 10 * TAU), y + r * 0.94 * Math.sin(i / 10 * TAU)]);
  const opening = (F, pts, d) => { if (order === 1 && !cur.lock && DEF[cur.panel] !== 'site') add(new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])))), mv(F, 0, 0, d || 0.2), D, { tint: 0.62, lo: 0.8, hi: 1, plain: true }); };
  const at = (F, u, y, d) => V(u, y, d).applyMatrix4(F).toArray();
  const archPts = (cu, w, y0, ys, ya) => {
    const pts = [[cu - w, y0], [cu + w, y0], [cu + w, ys]], k = (ya - ys) / (Math.sqrt(3) * w);
    for (let i = 1; i <= 4; i++) { const f = i / 4 * Math.PI / 3; pts.push([cu - w + 2 * w * Math.cos(f), ys + 2 * w * Math.sin(f) * k]); }
    for (let i = 3; i >= 0; i--) { const f = i / 4 * Math.PI / 3; pts.push([cu + w - 2 * w * Math.cos(f), ys + 2 * w * Math.sin(f) * k]); }
    return pts;
  };
  /* just the moulding round a pointed arch, open at the foot */
  const archBand = (cu, w, ya, t, y0, ys) => { const o = archPts(cu, w, y0, ys, ya), i = archPts(cu, w - t, y0, ys, ya - t * 1.55); return o.slice(1).concat([o[0], i[0]], i.slice(1).reverse()); };
  /* pointed window: glowing glass, moulded frame, mullion, transoms and an oculus */
  function lancet(...a) { opening(a[0], archPts(a[1], a[3], a[2], a[4], a[5])); tag('glazing', () => lancet0(...a)); }
  function lancet0(F, u, y0, w, ys, ya, glass, o) {
    o = o || {}; const fr = o.role != null ? o.role : B, t = o.t || 0.55, dp = o.dp || 0.9;
    extrude(archPts(u, w, y0, ys, ya), null, 0.3, 0, mv(F, 0, 0, 0.02), glass, { glow: o.glow || 0.85, tint: 1 });
    extrude(archPts(u, w + t, y0 - t * 0.7, ys, ya + t * 1.5), [archPts(u, w, y0, ys, ya)], dp, o.bevel ? 0.2 : 0, mv(F, 0, 0, 0), fr, { tint: 1.04, lo: 0.92, plain: true });
    if (w > 0.9) {
      add(new THREE.BoxGeometry(0.32, ys - y0 + (ya - ys) * 0.25, 0.5), mv(F, u, (y0 + ys + (ya - ys) * 0.25) / 2, 0.35), fr, { tint: 1, plain: true });
      for (let y = y0 + (ys - y0) * 0.36; y < ys; y += (ys - y0) * 0.36) add(new THREE.BoxGeometry(2 * w, 0.28, 0.4), mv(F, u, y, 0.32), fr, { tint: 0.96, plain: true });
      if (w > 1.2) add(new THREE.TorusGeometry(w * 0.42, 0.17, 4, 10), mv(F, u, ys + (ya - ys) * 0.42, 0.42), fr, { tint: 1.02, plain: true });
    }
    lbox(F, 2 * w + 2 * t + 0.4, 0.5, 1.3, 0.15, u, y0 - t * 0.7, 0.4, fr, { tint: 1.05 });
  }
  /* triangular gable standing on a wall top: slab, raking copings, small round light */
  function gablet(F, u, y, hw, rise, dp, role, glass) {
    extrude([[u - hw, y], [u + hw, y], [u, y + rise]], null, dp, 0, mv(F, 0, 0, -dp + 0.4), role, { tint: 1 });
    const L = Math.hypot(hw, rise) + 0.3, an = Math.atan2(rise, hw);
    for (const s of [-1, 1]) lbox(F, L, 0.7, dp + 0.7, 0.2, u + s * hw / 2, y + rise / 2 + 0.15, -dp / 2 + 0.4, B, { tint: 1.05, lo: 0.95, plain: true }, [0, 0, -s * an]);
    if (glass != null) { opening(F, ring(u, y + rise * 0.34, hw * 0.24), 0.45); tag('glazing', () => add(new THREE.CylinderGeometry(hw * 0.24, hw * 0.24, 0.3, 10), mv(F, u, y + rise * 0.34, 0.5).multiply(mat([0, 0, 0], [Math.PI / 2, 0, 0])), glass, { glow: 0.8 })); }
  }
  /* a basket of glazed fruit */
  const FRUIT = [[R, OR, A, LF, PU, R], [LF, A, LF, OR, LF, A], [PU, R, PU, LF, PU, OR], [OR, A, R, OR, LF, A]];
  function fruit(...a) { tag('ornament', () => fruit0(...a)); }
  function fruit0(x, y, z, s, k) {
    const c = FRUIT[(k || 0) % 4], ic = r => new THREE.IcosahedronGeometry(r, 0);
    add(new THREE.CylinderGeometry(1.0 * s, 0.45 * s, 0.9 * s, 6), mat([x, y + 0.45 * s, z]), W, { plain: true });
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + k; add(ic(0.72 * s), mat([x + 0.66 * s * Math.cos(a), y + 1.25 * s, z + 0.66 * s * Math.sin(a)], [a, a, 0]), c[i], { lo: 0.86, hi: 1.12 }); }
    add(ic(0.76 * s), mat([x, y + 2.1 * s, z], [0.4, k, 0]), c[4], { lo: 0.9, hi: 1.14 });
  }
  /* four-sided pyramid with a slightly concave flare; base w×d centred on (x, z) */
  function pyramid(x, y, z, w, d, h, role, o) {
    const q = (rb, rt, yb, yt) => add(new THREE.CylinderGeometry(rt, rb, yt - yb, 4, 1, false, Math.PI / 4), mat([x, (yb + yt) / 2, z], null, [w * 0.7071, 1, d * 0.7071]), role, o);
    q(1, 0.62, y, y + h * 0.28); q(0.62, 0.12, y + h * 0.28, y + h);
  }
  /* smooth turned member along p0→p1; prof rows are [t 0..1, radius] */
  function turned(p0, p1, prof, segs, role, o) {
    const dir = V(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]), len = dir.length(), P = [], N = [];
    const pt = (i, j) => { const a = j / segs * TAU; return [prof[i][1] * Math.cos(a), prof[i][0] * len, prof[i][1] * Math.sin(a)]; };
    const nm = (i, j) => { const a = j / segs * TAU, p = prof[Math.max(0, i - 1)], q = prof[Math.min(prof.length - 1, i + 1)], dy = (q[0] - p[0]) * len, dr = q[1] - p[1], l = Math.hypot(dy, dr) || 1; return [dy / l * Math.cos(a), -dr / l, dy / l * Math.sin(a)]; };
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < segs; j++) for (const c of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) { P.push(...pt(c[0], c[1])); N.push(...nm(c[0], c[1])); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    const m = new THREE.Matrix4().compose(V(p0[0], p0[1], p0[2]), new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize()), V(1, 1, 1));
    add(g, m, role, Object.assign({ smooth: true, plain: true }, o));
  }
  const bone = (p0, p1, r, role, o) => turned(p0, p1, [[0, r * 1.75], [0.05, r * 1.6], [0.17, r * 1.02], [0.42, r * 0.82], [0.68, r * 0.88], [0.86, r * 1.2], [0.95, r * 1.75], [1, r * 1.9]], r > 1 ? 10 : 7, role, o);
  function quad(a, b, c, d, na, nb, role, s0, s1, glow) { tri(a, b, c, na, na, nb, role, s0, s0, s1, glow); tri(a, c, d, na, nb, nb, role, s0, s1, s1, glow); }
  /* bell-tower shaft: a dark core, stone ribs, and sloped louvres between them that climb one
     step per bay so the openings wind round the tower in a spiral. sq(y): 1 = square plan, 0 = round */
  function spindle(o) {
    begin();
    const n = o.n, role = o.role, st = TAU / n, hw = st * 0.25, tint = o.tint || 1;
    const sup5 = a => Math.pow(Math.pow(Math.abs(Math.cos(a)), 5) + Math.pow(Math.abs(Math.sin(a)), 5), -0.2);
    const rad = (y, a, k) => (o.f(y) + k) * (1 + o.sq(y) * (sup5(a) - 1));
    const P = (y, a, k) => V(rad(y, a, k) * Math.cos(a), y, rad(y, a, k) * Math.sin(a)), N = (a, y) => V(Math.cos(a), y == null ? 0.06 : y, Math.sin(a)).normalize();
    const dep = y => -0.17 * o.f(y), rows = 13, Y = i => o.y0 + (o.y1 - o.y0) * i / rows;
    const sh = y => tint * (0.84 + 0.2 * (y - o.y0) / (o.y1 - o.y0)) * ground(y);
    for (let i = 0; i < rows; i++) {
      const y = Y(i), z = Y(i + 1);
      for (let k = 0; k < n; k++) {
        const a = k * st, b = a + st;
        quad(P(y, a, dep(y)), P(y, b, dep(y)), P(z, b, dep(z)), P(z, a, dep(z)), N(a + st / 2), N(a + st / 2), SL, 0.85, 0.95, 0.35);
        const l = a - hw, r = a + hw, s0 = sh(y) * 1.03, s1 = sh(z) * 1.03;
        tri(P(y, l, 0), P(y, r, 0), P(z, r, 0), N(l), N(r), N(r), role, s0, s0, s1, -2); tri(P(y, l, 0), P(z, r, 0), P(z, l, 0), N(l), N(r), N(l), role, s0, s1, s1, -2);
        for (const e of [l, r]) { const q = N(e + (e === l ? -1.57 : 1.57), 0); quad(P(y, e, 0), P(y, e, dep(y)), P(z, e, dep(z)), P(z, e, 0), q, q, role, s0 * 0.74, s1 * 0.74, 0); }
      }
    }
    for (let k = 0; k < n; k++) {
      const a = k * st + hw, b = (k + 1) * st - hw, m = (a + b) / 2;
      const lou = (y, h, solid) => {
        const s = sh(y), k0 = -0.02 * o.f(y), k1 = -0.045 * o.f(y), t = Math.min(o.y1, y + h), t2 = Math.min(o.y1, t + 0.55);
        quad(P(y, a, k0), P(y, b, k0), P(t, b, k1), P(t, a, k1), N(m), N(m), role, s * 0.9, s * 0.99, solid ? -2 : 0);
        quad(P(t, a, k1), P(t, b, k1), P(t2, b, dep(t2)), P(t2, a, dep(t2)), N(m, 1), N(m, 1), role, s * 1.05, s * 0.86, 0);
        quad(P(y, a, k0), P(y, b, k0), P(y + 0.15, b, dep(y)), P(y + 0.15, a, dep(y)), N(m, -1.5), N(m, -1.5), role, s * 0.6, s * 0.5, 0);
      };
      lou(o.y0, o.solid - o.y0 + k / n * o.pitch, true);
      for (let y = o.solid + (k / n + 0.62) * o.pitch; y < o.y1 - 0.6; y += o.pitch) lou(y, o.pitch * 0.34);
    }
  }
  /* tiers of small gabled windows on the central towers, leaning with the wall */
  function tier(f, y, n, w, h, ph) {
    const r = f(y + h * 0.4), lean = Math.atan((f(y) - f(y + h)) / h);
    for (let k = 0; k < n; k++) {
      const a = ph + k / n * TAU, F = face(r * Math.cos(a), r * Math.sin(a), a, y).multiply(mat([0, 0, 0], [-lean, 0, 0]));
      const pent = (g, t) => [[-w - g, -g], [w + g, -g], [w + g, h * 0.6 + g * 0.3], [0, h + t], [-w - g, h * 0.6 + g * 0.3]];
      opening(F, pent(0, 0), 0.3);
      tag('glazing', () => {
      extrude(pent(0, 0), null, 0.9, 0, mv(F, 0, 0, -0.5), PN, { glow: 0.8, tint: 1 });
      extrude(pent(0.42, 0.95), [pent(0, 0)], 1.65, 0, mv(F, 0, 0, -0.75), W, { tint: 1.05, lo: 0.9, plain: true });
      add(new THREE.BoxGeometry(0.24, h * 0.8, 0.4), mv(F, 0, h * 0.4, 0.5), W, { plain: true, tint: 1 });
      });
    }
  }

  /* ---------- island ---------- */
  const sup = (a, b, n, t) => Math.pow(Math.pow(Math.abs(Math.cos(t) / a), n) + Math.pow(Math.abs(Math.sin(t) / b), n), -1 / n);
  const isleR = t => sup(61, 55, 2.9, t) + 1.5 * Math.sin(5 * t + 0.6) + 0.9 * Math.sin(9 * t);
  const plazaR = t => sup(54, 48, 3.6, t);
  const wedge = (q, f, k) => { const pts = [[0, 0]]; for (let i = 0; i <= 14; i++) { const t = (q + i / 14) * Math.PI / 2; pts.push([f(t) * k * Math.cos(t), f(t) * k * Math.sin(t)]); } return pts; };
  const coneTree = (x, z, s) => {
    cyl(0.8 * s, 0.6 * s, 3 * s, 6, [x, 2 + 1.5 * s, z], SO, { tint: 0.9 });
    [[3.3, 4.6, 5], [2.7, 4.2, 7.7], [1.9, 3.8, 10.2]].forEach((c, i) => cone(c[0] * s, c[1] * s, 8, [x + rr(-0.15, 0.15), 2 + c[2] * s, z + rr(-0.15, 0.15)], LF, { shade: 0.92 + 0.08 * i, lo: 0.72 }, [0, rr(0, 1), 0]));
  };
  const roundTree = (x, z, s) => {
    cyl(0.9 * s, 0.7 * s, 5 * s, 6, [x, 2 + 2.5 * s, z], SO, { tint: 0.9 });
    ball(3.7 * s, [x, 2 + 8 * s, z], LF, { lo: 0.68, hi: 1.12 }, [1, 0.86, 1]);
    ball(2.4 * s, [x + 2.2 * s, 2 + 6.6 * s, z + 1.2 * s], LF, { lo: 0.7, shade: 0.94 }, [1, 0.85, 1]);
    ball(2.1 * s, [x - 1.9 * s, 2 + 9.6 * s, z - 1.2 * s], LF, { lo: 0.75, shade: 1.06 });
  };
  const bush = (x, z, s) => { ball(2.2 * s, [x, 2.6, z], LF, { lo: 0.7 }, [1, 0.7, 1]); ball(1.4 * s, [x + 1.6 * s, 2.5, z + 0.9 * s], LF, { lo: 0.75, shade: 1.07 }, [1, 0.75, 1]); };
  for (let q = 0; q < 4; q++) {
    piece('isle:' + q, 'isle');
    T = 'ground';
    if (order === 1) slab(wedge(q, plazaR, 0.94), 2.2, 0.35, 0.1, SO, { tint: 0.62, lo: 0.9 });   // the dug-out footprint, later under the plaza
    slab(wedge(q, isleR, 0.78), -5.4, 3, 0.7, RK, { tint: 0.72, lo: 0.7 });
    slab(wedge(q, isleR, 0.93), -2.8, 3.4, 0.6, SO, { tint: 0.95, lo: 0.72 });
    slab(wedge(q, isleR, 1), 0.3, 2, 0.7, GR, { tint: 1, lo: 0.82, hi: 1.05 });
    T = 'foundation';
    slab(wedge(q, plazaR, 1), 1.9, 1.7, 0.4, RK, { tint: 1.02, lo: 0.85 });
    slab(wedge(q, plazaR, 0.955), 3.3, 1.7, 0.4, RK, { tint: 1.16, lo: 0.86 });
    T = 'ground';
    for (let k = 0; k < 9; k++) {                       // rocky rim: irregular chamfered blocks
      const t = (q + (k + rr(0.1, 0.9)) / 9) * Math.PI / 2, r = isleR(t) * rr(0.9, 0.97), w = rr(4.5, 8);
      box(w, rr(3.5, 6), rr(4, 6.5), 1.1, [r * Math.cos(t), rr(-3.4, -1.4), r * Math.sin(t)], RK, { tint: rr(0.84, 1.1), lo: 0.74 }, [rr(-0.2, 0.2), -t + Math.PI / 2 + rr(-0.4, 0.4), rr(-0.2, 0.2)]);
    }
    T = 'kerb';
    for (let k = 0; k < 5; k++) {                       // kerb stones round the plaza
      const t = (q + (k + rr(0.2, 0.8)) / 5) * Math.PI / 2, r = plazaR(t) + 0.2;
      box(rr(2.2, 3.4), rr(1.6, 2.4), rr(2, 3), 0.6, [r * Math.cos(t), 2.6, r * Math.sin(t)], RK, { tint: rr(0.95, 1.15) }, [0, rr(0, 3), 0]);
    }
    T = 'site';
    const t0 = q * 90, between = a => { const t = (t0 + a) * Math.PI / 180, r = (plazaR(t) + isleR(t)) / 2 + 0.4; return [r * Math.cos(t), r * Math.sin(t)]; };
    const spots = q % 2 === 0 ? [14, 36, 58] : [32, 54, 76];
    spots.forEach((a, i) => { const p = between(a), k = (q + i) % 3; if (k === 0) roundTree(p[0], p[1], rr(0.8, 0.95)); else if (k === 1) coneTree(p[0], p[1], rr(0.85, 1)); else { bush(p[0], p[1], 1); coneTree(p[0] * 1.03, p[1] * 0.93, 0.62); } });
    for (const a of (q % 2 === 0 ? [25, 47, 68] : [22, 43, 65])) { const p = between(a + rr(-2, 2)); if (rnd() < 0.6) bush(p[0], p[1], rr(0.6, 0.85)); else box(rr(1.6, 2.6), rr(1.2, 1.8), rr(1.6, 2.4), 0.5, [p[0], 2.6, p[1]], RK, { tint: rr(0.95, 1.15) }, [0, rr(0, 3), 0]); }
    if (q === 1 || q === 2) for (let k = 0; k < 3; k++) box(2.4, 0.6, 2.6, 0.25, [-55 - k * 2.6, 2.35, (q === 1 ? 1 : -1) * 1.45 + rr(-0.15, 0.15)], B, { tint: rr(0.9, 1.02) }, [0, rr(-0.08, 0.08), 0]);
  }
  T = null;

  /* ---------- plan and levels ---------- */
  const XC = 6, XN = -33, BW = 6.75, HA = 27, HN = 45, NW = 8.5, AW = 19.5, XP = 22;
  const HP = Math.PI / 2;
  /* stone wall mass with plinth and string courses */
  function mass(w, y1, d, x, z, role, strings) {
    box(w, y1 - Y0, d, 0.35, [x, (y1 + Y0) / 2, z], role, { tint: 1, lo: 0.82 });
    tag('foundation', () => box(w + 0.7, 1.6, d + 0.7, 0.35, [x, Y0 + 0.8, z], role, { tint: 0.86 }));
    for (const y of strings || []) box(w + 0.5, 0.6, d + 0.5, 0.2, [x, y, z], B, { tint: 1.02 });
  }
  function pier(...a) { tag('frame', () => pier0(...a)); }
  function pier0(x, z, y1, w, role, k, s) {                   // buttress pier with set-offs, pyramid cap and fruit
    box(w, y1 - Y0, w, 0.25, [x, (y1 + Y0) / 2, z], role, { tint: 0.98 });
    box(w + 0.7, 9, w + 0.7, 0.3, [x, Y0 + 4.5, z], role, { tint: 0.92 });
    box(w + 0.6, 0.7, w + 0.6, 0.2, [x, y1, z], B, { tint: 1.04 });
    cone(w * 0.72, 4.4, 4, [x, y1 + 2.4, z], B, { lo: 0.85, plain: true }, [0, Math.PI / 4, 0]);
    if (k != null) fruit(x, y1 + 4, z, s || 0.85, k);
  }

  /* ---------- cloister ring and sacristies ---------- */
  function cloisterRun(x, z, a, len) {                       // a: outward direction; both long faces get windows
    const n = Math.round(len / 4.2), bw = len / n, F = face(x, z, a);
    lbox(F, len, 7.6, 4, 0.3, 0, Y0 + 3.8, 0, M, { tint: 0.98 });
    lbox(F, len + 0.6, 1.1, 4.6, 0.25, 0, Y0 + 0.55, 0, M, { tint: 0.86 });
    lbox(F, len + 0.4, 0.6, 4.5, 0.2, 0, Y0 + 7.6, 0, B, { tint: 1.04 });
    extrude([[-2.2, 0], [2.2, 0], [0, 2.6]], null, len, 0, F.clone().multiply(new THREE.Matrix4().makeBasis(V(0, 0, -1), UP, V(1, 0, 0)).setPosition(-len / 2, Y0 + 7.8, 0)), RK, { tint: 1.02, plain: true });
    for (let i = 0; i < n; i++) for (const s of [1, -1]) {
      const u = -len / 2 + bw * (i + 0.5), Q = s > 0 ? mv(F, u, 0, 2) : mv(F, u, 0, -2).multiply(mat([0, 0, 0], [0, Math.PI, 0]));
      lancet(Q, 0, Y0 + 2, 0.75, Y0 + 4.6, Y0 + 6.4, PN, { t: 0.35, dp: 0.5, glow: 0.6 });
      gablet(Q, 0, Y0 + 7.6, 1.8, 3, 1.4, M);
    }
    for (let i = 0; i <= n; i += 2) { const p = at(F, -len / 2 + bw * i, 0, 2.3); cone(0.6, 3.4, 4, [p[0], Y0 + 9.6, p[2]], B, { plain: true }, [0, Math.PI / 4, 0]); box(1, 8, 1, 0.2, [p[0], Y0 + 4, p[2]], M); }
  }
  for (const s of [1, -1]) {
    const p = piece('cloister:' + s, 'cloister'); p.td = s > 0 ? 2.2 : -2.2;
    cloisterRun(-28.5, s * 38, s * HP, 25);
    cloisterRun(-43, s * 30.4, Math.PI, 13);
    pyramid(-43, Y0 + 7.6, s * 38, 5, 5, 6, RK, { tint: 1.05, plain: true });
    box(4.6, 7.8, 4.6, 0.3, [-43, Y0 + 3.9, s * 38], M);
    fruit(-43, Y0 + 13, s * 38, 0.6, s + 1);
  }
  piece('cloister:e', 'cloister').td = 0.4;
  cloisterRun(47.5, 0, 0, 46);
  const sacr = proto(() => {
    cur.lock = 'site';
    const DR = y => 5.7 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 17) / 19, 1.55)));
    lathe(0, 0, [[6.8, Y0, M], [6.8, Y0 + 1.6], [6.2, Y0 + 1.7], [6.2, 16], [6.8, 16.2, B], [6.8, 17], [5.7, 17.1, W], [DR(20), 20], [DR(23.5), 23.5], [DR(27), 27], [DR(30), 30], [DR(32.6), 32.6], [1.4, 34.3]], 12, { phase: TAU / 24 });
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * TAU, F = face(6 * Math.cos(a), 6 * Math.sin(a), a);
      lancet(F, 0, 8.6, 0.7, 12.4, 14.6, PN, { t: 0.3, dp: 0.5, glow: 0.6 });
      gablet(F, 0, 16.8, 1.35, 3.6, 1.2, W);
      if (k % 2 === 0) for (const y of [21.5, 26]) { const G2 = face((DR(y + 1) - 0.1) * Math.cos(a), (DR(y + 1) - 0.1) * Math.sin(a), a, y).multiply(mat([0, 0, 0], [-0.45, 0, 0])); extrude([[-0.7, 0], [0.7, 0], [0, 2.4]], null, 0.6, 0, mv(G2, 0, 0, -0.2), PN, { glow: 0.7 }); }
      const e = a + TAU / 24; turned([5.9 * Math.cos(e), 17, 5.9 * Math.sin(e)], [5.9 * Math.cos(e), 21, 5.9 * Math.sin(e)], [[0, 0.4], [0.6, 0.35], [1, 0]], 5, B);
    }
    lathe(0, 0, [[1.4, 34.2, B], [1.4, 36], [1.8, 36.2, A], [1.8, 36.7], [0.5, 39.5], [0, 39.6]], 8, { plain: true });
    fruit(0, 39, 0, 0.75, 3);
  });
  inst('sacristy:n', 'sacristy', 'sacristy', sacr, 38.5, 31); inst('sacristy:s', 'sacristy', 'sacristy', sacr, 38.5, -31);

  /* ---------- aisles and nave: gabled bays ---------- */
  for (const s of [1, -1]) {
    const glass = s > 0 ? CO : GL, side = s > 0 ? 'R' : 'L';
    const bay = proto(() => {
      const F = face(0, AW, HP);
      mass(BW, HA, AW - NW, 0, (AW + NW) / 2, M, [Y0 + 4]);
      lancet(F, 0, 11.4, 1.75, 19.5, 24.4, glass, { bevel: 1, t: 0.6 });
      gablet(F, 0, HA - 0.6, 3.1, 7.6, 1.5, M, glass);
      box(BW + 0.2, 0.7, 1, 0.2, [0, HA, AW], B, { tint: 1.04 });
      T = 'roof'; extrude([[-AW, 0], [-NW, 0], [-NW, 5.4]], null, BW, 0, frame(V(-BW / 2, HA, 0), V(0, 0, -1), UP, V(1, 0, 0)), RK, { tint: 1.04 }); T = null;
      fruit(0, HA + 7, AW - 0.4, 1.12, s > 0 ? 0 : 2);
      pier(BW / 2, AW + 0.8, 30, 1.7, M, s > 0 ? 1 : 3, 0.85);
    });
    for (let k = 0; k < 4; k++) inst('aisle:' + side + k, 'aisle', 'aisle:' + side, bay, XN + BW * (k + 0.5), 0, s > 0 ? 0 : Math.PI).td = s * 0.9;
  }
  const naveHalf = proto(() => {
    mass(2 * BW, HN, 2 * NW, 0, 0, M, [HA + 5]);
    for (const s of [1, -1]) for (const q of [-1, 1]) {
      const F = face(q * BW / 2, s * NW, s * HP), glass = s > 0 ? CO : GL;
      lancet(F, 0, 34, 1.75, 39.4, 43.4, glass, { bevel: 1 });
      gablet(F, 0, HN - 0.4, 3, 7, 1.5, M, glass);
      fruit(q * BW / 2, HN + 6.2, s * (NW - 0.4), 1.05, q + 1 + (s > 0 ? 1 : 0));
      const x = q > 0 ? BW : 0; box(1.1, HN - 31, 1.1, 0.2, [x, (HN + 31) / 2 + 0.5, s * (NW + 0.4)], M); cone(0.8, 4, 4, [x, HN + 2.8, s * (NW + 0.4)], B, { plain: true }, [0, Math.PI / 4, 0]);
    }
    for (const s of [1, -1]) box(2 * BW + 0.2, 0.7, 0.9, 0.2, [0, HN, s * NW], B, { tint: 1.04 });
  });
  inst('nave:0', 'nave', 'nave', naveHalf, XN + BW, 0); inst('nave:1', 'nave', 'nave', naveHalf, XN + 3 * BW, 0);

  /* ---------- transept, crossing, apse ---------- */
  for (const s of [1, -1]) {
    const glass = s > 0 ? CO : GL, role = s > 0 ? NA : PA;
    piece('arm:' + (s > 0 ? 'N' : 'S'), 'arm').td = s > 0 ? 0.9 : -0.9;
    mass(24, HN, 17, XC, s * 17, M, [HA + 5]);
    for (const e of [-1, 1]) for (const z of [13.6, 21.4]) {
      const F = face(XC + e * 12, s * z, e > 0 ? 0 : Math.PI);
      lancet(F, 0, 34, 1.75, 39.4, 43.4, glass, { bevel: 1 });
      if (z > 20) { gablet(F, 0, HN - 0.4, 3, 7, 1.5, M, glass); fruit(XC + e * 11.6, HN + 6.2, s * z, 1.05, z > 20 ? 0 : 3); lancet(F, 1.6 * e * s, 11.4, 1.1, 19.5, 23.5, glass); }
    }
    const F = face(XC, s * 25.5, s * HP);
    gablet(F, 0, HN - 0.4, 8.5, 11, 1.6, role, glass);
    fruit(XC, HN + 10.4, s * 25, 1.1, 1);
  }
  piece('crossing', 'crossing');
  mass(24, HN, 2 * NW, XC, 0, M);
  tag('roof', () => lathe(XC, 0, [[12.6, HN - 0.5, M], [12.6, HN + 2.4], [13.1, HN + 2.6, B], [13.1, HN + 3.4], [9.6, HN + 5.2, RK], [8.6, HN + 5.4]], 8, { phase: TAU / 16 }));
  piece('choir', 'choir');
  lathe(XP, 0, [[15.4, Y0, M], [15.4, Y0 + 1.6], [14.8, Y0 + 1.7], [14.8, HA - 0.6], [15.4, HA - 0.4, B], [15.4, HA + 0.4], [9.2, HA + 5.2, RK], [9.2, HA + 5.3, M], [9.2, HN - 0.4], [9.8, HN - 0.2, B], [9.8, HN + 0.6], [8.6, HN + 0.7]], 28);
  for (let k = 0; k < 7; k++) {
    const a = (-81 + k * 27) * Math.PI / 180, F = face(XP + 9.1 * Math.cos(a), 9.1 * Math.sin(a), a), e = a + 13.5 * Math.PI / 180;
    lancet(F, 0, 34, 1.15, 39.8, 43.2, k < 3 ? GL : k > 3 ? CO : A);
    gablet(F, 0, HN, 1.9, 6.6, 1.2, W);
    fruit(XP + 9.2 * Math.cos(a), HN + 6, 9.2 * Math.sin(a), 0.72, k);
    if (k < 6) pier(XP + 9.7 * Math.cos(e), 9.7 * Math.sin(e), HN + 3, 1, M);
  }
  const chapel = proto(() => {                                // one ray of the apse, authored facing +x at the ring centre
    const F = face(19.8, 0, 0);
    box(6.4, 21.4, 6.2, 1.5, [16.7, Y0 + 10.7, 0], M, { lo: 0.82 });
    tag('foundation', () => box(6.9, 1.6, 6.8, 1.4, [16.7, Y0 + 0.8, 0], M, { tint: 0.86 }));
    box(6.8, 0.7, 6.6, 0.3, [16.7, 26.4, 0], B, { tint: 1.04 });
    for (const u of [-1.05, 1.05]) lancet(F, u, 11, 0.68, 19.4, 22, PN, { t: 0.32, glow: 0.8 });
    opening(F, ring(0, 24, 0.7), 0.25);
    tag('glazing', () => add(new THREE.CylinderGeometry(0.7, 0.7, 0.4, 10), mv(F, 0, 24, 0.1).multiply(mat([0, 0, 0], [HP, 0, 0])), GL, { glow: 0.8 }));
    gablet(F, 0, 26.4, 2.9, 8.6, 4.5, M, GL);
    T = 'frame';
    for (const u of [-1, 1]) {                                // pinnacles rising beside every gable
      const x = 19.2, z = u * 3.3;
      box(1.3, 25, 1.3, 0.25, [x, Y0 + 12.5, z], M); cone(0.95, 7, 6, [x, 33.4, z], W, { lo: 0.85, plain: true }); ball(0.55, [x, 37.1, z], u > 0 ? LF : A);
      for (const y of [31.6, 33.4]) add(new THREE.TorusGeometry(0.75 - (y - 31) * 0.1, 0.16, 4, 8), mat([x, y, z], [HP, 0, 0]), B, { plain: true });
    }
    T = null;
    fruit(18.6, 34.4, 0, 0.9, 1);
  });
  [-81, -54, -27, 0, 27, 54, 81].forEach((d, k) => inst('chapel:' + k, 'chapel', 'chapel', chapel, XP, 0, -d * Math.PI / 180).td = d * Math.PI / 180 + 0.5);

  /* ---------- roofs: rows of steep caps with lantern tips ---------- */
  function capRoof(x, y, z, w, d, h, tip) {
    pyramid(x, y, z, w, d, h, B, { tint: 1, lo: 0.8, hi: 1.08 });
    for (const [q, e] of [[0, d], [HP, w], [Math.PI, d], [-HP, w]]) {   // roof lights on the four slopes
      const o = (q === 0 || q === Math.PI ? w : d) * 0.5, F = face(x + o * 0.62 * Math.cos(q), z + o * 0.62 * Math.sin(q), q, y + h * 0.27).multiply(mat([0, 0, 0], [-Math.atan(o * 0.5 / (h * 0.72)), 0, 0]));
      extrude([[-e * 0.1, h * 0.06], [e * 0.1, h * 0.06], [0, h * 0.36]], null, 0.5, 0, mv(F, 0, 0, -0.15), PN, { glow: 0.8 });
    }
    lathe(x, z, [[0.95, y + h * 0.86, W], [0.95, y + h + 0.6], [1.25, y + h + 0.8, A], [1.25, y + h + 1.2], [0.9, y + h + 1.4, tip], [0.75, y + h + 2.4], [0, y + h + 4.2]], 8, { plain: true });
  }
  const navCap = proto(() => {
    cur.lock = 'roof';
    box(BW, 1, 2 * NW - 1, 0.2, [0, HN + 0.4, 0], RK);
    capRoof(0, HN + 0.8, 0, BW - 0.2, 9.4, 14.5, LF);
    for (const s of [-1, 1]) { pyramid(0, HN + 0.8, s * 5.7, 3.8, 2.8, 7.4, RK, { tint: 1.05, plain: true }); ball(0.55, [0, HN + 8.5, s * 5.7], s > 0 ? A : OR); }
  });
  for (let k = 0; k < 4; k++) inst('roof:' + k, 'roof', 'roof', navCap, XN + BW * (k + 0.5), 0);
  const armCap = proto(() => {
    cur.lock = 'roof';
    box(23.4, 1, 9, 0.2, [0, HN + 0.4, 20.3], RK);
    capRoof(0, HN + 0.8, 20.4, 8.6, 8, 15, R);
    for (const s of [-1, 1]) capRoof(s * 7.6, HN + 0.8, 20.4, 5.4, 6.4, 9, OR);
  });
  inst('roofArm:N', 'roofArm', 'roofArm', armCap, XC, 0); inst('roofArm:S', 'roofArm', 'roofArm', armCap, XC, 0, Math.PI);
  piece('roofApse', 'roofApse');
  lathe(XP, 0, [[8.7, HN + 0.6, RK], [8.7, HN + 1.6], [7, HN + 3.4], [5.8, HN + 4]], 20);
  for (let k = 0; k < 6; k++) { const a = (-67.5 + k * 27) * Math.PI / 180; pyramid(XP + 7 * Math.cos(a), HN + 1.4, 7 * Math.sin(a), 2.4, 2.4, 8, W, { plain: true }); ball(0.5, [XP + 7 * Math.cos(a), HN + 9.4, 7 * Math.sin(a)], k % 2 ? A : LF); }

  /* ---------- the three façades ---------- */
  const lampAt = (p, F, u, y, d, halos) => { const c = at(F, u, y, d); p.lamp = { x: c[0], y: c[1], z: c[2] }; for (const h of halos) { const v = at(F, h[0], h[1], h[2]); p.halos.push({ x: v[0], y: v[1], z: v[2], s: h[3], o: h[4] }); } };

  /* Nativity: three deep gabled caves of old brown stone, dripping all over */
  {
    const p = piece('nativity', 'nativity'), F = face(XC, 28, HP); p.td = 1.3;
    const blob = (u, y, d, r, sy, t) => tag('ornament', () => add(new THREE.IcosahedronGeometry(r, 1), F.clone().multiply(mat([u, y, d], [rr(-0.15, 0.15), rr(0, 3), rr(-0.15, 0.15)], [1, sy, 1])), NA, { lo: 0.7, hi: 1.1, tint: t || rr(0.86, 1.1), plain: true, smooth: true }));
    const drip = (u, y, d, r, len, t) => {                    // a lumpy knob with a long tapering point below it
      const p0 = at(F, u + rr(-0.12, 0.12), y - len, d), p1 = at(F, u, y + r, d - 0.2);
      tag('ornament', () => turned(p0, p1, [[0, 0.05], [0.3, r * 0.4], [0.62, r * 0.72], [0.84, r], [0.95, r * 0.72], [1, 0.05]], 6, NA, { lo: 0.62, hi: 1.12, tint: t || rr(0.84, 1.1) }));
    };
    lbox(F, 33, 27, 5, 0.6, 0, Y0 + 13.5, 0.5, NA, { tint: 0.92 });
    tag('foundation', () => lbox(F, 35, 2.2, 11, 0.5, 0, Y0 + 1.1, 3, NA, { tint: 0.8 }));
    for (const c of [{ u: -11.6, w: 2.5, ys: 13.5, ya: 20, gw: 4.7, yb: 18, ap: 40, d: 7 }, { u: 11.6, w: 2.5, ys: 13.5, ya: 20, gw: 4.7, yb: 18, ap: 40, d: 7 }, { u: 0, w: 3.9, ys: 18, ya: 28, gw: 7.1, yb: 24, ap: 55, d: 8.6 }]) {
      const sil = [[c.u - c.gw, Y0], [c.u + c.gw, Y0], [c.u + c.gw, c.yb], [c.u + c.gw * 0.52, c.yb + (c.ap - c.yb) * 0.4], [c.u, c.ap], [c.u - c.gw * 0.52, c.yb + (c.ap - c.yb) * 0.4], [c.u - c.gw, c.yb]];
      extrude(sil, [archPts(c.u, c.w, Y0 + 0.4, c.ys, c.ya)], c.d - 2, 0.4, mv(F, 0, 0, 2), NA, { tint: 1, lo: 0.74, hi: 1.1 });
      for (const [g, d, t] of [[1.0, c.d - 0.2, 1.12], [-0.05, c.d - 1.8, 0.98]]) extrude(archBand(c.u, c.w + g, c.ya + g * 1.5, 0.95, Y0, c.ys), null, 1.1, 0.2, mv(F, 0, 0, d), NA, { tint: t, plain: true });
      extrude(archPts(c.u, c.w, Y0, c.ys, c.ya), null, 0.4, 0, mv(F, 0, 0, 3), D, { tint: 0.8 });
      tag('glazing', () => extrude(archPts(c.u, c.w * 0.62, c.ys - 1, c.ys + 0.6, c.ya - 1.6), null, 0.4, 0, mv(F, 0, 0, 3.2), GL, { glow: 0.95 }));
      lbox(F, 2 * c.w - 1.1, (c.ys - Y0) * 0.74, 0.6, 0.15, c.u, Y0 + (c.ys - Y0) * 0.37, 3.6, CY, { tint: 0.62 });
      lbox(F, 0.6, (c.ys - Y0) * 0.95, 1, 0.2, c.u, Y0 + (c.ys - Y0) * 0.47, 4, NA, { tint: 1.1 });
      const n = Math.round((c.ap - c.yb) / 1.15);
      for (const s of [-1, 1]) for (let i = 0; i <= n; i++) {   // stalactites hanging in curtains off both rakes
        const t = i / n, y = c.yb + (c.ap - c.yb) * t, hw = t < 0.4 ? c.gw * (1 - 1.2 * t) : c.gw * 0.52 * (1 - (t - 0.4) / 0.6), r = rr(0.5, 0.85) * (1 - 0.3 * t);
        drip(c.u + s * hw, y + 0.6, c.d + rr(-0.5, 0.4), r * 1.15, rr(2.6, 4.6));
        if (hw > 1.3) drip(c.u + s * (hw - rr(0.9, 1.4)), y - rr(0.6, 1.6), c.d + rr(-0.1, 0.3), r, rr(3, 5.5));
        if (hw > 3) drip(c.u + s * (hw - rr(2.1, 2.9)), y - rr(1.5, 3), c.d + rr(-0.2, 0.1), r * 0.85, rr(2.4, 4), 0.92);
        if (i % 2 === 0) drip(c.u + s * hw, y + 0.3, c.d - rr(2.4, 4), r * 1.2, rr(2, 3.6), 0.9);
      }
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) blob(c.u + s * (c.w + 1.35) + rr(-0.25, 0.25), Y0 + 2.2 + i * (c.ys - Y0) / 5.4, c.d + 0.2, rr(0.5, 0.75), rr(1.6, 2.4), rr(0.95, 1.12));
      for (let i = 0; i < 5; i++) blob(c.u + rr(-1.3, 1.3), c.ya + 2.6 + i * (c.ap - c.ya) * 0.13, c.d + rr(0, 0.6), rr(0.65, 1), rr(1.1, 1.8), 1.14);
    }
    for (const u of [-7.1, 7.1]) { turned(at(F, u, Y0, 8), at(F, u, 25, 8), [[0, 1.1], [0.06, 0.8], [0.9, 0.62], [0.95, 1.1], [1, 0.9]], 8, NA, { tint: 1.08 }); for (let i = 0; i < 5; i++) blob(u + rr(-0.4, 0.4), 26 + i * 1.7, 7.4, 1.25 - i * 0.18, 1.3); }
    tag('ornament', () => gem(1.5, at(F, 0, 34.5, 9.7), A, { glow: 0.4 }, [1, 1.35, 0.6]));
    lampAt(p, F, 0, 13, 15, [[0, 16, 9.4, 26, 0.45], [-11.6, 12, 8, 16, 0.32], [11.6, 12, 8, 16, 0.32]]);
  }

  /* Passion: bare planes, six leaning bone columns, and a colonnade under a sharp pediment */
  {
    const F = face(XC, -28, -HP), p = piece('passion', 'passion'); p.td = -1.3;
    lbox(F, 33, 28, 5, 0.2, 0, Y0 + 14, 0.5, PA, { tint: 1 });
    tag('foundation', () => lbox(F, 35, 1.6, 12, 0.2, 0, Y0 + 0.8, 4.5, PA, { tint: 0.94 }));
    lbox(F, 33.6, 1, 5.8, 0.1, 0, 25, 0.6, PA, { tint: 1.03 });
    for (const [u, w, h] of [[0, 3.6, 16], [-10.8, 2.6, 12], [10.8, 2.6, 12]]) {
      const pt = (g, t) => [[u - w - g, Y0 + 0.5], [u + w + g, Y0 + 0.5], [u + w * 0.8 + g, Y0 + h], [u, Y0 + h + 2.4 + t], [u - w * 0.8 - g, Y0 + h]];
      extrude(pt(0, 0), null, 0.4, 0, mv(F, 0, 0, 2.9), D, { tint: 0.8 });
      tag('glazing', () => extrude([[u - w * 0.6, Y0 + h * 0.76], [u + w * 0.6, Y0 + h * 0.76], [u + w * 0.5, Y0 + h * 0.95], [u, Y0 + h + 1.2], [u - w * 0.5, Y0 + h * 0.95]], null, 0.4, 0, mv(F, 0, 0, 3.1), GL, { glow: 0.95 }));
      extrude(pt(1, 1.3), [pt(0, 0)], 1.6, 0, mv(F, 0, 0, 2.7), PA, { tint: 1.03, plain: true });
      lbox(F, w * 1.5, h * 0.72, 0.6, 0.05, u, Y0 + h * 0.36, 3.4, D, { tint: 1.35 }); lbox(F, 0.35, h * 0.72, 0.9, 0.05, u, Y0 + h * 0.36, 3.5, A, { tint: 0.9 });
    }
    T = 'ornament';
    for (const [u, y, k] of [[-6.1, 11, 0], [6.1, 11, 1], [-6.1, 19, 1], [6.1, 19, 0], [-15.2, 16, 0], [15.2, 16, 1]]) for (let i = 0; i < 3; i++) lbox(F, 1.5 - i * 0.25, 2.8 - i * 0.6, 1.4, 0.06, u + (i - 1) * 0.5 * (k ? 1 : -1), y + i * 1.5, 3.4, PA, { tint: 0.95 + i * 0.05 }, [0, 0.5 + k, k ? 0.12 : -0.12]);
    T = null;
    lampAt(p, F, 0, 13, 13, [[0, 13, 5, 24, 0.4], [-10.8, 10, 5, 15, 0.3], [10.8, 10, 5, 15, 0.3]]);
    piece('pasPorch', 'pasPorch').td = -1.2;
    for (const u of [-16.6, -9.8, -3.3, 3.3, 9.8, 16.6]) { bone(at(F, u * 1.06, Y0, 15), at(F, u * 0.9, 27, 9), 1.15, PA, { tint: 1.02 }); const q = at(F, u * 1.06, Y0 + 0.5, 15); box(3.8, 1, 3.8, 0.15, q, PA, { tint: 0.95 }); }
    extrude([[-18.4, 26], [0, 29], [18.4, 26], [18.4, 28.2], [0, 34], [-18.4, 28.2]], null, 9.6, 0.15, mv(F, 0, 0, 2.6), PA, { tint: 1.02, lo: 0.82 });
    piece('pasGal', 'pasGal').td = -1.2;
    const low = u => 34 - 5.8 * Math.abs(u) / 18.4, up = u => 56 - 19 * Math.abs(u) / 18.4;
    for (let i = 0; i < 16; i++) { const u = -16.5 + i * 2.2; bone(at(F, u, low(u) - 0.3, 9), at(F, u, up(u) + 0.2, 8.4), 0.52, PA, { tint: 1.05 }); }
    extrude([[-19, up(19) - 0.2], [0, up(0) - 0.2], [19, up(19) - 0.2], [19, up(19) + 1.4], [0, up(0) + 2.4], [-19, up(19) + 1.4]], null, 4.4, 0.12, mv(F, 0, 0, 6.2), PA, { tint: 1.04, lo: 0.9 });
    extrude([[-17, low(17)], [17, low(17)], [17, up(17)], [0, up(0)], [-17, up(17)]], null, 0.8, 0, mv(F, 0, 0, 4.4), PA, { tint: 0.72 });
    T = 'ornament'; lbox(F, 0.9, 7, 0.9, 0.1, 0, 61.4, 8.4, PA, { tint: 1.06, plain: true }); lbox(F, 4, 0.9, 0.9, 0.1, 0, 62.4, 8.4, PA, { tint: 1.06, plain: true }); T = null;
  }

  /* Glory: the grand front, tall columned porch crowned with pointed lanterns */
  {
    const F = face(-36, 0, Math.PI), p = piece('glory', 'glory'); p.td = 2.6;
    const holes = [[0, 4, 19, 28], [-10.6, 2.8, 15, 22], [10.6, 2.8, 15, 22]];
    extrude([[-17, Y0], [17, Y0], [17, 30], [11, 38], [6.6, 33], [0, 50], [-6.6, 33], [-11, 38], [-17, 30]], holes.map(h => archPts(h[0], h[1], Y0 + 0.4, h[2], h[3])), 6, 0.3, mv(F, 0, 0, -2), M, { tint: 1, lo: 0.8, hi: 1.08 });
    tag('foundation', () => lbox(F, 35, 2, 7, 0.4, 0, Y0 + 1, 1, M, { tint: 0.86 }));
    for (const [u, w, ys, ya] of holes) {
      extrude(archPts(u, w, Y0, ys, ya), null, 0.4, 0, mv(F, 0, 0, 1.4), D, { tint: 0.8 });
      tag('glazing', () => extrude(archPts(u, w * 0.7, ys - 2.4, ys, ya - 1.2), null, 0.4, 0, mv(F, 0, 0, 1.6), GL, { glow: 0.95 }));
      extrude(archBand(u, w + 1.1, ya + 1.6, 1.1, Y0, ys), null, 1.1, 0.25, mv(F, 0, 0, 3.7), B, { tint: 1.04, plain: true });
      lbox(F, 2 * w - 1.4, (ys - Y0) * 0.7, 0.6, 0.1, u, Y0 + (ys - Y0) * 0.35, 2, D, { tint: 1.35 }); lbox(F, 0.5, (ys - Y0) * 0.7, 0.9, 0.1, u, Y0 + (ys - Y0) * 0.35, 2.1, A, { tint: 0.9 });
    }
    opening(F, ring(0, 37.6, 2.4), 4.2); T = 'glazing';
    add(new THREE.CylinderGeometry(2.4, 2.4, 0.5, 16), mv(F, 0, 37.6, 4.1).multiply(mat([0, 0, 0], [HP, 0, 0])), GL, { glow: 0.9 });
    add(new THREE.TorusGeometry(2.6, 0.45, 5, 18), mv(F, 0, 37.6, 4.3), B, { smooth: true });
    for (let k = 0; k < 4; k++) lbox(F, 5, 0.3, 0.5, 0.08, 0, 37.6, 4.4, B, null, [0, 0, k * Math.PI / 4]);
    T = null;
    fruit(...at(F, 0, 49.6, 1), 1.2, 0); fruit(...at(F, -11, 37.6, 1), 0.95, 1); fruit(...at(F, 11, 37.6, 1), 0.95, 2);
    lampAt(p, F, 0, 13, 14, [[0, 15, 5, 26, 0.45], [-10.6, 11, 5, 16, 0.32], [10.6, 11, 5, 16, 0.32]]);
    piece('gloPorch', 'gloPorch').td = 2.5;
    T = 'foundation'; for (let k = 0; k < 3; k++) lbox(F, 42 - k * 2, 0.8, 10 - k * 1.3, 0.2, 0, Y0 + 0.35 + k * 0.6, 9 - k * 0.6, B, { tint: 0.92 + 0.04 * k }); T = null;
    const lan2 = (u, d, y, r, h, k) => {
      const c = at(F, u, y, d);
      lathe(c[0], c[2], [[r, y, B], [r * 1.05, y + 0.8], [r * 0.8, y + h * 0.1, W], [r * 0.62, y + h * 0.3], [r * 0.42, y + h * 0.55], [r * 0.2, y + h * 0.82], [0.35, y + h], [0, y + h + 0.1]], 10);
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3, q = r * 0.66; extrude([[-r * 0.16, 0], [r * 0.16, 0], [0, h * 0.34]], null, 0.8, 0, mv(face(c[0] + q * Math.cos(a), c[2] + q * Math.sin(a), a, y + h * 0.13).multiply(mat([0, 0, 0], [-Math.atan(r * 0.9 / h), 0, 0])), 0, 0, -0.15), GL, { glow: 0.8 }); }
      fruit(c[0], y + h - 0.6, c[2], 0.75, k);
    };
    [[0, 25, 4, 17], [7.6, 24, 3.4, 13], [13.6, 23, 2.8, 10], [18.4, 21, 2.2, 7.5]].forEach(([u, y, r, h], i) => {
      for (const s of i ? [-1, 1] : [1]) lan2(s * u, 10, y, r, h, i + (s > 0 ? 1 : 0));
    });
    for (const u of [2.9, 7.6, 13.2, 18.4]) for (const s of [-1, 1]) turned(at(F, s * u, Y0 + 1, 12.4), at(F, s * u, u > 15 ? 21 : u > 10 ? 23 : 24.5, 12), [[0, 1.5], [0.05, 1.35], [0.12, 0.95], [0.55, 0.82], [0.84, 0.9], [0.92, 1.4], [1, 2]], 9, W, { tint: 1.02 });
    extrude([[-20.4, 20.4], [20.4, 20.4], [20.4, 21.6], [12, 23.8], [4.4, 25.4], [-4.4, 25.4], [-12, 23.8], [-20.4, 21.6]], [archPts(0, 3.2, 20.5, 21.6, 24.2)], 10.6, 0.25, mv(F, 0, 0, 3.6), B, { tint: 1.02, plain: true });
  }

  /* ---------- twelve bell towers ---------- */
  const TOPS = { nat: [84, 73], pas: [87, 76], glo: [90, 79] }, rowU = [-15.6, -5.4, 5.4, 15.6];
  const RB = 4.35, RT = 1.2;
  [['nat', NA, 28], ['pas', PA, -28], ['glo', B, 0]].forEach(([n, role, z]) => {
    const pr = TOPS[n].map((top, k) => proto(() => {
      cur.lock = 'tower';
      const f = y => RT + (RB - k * 0.2 - RT) * (1 - Math.pow((y - Y0) / (top - Y0), 1.75));
      spindle({ f, y0: Y0, y1: top, n: 12, pitch: 3.9, solid: 24, role, sq: y => 1 - sstep(22, 48, y), tint: 1 });
      const q = f(36); add(new THREE.TorusGeometry(q + 0.1, 0.4, 5, 16), mat([0, 36, 0], [HP, 0, 0]), role, { tint: 1.08, plain: true, smooth: true });
      lathe(0, 0, [[RT - 0.1, top - 1.5, role], [RT + 0.45, top - 0.9, B], [RT + 0.45, top - 0.2], [RT, top, B], [0, top + 0.05]], 10, { plain: true });
    }));
    rowU.forEach((u, i) => {
      const k = i === 0 || i === 3 ? 1 : 0, x = n === 'glo' ? -36 : XC + u, zz = n === 'glo' ? u : z;
      inst('bell:' + n + i, 'bell', 'bell:' + n + k, pr[k], x, zz, 0);
    });
  });
  /* mosaic pinnacle: long banded neck, gold bulb, red-and-gold faceted shield ringed with white balls, cross */
  const pin = proto(() => {
    cur.lock = 'ornament';
    const y = 60;
    lathe(0, 0, [[1.25, y, W], [1.0, y + 0.8], [0.85, y + 3], [1.25, y + 3.3, R], [1.25, y + 4], [0.8, y + 4.3, W], [0.7, y + 5.8], [1.35, y + 6.3, A], [1.75, y + 7.2], [1.35, y + 8.1], [0.75, y + 8.5, R], [0.65, y + 9.2]], 10, { plain: true });
    gem(2.3, [0, y + 11.3, 0], A, { tint: 1.05, lo: 0.85 }, [1, 1.1, 0.42]); gem(2.3, [0, y + 11.3, 0], R, { tint: 1.05, lo: 0.85 }, [0.42, 1.02, 1]);
    for (let j = 0; j < 4; j++) { const a = j * HP; for (const h of [-0.95, 0.95]) add(new THREE.IcosahedronGeometry(0.6, 0), mat([1.5 * Math.cos(a), y + 11.3 + h, 1.5 * Math.sin(a)]), W, { tint: 1.1, plain: true }); add(new THREE.IcosahedronGeometry(0.72, 0), mat([2.35 * Math.cos(a), y + 11.3, 2.35 * Math.sin(a)]), W, { tint: 1.1, plain: true }); }
    box(0.6, 3, 0.6, 0.12, [0, y + 15, 0], W, { plain: true, tint: 1.1 }); box(2, 0.6, 0.6, 0.12, [0, y + 15.2, 0], A); box(0.6, 0.6, 2, 0.12, [0, y + 15.2, 0], A);
  });
  for (const [n, z] of [['nat', 28], ['pas', -28], ['glo', 0]]) rowU.forEach((u, i) => inst('pinn:' + n + i, 'pinn', 'pinn', pin, n === 'glo' ? -36 : XC + u, n === 'glo' ? u : z, 0, TOPS[n][i === 0 || i === 3 ? 1 : 0] - 60));

  /* the green cypress with its white doves, between the two middle Nativity towers */
  piece('cypress', 'cypress').td = 1.2;
  {
    const cx = XC, cz = 33.4, H = 28, yb = 50;
    cyl(0.9, 0.9, 5, 7, [cx, yb + 1, cz], NA, { plain: true });
    const cr = t => 2.75 * Math.pow(Math.min(1, (t + 0.02) * 9), 0.6) * Math.pow(1 - t, 0.8) + 0.25;
    turned([cx, yb + 2.5, cz], [cx, yb + H + 2, cz], [0, 0.05, 0.12, 0.3, 0.5, 0.7, 0.85, 1].map(t => [t, cr(t) * 0.9]), 9, CY, { tint: 0.8, lo: 0.7 });
    for (let i = 0; i < 120; i++) { const t = (i + 0.5) / 120, a = i * 2.39996, q = cr(t); add(new THREE.IcosahedronGeometry(0.42 + 0.26 * q, 0), mat([cx + q * 0.86 * Math.cos(a), yb + 2.5 + t * (H - 0.5), cz + q * 0.86 * Math.sin(a)], [rr(0, 3), a, 0], [1, 1.7, 1]), CY, { lo: 0.72, hi: 1.22, tint: rr(0.88, 1.12) }); }
    for (let i = 0; i < 13; i++) {
      const t = 0.04 + i / 14, a = i * 2.4, r = 3.0 * (1 - 0.72 * t), x = cx + r * Math.cos(a), y = yb + 4.5 + t * (H - 5), z = cz + r * Math.sin(a), F = face(x, z, a, y);
      add(new THREE.OctahedronGeometry(0.85, 0), mv(F, 0, 0, 0.7).multiply(mat([0, 0, 0], null, [0.75, 0.85, 1.5])), W, { tint: 1.14, plain: true });
      for (const s of [-1, 1]) add(new THREE.OctahedronGeometry(1, 0), mv(F, s * 1, 0.5, 0.6).multiply(mat([0, 0, 0], [0, 0, s * 0.5], [1.2, 0.25, 0.7])), W, { tint: 1.14, plain: true });
    }
    box(0.7, 3.6, 0.7, 0.12, [cx, yb + H + 3.6, cz], R); box(3, 0.8, 0.7, 0.12, [cx, yb + H + 5.2, cz], R); gem(0.8, [cx, yb + H + 6.4, cz], W, { plain: true, tint: 1.1 }, [1.6, 0.8, 1]);
  }

  /* ---------- central group ---------- */
  const para = (y0, y1, r0, r1, p) => y => r1 + (r0 - r1) * (1 - Math.pow(clamp01((y - y0) / (y1 - y0)), p));
  /* tall pointed paraboloid: ribs, thin string courses, tiers of gabled windows shrinking upwards */
  function crownTower(f, y0, y1, ribs, tiers) {
    const N0 = 16, rows = []; for (let i = 0; i <= N0; i++) { const y = y0 + (y1 - y0) * i / N0; rows.push([f(y), y, i ? undefined : W]); }
    lathe(0, 0, rows, 24);
    const rp = [], up = 10;
    for (let k = 0; k < ribs; k++) { const a = (k + 0.5) / ribs * TAU; for (let i = 0; i < up; i++) { const ya = y0 + (y1 - y0) * i / up, yb = y0 + (y1 - y0) * (i + 1) / up, p = r => 0.28 + 0.05 * r; const w = p(f(ya)), w2 = p(f(yb)); turned([f(ya) * Math.cos(a), ya, f(ya) * Math.sin(a)], [f(yb) * Math.cos(a), yb, f(yb) * Math.sin(a)], [[0, w], [1, w2]], 4, W, { tint: 1.03, lo: 0.98, hi: 1.0 }); } }
    tiers.forEach(([y, n, w, h], i) => { tier(f, y, n, w, h, (i % 2 ? 0.5 : 0) / n * TAU); const q = f(y - 0.9); add(new THREE.TorusGeometry(q + 0.05, 0.26, 4, 20), mat([0, y - 0.9, 0], [HP, 0, 0]), B, { smooth: true, plain: true, tint: 1.03 }); });
  }
  const evan = proto(() => {
    T = 'central';
    const f = para(40, 111, 5, 1.1, 1.7);
    lathe(0, 0, [[5.5, 26, W], [5.5, 38.4], [5.8, 38.8, B], [5.8, 39.6], [5, 40]], 24);
    crownTower(f, 40, 111, 8, [[55, 8, 0.95, 5.4], [63, 8, 0.9, 5.2], [71, 8, 0.82, 5], [79, 8, 0.74, 4.6], [86.5, 6, 0.8, 4.2], [93.5, 6, 0.66, 3.8], [100, 5, 0.55, 3.2]]);
    T = 'ornament';
    lathe(0, 0, [[1.1, 111, W], [1.7, 111.6, A], [1.7, 112.4], [1.0, 113, W], [0.9, 115], [1.3, 115.4, B], [0, 115.8]], 10, { plain: true });
    gem(1.35, [0, 117.4, 0], W, { tint: 1.12, plain: true }, [0.9, 1.6, 0.9]); gem(0.6, [0, 120, 0], A);
    for (const s of [-1, 1]) {                                // a pair of plain spread wings, no figure
      const w = [[0, -1.2], [1.6, -0.9], [3.6, 0.8], [4.6, 3.6], [3.3, 3], [1.6, 2.2], [0, 1.4]].map(q => [s * q[0], q[1]]);
      extrude(s > 0 ? w : w.reverse(), null, 0.6, 0, mat([0, 117, 0], [0, -s * 0.35, 0]), W, { tint: 1.12, plain: true });
    }
  });
  T = null;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) inst('evan:' + (sx > 0 ? 'e' : 'w') + (sz > 0 ? 'n' : 's'), 'evan', 'evan', evan, XC + sx * 10.4, sz * 10.4, HP - Math.atan2(sz, sx));
  const XM = XP + 4.2;
  const mary = proto(() => {
    T = 'central';
    const f = para(44, 116, 5.9, 1.2, 1.75);
    crownTower(f, 44, 116, 10, [[57, 10, 0.92, 6], [66, 10, 0.86, 5.8], [75, 8, 0.95, 5.4], [83.5, 8, 0.82, 5], [91, 8, 0.68, 4.4], [98.5, 6, 0.7, 4], [105, 6, 0.5, 3.4]]);
    T = 'ornament';
    lathe(0, 0, [[1.2, 115.8, W], [2.1, 116.6, G], [2.1, 117.4], [1.1, 118, W], [0.7, 120.6]], 12, { plain: true });
    for (let j = 0; j < 8; j++) { const a = j / 8 * TAU; cone(0.36, 2.4, 4, [2 * Math.cos(a), 118.2, 2 * Math.sin(a)], A, { lo: 0.9 }); }
  });
  T = null;
  inst('mary', 'mary', 'mary', mary, XM, 0);
  const star = piece('star', 'star'), sy = 124.6;
  add(new THREE.IcosahedronGeometry(1.9, 0), mat([XM, sy, 0]), A, { glow: 0.75, tint: 1.1 });
  { const s = new Set(), ip = new THREE.IcosahedronGeometry(1, 0).attributes.position, tilt = new THREE.Quaternion().setFromUnitVectors(V(0, 0.8507, 0.5257).normalize(), UP);
    for (let i = 0; i < ip.count; i++) {                      // twelve points, one per icosahedron vertex
      const v = V(ip.getX(i), ip.getY(i), ip.getZ(i)).normalize(), k = v.toArray().map(q => q.toFixed(2)).join(); if (s.has(k)) continue; s.add(k);
      let best = v.clone().applyQuaternion(tilt);
      const q = new THREE.Quaternion().setFromUnitVectors(UP, best);
      add(new THREE.ConeGeometry(1.25, 4.4, 5), new THREE.Matrix4().compose(V(XM, sy, 0).addScaledVector(best, 3.1), q, V(1, 1, 1)), A, { glow: 0.7, tint: 1.1, lo: 1.05, hi: 1.1 });
    } }
  star.halos.push({ x: XM, y: sy, z: 0, s: 26, o: 0.6 });

  const JF = para(46, 138, 8.3, 1.7, 1.75), JM = 90;
  piece('jesus:lo', 'jesus', 'jesus:lo');
  const jt = [[58, 12, 1.12, 7], [68, 12, 1.06, 6.8], [78, 12, 0.98, 6.6]], ju = [[91.5, 10, 1.02, 6.2], [100.5, 10, 0.9, 5.8], [109, 8, 0.92, 5.4], [117, 8, 0.72, 4.8], [124.5, 6, 0.66, 4.2], [131, 5, 0.52, 3.6]];
  const jPart = (y0, y1, ts) => {                             // same curve, cut at JM; built at the origin then moved over the crossing
    const c = cur, n0 = c.p.length; crownTower(JF, y0, y1, 12, ts);
    for (let i = n0; i < c.p.length; i += 3) c.p[i] += XC;
  };
  jPart(46, JM, jt);
  lathe(XC, 0, [[JF(JM - 1), JM - 1, W], [JF(JM) + 0.5, JM - 0.7, B], [JF(JM) + 0.5, JM], [JF(JM) - 0.2, JM + 0.1]], 24, { plain: true });
  piece('jesus:up', 'jesus', 'jesus:up');
  jPart(JM, 138, ju);
  lathe(XC, 0, [[1.7, 137.8, W], [2.7, 138.6, A], [2.7, 139.6], [1.9, 140.2, W], [1.6, 141.6]], 12, { plain: true });
  /* the great four-armed cross: faceted arms flaring outwards */
  const cross = piece('cross', 'cross'), cy = 149.4;
  const arm = (d, len, r0, r1) => {
    const q = new THREE.Quaternion().setFromUnitVectors(UP, d), tw = new THREE.Quaternion().setFromAxisAngle(UP, Math.PI / 4);
    add(new THREE.CylinderGeometry(r1, r0, len, 4), new THREE.Matrix4().compose(V(XC, cy, 0).addScaledVector(d, len / 2), q.clone().multiply(tw), V(1, 1, 1)), W, { glow: 0.45, tint: 1.12, lo: 1, hi: 1.05 });
    add(new THREE.CylinderGeometry(r1 * 0.72, r1 * 1.12, 0.6, 4), new THREE.Matrix4().compose(V(XC, cy, 0).addScaledVector(d, len + 0.2), q.clone().multiply(tw), V(1, 1, 1)), A, { glow: 0.4 });
  };
  for (const d of [V(1, 0, 0), V(-1, 0, 0), V(0, 0, 1), V(0, 0, -1)]) arm(d, 5.6, 1.15, 1.85);
  arm(UP.clone(), 6, 1.15, 1.85); arm(V(0, -1, 0), 8, 1.15, 1.7);
  gem(2, [XC, cy, 0], A, { glow: 0.5 });
  cross.halos.push({ x: XC, y: cy, z: 0, s: 34, o: 0.5 });

  /* ---------- 시공 순서 only: the load-bearing frame that ends up inside the finished walls ---------- */
  if (order === 1) {
    const post = (x, z, r, y1) => turned([x, Y0, z], [x, y1, z], [[0, r * 1.7], [0.04, r * 1.5], [0.07, r], [0.9, r * 0.82], [0.97, r * 1.25], [1, r * 1.3]], 8, M, { tint: 1 });
    const rib = (a, b, r) => turned(a, b, [[0, r], [1, r * 0.75]], 6, B, { tint: 1 });
    const bent = proto(() => {                                // one bay: two posts forking into ribs that meet at the ridge
      cur.lock = 'frame';
      for (const s of [-1, 1]) { post(0, s * 6.6, 0.85, 34); for (const e of [-1, 1]) rib([0, 33.6, s * 6.6], [e * 2.7, 43.8, s * 4.6], 0.42); rib([0, 33.6, s * 6.6], [0, 43.9, 0], 0.5); }
    });
    for (let k = 0; k < 4; k++) inst('bent:B' + k, 'nave', 'bent', bent, XN + BW * (k + 0.5), 0);
    piece('crossFrame', 'crossing');
    tag('frame', () => { for (const x of [-7.5, 7.5]) for (const z of [-5.6, 5.6]) { post(XC + x, z, 1.15, 33); rib([XC + x, 32.6, z], [XC, 43.8, 0], 0.62); rib([XC + x, 32.6, z], [XC + x * 1.2, 43.6, z * 0.4], 0.45); } });
    for (const s of [1, -1]) {
      piece('armFrame:' + (s > 0 ? 'N' : 'S'), 'arm').td = s * 0.9;
      tag('frame', () => { for (const z of [12.5, 21.5]) for (const x of [-9, 9]) { post(XC + x, s * z, 0.9, 34); rib([XC + x, 33.6, s * z], [XC, 43.8, s * z], 0.5); rib([XC + x, 33.6, s * z], [XC + x * 1.1, 43.6, s * (z + (z > 17 ? 2 : -2))], 0.4); } });
    }
  }

  /* ---------- cutting the one model into pieces ----------
     Every element above is a tagged primitive: { s, e } vertex range, t: trade, lo/hi bounds.
     A difficulty adds cuts (planes and groupings) to the same primitives; an order decides how they are
     grouped: by place or by trade and place. */
  const srcs = new Map(), nameOf = q => q.src ? q.key : q.part;
  for (const q of pieces) { const o = q.src || q; if (!srcs.has(o)) srcs.set(o, nameOf(q)); }
  for (const o of srcs.keys()) o.b = o.b.map((b, i) => measure(o, { s: b.s, e: i + 1 < o.b.length ? o.b[i + 1].s : o.s.length, t: b.t, tag: '' })).filter(b => b.e > b.s);
  function measure(o, b) {
    b.lo = [1e9, 1e9, 1e9]; b.hi = [-1e9, -1e9, -1e9];
    for (let i = b.s * 3; i < b.e * 3; i += 3) for (let a = 0; a < 3; a++) { const v = o.p[i + a]; if (v < b.lo[a]) b.lo[a] = v; if (v > b.hi[a]) b.hi[a] = v; }
    b.c = b.lo.map((v, a) => (v + b.hi[a]) / 2);
    return b;
  }
  /* saw one primitive in two at axis a = v; the raw ends get a flat lid so nothing looks hollow */
  function saw(o, b, a, v) {
    const sides = [[], []], rim = [];
    const vert = i => ({ p: o.p.slice(i * 3, i * 3 + 3), n: o.n.slice(i * 3, i * 3 + 3), s: o.s[i] });
    const mix = (A, B) => { const t = (v - A.p[a]) / (B.p[a] - A.p[a]), l = (x, y) => x + (y - x) * t; const q = { p: A.p.map((x, i) => l(x, B.p[i])), n: A.n.map((x, i) => l(x, B.n[i])), s: l(A.s, B.s) }; q.p[a] = v; return q; };
    let role = o.r[b.s], shade = 0, cnt = 0;
    for (let i = b.s; i < b.e; i += 3) {
      const T = [vert(i), vert(i + 1), vert(i + 2)], r = o.r[i], g = o.g[i];
      let crossed = false;
      for (const s of [0, 1]) {
        const inside = q => s ? q.p[a] >= v : q.p[a] <= v, poly = [];
        for (let k = 0; k < 3; k++) { const A = T[k], B = T[(k + 1) % 3]; if (inside(A)) poly.push(A); if ((A.p[a] - v) * (B.p[a] - v) < -1e-12) { const q = mix(A, B); poly.push(q); if (!s) { rim.push(q.p); crossed = true; } } }
        for (let k = 1; k < poly.length - 1; k++) sides[s].push([poly[0], poly[k], poly[k + 1], r, g]);
      }
      if (crossed) { role = r; shade += (T[0].s + T[1].s + T[2].s) / 3; cnt++; }
    }
    const [u, w] = [[1, 2], [0, 2], [0, 1]][a], P = rim.map(p => [p[u], p[w]]).sort((x, y) => x[0] - y[0] || x[1] - y[1]), hull = [];
    const turn = (x, y, z) => (y[0] - x[0]) * (z[1] - x[1]) - (y[1] - x[1]) * (z[0] - x[0]);
    for (const list of [P, P.slice().reverse()]) { const h = []; for (const p of list) { while (h.length > 1 && turn(h[h.length - 2], h[h.length - 1], p) <= 1e-7) h.pop(); h.push(p); } h.pop(); hull.push(...h); }
    if (hull.length > 2) {
      const m = [0, 1].map(k => hull.reduce((s, p) => s + p[k], 0) / hull.length), size = Math.max(...hull.map(p => Math.hypot(p[0] - m[0], p[1] - m[1])));
      if (size > 0.5) for (const s of a === 1 ? [0] : [0, 1]) {
        const N = [0, 0, 0]; N[a] = s ? -1 : 1;
        const at3 = p => { const q = [0, 0, 0]; q[a] = v; q[u] = m[0] + (p[0] - m[0]) * 0.98; q[w] = m[1] + (p[1] - m[1]) * 0.98; return { p: q, n: N, s: shade / cnt * 0.92 }; };
        for (let k = 1; k < hull.length - 1; k++) { const t = [at3(hull[0]), at3(hull[k]), at3(hull[k + 1])], A = t[0].p, B = t[1].p, C = t[2].p, up = (B[w] - A[w]) * (C[u] - A[u]) - (B[u] - A[u]) * (C[w] - A[w]); if ((a === 1 ? up : -up) * N[a] < 0) t.reverse(); sides[s].push([t[0], t[1], t[2], role, 0]); }
      }
    }
    return sides.map(ts => {
      const nb = { s: o.s.length, e: 0, t: b.t, tag: b.tag };
      for (const [A, B, C, r, g] of ts) for (const q of [A, B, C]) { o.p.push(q.p[0], q.p[1], q.p[2]); o.n.push(q.n[0], q.n[1], q.n[2]); o.r.push(r); o.s.push(q.s); o.g.push(g); }
      nb.e = o.s.length;
      return nb.e > nb.s ? measure(o, nb) : null;
    });
  }
  /* cut every primitive longer than T across the plane; shorter ones go whole to the side they are on */
  const planes = (o, a, vs, T, only) => { vs.forEach((v, k) => {
    const out = [];
    for (const b of o.b) {
      if (only && !only(b)) { out.push(b); continue; }
      const put = (q, s) => { if (q) { q.tag = q.tag.replace(/#\d+$/, '') + '#' + (s ? k + 1 : (/#(\d+)$/.exec(q.tag) || [0, 0])[1]); out.push(q); } };
      if (b.lo[a] >= v - 0.02) put(b, 1); else if (b.hi[a] <= v + 0.02) put(b, 0);
      else if (b.hi[a] - b.lo[a] > T && b.hi[a] - v > 0.05 && v - b.lo[a] > 0.05) saw(o, b, a, v).forEach(put);
      else put(b, b.c[a] >= v ? 1 : 0);
    }
    o.b = out;
  }); for (const b of o.b) b.tag = b.tag.replace('#', '.'); };
  const label = (o, f) => { for (const b of o.b) b.tag += '.' + f(b.c, b.lo, b.hi); };
  const TRADE_MODE = order === 1, L = level;
  for (const [o, name] of srcs) {
    const k = name.split(':')[0];
    if (k === 'bell') { if (L || TRADE_MODE) planes(o, 1, TRADE_MODE ? (L === 2 ? [24, 42, 60] : [33, 56]) : L === 2 ? [33, 56] : [37], 4); continue; }
    if (!L) continue;
    const X = v => planes(o, 0, v, k === 'nave' || k === 'arm' ? 8 : 5), Y = (v, T, only) => planes(o, 1, v, T, only), Z = (v, T) => planes(o, 2, v, T);
    if (name === 'cloister:e') Z(L === 1 ? [-23 + 46 / 11 * 4, -23 + 46 / 11 * 7] : [3, 6, 9].map(i => -23 + 46 / 11 * i), 5);
    else if (k === 'cloister') {
      const S = v => Math.abs(v);
      label(o, c => c[0] > -41.2 ? 'r' : S(c[2]) > 37.2 && L === 2 ? 'c' : 's');
      planes(o, 0, L === 1 ? [-28.5] : [-41 + 25 / 3, -41 + 50 / 3], 5, b => b.tag === '.r');
    }
    else if (k === 'sacristy') Y(L === 1 ? [17.05] : [17.05, 34.25], 5);
    else if (k === 'aisle' && L === 2) label(o, c => c[0] > 2.4 && c[2] > 19.6 ? 'p' : 'b');
    else if (k === 'nave') { X([0]); if (L === 2) Y([32.4], 8); }
    else if (k === 'arm') { Y([32.4], 8); if (L === 2) X([XC]); }
    else if (k === 'crossing' && L === 2) label(o, c => c[1] > 40 ? 'd' : 'm');
    else if (k === 'choir') { Y([32.3], 6); if (L === 2) Z([0], 6); }
    else if (k === 'chapel' && L === 2) Y([26.9], 12);
    else if (k === 'roof' && L === 2) label(o, c => c[2] > 4.9 ? 'n' : c[2] < -4.9 ? 's' : 'c');
    else if (k === 'roofArm') label(o, c => c[0] > 4.8 ? 'e' : c[0] < -4.8 ? 'w' : 'c');
    else if (k === 'roofApse' && L === 2) label(o, c => Math.hypot(c[0] - XP, c[2]) < 1 ? 'b' : Math.floor((Math.atan2(c[2], c[0] - XP) * 180 / Math.PI + 67.5) / 54 + 0.01));
    else if (k === 'nativity') { planes(o, 0, [XC - 7, XC + 7], 16); if (L === 2) { Y([23], 21, b => !/1$/.test(b.tag)); Y([31], 21, b => /^\.1$/.test(b.tag)); } }
    else if (k === 'passion') planes(o, 0, [XC - 6.9, XC + 6.9], 16);
    else if (k === 'pasPorch') label(o, c => c[1] > 25 ? 'p' : L === 1 ? 'c' : c[0] < XC ? 'c0' : 'c1');
    else if (k === 'pasGal' && L === 2) { label(o, c => c[1] > 58 ? 't' : 'g'); planes(o, 0, [XC], 12, b => b.tag === '.g'); }
    else if (k === 'glory') { Z([-6.5, 6.5], 16); if (L === 2) { Y([24.2], 16, b => !/1$/.test(b.tag)); Y([30], 16, b => /^\.1$/.test(b.tag)); } }
    else if (k === 'gloPorch') label(o, (c, lo, hi) => hi[1] < 8 && hi[2] - lo[2] > 30 ? 's' : lo[1] < 7 ? 'c' + (L === 2 ? (c[2] > 0 ? 1 : 0) : '') : hi[2] - lo[2] > 30 ? (L === 2 ? 'b' : 'c') : 'l' + (L === 2 ? (c[2] > 10 ? 2 : c[2] < -10 ? 0 : 1) : ''));
    else if (k === 'evan') Y(L === 1 ? [61.6, 84.7] : [61.6, 77.3, 91.8], 4);
    else if (k === 'mary') Y(L === 1 ? [73.3, 96.6] : [64.4, 81.9, 96.6], 4);
    else if (name === 'jesus:lo') Y([66.4], 4);
    else if (name === 'jesus:up' && L === 2) Y([107.5], 4);
  }
  /* which piece a primitive belongs to when building trade by trade */
  const half = v => v >= 0 ? 'n' : 's';
  function tradeGroup(q, b, W) {
    const [k, rest] = q.part.split(':'), t = b.t, tag = b.tag, own = q.part + tag, side = rest && rest[0], i = rest ? +rest.slice(1) : 0, third = v => v < 0 ? 0 : v > 0 ? 2 : 1;
    const ch = +rest;
    if (t === 'ground' || t === 'site' || t === 'kerb') return k === 'isle' ? q.part : own;
    if (t === 'foundation') {
      if (k === 'isle') return q.part;
      if (k === 'aisle' || k === 'nave') return 'nave' + (L ? half(W[2]) : '') + (L === 2 ? (W[0] > XN + 2 * BW ? 1 : 0) : '');
      if (k === 'arm' || k === 'crossing') return L ? (k === 'arm' ? q.part : 'crossing') : 'arm';
      if (k === 'chapel') return 'apse' + (L ? (L === 1 ? half(W[2]) : third(Math.abs(W[2]) < 9 ? 0 : W[2])) : '');
      return k === 'gloPorch' && !L ? 'glory' : k;
    }
    if (t === 'frame') {
      if (k === 'aisle' || k === 'bent') return L ? q.part : k + side + (i >> 1);
      if (k === 'choir') return L === 2 ? 'choir' + Math.round((Math.atan2(W[2], W[0] - XP) * 180 / Math.PI + 67.5) / 27) : (L ? 'choir' : 'apse') + half(W[2]);
      if (k === 'chapel') return L ? q.part : 'apse' + half(W[2]);
      return q.part;
    }
    if (t === 'wall') {
      if (k === 'aisle') return L ? q.part : 'aisle' + side + (i >> 1);
      if (k === 'chapel') return L === 2 ? q.part : 'chapel' + (ch < 2 ? 0 : ch > 4 ? 2 : 1);
      return own;
    }
    if (t === 'roof') return k === 'aisle' ? 'aisle' + side + (L ? L === 1 ? i >> 1 : i : '') : k === 'roof' ? q.part : own;
    if (t === 'tower') { const n = +q.part.slice(-1); return (L === 2 ? q.part : q.part.slice(0, -1) + (L ? (n % 3 ? 'in' : 'out') : '')) + tag; }
    if (t === 'glazing') {
      if (k === 'aisle') return L ? q.part : 'aisle' + side;
      if (k === 'nave') return L ? q.part + half(W[2]) + (L === 2 ? (W[0] > q.ox ? 1 : 0) : '') : 'nave' + half(W[2]);
      if (k === 'arm') return L ? q.part : 'arm';
      if (k === 'choir') return L ? 'choir' : 'apse';
      if (k === 'chapel') return L === 2 ? q.part : 'apse' + (L ? half(W[2]) : '');
      if (k === 'evan' || k === 'mary' || k === 'jesus') return L ? q.part + (L === 2 && k !== 'jesus' ? (W[1] > 81 ? 1 : 0) : '') : k;
      return q.part;
    }
    if (t === 'ornament') {
      if (k === 'aisle') return L ? 'aisle' + side + (i >> 1) : 'aisle' + side;
      if (k === 'nave') return L ? q.part + (L === 2 ? half(W[2]) : '') : 'nave';
      if (k === 'arm') return L ? q.part : 'arm';
      if (k === 'choir' || k === 'chapel') return L ? (L === 1 ? 'apse' : k) + half(W[2]) : 'apse';
      if (k === 'pinn') return L === 2 ? q.part : q.part.slice(0, -1) + (L ? (+q.part.slice(-1) % 3 ? 'in' : 'out') : '');
      if (k === 'evan') return L ? q.part : 'evan';
      if (k === 'pasGal') return L ? 'pasGal' : 'passion';
      return q.part;
    }
    return own;                                               // façade fronts and central towers
  }
  const STAGE_T = { ground: 0, foundation: 1, frame: 2, wall: 3, roof: 4, facade: 5, tower: 6, central: 7, glazing: 8, ornament: 9, site: 10, kerb: 10 };
  if (hook) return hook({ pieces, srcs: [...srcs.keys()] });      // 장인: the finished elements, before they are baked (master_core.js)
  const xf = q => new THREE.Matrix4().makeRotationY(q.ry).setPosition(q.ox, q.oy, q.oz);
  const groups = new Map();
  for (const q of pieces) {
    const o = q.src || q, m = xf(q), v = new THREE.Vector3(); q.gs = [];
    o.b.forEach((b, bi) => {
      const W = v.set(b.c[0], b.c[1], b.c[2]).applyMatrix4(m).toArray();
      const id = TRADE_MODE ? STAGE_T[b.t] + '/' + tradeGroup(q, b, W) : q.part + b.tag;
      let g = groups.get(id);
      if (!g) groups.set(id, g = { id, t: b.t, panel: q.panel, td: q.td, mem: new Map(), lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] });
      if (!g.mem.has(q)) { g.mem.set(q, []); q.gs.push(g); }
      g.mem.get(q).push(bi);
      if (!q.src) for (let a = 0; a < 3; a++) { g.lo[a] = Math.min(g.lo[a], b.lo[a]); g.hi[a] = Math.max(g.hi[a], b.hi[a]); }
    });
  }
  /* bake: identical groups (same elements, same relative placement) share one geometry and one key */
  const cache = new Map(), out = [];
  let tris = 0;
  const bake = g => {
    const first = g.mem.keys().next().value, inv = xf(first).invert(), many = g.mem.size > 1, rel = [];
    for (const [q, list] of g.mem) { const m = inv.clone().multiply(xf(q)); rel.push([q.src || q, list, m, srcs.get(q.src || q) + '|' + list.join() + '|' + m.elements.map(e => Math.round(e * 100)).join()]); }
    const sig = rel.map(r => r[3]).join('/');
    let c = cache.get(sig);
    if (!c) {
      let n = 0; for (const [o, list] of rel) for (const i of list) n += o.b[i].e - o.b[i].s;
      const P = new Float32Array(n * 3), N = new Float32Array(n * 3), G = new Float32Array(n), op = many ? new Float32Array(n * 3) : null, on = many ? new Float32Array(n * 3) : null, role = new Uint8Array(n), shade = new Float32Array(n), v = new THREE.Vector3();
      let j = 0;
      for (const [o, list, m] of rel) for (const i of list) for (let k = o.b[i].s; k < o.b[i].e; k++, j++) {
        v.set(o.p[k * 3], o.p[k * 3 + 1], o.p[k * 3 + 2]); if (many) { v.toArray(op, j * 3); v.applyMatrix4(m); } v.toArray(P, j * 3);
        v.set(o.n[k * 3], o.n[k * 3 + 1], o.n[k * 3 + 2]); if (many) { v.toArray(on, j * 3); v.transformDirection(m); } v.toArray(N, j * 3);
        G[j] = o.g[k]; role[j] = o.r[k]; shade[j] = o.s[k];
      }
      const geo = new THREE.BufferGeometry(), A = (k, a, s) => geo.setAttribute(k, new THREE.BufferAttribute(a, s));
      A('position', P, 3); A('normal', N, 3); A('color', new Float32Array(n * 3), 3); A('glow', G, 1);
      if (many) { A('op', op, 3); A('on', on, 3); }                // stone joints keep following each block's own coordinates
      geo.computeBoundingBox(); geo.computeBoundingSphere();
      cache.set(sig, c = { geo, role, shade, key: g.id });
    }
    const p = { part: g.id, key: c.key, panel: g.panel, trade: TRADE_MODE ? g.t : null, geo: c.geo, role: c.role, shade: c.shade, baked: many, halos: [], lamp: null, ox: first.ox, oy: first.oy, oz: first.oz, ry: first.ry, td: g.td };
    p.stage = TRADE_MODE ? STAGE_T[g.t] : STAGES.findIndex(s => s.panels.includes(p.panel));
    p.top = p.geo.boundingBox.max.y + p.oy; p.tris = p.role.length / 3; tris += p.tris; p.n0 = out.length;
    return g.piece = p;
  };
  for (const g of groups.values()) out.push(bake(g));
  /* glows and lamps go with the piece they sit on (the glass, when that is its own piece) */
  for (const q of pieces) {
    if (!q.halos.length && !q.lamp) continue;
    const gl = q.gs.filter(g => g.t === 'glazing'), cand = TRADE_MODE && gl.length ? gl : q.gs;
    const near = h => cand.reduce((best, g) => { const d = ['x', 'y', 'z'].reduce((s, k, a) => s + Math.max(g.lo[a] - h[k], 0, h[k] - g.hi[a]) ** 2, 0); return d < best[0] - 1e-6 ? [d, g] : best; }, [1e18, cand[0]])[1].piece;
    for (const h of q.halos) near(h).halos.push(h);
    if (q.lamp) near(q.lamp).lamp = q.lamp;
  }
  for (const o of srcs.keys()) o.p = o.n = o.r = o.s = o.g = null;
  out.sort((p, q) => p.stage - q.stage || p.n0 - q.n0);
  out.forEach((p, i) => { p.id = i; });
  out.tris = tris;
  return out;
}
let PIECES = [], BY_STAGE = [];

/* =========================================================
   Second landmark (internal id: paris_gothic), a self-contained module.
   Needs only the global THREE (r128). Exposes PARIS_GOTHIC (see nd_notes.md).
   A stylised French Gothic cathedral on a river island, exterior only,
   sculpted from general knowledge; glass, paving and garden are generic patterns of our own.
   x: west façade (−) → chevet (+), y: up, z: north (−) → south (+). 1 unit ≈ 1.13 m in height,
   the length is gently compressed. The sculpting kit below is a frozen copy of the first landmark's kit.
   ========================================================= */
const PARIS_GOTHIC = (() => {
const MODEL_H = 98;
const COLOR_KEYS = ['main', 'gblue', 'lead', 'accent'];
const ROLE_KEYS = ['main', 'base', 'dark', 'accent', 'lead', 'grass', 'leaf', 'soil', 'rock', 'pave', 'water', 'foam', 'copper', 'door', 'pane', 'gblue', 'gviolet', 'gred', 'louvre', 'white'];
const PALETTES = [
  { id:'day', main:'#c9a672', base:'#dcc08e', dark:'#3c322e', accent:'#eaa81c', lead:'#3d4d66', grass:'#62b030', leaf:'#2d8438', soil:'#6c4a2c', rock:'#8d7e68', pave:'#c2b294', water:'#1f98b4', foam:'#8adbe4', copper:'#3c9c7c', door:'#86261a', pane:'#2c5596', gblue:'#1a4cc8', gviolet:'#6c2cb8', gred:'#b81f38', louvre:'#50453e', white:'#ead9b8', glow:'#ff9420',
    sun:'#ffe9c4', sunI:1.22, sky:'#bcd8ff', ground:'#8a6240', hemiI:0.42, rim:'#ffd9a0', rimI:0.28, glowK:0.18, lamp:0.25, exposure:1 },
  { id:'dusk', main:'#cba576', base:'#dfbf94', dark:'#40282c', accent:'#ffc63a', lead:'#3e485e', grass:'#78b034', leaf:'#4a7e2a', soil:'#623a2a', rock:'#8e7360', pave:'#c6ae90', water:'#2a8aa0', foam:'#f0c49c', copper:'#419078', door:'#86221c', pane:'#ff9722', gblue:'#2846e0', gviolet:'#7e26cc', gred:'#e03234', louvre:'#54403c', white:'#f0dcb8', glow:'#ff8c28',
    sun:'#ffd8ac', sunI:1.28, sky:'#e2c6b8', ground:'#8a5a40', hemiI:0.46, rim:'#ffa262', rimI:0.36, glowK:0.65, lamp:1, exposure:1 },
  { id:'night', main:'#a29682', base:'#b8ab96', dark:'#28231f', accent:'#ffca42', lead:'#39414f', grass:'#40682f', leaf:'#2a5a30', soil:'#43362a', rock:'#6d675d', pave:'#93897a', water:'#123f52', foam:'#4a7480', copper:'#3f8472', door:'#782a22', pane:'#ffa630', gblue:'#2c58f4', gviolet:'#8638f4', gred:'#ec3458', louvre:'#443c36', white:'#cdc4b2', glow:'#ffa030',
    sun:'#e0e4ea', sunI:0.8, sky:'#99a2b4', ground:'#7a6048', hemiI:0.55, rim:'#a9bbdc', rimI:0.26, glowK:1.2, lamp:2, exposure:1 }
];
const ORDERS = [{ stages: [
  { name: '섬과 강변',         panels: ['isle'] },
  { name: '기단과 앞마당',     panels: ['base'] },
  { name: '측랑과 예배실',     panels: ['aisle'] },
  { name: '신랑 벽',           panels: ['nave'] },
  { name: '익랑',              panels: ['arm'] },
  { name: '후진',              panels: ['apse'] },
  { name: '플라잉 버트레스',   panels: ['flyer'] },
  { name: '지붕',              panels: ['roof'] },
  { name: '서쪽 파사드',       panels: ['west'] },
  { name: '두 종탑',           panels: ['tower'] },
  { name: '첨탑과 마무리',     panels: ['spire', 'garden'] }
] }, { stages: [
  { name: '부지와 기초',         cap: '강변의 섬을 다지고 성당이 앉을 기초를 놓습니다.' },
  { name: '기둥과 버팀기둥',     cap: '안쪽 기둥과 바깥 버팀기둥이 먼저 서서 뼈대가 됩니다.' },
  { name: '벽체',                cap: '기둥 사이에 벽을 쌓고 창 자리는 비워 둡니다.' },
  { name: '플라잉 버트레스',     cap: '바깥 기둥에서 높은 벽으로 아치를 건너 밀어 받칩니다.' },
  { name: '지붕',                cap: '벽 위에 가파른 납 지붕을 덮습니다.' },
  { name: '서쪽 파사드',         cap: '세 개의 문과 장미창 자리가 있는 정면을 쌓습니다.' },
  { name: '두 종탑',             cap: '파사드 위로 종탑 두 개를 나란히 올립니다.' },
  { name: '첨탑',                cap: '지붕이 만나는 자리에 납을 입힌 첨탑을 세웁니다.' },
  { name: '창호와 색유리',       cap: '비워 둔 자리에 색유리와 문, 종탑의 루버를 끼웁니다.' },
  { name: '조각과 장식',         cap: '작은 첨탑과 조각, 꼭대기 십자가를 올립니다.' },
  { name: '조경',                cap: '앞마당을 깔고 다리와 정원을 정돈합니다.' }
] }];
const STAGE_T = { ground: 0, foundation: 0, frame: 1, wall: 2, flyer: 3, roof: 4, facade: 5, tower: 6, spire: 7, glazing: 8, ornament: 9, site: 10 };
const TRADE_NAME = { ground: '땅', foundation: '기초', frame: '기둥', wall: '벽', flyer: '아치', roof: '지붕', facade: '구조', tower: '몸체', spire: '몸체', glazing: '창호', ornament: '장식', site: '' };
const PANEL_NAME = { isle: '섬과 강변', base: '기단', aisle: '측랑과 예배실', nave: '신랑', arm: '익랑', apse: '후진', flyer: '플라잉 버트레스', roof: '지붕', west: '서쪽 파사드', tower: '종탑', spire: '첨탑', garden: '정원' };

const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function h3(x, y, z) {                                // cheap integer hash → 0..1
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0;
  n = Math.imul(n ^ (n >>> 13), 1103515245);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function build(level, order, hook) {
  const M = 0, B = 1, D = 2, A = 3, LD = 4, GR = 5, LF = 6, SO = 7, RK = 8, PV = 9, WA = 10, FO = 11, CU = 12, DR = 13, PN = 14, GB = 15, GV = 16, RD = 17, LV = 18, W = 19;
  const STONE = { [M]: 1, [B]: 1 };                          // roles that get stone courses in the shader
  const TAU = Math.PI * 2, Y0 = 4.6;
  let seed = 20261223;
  const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rr = (a, b) => a + (b - a) * rnd();
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  /* ---------- a tiny sculpting kit ---------- */
  const pieces = [];
  let cur = null;
  const piece = (part, panel, key) => { cur = { part, panel, key: key || part, p: [], n: [], r: [], s: [], g: [], b: [], halos: [], lamp: null, ox: 0, oy: 0, oz: 0, ry: 0, td: 0.9 }; pieces.push(cur); return cur; };
  /* a prototype is sculpted once around its own origin; every repeat shares that geometry */
  const protos = [];
  const proto = (panel, fn) => { cur = { panel, p: [], n: [], r: [], s: [], g: [], b: [], halos: [] }; protos.push(cur); fn(); return cur; };
  const inst = (part, panel, key, src, ox, oz, ry, oy) => { const q = { part, panel, key, src, halos: src.halos, lamp: null, ox, oy: oy || 0, oz, ry: ry || 0, td: 0.9 }; pieces.push(q); return q; };
  /* every element carries the trade that puts it up on site */
  let T = null;
  const tag = (t, fn) => { const was = T; T = t; fn(); T = was; };
  const DEF = { isle: 'ground', base: 'foundation', aisle: 'wall', nave: 'wall', arm: 'wall', apse: 'wall', flyer: 'frame', roof: 'roof', west: 'facade', tower: 'tower', spire: 'spire', garden: 'site' };
  const begin = () => cur.b.push({ s: cur.s.length, t: T || DEF[cur.panel] });
  const ground = y => 0.8 + 0.2 * sstep(-3, 16, y);
  const fnv = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  /* one triangle; winding is fixed against the supplied normals so nothing ends up inside out */
  function tri(a, b, c, na, nb, nc, role, sa, sb, sc, glow) {
    e1.subVectors(b, a); e2.subVectors(c, a); fnv.crossVectors(e1, e2);
    if (fnv.lengthSq() < 1e-10) return;
    fnv.normalize();
    if (na) { if (fnv.x * (na.x + nb.x + nc.x) + fnv.y * (na.y + nb.y + nc.y) + fnv.z * (na.z + nb.z + nc.z) < 0) { let t = b; b = c; c = t; t = nb; nb = nc; nc = t; t = sb; sb = sc; sc = t; } }
    else na = nb = nc = fnv;
    cur.p.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    cur.n.push(na.x, na.y, na.z, nb.x, nb.y, nb.z, nc.x, nc.y, nc.z);
    cur.r.push(role, role, role); cur.s.push(sa, sb, sc); cur.g.push(glow, glow, glow);
  }
  const mat = (pos, rot, scl) => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    if (rot) q.setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2], 'YXZ'));
    const s = scl == null ? V(1, 1, 1) : typeof scl === 'number' ? V(scl, scl, scl) : V(scl[0], scl[1], scl[2]);
    return m.compose(V(pos[0], pos[1], pos[2]), q, s);
  };
  /* add any three.js geometry: bakes a bottom-to-top gradient, lighter tops, darker undersides,
     a per-element tint (hand-painted blocks) and a darker band near the ground */
  function add(geo, m, role, o) {
    o = o || {}; begin();
    const src = geo.index ? geo.toNonIndexed() : geo, P = src.attributes.position, Nn = o.smooth ? src.attributes.normal : null;
    const n = P.count, pts = new Array(n), nrm = Nn ? new Array(n) : null, nm = Nn ? new THREE.Matrix3().getNormalMatrix(m) : null;
    let y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < n; i++) {
      const v = pts[i] = V(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(m);
      if (v.y < y0) y0 = v.y; if (v.y > y1) y1 = v.y;
      if (Nn) nrm[i] = V(Nn.getX(i), Nn.getY(i), Nn.getZ(i)).applyMatrix3(nm).normalize();
    }
    const span = Math.max(0.001, y1 - y0), glow = o.glow || (STONE[role] && !o.plain && span > 2.2 ? -1 : 0);
    const tint = (o.shade || 1) * (o.tint != null ? o.tint : 0.955 + 0.09 * rnd());
    const lo = o.lo != null ? o.lo : span < 3 ? 0.93 : 0.8, hi = o.hi != null ? o.hi : 1.06;
    const sh = (v, ny) => glow >= 1 ? (o.shade || 1) * (0.92 + 0.16 * (v.y - y0) / span)
      : tint * (lo + (hi - lo) * (v.y - y0) / span) * (ny > 0.55 ? 1.09 : ny < -0.55 ? 0.72 : 1) * ground(v.y);
    for (let i = 0; i < n; i += 3) {
      const a = pts[i], b = pts[i + 1], c = pts[i + 2];
      if (Nn) tri(a, b, c, nrm[i], nrm[i + 1], nrm[i + 2], role, sh(a, nrm[i].y), sh(b, nrm[i + 1].y), sh(c, nrm[i + 2].y), glow);
      else {
        e1.subVectors(b, a); e2.subVectors(c, a); const ny = e1.z * e2.x - e1.x * e2.z, l = Math.hypot(e1.y * e2.z - e1.z * e2.y, ny, e1.x * e2.y - e1.y * e2.x) || 1;
        tri(a, b, c, null, null, null, role, sh(a, ny / l), sh(b, ny / l), sh(c, ny / l), glow);
      }
    }
  }
  /* chamfered box: 6 faces, 12 edge bevels, 8 corner facets */
  const boxCache = {};
  function cboxGeo(w, h, d, c) {
    const k = w + '|' + h + '|' + d + '|' + c;
    if (boxCache[k]) return boxCache[k];
    c = Math.min(c, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01);
    const hx = w / 2, hy = h / 2, hz = d / 2, out = [];
    const face = pts => {
      const cx = pts.reduce((s, p) => s + p[0], 0), cy = pts.reduce((s, p) => s + p[1], 0), cz = pts.reduce((s, p) => s + p[2], 0);
      for (let i = 1; i < pts.length - 1; i++) {
        let a = pts[0], b = pts[i], q = pts[i + 1];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = q[0] - a[0], vy = q[1] - a[1], vz = q[2] - a[2];
        if ((uy * vz - uz * vy) * cx + (uz * vx - ux * vz) * cy + (ux * vy - uy * vx) * cz < 0) { const t = b; b = q; q = t; }
        out.push(a[0], a[1], a[2], b[0], b[1], b[2], q[0], q[1], q[2]);
      }
    };
    const X = (s, a, b) => [s * hx, a * (hy - c), b * (hz - c)], Y = (s, a, b) => [a * (hx - c), s * hy, b * (hz - c)], Z = (s, a, b) => [a * (hx - c), b * (hy - c), s * hz];
    for (const s of [-1, 1]) {
      face([X(s, -1, -1), X(s, 1, -1), X(s, 1, 1), X(s, -1, 1)]);
      face([Y(s, -1, -1), Y(s, 1, -1), Y(s, 1, 1), Y(s, -1, 1)]);
      face([Z(s, -1, -1), Z(s, 1, -1), Z(s, 1, 1), Z(s, -1, 1)]);
      for (const t of [-1, 1]) {
        face([X(s, t, -1), X(s, t, 1), Y(t, s, 1), Y(t, s, -1)]);
        face([X(s, -1, t), X(s, 1, t), Z(t, s, 1), Z(t, s, -1)]);
        face([Y(s, -1, t), Y(s, 1, t), Z(t, 1, s), Z(t, -1, s)]);
        for (const u of [-1, 1]) face([X(s, t, u), Y(t, s, u), Z(u, s, t)]);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
    return boxCache[k] = g;
  }
  const box = (w, h, d, c, pos, role, o, rot) => add(cboxGeo(w, h, d, c), mat(pos, rot), role, o);
  /* lathe: profile rows are [radius, y, role?]; a role holds until the next one given */
  function lathe(cx, cz, prof, segs, o) {
    o = o || {}; begin();
    prof = prof.reduce((out, p) => {                    // drop repeated points, keeping the role change
      const q = out[out.length - 1];
      if (q && Math.abs(q[0] - p[0]) < 1e-6 && Math.abs(q[1] - p[1]) < 1e-6) { if (p[2] != null) q[2] = p[2]; } else out.push(p.slice());
      return out;
    }, []);
    const n = prof.length, nr = [], ao = [];
    let y0 = Infinity, y1 = -Infinity;
    for (const p of prof) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let i = 0; i < n; i++) {
      const a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)];
      let dr = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dr, dy) || 1;
      nr.push([dy / l, -dr / l]);
      const bend = i > 0 && i < n - 1 ? (a[0] + b[0]) / 2 - prof[i][0] : 0;      // crease → darker, ridge → lighter
      ao.push(1 - 0.22 * clamp01(bend / 0.5) + 0.07 * clamp01(-bend / 0.5));
    }
    const span = Math.max(0.001, y1 - y0), tint = (o.shade || 1) * (0.97 + 0.06 * rnd()), ph = o.phase || 0, id = Math.floor(rnd() * 9999);
    const P = (i, j) => { const a = ph + j / segs * TAU; return V(cx + prof[i][0] * Math.cos(a), prof[i][1], cz + prof[i][0] * Math.sin(a)); };
    const Nv = (i, j) => { const a = ph + j / segs * TAU; return V(nr[i][0] * Math.cos(a), nr[i][1], nr[i][0] * Math.sin(a)); };
    const S = (i, j) => tint * ao[i] * (0.8 + 0.27 * (prof[i][1] - y0) / span) * (nr[i][1] > 0.55 ? 1.08 : 1) * ground(prof[i][1]) * (0.955 + 0.09 * h3(i, j % segs, id));
    let role = o.role != null ? o.role : M;
    for (let i = 0; i < n - 1; i++) {
      if (prof[i][2] != null) role = prof[i][2];
      for (let j = 0; j < segs; j++) {
        const rl = o.roleFn ? o.roleFn(i, j, role) : role;
        const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
        const na = Nv(i, j), nb = Nv(i + 1, j), nc = Nv(i + 1, j + 1), nd = Nv(i, j + 1);
        const sa = S(i, j), sb = S(i + 1, j), sc = S(i + 1, j + 1), sd = S(i, j + 1);
        tri(a, b, c, na, nb, nc, rl, sa, sb, sc, STONE[rl] && !o.plain ? -2 : 0);
        tri(a, c, d, na, nc, nd, rl, sa, sc, sd, STONE[rl] && !o.plain ? -2 : 0);
      }
    }
  }
  /* extruded outline with a bevel; pts are [u, y]; the solid runs from d = 0 to depth */
  function extrude(pts, holes, depth, bevel, m, role, o) {
    const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
    for (const h of holes || []) sh.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1]))));
    const g = new THREE.ExtrudeGeometry(sh, { depth: depth - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1, curveSegments: 4 });
    g.translate(0, 0, bevel);
    add(g, m, role, o);
    g.dispose();
  }
  const frame = (o, u, y, d) => new THREE.Matrix4().makeBasis(u, y, d).setPosition(o);
  const UP = V(0, 1, 0);
  /* a horizontal slab from an outline in plan: pts are [x, z] */
  const slab = (pts, y0, h, bevel, role, o) => extrude(pts.map(p => [p[0], -p[1]]), null, h, bevel, frame(V(0, y0, 0), V(1, 0, 0), V(0, 0, -1), UP), role, o);
  const ball = (r, pos, role, o, scl) => add(new THREE.IcosahedronGeometry(r, 1), mat(pos, null, scl), role, o);
  const gem = (r, pos, role, o, scl, rot) => add(new THREE.OctahedronGeometry(r, 0), mat(pos, rot, scl), role, o);
  const cone = (r, h, segs, pos, role, o, rot) => add(new THREE.ConeGeometry(r, h, segs), mat(pos, rot), role, o);
  const cyl = (r0, r1, h, segs, pos, role, o, rot) => add(new THREE.CylinderGeometry(r1, r0, h, segs), mat(pos, rot), role, Object.assign({ smooth: true }, o));
  const torus = (r, t, pos, role, o, rot) => add(new THREE.TorusGeometry(r, t, 6, 18), mat(pos, rot || [Math.PI / 2, 0, 0]), role, Object.assign({ smooth: true }, o));

  /* a wall-plane frame at (x, z) facing plan angle a: local axes are along the wall, up, outward */
  const face = (x, z, a, y) => frame(V(x, y || 0, z), V(Math.sin(a), 0, -Math.cos(a)), UP, V(Math.cos(a), 0, Math.sin(a)));
  const mv = (F, u, y, d) => F.clone().multiply(new THREE.Matrix4().makeTranslation(u, y, d));
  const lbox = (F, w, h, dp, c, u, y, d, role, o, rot) => add(cboxGeo(w, h, dp, c), F.clone().multiply(mat([u, y, d], rot)), role, o);
  const at = (F, u, y, d) => V(u, y, d).applyMatrix4(F).toArray();
  const archPts = (cu, w, y0, ys, ya) => {
    const pts = [[cu - w, y0], [cu + w, y0], [cu + w, ys]], k = (ya - ys) / (Math.sqrt(3) * w);
    for (let i = 1; i <= 4; i++) { const f = i / 4 * Math.PI / 3; pts.push([cu - w + 2 * w * Math.cos(f), ys + 2 * w * Math.sin(f) * k]); }
    for (let i = 3; i >= 0; i--) { const f = i / 4 * Math.PI / 3; pts.push([cu + w - 2 * w * Math.cos(f), ys + 2 * w * Math.sin(f) * k]); }
    return pts;
  };
  /* just the moulding round a pointed arch, open at the foot */
  const archBand = (cu, w, ya, t, y0, ys) => { const o = archPts(cu, w, y0, ys, ya), i = archPts(cu, w - t, y0, ys, ya - t * 1.55); return o.slice(1).concat([o[0], i[0]], i.slice(1).reverse()); };
  /* smooth turned member along p0→p1; prof rows are [t 0..1, radius] */
  function turned(p0, p1, prof, segs, role, o) {
    const dir = V(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]), len = dir.length(), P = [], N = [];
    const pt = (i, j) => { const a = j / segs * TAU; return [prof[i][1] * Math.cos(a), prof[i][0] * len, prof[i][1] * Math.sin(a)]; };
    const nm = (i, j) => { const a = j / segs * TAU, p = prof[Math.max(0, i - 1)], q = prof[Math.min(prof.length - 1, i + 1)], dy = (q[0] - p[0]) * len, dr = q[1] - p[1], l = Math.hypot(dy, dr) || 1; return [dy / l * Math.cos(a), -dr / l, dy / l * Math.sin(a)]; };
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < segs; j++) for (const c of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) { P.push(...pt(c[0], c[1])); N.push(...nm(c[0], c[1])); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    const m = new THREE.Matrix4().compose(V(p0[0], p0[1], p0[2]), new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize()), V(1, 1, 1));
    add(g, m, role, Object.assign({ smooth: true, plain: true }, o));
  }

  /* ---------- plan and levels ---------- */
  const HP = Math.PI / 2, YB = 5.9, XF = -46, XB = -34, BW = 6.4, XC = 4, XP = 29.2, R1 = 6, R2 = 11.5, R3 = 17;
  const HC = 15.4, HT = 23.6, HW = 35, HR = 45.6, RW = 6.75;           // chapel, tribune, wall and ridge heights; half width of the roof
  const YG = 36.6, YT = 45, YTT = 69, TX = -40;                                  // gallery floor, belfry floor, tower top, tower axis
  const put = (k, side, i, panel, src, ox, oz, ry, td) => { const q = inst(k + side + i, panel, k, src, ox, oz, ry); q.k = k; q.side = side; q.i = i; q.td = td == null ? HP - ry : td; return q; };
  const atom = (k, side, i, panel, td) => { const q = piece(k + side + i, panel); q.k = k; q.side = side; q.i = i; q.td = td == null ? 0.9 : td; return q; };
  const P = { plain: true };
  const bx = (F, w, h, d, u, y, z, role, o, rot) => add(new THREE.BoxGeometry(w, h, d), F.clone().multiply(mat([u, y, z], rot)), role, Object.assign({ plain: true }, o));
  const rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
  const circ = (u, y, r, n) => Array.from({ length: n }, (_, i) => [u + r * Math.cos(i / n * TAU), y + r * Math.sin(i / n * TAU)]);
  /* wall plate whose outer face lies in the frame plane; holes are real holes */
  const wall = (F, pts, holes, th, role, o) => extrude(pts, holes, th, 0, mv(F, 0, 0, -th), role, Object.assign({ tint: 1, lo: 0.9, hi: 1.05 }, o));
  /* any convex solid from 8 corners: a, b, c, d (one end, in order) and the four opposite ones */
  function hexa(q, role, o) {
    const v = q.map(p => V(...p)), c = v.reduce((s, p) => s.add(p), V(0, 0, 0)).multiplyScalar(1 / 8), out = [];
    for (const f of [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]) {
      const [a, b, d, e] = f.map(i => v[i]), n = V(0, 0, 0).crossVectors(b.clone().sub(a), d.clone().sub(a));
      const fl = n.dot(a.clone().add(d).multiplyScalar(0.5).sub(c)) < 0;
      for (const t of fl ? [a, d, b, a, e, d] : [a, b, d, a, d, e]) out.push(t.x, t.y, t.z);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); add(g, new THREE.Matrix4(), role, o);
  }
  /* sloping roof slab between an outer eave and an inner wall, in a wall frame (depths are measured outwards) */
  function leanTo(F, w0, d0, y0, w1, d1, y1, th, seams) {
    const p = (u, y, d) => at(F, u, y, d);
    hexa([p(-w0 / 2, y0, d0), p(w0 / 2, y0, d0), p(w1 / 2, y1, d1), p(-w1 / 2, y1, d1), p(-w0 / 2, y0 - th, d0), p(w0 / 2, y0 - th, d0), p(w1 / 2, y1 - th, d1), p(-w1 / 2, y1 - th, d1)], LD, { lo: 0.95, hi: 1.08, tint: 1 });
    for (let k = 1; k < seams; k++) { const t = k / seams - 0.5; beam(at(F, t * w0, y0, d0), at(F, t * w1, y1, d1), 0.16, 0.16, LD, { tint: 1.14 }); }
  }
  /* square bar from a to b */
  function beam(a, b, w, h, role, o) {
    const A0 = V(...a), B0 = V(...b), dz = B0.clone().sub(A0), L = dz.length(); dz.normalize();
    const u = V(0, 0, 0).crossVectors(Math.abs(dz.y) > 0.95 ? V(1, 0, 0) : UP, dz).normalize(), y = V(0, 0, 0).crossVectors(dz, u);
    add(new THREE.BoxGeometry(w, h, L), frame(A0.add(B0).multiplyScalar(0.5), u, y, dz), role, Object.assign({ plain: true, lo: 0.95 }, o));
  }
  const discAt = (F, r, n, u, y, d, role, glow) => add(new THREE.CircleGeometry(r, n), mv(F, u, y, d), role, { glow, tint: 1.08, lo: 1, hi: 1 });
  const hoop = (F, r, t, u, y, d, role, o, seg) => add(new THREE.TorusGeometry(r, t, 4, seg || 14), mv(F, u, y, d), role, Object.assign({ plain: true, tint: 1.03 }, o));
  /* glazing for a pointed hole: plain colour fields, stone bar tracery with two lights and an oculus */
  function pane(F, u, y0, w, ys, ya, o) {
    o = o || {};
    tag('glazing', () => {
      const d = o.d || -0.62, t = 0.2;
      extrude(archPts(u, w + 0.04, y0 - 0.04, ys, ya + 0.04), null, 0.14, 0, mv(F, 0, 0, d - 0.14), PN, { glow: 0.8, tint: 1, lo: 0.86, hi: 1.1 });
      extrude(archPts(u, w + 0.05, y0 - 0.05, ys, ya + 0.05), [archPts(u, w - t, y0 + t, ys, ya - t * 1.55)], 0.42, 0, mv(F, 0, 0, d), B, { plain: true, tint: 1.02, lo: 0.95 });
      const H = ys - y0, two = w > 0.85, k = [GB, GV, RD];
      if (two) bx(F, 0.2, H + (ya - ys) * 0.12, 0.34, u, y0 + H / 2 + (ya - ys) * 0.06, d + 0.17, B, { tint: 1.02 });
      if (two) { const h = w / 2; for (const s of [-1, 1]) extrude(archBand(u + s * h, h, ys + h * 1.15, 0.17, ys - 0.5, ys - 0.1), null, 0.3, 0, mv(F, 0, 0, d + 0.02), B, { plain: true, tint: 1.02 }); hoop(F, w * 0.34, 0.1, u, ys + (ya - ys) * 0.5, d + 0.2, B, null, 10); discAt(F, w * 0.3, 8, u, ys + (ya - ys) * 0.5, d + 0.05, GV, 0.9); }
      const n = Math.max(2, Math.round(H / 2));                          // plain coloured hexagons down each light
      for (const s of two ? [-1, 1] : [0]) for (let i = 0; i < n; i++) discAt(F, Math.min(0.42, w * (two ? 0.3 : 0.5)), 6, u + s * w * 0.48, y0 + H * (i + 0.6) / n, d + 0.03, k[(i + (s > 0 ? 1 : 0)) % 3], 0.9);
      for (let i = 1; i < 3 && H > 4; i++) bx(F, 2 * w, 0.12, 0.2, u, y0 + H * i / 3, d + 0.1, B, { tint: 0.96 });
    });
  }
  const hood = (F, u, y0, w, ys, ya, t, dp, role, o) => extrude(archBand(u, w + t, ya + t * 1.55, t, y0, ys), null, dp, 0, mv(F, 0, 0, 0), role == null ? B : role, Object.assign({ plain: true, tint: 1.04, lo: 0.94 }, o));
  /* rose window: alternating blue and violet fields, stone spokes, a ring of circles */
  function rose(F, u, y, R, d) {
    tag('glazing', () => {
      const seg = (r0, r1, n, cols) => { for (let i = 0; i < n; i++) add(new THREE.RingGeometry(r0 * R, r1 * R, n > 12 ? 1 : 2, 1, i / n * TAU, TAU / n), mv(F, u, y, d), cols[i % cols.length], { glow: 0.55, tint: 1.05, lo: 0.95, hi: 1.1 }); };
      add(new THREE.CylinderGeometry(R * 1.01, R * 1.01, 0.1, 24), mv(F, u, y, d - 0.08).multiply(mat([0, 0, 0], [HP, 0, 0])), D, P);
      discAt(F, R * 0.17, 12, u, y, d, RD, 0.9);
      seg(0.17, 0.56, 12, [GB, GV]); seg(0.56, 1, 24, [GV, GB, GB]);
      const big = R > 2;
      hoop(F, R * 0.985, big ? 0.26 : 0.1, u, y, d + 0.25, B, null, big ? 32 : 14); hoop(F, R * 0.17, big ? 0.14 : 0.05, u, y, d + 0.2, B, null, 12); if (big) hoop(F, R * 0.565, 0.13, u, y, d + 0.18, B, null, 24);
      const N0 = big ? 12 : 6;
      for (let i = 0; i < N0; i++) {
        const a = i / N0 * TAU, b = a + TAU / 24, sp = (r0, r1, q, w) => bx(F, (r1 - r0) * R, w, 0.3, u + (r0 + r1) / 2 * R * Math.cos(q), y + (r0 + r1) / 2 * R * Math.sin(q), d + 0.15, B, { tint: 1.04 }, [0, 0, q]);
        if (!big) { sp(0.17, 0.98, a, 0.08); continue; }
        sp(0.17, 0.57, a, 0.17); sp(0.56, 0.98, a, 0.14);
        hoop(F, R * 0.17, 0.09, u + 0.78 * R * Math.cos(b), y + 0.78 * R * Math.sin(b), d + 0.16, B, null, 10);
        discAt(F, R * 0.11, 8, u + 0.78 * R * Math.cos(b), y + 0.78 * R * Math.sin(b), d + 0.04, i % 2 ? RD : PN, 0.9);
        hoop(F, R * 0.085, 0.07, u + 0.45 * R * Math.cos(b), y + 0.45 * R * Math.sin(b), d + 0.14, B, null, 8);
      }
    });
  }
  /* triangular gable with raking copings */
  function gable(F, u, y, hw, rise, dp, role, crockets) {
    extrude([[u - hw, y], [u + hw, y], [u, y + rise]], null, dp, 0, mv(F, 0, 0, -dp), role, { tint: 1 });
    rake(F, u, y, hw, rise, dp, crockets);
  }
  function rake(F, u, y, hw, rise, dp, crockets) {
    const L = Math.hypot(hw, rise) + 0.2, an = Math.atan2(rise, hw);
    for (const s of [-1, 1]) {
      bx(F, L, 0.4, dp + 0.4, u + s * hw / 2, y + rise / 2 + 0.12, -dp / 2 + 0.05, B, { tint: 1.05, lo: 0.95 }, [0, 0, -s * an]);
      if (crockets) tag('ornament', () => { for (let i = 1; i <= crockets; i++) { const t = i / (crockets + 1); add(new THREE.OctahedronGeometry(0.36, 0), mv(F, u + s * hw * (1 - t), y + rise * t + 0.55, -dp / 2), B, { plain: true, tint: 1.05 }); } });
    }
  }
  /* open stone balustrade standing on y, from u0 to u1 at depth d */
  function balus(F, u0, u1, y, d, h) {
    const L = u1 - u0, n = Math.max(2, Math.round(L / 0.85)), m = (u0 + u1) / 2;
    bx(F, L, 0.26, 0.5, m, y + 0.13, d, B, { tint: 1.02 }); bx(F, L, 0.26, 0.56, m, y + h - 0.13, d, B, { tint: 1.06 });
    for (let i = 0; i <= n; i++) bx(F, 0.26, h - 0.5, 0.28, u0 + 0.14 + (L - 0.28) * i / n, y + h / 2, d, B, { tint: 0.98 });
  }
  const spout = (F, u, y, d) => tag('ornament', () => { beam(at(F, u, y, d), at(F, u, y + 0.25, d + 1.7), 0.42, 0.46, M, { tint: 0.92 }); add(new THREE.OctahedronGeometry(0.4, 0), mv(F, u, y + 0.3, d + 1.75), M, { plain: true, tint: 0.95 }); });
  /* pinnacle: gabled block, slim pyramid, bud */
  function pinnacle(x, y, z, w, h) {
    tag('ornament', () => {
      box(w, h * 0.26, w, 0.1, [x, y + h * 0.13, z], M, { plain: true, tint: 1.02 });
      for (let k = 0; k < 4; k++) { const F = face(x + w / 2 * Math.cos(k * HP), z + w / 2 * Math.sin(k * HP), k * HP); extrude([[-w * 0.56, y + h * 0.24], [w * 0.56, y + h * 0.24], [0, y + h * 0.24 + w * 0.95]], null, 0.2, 0, mv(F, 0, 0, -0.08), B, { plain: true, tint: 1.05 }); }
      cone(w * 0.62, h * 0.7, 4, [x, y + h * 0.26 + h * 0.35, z], B, { plain: true, lo: 0.88, tint: 1.03 }, [0, Math.PI / 4, 0]);
      gem(w * 0.24, [x, y + h * 0.97, z], B, P, [1, 1.5, 1]);
    });
  }

  /* ---------- the river island ---------- */
  const sup = (a, b, n, t) => Math.pow(Math.pow(Math.abs(Math.cos(t) / a), n) + Math.pow(Math.abs(Math.sin(t) / b), n), -1 / n);
  const waterR = t => sup(69, 54, 2.5, t) + 0.8 * Math.sin(5 * t + 0.6) + 0.5 * Math.sin(9 * t);
  const quayR = t => sup(62, 37, 3, t);
  const NQ = 16, qt = (q, i) => (q + i / NQ) * HP;
  const wedge = (q, f, k) => { const pts = [[0, 0]]; for (let i = 0; i <= NQ; i++) { const t = qt(q, i); pts.push([f(t) * k * Math.cos(t), f(t) * k * Math.sin(t)]); } return pts; };
  const arc = (q, f0, f1) => { const a = [], b = []; for (let i = 0; i <= NQ; i++) { const t = qt(q, i); a.push([f0(t) * Math.cos(t), f0(t) * Math.sin(t)]); b.unshift([f1(t) * Math.cos(t), f1(t) * Math.sin(t)]); } return a.concat(b); };
  for (let q = 0; q < 4; q++) {
    const td = (q + 0.5) * HP;
    atom('water', '', q, 'isle', td);
    slab(wedge(q, waterR, 0.74), -7.4, 2.6, 0.6, RK, { tint: 0.72, lo: 0.7 });
    slab(wedge(q, waterR, 0.92), -5, 2.7, 0.5, SO, { tint: 0.95, lo: 0.74 });
    slab(wedge(q, waterR, 0.99), -2.5, 1.7, 0.4, RK, { tint: 0.95, lo: 0.8 });
    slab(wedge(q, waterR, 1), -0.9, 1.8, 0, WA, { tint: 1, lo: 0.8, hi: 1.02 });
    slab(arc(q, t => quayR(t) - 0.5, t => quayR(t) + (q < 2 ? 3.5 : 0.9) + 0.45 * Math.sin(11 * t + q) + 0.3 * Math.sin(23 * t)), 0.86, 0.1, 0, FO, { tint: 0.96, lo: 1, hi: 1 });
    /* light on the river: tapering, slightly wandering slivers of paler water that follow the bank */
    const streak = (t0, len, off, w, tint) => {
      const out = [], inn = [], n = 10, ph = rr(0, TAU);
      for (let i = 0; i <= n; i++) { const f = i / n, t = t0 + len * (f - 0.5), h = w * Math.pow(Math.sin(Math.PI * f), 0.8) + 0.02, m = off + 0.35 * Math.sin(5 * f + ph), R = quayR(t) + (waterR(t) - quayR(t)) * 0.12; out.push([(R + m + h) * Math.cos(t), (R + m + h) * Math.sin(t)]); inn.unshift([(R + m - h * 0.7) * Math.cos(t), (R + m - h * 0.7) * Math.sin(t)]); }
      slab(out.concat(inn), 0.88, 0.05, 0, WA, { tint, lo: 1, hi: 1 });
    };
    for (let k = 0; k < 5; k++) { const t = (q + (k + rr(0.3, 0.7)) / 5) * HP, off = (q < 2 ? 4.6 : 2.4) + rr(0, 1.4); streak(t, rr(0.1, 0.24), off, rr(0.35, 0.7), rr(1.14, 1.24)); if (k % 2) streak(t + rr(-0.05, 0.05), rr(0.05, 0.1), off + rr(1.8, 2.8), rr(0.2, 0.35), rr(1.1, 1.18)); }
    for (let k = 0; k < 8; k++) { const t = (q + (k + rr(0.1, 0.9)) / 8) * HP, r = waterR(t) * rr(0.88, 0.95); box(rr(4.5, 7), rr(2.6, 4), rr(4, 6), 1, [r * Math.cos(t), rr(-4.6, -3.2), r * Math.sin(t)], RK, { tint: rr(0.84, 1.08), lo: 0.74 }, [rr(-0.15, 0.15), -t + HP + rr(-0.4, 0.4), rr(-0.15, 0.15)]); }
    atom('quay', '', q, 'isle', td);
    slab(wedge(q, quayR, 0.985), -0.6, 4.7, 0, M, { tint: 0.92, lo: 0.92, hi: 1 });
    slab(wedge(q, quayR, 1), 3.95, 0.65, 0, PV, { tint: 0.95, lo: 0.95 });
    slab(arc(q, t => quayR(t) - 0.6, t => quayR(t)), 4.55, 0.75, 0, B, { tint: 1.02, lo: 0.94 });                                   // parapet
    if (q < 2) slab(arc(q, t => quayR(t) * 0.97, t => quayR(t) + 2.7), 0.4, 1.4, 0, RK, { tint: 1.18, lo: 0.85 });                 // the low riverside walk on the south bank
    for (let k = 0; k < 5; k++) { const t = (q + (k + 0.5) / 5) * HP, r = quayR(t) * 0.985, nx = Math.cos(t) * Math.abs(Math.cos(t)) / 62 ** 3, nz = Math.sin(t) * Math.abs(Math.sin(t)) / 37 ** 3; bx(face(r * Math.cos(t), r * Math.sin(t), Math.atan2(nz, nx)), 1.1, 3.6, 0.9, 0, 2.2, 0.1, M, { tint: 0.95 }); }
  }
  const bridge = proto('isle', () => {                                  // a stub of a generic arched stone bridge running out over the river (+z)
    T = 'site';
    const F = frame(V(-3.1, 0, 0), V(0, 0, 1), UP, V(-1, 0, 0)), semi = [];
    for (let i = 0; i <= 10; i++) { const f = Math.PI * i / 10; semi.push([42.6 + 4.9 * Math.cos(f), -0.3 + 3.7 * Math.sin(f)]); }
    extrude([[33.5, -0.5], [37.7, -0.5], ...semi.slice().reverse(), [51.2, -0.5], [51.2, 4.3], [42.6, 5], [33.5, 4.7]], null, 6.2, 0, mv(F, 0, 0, -6.2), M, { tint: 1.0, lo: 0.88 });
    for (const x of [-3.1, 3.1]) { for (const [a, b] of [[[x, 5.2, 36.6], [x, 5.4, 42.6]], [[x, 5.4, 42.6], [x, 4.8, 51.2]]]) beam(a, b, 0.5, 1.2, B, { tint: 1.03 }); const Q = frame(V(x, 0, 42.6), V(0, 0, -Math.sign(x)), UP, V(Math.sign(x), 0, 0)); extrude([...semi.map(p => [(p[0] - 42.6) * 1.12, p[1] * 1.1]), ...semi.map(p => [p[0] - 42.6, p[1]]).reverse()], null, 0.3, 0, Q, B, { plain: true, tint: 1.06 }); }
    for (const z of [37.4, 49.6]) for (const x of [-3.2, 3.2]) box(1, 5.8, 1.6, 0.25, [x, 2.3, z], M, { tint: 1 });
    T = null;
  });
  put('bridge', 'S', 0, 'isle', bridge, -40, 0, 0); put('bridge', 'N', 0, 'isle', bridge, -29, 0, Math.PI);

  /* ---------- plinth and forecourt ---------- */
  const half = (pts, s) => pts.map(p => [p[0], p[1] * s]);
  const steps = (pts, grow) => { slab(grow, 4.5, 0.8, 0.12, RK, { tint: 1.12, lo: 0.92 }); slab(pts, 5.2, 0.8, 0.12, B, { tint: 0.96, lo: 0.94 }); };
  for (const s of [1, -1]) {
    const S = s > 0 ? 'S' : 'N', R = (x0, x1, z) => half([[x0, 0], [x1, 0], [x1, z], [x0, z]], s);
    atom('plinth', S, 0, 'base', s * 2.2); steps(R(-49, XB, 19.7), R(-50, XB, 20.7));
    atom('plinth', S, 1, 'base', s * HP); steps(R(XB, -3.6, 19.7), R(XB, -4.6, 20.7));
    atom('plinth', S, 2, 'base', s * HP); steps(R(-3.6, 11.6, 23.6), R(-4.6, 12.6, 24.6));
    atom('plinth', S, 3, 'base', s * HP); steps(R(11.6, XP, 19.7), R(12.6, XP, 20.7));
    atom('plinth', S, 4, 'base', s * 0.6); { const c = r => { const p = [[XP, 0]]; for (let i = 0; i <= 7; i++) { const a = i / 14 * Math.PI; p.push([XP + r * Math.cos(a), r * Math.sin(a)]); } return half(p, s); }; steps(c(20.2), c(21.2)); }
    atom('court', S, 0, 'base', s * 2.6);                               // a plain paved square: regular slab grid
    T = 'site';
    const west = []; for (let i = 0; i <= 7; i++) { const z = 27 * i / 7; west.push([-(Math.pow(1 - Math.pow(z / 37, 3), 1 / 3) * 62 - 2), z]); }
    slab(half([...west, [-50.2, 27], [-50.2, 0]], s), 4.5, 0.36, 0.08, B, { tint: 0.92, lo: 0.98, plain: true });
    for (let k = 1; k < 9; k++) { const z = k * 3, x = -(Math.pow(1 - Math.pow(z / 37, 3), 1 / 3) * 62 - 2.3); slab(half(rect(x, z - 0.08, -50.4, z + 0.08), s), 4.8, 0.1, 0, RK, { tint: 1.1, lo: 1, hi: 1 }); }
    for (const x of [-56.4, -53.4]) slab(half(rect(x - 0.08, 0, x + 0.08, Math.min(26.8, 37 * Math.pow(1 - Math.pow((2.4 - x) / 62, 3), 1 / 3))), s), 4.8, 0.105, 0, RK, { tint: 1.1, lo: 1, hi: 1 });
    T = null;
  }

  /* ---------- the repeated side bay: chapel, tribune, clerestory (authored facing +z, centred on x = 0) ---------- */
  const chapelBay = (F, w, w1, d1, win) => {                            // F stands in the outer wall face; w1, d1: roof edge at the tribune
    wall(F, rect(-w / 2, YB, w / 2, HC), [archPts(0, win, 8.2, 11.8, 14.2)], 0.9, M);
    hood(F, 0, 8.2, win, 11.8, 14.2, 0.32, 0.28);
    bx(F, w, 0.8, 0.35, 0, 6.3, 0.17, M, { tint: 0.92 }); bx(F, w, 0.3, 0.5, 0, 7.8, 0.1, B, { tint: 1.03 });
    bx(F, w, 0.45, 1.1, 0, HC - 0.05, 0, B, { tint: 1.04 });
    gable(mv(F, 0, 0, 0.3), 0, HC + 0.15, w * 0.33, 2.9, 0.55, M, 0);
    pane(F, 0, 8.2, win, 11.8, 14.2);
    tag('roof', () => leanTo(F, w, -0.3, HC + 0.3, w1, d1, HC + 2.3, 0.3, 4));
  };
  const tribuneBay = (F, w, w1, d1, win) => {
    wall(F, rect(-w / 2, YB, w / 2, HT), [archPts(0, w * 0.38, YB + 0.01, 11, 13.6), archPts(0, win, 18.4, 20.9, 22.5)], 0.8, M);
    hood(F, 0, 18.4, win, 20.9, 22.5, 0.26, 0.24);
    bx(F, w, 0.28, 0.4, 0, 18, 0.1, B, { tint: 1.03 }); bx(F, w, 0.45, 1, 0, HT - 0.05, 0, B, { tint: 1.04 });
    pane(F, 0, 18.4, win, 20.9, 22.5, { d: -0.55 });
    tag('roof', () => leanTo(F, w * 1.02, 0.4, HT + 0.25, w1, d1, HT + 3, 0.3, 4));
  };
  const clereBay = (F, w, win) => {
    wall(F, rect(-w / 2, YB, w / 2, HW), [archPts(0, w * 0.38, YB + 0.01, 13.4, 16.8), archPts(0, win, 27.4, 31.6, 34.1)], 0.7, M);
    hood(F, 0, 27.4, win, 31.6, 34.1, 0.26, 0.24);
    bx(F, w, 0.28, 0.45, 0, 27, 0.1, B, { tint: 1.03 }); bx(F, w, 0.5, 1.1, 0, HW - 0.1, 0.1, B, { tint: 1.05 });
    pane(F, 0, 27.4, win, 31.6, 34.1, { d: -0.5 });
    balus(F, -w / 2, w / 2, HW + 0.15, 0.42, 0.95);
  };
  const pillar = (x, z, r, y1) => lathe(x, z, [[r * 1.6, YB, B], [r * 1.6, YB + 0.7], [r, YB + 1.1, M], [r * 0.92, y1 - 1.2], [r * 1.5, y1 - 0.3, B], [r * 1.5, y1], [0, y1 + 0.01]], 8, P);
  const rib = (a, b, r) => turned(a, b, [[0, r], [1, r * 0.9]], 5, B, { tint: 1 });
  const vault = pts => { for (let i = 0; i + 1 < pts.length; i++) rib(pts[i], pts[i + 1], 0.32); };
  const chapS = proto('aisle', () => chapelBay(face(0, R3, HP), BW, BW, R2 - R3 - 0.1, 1.55));
  const tribS = proto('aisle', () => tribuneBay(face(0, R2, HP), BW, BW, R1 - R2, 1.3));
  const clerS = proto('nave', () => clereBay(face(0, R1, HP), BW, 1.55));
  const bent = proto('nave', () => tag('frame', () => {                 // half a bay frame: arcade column, shaft and ribs meeting at the ridge
    pillar(0, 5.3, 0.85, 14); turned([0, 13.8, 5.2], [0, 27, 5.2], [[0, 0.42], [0.95, 0.4], [1, 0.62]], 6, B, P);
    vault([[0, 26.8, 5.2], [0, 30, 4.7], [0, 32.8, 3], [0, 34.4, 0]]);
    pillar(0, 11, 0.62, 11); beam([0, 11.2, 11], [0, 13.6, 5.4], 0.5, 0.5, B);
  }));
  const bayX = i => i < 5 ? XB + BW * (i + 0.5) : 10 + BW * (i - 4.5);
  for (const [S, ry, ids] of [['S', 0, [0, 1, 2, 3, 4, 5, 6, 7]], ['N', Math.PI, [4, 3, 2, 1, 0, 7, 6, 5]]]) for (const i of ids) {
    const x = bayX(i);
    put('chap', S, i, 'aisle', chapS, x, 0, ry); put('trib', S, i, 'aisle', tribS, x, 0, ry); put('clere', S, i, 'nave', clerS, x, 0, ry);
    put('bent', S, i, 'nave', bent, x + (i < 5 ? -1 : 1) * BW / 2, 0, ry);
  }

  /* ---------- transept ---------- */
  atom('xing', '', 0, 'arm');
  tag('frame', () => { for (const x of [-5.4, 5.4]) for (const z of [-5.4, 5.4]) { lathe(XC + x, z, [[2, YB, B], [2, YB + 0.8], [1.3, YB + 1.2, M], [1.2, 27], [1.7, 28, B], [1.7, 28.4], [0, 28.5]], 8, P); vault([[XC + x, 28, z], [XC + x * 0.85, 31, z * 0.85], [XC + x * 0.5, 33.3, z * 0.5], [XC, 34.4, 0]]); } });
  const armF = 21.5, FA = face(0, armF, HP), RY = 28.3, RR = 4.6;
  const armLow = proto('arm', () => {
    wall(FA, rect(-6, YB, 6, 16.6), [archPts(0, 2.3, YB + 0.01, 9.6, 13)], 1.4, M);
    portal(FA, 0, 2.3, YB, 9.6, 13, 3, 1);
    rake(mv(FA, 0, 0, 0.75), 0, 11.2, 3.2, 5.2, 0.5, 4);
    for (const s of [-1, 1]) { hood(FA, s * 4.3, 7.5, 0.8, 10.6, 12.2, 0.24, 0.3); gable(mv(FA, s * 4.3, 0, 0.5), 0, 13, 1.1, 2.4, 0.4, M, 0); }
    bx(FA, 12, 0.4, 0.8, 0, 16.5, 0.1, B, { tint: 1.04 });
  });
  const armRose = proto('arm', () => {
    const lan = Array.from({ length: 8 }, (_, i) => [-4.55 + i * 1.3, 0.48, 17.8, 20.9, 22]);
    wall(FA, rect(-6, 16.6, 6, HW), [...lan.map(l => archPts(...l)), circ(0, RY, RR, 32)], 1.1, M);
    lan.forEach(l => pane(FA, l[0], l[2], l[1], l[3], l[4], { d: -0.6 }));
    bx(FA, 12, 0.3, 0.6, 0, 17.4, 0.1, B, { tint: 1.03 }); bx(FA, 12, 0.35, 0.7, 0, 22.9, 0.1, B, { tint: 1.04 });
    hoop(FA, RR + 0.2, 0.3, 0, RY, 0.05, B, null, 32);
    for (const s of [-1, 1]) for (const t of [24.3, 32.6]) hoop(FA, 0.62, 0.14, s * 4.7, t, 0.05, B, null, 10);
    rose(FA, 0, RY, RR, -0.6);
    bx(FA, 12.4, 0.5, 1.3, 0, HW, 0.1, B, { tint: 1.05 });
  });
  const armGab = proto('arm', () => {
    extrude([[-6.6, HW + 0.25], [6.6, HW + 0.25], [0, HR + 1]], [circ(0, 39, 1.5, 14)], 0.9, 0, mv(FA, 0, 0, -0.9), M, { tint: 1 });
    rake(FA, 0, HW + 0.25, 6.6, 10.6, 0.9, 7);
    hoop(FA, 1.6, 0.22, 0, 39, 0.05, B, null, 16); rose(FA, 0, 39, 1.5, -0.4);
    for (const s of [-1, 1]) hoop(FA, 0.5, 0.12, s * 3.2, 37, 0.04, B, null, 8);
    balus(FA, -5.4, 5.4, HW + 0.25, 0.6, 0.9);
    tag('ornament', () => { box(0.8, 1, 0.8, 0.12, at(FA, 0, HR + 1.2, -0.4), B, P); cone(0.42, 2, 4, at(FA, 0, HR + 2.6, -0.4), B, P); });
  });
  const armSide = proto('arm', () => {                                  // flank wall, authored facing +x on its own origin
    const F = face(0, 0, 0);
    wall(F, rect(-8, YB, 8, HW), [archPts(4.8, 1.3, YB + 0.01, 12, 14), archPts(-4.8, 1.3, YB + 0.01, 12, 14), ...[-4.6, 0, 4.6].map(u => archPts(u, 1.5, 27.4, 31.6, 34.1))], 0.8, M);
    for (const u of [-4.6, 0, 4.6]) { hood(F, u, 27.4, 1.5, 31.6, 34.1, 0.26, 0.24); pane(F, u, 27.4, 1.5, 31.6, 34.1, { d: -0.5 }); }
    bx(F, 16, 0.28, 0.45, 0, 27, 0.1, B, { tint: 1.03 }); bx(F, 16, 0.5, 1.1, 0, HW - 0.1, 0.1, B, { tint: 1.05 });
    balus(F, -7.6, 7.6, HW + 0.15, 0.42, 0.95);
  });
  const turret = proto('arm', () => {
    lathe(0, 0, [[1.75, YB, M], [1.75, 8], [1.4, 8.6], [1.4, 16.4], [1.65, 16.6, B], [1.65, 17], [1.3, 17.3, M], [1.3, 26.8], [1.55, 27, B], [1.55, 27.4], [1.25, 27.7, M], [1.25, 38], [1.6, 38.3, B], [1.6, 38.8], [1.15, 39], [0, 39.02]], 8, { phase: TAU / 16 });
    tag('ornament', () => { lathe(0, 0, [[1.15, 38.9, M], [1.15, 41.6], [1.4, 41.8, B], [1.4, 42.1], [1.1, 42.3], [0.12, 48.4], [0, 48.5]], 8, { phase: TAU / 16, plain: true }); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; bx(face(1.06 * Math.cos(a), 1.06 * Math.sin(a), a), 0.42, 1.8, 0.1, 0, 40.4, 0.02, D, { tint: 0.9 }); } gem(0.32, [0, 48.6, 0], B, P, [1, 1.6, 1]); });
  });
  for (const [S, s, ry] of [['S', 1, 0], ['N', -1, Math.PI]]) {
    put('armLow', S, 0, 'arm', armLow, XC, 0, ry); put('armRose', S, 0, 'arm', armRose, XC, 0, ry); put('armGab', S, 0, 'arm', armGab, XC, 0, ry);
    for (const e of [1, -1]) { const i = e * s > 0 ? 0 : 1; put('armSide', S, i, 'arm', armSide, XC + e * 6, s * 13.4, e > 0 ? 0 : Math.PI, e > 0 ? 0.4 * s : Math.PI - 0.4 * s); put('turret', S, i, 'arm', turret, XC + e * 6.4, s * 21.1, 0, s * 0.9); }
  }

  /* ---------- chevet: seven facets on three rings ---------- */
  const DA = Math.PI / 7, ca = Math.cos(DA / 2), sa = 2 * Math.sin(DA / 2);
  const chapA = proto('apse', () => chapelBay(face(0, R3 * ca, HP), R3 * sa, R2 * sa, (R2 - R3) * ca - 0.1, 1.9));
  const tribA = proto('apse', () => tribuneBay(face(0, R2 * ca, HP), R2 * sa, R1 * sa, (R1 - R2) * ca, 1.3));
  const clerA = proto('apse', () => clereBay(face(0, R1 * ca, HP), R1 * sa, 0.86));
  const colA = proto('apse', () => tag('frame', () => { pillar(0, 5.3, 0.7, 14); turned([0, 13.8, 5.2], [0, 27, 5.2], [[0, 0.4], [0.95, 0.36], [1, 0.55]], 6, B, P); vault([[0, 26.8, 5.2], [0, 30, 4.7], [0, 32.8, 3], [0, 34.3, 0.2]]); pillar(0, 11, 0.55, 11); beam([0, 11.2, 11], [0, 13.6, 5.4], 0.45, 0.45, B); }));
  for (let k = 0; k < 7; k++) { const a = HP - DA * (k + 0.5), ry = HP - a; for (const [n, src] of [['chapA', chapA], ['tribA', tribA], ['clereA', clerA]]) put(n, '', k, 'apse', src, XP, 0, ry); }
  for (let k = 0; k < 6; k++) put('colA', '', k, 'apse', colA, XP, 0, DA * (k + 1));

  /* ---------- flying buttresses: outer pier, two leaping arches, pinnacle ---------- */
  const fly = proto('flyer', () => {
    T = 'frame';
    box(1.8, 9.6, 3.9, 0.15, [0, Y0 + 4.8, 18.6], M, { tint: 0.98, lo: 0.86 }); box(2.1, 2.2, 4.3, 0.15, [0, Y0 + 1.1, 18.6], M, { tint: 0.92 });
    box(1.95, 0.4, 4.1, 0.1, [0, 14.3, 18.6], B, { tint: 1.03 });
    box(1.6, 8, 3.2, 0.15, [0, 18.2, 18.2], M, { tint: 1 }); box(1.8, 0.4, 3.4, 0.1, [0, 22.2, 18.2], B, { tint: 1.03 });
    box(1.45, 6, 2.6, 0.15, [0, 25.3, 17.9], M, { tint: 1.01 }); box(1.7, 0.45, 2.9, 0.1, [0, 28.4, 17.9], B, { tint: 1.04 });
    for (const [y, z, h] of [[14.4, 20.1, 1.6], [22.3, 19.5, 1.2]]) hexa([[-0.8, y, z - 0.7], [0.8, y, z - 0.7], [0.8, y, z + 0.4], [-0.8, y, z + 0.4], [-0.8, y + h, z - 0.7], [0.8, y + h, z - 0.7], [0.8, y + 0.05, z + 0.4], [-0.8, y + 0.05, z + 0.4]], B, { tint: 1.02 });
    for (const x of [-1, 1]) bx(face(0.73 * x, 17.9, x > 0 ? 0 : Math.PI), 1, 3.4, 0.12, 0, 25.6, 0.02, M, { tint: 0.86 });
    T = 'flyer';
    const FB = frame(V(0, 0, 0), V(0, 0, 1), UP, V(-1, 0, 0));
    const strut = (zi, yt, yu, zo, yto, yuo, t) => {
      const pts = [[zo, yto], [zi, yt]], n = 9;
      for (let i = n; i >= 0; i--) { const f = i / n * HP; pts.push([zo - (zo - zi) * (1 - Math.cos(f)), yuo + (yu - yuo) * Math.sin(f)]); }
      extrude(pts, null, t, 0, mv(FB, 0, 0, -t / 2), M, { tint: 1.04, lo: 0.92 });
      beam([0, yt + 0.12, zi], [0, yto + 0.12, zo], t + 0.4, 0.34, B, { tint: 1.06 });
    };
    strut(5.9, 33.3, 30.9, 17.2, 27.3, 20.8, 0.85);
    strut(11.4, 22.4, 21.1, 17.2, 19.6, 16.3, 0.85);
    T = 'ornament';
    for (let i = 1; i < 6; i++) { const t = i / 6; gem(0.3, [0, 33.3 - 6 * t + 0.55, 5.9 + 11.3 * t], B, P); }
    pinnacle(0, 28.5, 17.9, 1.5, 7.6);
    spout(face(0, 19.6, HP), 0, 21.7, 0);
    T = null;
  });
  { let i = 0;                                                          // numbered round the building from the south-west to the north-west
    const line = [1, 2, 3, 4].map(k => XB + BW * k).concat([1, 2, 3].map(k => 10 + BW * k));
    for (const x of line) put('fly', 'S', i++, 'flyer', fly, x, 0, 0);
    for (let k = 0; k < 6; k++) put('fly', 'E', i++, 'flyer', fly, XP, 0, DA * (k + 1));
    for (const x of line.slice().reverse()) put('fly', 'N', i++, 'flyer', fly, x, 0, Math.PI);
  }

  /* ---------- the lead roofs ---------- */
  function prism(x0, x1, seams) {                                       // gable roof running along x
    const L = x1 - x0;
    extrude([[-RW, HW + 0.2], [RW, HW + 0.2], [0, HR]], null, L, 0, frame(V(x0, 0, 0), V(0, 0, -1), UP, V(1, 0, 0)), LD, { tint: 1, lo: 0.92, hi: 1.1 });
    for (let i = 0; i < seams; i++) for (const s of [-1, 1]) { const x = x0 + L * (i + 0.5) / seams; beam([x, HW + 0.35, s * (RW - 0.05)], [x, HR - 0.1, s * 0.05], 0.18, 0.2, LD, { tint: 1.16 }); }
    box(L, 0.5, 0.5, 0.08, [(x0 + x1) / 2, HR, 0], LD, { tint: 1.2 });
    const n = Math.round(L / 1.4); for (let i = 0; i < n; i++) cone(0.26, 0.9, 4, [x0 + L * (i + 0.5) / n, HR + 0.6, 0], LD, { tint: 1.24, lo: 1 });
  }
  const roofBay = proto('roof', () => prism(-BW / 2, BW / 2, 4));
  for (let i = 0; i < 8; i++) put('roof', '', i, 'roof', roofBay, bayX(i), 0, 0, 1);
  atom('roofX', '', 0, 'roof', 1); prism(-2, 10, 8);
  const roofArm = proto('roof', () => prism(0, 20.7, 14));
  put('roofArm', 'S', 0, 'roof', roofArm, XC, 0, -HP, 0.8); put('roofArm', 'N', 0, 'roof', roofArm, XC, 0, HP, -0.8);
  atom('roofA', '', 0, 'roof', 0.4);
  add(new THREE.ConeGeometry(RW, HR - HW - 0.2, 7, 1, false, 0, Math.PI), mat([XP, (HR + HW + 0.2) / 2, 0]), LD, { tint: 1, lo: 0.92, hi: 1.1 });
  for (let k = 0; k <= 7; k++) for (const h of k < 7 ? [0, 0.5] : [0]) { const a = HP - DA * (k + h), r = RW * (h ? ca : 1); beam([XP + r * Math.cos(a), HW + 0.35, r * Math.sin(a)], [XP + 0.05 * Math.cos(a), HR - 0.05, 0.05 * Math.sin(a)], 0.2, 0.2, LD, { tint: 1.16 }); }
  cone(0.4, 1.8, 6, [XP, HR + 1, 0], LD, { tint: 1.24 }); gem(0.45, [XP, HR + 2.2, 0], CU, P);

  /* ---------- west façade ---------- */
  /* stepped pointed portal inside a wall hole of half width w; n orders, then lintel, doors and tympanum */
  function portal(F, u, w, y0, ys, ya, n, small) {
    let W0 = w, A0 = ya; const st = small ? 0.36 : 0.44, dz = small ? 0.34 : 0.55, lot = [];
    for (let i = 0; i < n; i++) { extrude(archBand(u, W0 + 0.02, A0 + 0.02, st, y0, ys), null, 0.8, 0, mv(F, 0, 0, -0.95 - i * dz), i % 2 ? M : B, { plain: true, tint: (i % 2 ? 0.92 : 1.04) * (1 - 0.05 * i), lo: 0.88 }); lot.push([W0 - st / 2, -0.15 - i * dz]); W0 -= st; A0 -= st * 1.55; }
    const dd = -0.75 - n * dz, yl = y0 + (ys - y0) * 0.86;
    extrude(archPts(u, W0 + 0.05, yl, ys, A0 + 0.05), null, 0.5, 0, mv(F, 0, 0, dd), M, { plain: true, tint: 1 });
    bx(F, 2 * W0, 0.45, 0.8, u, yl, dd + 0.3, B, { tint: 1.05 }); bx(F, 0.5, yl - y0, 0.7, u, (y0 + yl) / 2, dd + 0.3, B, { tint: 1.03 });
    tag('ornament', () => {                                             // shallow abstract relief bands and column figures as plain drums
      const rows = small ? 1 : 2; for (let r = 0; r < rows; r++) { const y = yl + 0.75 + r * 1.35, hw = W0 * (0.8 - r * 0.24), k = Math.max(3, Math.round(hw * 2 / 0.62)); for (let i = 0; i < k; i++) bx(F, 0.36, 0.8 + 0.12 * (i % 2), 0.3, u - hw + 2 * hw * (i + 0.5) / k, y, dd + 0.58, W, { tint: 1 }); bx(F, 2 * hw + 0.5, 0.14, 0.36, u, y - 0.5, dd + 0.58, B); }
      if (!small) for (const s of [-1, 1]) lot.slice(1).forEach(([q, d]) => { const p = at(F, u + s * (q + 0.02), 0, d + 0.12); cyl(0.24, 0.17, 2.3, 6, [p[0], y0 + 3.2, p[2]], W, { tint: 1 }); cyl(0.3, 0.3, 0.3, 6, [p[0], y0 + 1.95, p[2]], B, P); cone(0.3, 0.6, 6, [p[0], y0 + 4.75, p[2]], B, P); });
    });
    tag('glazing', () => { for (const s of [-1, 1]) {
      const wd = W0 - 0.2, c = u + s * (0.2 + wd / 2);
      bx(F, wd + 0.1, yl - y0, 0.3, c, (y0 + yl) / 2, dd + 0.05, DR, { tint: 1, lo: 0.88 });
      for (const t of [0.2, 0.5, 0.8]) { bx(F, wd * 0.86, 0.16, 0.12, c + s * wd * 0.05, y0 + (yl - y0) * t, dd + 0.24, D, { tint: 0.95 }); hoop(F, 0.24, 0.05, c - s * wd * 0.2, y0 + (yl - y0) * t, dd + 0.24, D, null, 8); }
      bx(F, 0.09, yl - y0, 0.06, c, (y0 + yl) / 2, dd + 0.22, D, { tint: 1.1 });
    } });
  }
  const WT = Math.PI, FW = face(XF, 0, WT);                             // u runs north (−) to south (+)
  const but = [-17.1, -6.1, 6.1, 17.1];
  const wl = proto('west', () => { const F = FW; lbox(F, 2.3, 14.4, 2.6, 0.15, 0, Y0 + 7.5, 0.7, M, { tint: 1, lo: 0.86 }); lbox(F, 2.7, 2.2, 3, 0.15, 0, YB + 1, 0.75, M, { tint: 0.94 }); bx(F, 1.1, 5, 0.16, 0, 14.4, 2.02, M, { tint: 0.86 }); gable(mv(F, 0, 0, 2.2), 0, 17, 0.9, 1.5, 0.3, B, 0); });
  const wu = proto('west', () => { const F = FW; lbox(F, 2.2, 12.3, 1.7, 0.12, 0, 30.3, 0.55, M, { tint: 1, lo: 0.92 }); bx(F, 1.1, 8.4, 0.14, 0, 30.4, 1.42, M, { tint: 0.88 }); for (const y of [25.6, 35.4]) lbox(F, 2.5, 0.4, 2, 0.1, 0, y, 0.55, B, { tint: 1.03 }); spout(F, 0, 35.9, 1.4); });
  but.forEach((u, i) => { put('butL', '', i, 'west', wl, 0, u, 0, WT); put('butU', '', i, 'west', wu, 0, u, 0, WT); });
  for (const [i, u, w, ys, ya] of [[0, -11.6, 3.5, 11.8, 16.9], [1, 0, 4.0, 12.2, 18.6], [2, 11.6, 3.5, 11.8, 16.9]]) {
    const u0 = i === 0 ? -18.2 : i === 1 ? -6.1 : 6.1, u1 = i === 0 ? -6.1 : i === 1 ? 6.1 : 18.2;
    const p = atom('portal', '', i, 'west', WT);
    wall(FW, rect(u0, YB, u1, 20.2), [archPts(u, w, YB + 0.01, ys, ya)], 1.4, M);
    portal(FW, u, w, YB, ys, ya, 4);
    hood(FW, u, YB, w, ys, ya, 0.4, 0.4);
    if (i === 0) for (const s of [-1, 1]) beam(at(FW, u + s * 4.3, 12.6, 0.45), at(FW, u, 19.7, 0.45), 0.9, 0.6, B, { tint: 1.08 });    // the north portal alone carries a pointed gable
    const l = at(FW, u, 10, 12); p.lamp = { x: l[0], y: l[1], z: l[2] }; const h = at(FW, u, 11, 2.4); p.halos.push({ x: h[0], y: h[1], z: h[2], s: i === 1 ? 20 : 15, o: 0.3 });
    /* long gallery: plain upright masses in a row of niches */
    atom('kings', '', i, 'west', WT);
    const k0 = i === 0 ? -18.4 : u0, k1 = i === 2 ? 18.4 : u1, n = i === 1 ? 10 : 9, pw = (k1 - k0) / n;
    bx(FW, k1 - k0, 4.4, 2, (k0 + k1) / 2, 22.2, -0.4, M, { tint: 0.72 });
    bx(FW, k1 - k0, 0.5, 2.9, (k0 + k1) / 2, 20.25, 0.7, B, { tint: 1.02 }); bx(FW, k1 - k0, 0.55, 3.1, (k0 + k1) / 2, 24.15, 0.7, B, { tint: 1.05 });
    extrude(rect(k0, 20.5, k1, 23.9), Array.from({ length: n }, (_, j) => archPts(k0 + pw * (j + 0.5), pw / 2 - 0.13, 20.51, 22.7, 23.6)), 0.35, 0, mv(FW, 0, 0, 1.55), B, { plain: true, tint: 1.04 });
    tag('ornament', () => { for (let j = 0; j < n; j++) { const c = at(FW, k0 + pw * (j + 0.5), 0, 1.15); cyl(0.33, 0.24, 2, 6, [c[0], 21.5, c[2]], W, { tint: 1.02, lo: 0.86 }); add(new THREE.IcosahedronGeometry(0.25, 0), mat([c[0], 22.7, c[2]]), W, { plain: true, tint: 1.03 }); } });
    balus(FW, k0, k1, 24.4, 1.8, 1.1);
    /* rose storey */
    const st = atom('storey', '', i, 'west', WT);
    if (i === 1) {
      wall(FW, rect(u0, 24.1, u1, YG), [circ(0, 30.5, 4.75, 32)], 1.4, M);
      hoop(FW, 4.95, 0.34, 0, 30.5, 0.08, B, null, 36); rose(FW, 0, 30.5, 4.75, -0.7);
      const h2 = at(FW, 0, 30.5, 1.5); st.halos.push({ x: h2[0], y: h2[1], z: h2[2], s: 17, o: 0.22 });
    } else {
      wall(FW, rect(u0, 24.1, u1, YG), [archPts(u - 1.85, 1.35, 26, 30.6, 32.8), archPts(u + 1.85, 1.35, 26, 30.6, 32.8), circ(u, 33.7, 0.78, 12)], 1.4, M);
      for (const s of [-1, 1]) { pane(FW, u + s * 1.85, 26, 1.35, 30.6, 32.8, { d: -0.8 }); hood(FW, u + s * 1.85, 26, 1.35, 30.6, 32.8, 0.3, 0.3); }
      rose(FW, u, 33.7, 0.78, -0.6); hood(FW, u, 25.8, 3.75, 31, 35.4, 0.45, 0.55);
    }
    bx(FW, u1 - u0, 0.35, 0.7, (u0 + u1) / 2, 25.7, 0.15, B, { tint: 1.03 }); bx(FW, u1 - u0, 0.5, 2.6, (u0 + u1) / 2, YG - 0.05, 0.3, B, { tint: 1.05 });
    bx(FW, u1 - u0, 0.4, 10.6, (u0 + u1) / 2, YG - 0.2, -6.7, LD, { tint: 1 });                         // gallery floor
    /* open arcade gallery: slender paired openings */
    atom('gal', '', i, 'west', WT);
    const m = i === 1 ? 7 : 6, gw = (u1 - u0) / m;
    extrude(rect(u0, YG + 0.2, u1, 44.4), Array.from({ length: m }, (_, j) => archPts(u0 + gw * (j + 0.5), gw / 2 - 0.2, YG + 0.21, 41.4, 43.4)), 0.6, 0, mv(FW, 0, 0, 0.35), B, { plain: true, tint: 1.02 });
    for (let j = 0; j <= m; j++) { const x = Math.min(u1 - 0.2, Math.max(u0 + 0.2, u0 + gw * j)), c = at(FW, x, 0, 1); turned([c[0], YG + 0.2, c[2]], [c[0], 41.6, c[2]], [[0, 0.3], [0.05, 0.17], [0.93, 0.15], [1, 0.3]], 6, B, { tint: 1.05 }); }
    for (let j = 0; j < m; j++) { const c = u0 + gw * (j + 0.5); bx(FW, 0.12, 4.4, 0.24, c, YG + 2.4, 0.65, B, { tint: 1.02 }); hoop(FW, 0.3, 0.07, c, 42, 0.65, B, null, 8); }
    bx(FW, u1 - u0, 0.6, 2.2, (u0 + u1) / 2, 44.65, 0.3, B, { tint: 1.05 });
    if (i === 1) balus(FW, u0, u1, 44.95, 1, 1.1);
    for (const t of [0.25, 0.75]) spout(FW, u0 + (u1 - u0) * t, 44.4, 1.3);
  }
  for (const [S, s] of [['S', 1], ['N', -1]]) {                         // tower flanks and their backs above the aisles
    atom('flank', S, 0, 'west', s * HP);
    const F = face(TX, s * 18.2, s * HP);
    wall(F, rect(-6, YB, 6, YG), [archPts(0, 1.6, 27, 31.6, 34.4), archPts(0, 1.5, 9, 13.6, 16)], 1.2, M);
    pane(F, 0, 27, 1.6, 31.6, 34.4); hood(F, 0, 27, 1.6, 31.6, 34.4, 0.35, 0.3); pane(F, 0, 9, 1.5, 13.6, 16); hood(F, 0, 9, 1.5, 13.6, 16, 0.35, 0.3);
    for (const y of [20.25, 24.15, YG - 0.05]) bx(F, 12, 0.45, 1, 0, y, 0.15, B, { tint: 1.04 });
    for (const u of [-4.9, 4.9]) { lbox(F, 2.2, 14.6, 2.2, 0.15, u, Y0 + 7.6, 0.6, M, { tint: 1, lo: 0.88 }); lbox(F, 2, 15.9, 1.5, 0.12, u, 28.4, 0.4, M, { tint: 1 }); }
    const G2 = face(XB, s * 12.2, 0); wall(G2, rect(-6.15, YB, 6.15, YG), [archPts(s * -0.6, 2.4, YB + 0.01, 10.6, 13.6)], 1, M);
    for (const y of [28, YG - 0.05]) bx(G2, 12.3, 0.45, 0.9, 0, y, 0.1, B, { tint: 1.04 });
  }
  { const F = face(XB, 0, 0); atom('nend', '', 0, 'west', 0);
    extrude([[-6.05, YB], [6.05, YB], [6.05, HW], [6.9, HW + 0.2], [0, HR + 1], [-6.9, HW + 0.2], [-6.05, HW]], [archPts(0, 4.2, YB + 0.01, 25, 32)], 1, 0, mv(F, 0, 0, -0.95), M, { tint: 1 });
    rake(F, 0, HW + 0.4, 6.9, 10.6, 1, 0); }

  /* ---------- the two towers ---------- */
  const TW = 4.3;                                                        // half spacing of the corner buttresses
  const tBase = proto('tower', () => {
    box(9.9, YT - YG, 12, 0.1, [0.95, (YT + YG) / 2, 0], M, { tint: 0.93, lo: 0.95 });
    for (const a of [HP, -HP, 0]) { const F = face(a === 0 ? 5.9 : 0.95, a === 0 ? 0 : 6 * Math.sign(a), a), w = a === 0 ? 12 : 9.8, n = 6; extrude(rect(-w / 2, YG + 0.1, w / 2, 44.3), Array.from({ length: n }, (_, j) => archPts(-w / 2 + w * (j + 0.5) / n, w / n / 2 - 0.2, YG + 0.4, 41.4, 43.4)), 0.3, 0, mv(F, 0, 0, 0), B, { plain: true, tint: 1.02 }); }
    for (const z of [-5.3, 5.3]) box(1.6, YT - YG - 0.4, 1.5, 0.1, [-5.1, (YT + YG) / 2, z], M, { tint: 1 });
    box(12.6, 0.7, 12.6, 0.15, [0, YT - 0.1, 0], B, { tint: 1.05 });
  });
  const LX = 1.5, LWD = 1.06, L0 = 48, L1 = 60.8, L2 = 64.8;
  const tFace = proto('tower', () => {                                   // one side with its own corner buttress; four turns make a tower
    const F = face(0, 4.5, HP), C = TW;
    wall(F, rect(-3.2, YT + 0.2, 3.2, YTT - 1), [-1, 1].map(s => archPts(s * LX, LWD, L0, L1, L2)), 1, M);
    for (const s of [-1, 1]) {
      hood(F, s * LX, L0, LWD, L1, L2, 0.22, 0.45); extrude(archBand(s * LX, LWD, L2, 0.2, L0, L1), null, 0.5, 0, mv(F, 0, 0, -0.55), B, { plain: true, tint: 0.98 });
      for (const k of [-1, 1]) { const c = at(F, s * LX + k * (LWD + 0.12), 0, 0.5); turned([c[0], L0, c[2]], [c[0], L1 + 0.2, c[2]], [[0, 0.26], [0.03, 0.15], [0.97, 0.14], [1, 0.27]], 6, B, { tint: 1.06 }); }
      tag('glazing', () => {                                             // louvres
        extrude(archPts(s * LX, LWD, L0, L1, L2), null, 0.1, 0, mv(F, 0, 0, -0.98), D, { tint: 0.7, plain: true });
        for (let y = L0 + 0.6; y < L2 - 0.5; y += 1.14) { const w = y < L1 ? LWD : LWD * Math.sqrt(Math.max(0.02, 1 - (y - L1) / (L2 - L1))); bx(F, 2 * w - 0.4, 0.16, 0.95, s * LX, y, -0.6, LV, { tint: 1.12 }, [0.62, 0, 0]); }
      });
    }
    bx(F, 6.4, 0.5, 0.9, 0, 47.3, 0.2, B, { tint: 1.04 }); bx(F, 6.4, 0.35, 0.6, 0, 66, 0.15, B, { tint: 1.03 });
    hoop(F, 0.36, 0.11, 0, 64.3, 0.1, B, null, 8);
    box(2.5, YTT - YT - 0.9, 2.5, 0.15, [C, (YTT + YT) / 2 - 0.3, C], M, { tint: 1, lo: 0.92 });
    box(2.9, 2.4, 2.9, 0.15, [C, YT + 1.5, C], M, { tint: 0.98 });
    for (const y of [53, 59.4, 66]) box(2.75, 0.36, 2.75, 0.08, [C, y, C], B, { tint: 1.04 });
    for (const a of [0, HP]) { const G2 = face(a ? C : C + 1.25, a ? C + 1.25 : C, a); for (const [y, h] of [[50.1, 5.4], [56.2, 5.6], [62.6, 5.8]]) bx(G2, 0.8, h - 0.6, 0.12, 0, y + 0.1, 0, M, { tint: 0.85 }); }
  });
  const tTop = proto('tower', () => {
    box(11.9, 0.6, 11.9, 0.15, [0, YTT - 0.7, 0], B, { tint: 1.03 }); box(12.5, 0.5, 12.5, 0.12, [0, YTT - 0.15, 0], B, { tint: 1.07 });
    box(11, 0.4, 11, 0.1, [0, YTT + 0.2, 0], LD, { tint: 1.05 });
    for (let k = 0; k < 4; k++) { const F = face(5.9 * Math.cos(k * HP), 5.9 * Math.sin(k * HP), k * HP); balus(F, -5.5, 5.5, YTT + 0.1, 0, 1.35); for (const u of [-3, 0, 3]) spout(F, u, YTT - 0.7, 0.1); const a = k * HP + HP / 2, r = 5.9 * Math.SQRT2; box(0.95, 1.8, 0.95, 0.12, [r * Math.cos(a), YTT + 1, r * Math.sin(a)], B, { tint: 1.03 }); }
    cone(6.2, 0.5, 4, [0, YTT + 0.6, 0], LD, { tint: 1.08, lo: 0.95 }, [0, Math.PI / 4, 0]);
  });
  for (const [S, s] of [['S', 1], ['N', -1]]) {
    put('tBase', S, 0, 'tower', tBase, TX, s * 12.2, 0, s * 2.4);
    for (let k = 0; k < 4; k++) put('tFace', S, k, 'tower', tFace, TX, s * 12.2, k * HP, HP);
    put('tTop', S, 0, 'tower', tTop, TX, s * 12.2, 0, 2.4);
  }

  /* ---------- the flèche ---------- */
  const ringPts = (n, r, ph) => Array.from({ length: n }, (_, k) => [XC + r * Math.cos(ph + k / n * TAU), r * Math.sin(ph + k / n * TAU), ph + k / n * TAU]);
  const arcade = (r, y1, w, t) => { for (const [, , a] of ringPts(8, r, 0)) { const ap = r * Math.cos(TAU / 16), F = face(XC + ap * Math.cos(a), ap * Math.sin(a), a), hw = r * Math.sin(TAU / 16); extrude(rect(-hw, y1 - 2.4, hw, y1), [archPts(0, hw - t, y1 - 2.39, y1 - 1.5, y1 - 0.35)], 0.3, 0, mv(F, 0, 0, -0.15), LD, { tint: 1.1, lo: 0.98 }); gable(mv(F, 0, 0, 0.2), 0, y1, hw * 0.95, w, 0.24, LD, 0); } };
  const recolor = n0 => { for (let i = n0; i < cur.r.length; i++) if (cur.r[i] === B) { cur.r[i] = LD; cur.s[i] *= 1.15; } };
  atom('sBase', '', 0, 'spire', 0.8);
  lathe(XC, 0, [[4.4, 42.6, LD], [3.3, 46.6], [3.7, 46.9], [3.7, 47.4], [2.9, 47.5], [0, 47.55]], 8, { phase: TAU / 16 });
  for (const [x, z] of ringPts(8, 2.75, TAU / 16)) { beam([x, 47.2, z], [x, 54.4, z], 0.46, 0.46, LD, { tint: 1.06 }); cone(0.42, 2.8, 4, [XC + (x - XC) * 1.16, 55.9, z * 1.16], LD, { tint: 1.16 }); box(0.6, 1, 0.6, 0.05, [XC + (x - XC) * 1.16, 54.2, z * 1.16], LD, { tint: 1.1 }); }
  arcade(2.75, 54, 1.9, 0.28); recolor(0); cyl(0.75, 0.7, 7, 8, [XC, 50.8, 0], LD, { tint: 0.8 });
  lathe(XC, 0, [[2.95, 53.9, LD], [2.95, 54.4], [2.2, 54.7], [0, 54.75]], 8, { phase: TAU / 16 });
  atom('sMid', '', 0, 'spire', 0.8);
  for (const [x, z] of ringPts(8, 1.95, TAU / 16)) { beam([x, 54.5, z], [x, 61, z], 0.36, 0.36, LD, { tint: 1.06 }); cone(0.3, 2.4, 4, [XC + (x - XC) * 1.16, 62.2, z * 1.16], LD, { tint: 1.16 }); }
  arcade(1.95, 60.6, 1.7, 0.2); recolor(0); cyl(0.55, 0.5, 6, 8, [XC, 57.6, 0], LD, { tint: 0.8 });
  lathe(XC, 0, [[2.1, 60.5, LD], [2.35, 61], [1.6, 61.3], [0, 61.35]], 8, { phase: TAU / 16 });
  atom('sNeedle', '', 0, 'spire', 0.8);
  { const r = y => 1.55 * Math.pow(Math.max(0, 1 - (y - 61.2) / 29.8), 1.04) + 0.12, rows = []; for (let i = 0; i <= 10; i++) { const y = 61.2 + 29 * i / 10; rows.push([r(y), y, i ? undefined : LD]); }
    lathe(XC, 0, rows.concat([[0, 90.3]]), 8, { phase: TAU / 16 });
    for (const [, , a] of ringPts(8, 1, TAU / 16)) for (let i = 0; i < 13; i++) { const y = 62.6 + i * 2, q = r(y) + 0.1, s = 0.34 - i * 0.012; add(new THREE.OctahedronGeometry(s, 0), mat([XC + q * Math.cos(a), y, q * Math.sin(a)], null, [1, 1.3, 1]), LD, { tint: 1.24, lo: 1 }); }
    for (const y of [68, 75, 82]) add(new THREE.TorusGeometry(r(y) + 0.08, 0.14, 4, 8), mat([XC, y, 0], [HP, 0, 0]), LD, { tint: 1.2 }); }
  { const c = atom('sCross', '', 0, 'spire', 0); T = 'ornament';         // a plain ball and a plain cross
    ball(0.55, [XC, 90.7, 0], A, { tint: 1.05 }); box(0.34, 3.9, 0.34, 0.06, [XC, 92.9, 0], A, { tint: 1 }); box(0.32, 0.34, 2, 0.06, [XC, 93.5, 0], A, { tint: 1.05 });
    T = null; c.halos.push({ x: XC, y: 92.8, z: 0, s: 8, o: 0.22 }); }
  /* abstract copper masses stepping down the four valleys of the crossing roof */
  const figs = proto('spire', () => tag('ornament', () => { for (let i = 0; i < 4; i++) { const t = 3.1 + i * 0.95, y = HR - (HR - HW - 0.2) / RW * t; box(0.95, 1.7, 0.95, 0.1, [t, y + 0.3, t], CU, { tint: 0.84 }); cyl(0.4, 0.24, 1.9, 6, [t, y + 2.1, t], CU, { tint: 1.06, lo: 0.84 }); add(new THREE.IcosahedronGeometry(0.27, 0), mat([t, y + 3.25, t]), CU, { tint: 1.1 }); } }));
  for (let k = 0; k < 4; k++) put('figs', '', k, 'spire', figs, XC, 0, k * HP, Math.PI / 4);

  /* ---------- generic lawns and trees behind the chevet and along the banks ---------- */
  const tree = (x, z, s) => { cyl(0.55 * s, 0.4 * s, 3.4 * s, 6, [x, Y0 + 1.6 * s, z], SO, { tint: 0.9 }); ball(2.3 * s, [x, Y0 + 5 * s, z], LF, { lo: 0.68, hi: 1.12, tint: 1 }, [1, 0.92, 1]); ball(1.5 * s, [x + 1.3 * s, Y0 + 4.1 * s, z + 0.8 * s], LF, { lo: 0.7, shade: 0.94, tint: 1 }); ball(1.35 * s, [x - 1.1 * s, Y0 + 6.1 * s, z - 0.7 * s], LF, { lo: 0.75, shade: 1.06, tint: 1 }); };
  for (const s of [1, -1]) {
    const S = s > 0 ? 'S' : 'N';
    atom('lawn', S, 0, 'garden', s * 0.5);
    const out = [], inn = []; for (let i = 0; i <= 8; i++) { const t = (2 + i * 3.9) * Math.PI / 180, R = quayR(t) - 2, a = (3 + i * 7) * Math.PI / 180; out.push([R * Math.cos(t), R * Math.sin(t)]); inn.unshift([XP + 22.6 * Math.cos(a), 22.6 * Math.sin(a)]); }
    slab(half([...out, ...inn], s), 4.55, 0.42, 0.1, GR, { tint: 1, lo: 0.92 });
    for (const [x, z, k] of [[56.4, 4, 0.9], [55.8, 11.4, 1], [52.4, 18, 0.95], [47.2, 23.4, 0.9]]) tree(x, s * z, k);
    atom('row', S, 0, 'garden', s * 1.2);
    slab(half(rect(13.4, 27.2, 40.4, 30.6), s), 4.55, 0.3, 0.08, GR, { tint: 0.96, lo: 0.95 });
    for (let i = 0; i < 4; i++) tree(16.4 + i * 7, s * 28.9, 0.78 + 0.05 * (i % 2));
    if (s > 0) for (let i = 0; i < 3; i++) tree(-28 + i * 8, 29, 0.74);
  }

  /* ---------- from elements to pieces ----------
     Every atom above carries k (kind), side and i; every primitive in it carries its trade.
     A piece id is a pure function of those, the level and the order, so all modes share one geometry. */
  const L = level, TM = order === 1, pick = (a, b, c) => [a, b, c][L];
  const pair = i => i < 5 ? i >> 1 : 3 + ((i - 5) >> 1), third = i => i < 2 ? 0 : i > 4 ? 2 : 1, chunk = i => i < 5 ? 0 : 1;
  function placeId(q, b) {                                               // bottom-up (retired, model checks only)
    const { k, side: S, i } = q, own = k + S + i;
    switch (k) {
      case 'water': case 'quay': return L === 2 ? own : 'isle' + i;
      case 'plinth': return pick('plinth' + (i === 0 ? 0 : i < 3 ? 1 : 2), 'plinth' + i, own);
      case 'court': return pick('court', own, own);
      case 'chap': case 'trib': return pick('aisle' + S + pair(i), 'aisle' + S + i, own);
      case 'clere': case 'bent': return pick('nave' + S + chunk(i), 'nave' + S + pair(i), 'nave' + S + i);
      case 'armRose': case 'armGab': return pick('arm' + S, 'armRose' + S, own);
      case 'armLow': case 'armSide': return pick('arm' + S, own, own);
      case 'turret': return pick('arm' + S, 'armSide' + S + i, own);
      case 'chapA': return pick('apse' + i, own, own);
      case 'tribA': return pick('apse' + i, 'apseUp' + i, own);
      case 'clereA': return pick('apse' + i, 'apseUp' + i, own);
      case 'colA': return pick('apse' + i, 'apseUp' + i, 'clereA' + i);
      case 'fly': return pick('fly' + (i >> 1), own, own + (b.t === 'frame' ? 'p' : 'a'));
      case 'roof': return pick('roof' + pair(i), 'roof' + pair(i), own);
      case 'butL': return pick('portal' + [0, 1, 1, 2][i], 'but' + i, own);
      case 'butU': return pick('storey' + [0, 1, 1, 2][i], 'butU', own);
      case 'kings': case 'gal': return pick(k, k, own);
      case 'flank': case 'nend': return pick('flank', own, own);
      case 'tFace': return pick('belfry' + S, 'tFace' + S + (i >> 1), own);
      case 'tTop': return pick('belfry' + S, own, own);
      case 'sBase': case 'sMid': return pick('sBase', 'sBase', own);
      case 'sNeedle': case 'sCross': return pick('sNeedle', own, own);
      case 'figs': return pick('figs', 'figs' + (i >> 1), own);
    }
    return own;
  }
  function tradeId(q, b) {                                               // 시공 순서
    const { k, side: S, i } = q, own = k + S + i;
    switch (b.t) {
      case 'frame':
        if (k === 'bent') return pick('bent', 'bent' + pair(i), 'bent' + i);
        if (k === 'colA') return 'colA';
        return k === 'fly' ? pick('fly' + (i >> 1), 'fly' + (i >> 1), own) : own;
      case 'wall':
        if (k === 'chap') return pick('aisle' + S, 'aisle' + S + pair(i), own);
        if (k === 'trib') return pick('aisle' + S, 'up' + S + pair(i), 'up' + S + i);
        if (k === 'clere') return pick('nave' + S + chunk(i), 'up' + S + pair(i), 'up' + S + i);
        if (k === 'chapA') return pick('apse' + third(i), 'apseLow' + third(i), own);
        if (k === 'tribA' || k === 'clereA') return pick('apse' + third(i), 'apseUp' + third(i), 'apseUp' + i);
        if (k === 'armLow') return pick('arm' + S, own, own);
        if (k === 'armRose' || k === 'armGab') return pick('arm' + S, 'armRose' + S, 'armRose' + S);
        return pick('arm' + S, 'armSide' + S, 'armSide' + S + i);
      case 'flyer': return pick('fly' + (i >> 2), 'fly' + (i >> 1), own);
      case 'roof':
        if (k === 'chap' || k === 'trib') return 'lean' + S;
        if (k === 'chapA' || k === 'tribA') return 'leanA';
        return k === 'roof' ? pick('roof' + chunk(i), 'roof' + chunk(i), own) : own;
      case 'glazing':
        if (k === 'chap' || k === 'trib' || k === 'clere') return pick('gBay' + S, 'gBay' + S + chunk(i), 'gBay' + S + pair(i));
        if (k === 'chapA' || k === 'tribA' || k === 'clereA') return pick('gApse', 'gApse', 'gApse' + third(i));
        if (q.panel === 'arm') return pick('gArm', k === 'armSide' ? 'gSide' + S : 'gRose' + S, k === 'armSide' ? 'gSide' + S : 'gRose' + S);
        if (k === 'portal') return pick('doors', 'doors', 'door' + i);
        if (k === 'storey') return pick('gWest' + (i === 1 ? 1 : 0), 'gWest' + i, 'gWest' + i);
        if (k === 'flank') return pick('gWest0', 'gFlank', 'gFlank' + S);
        return 'louvre' + S;
      case 'ornament':
        if (k === 'fly') return pick('pin' + S, 'pin' + S + (S === 'E' ? '' : S === 'S' ? +(i > 3) : +(i < 16)), 'pin' + (i >> 2));
        if (k === 'kings') return pick('kings', 'kings', own);
        if (k === 'portal') return pick('kings', 'carving', 'relief');
        if (q.panel === 'arm') return pick('oArm', 'oArm' + S, 'oArm' + S);
        if (q.panel === 'west') return pick('kings', 'carving', 'spouts');
        if (q.panel === 'tower') return pick('oTower', 'oTower', 'oTower' + S);
        if (k === 'sCross') return own;
        break;
      case 'site': return k === 'lawn' || k === 'row' ? pick(k, own, own) : placeId(q, b);
    }
    return placeId(q, b);
  }
  const srcs = new Map();
  for (const q of pieces) { const o = q.src || q; if (!srcs.has(o)) srcs.set(o, srcs.size); }
  for (const o of srcs.keys()) o.b = o.b.map((b, i) => {
    const r = { s: b.s, e: i + 1 < o.b.length ? o.b[i + 1].s : o.s.length, t: b.t, y: 1e9 };
    for (let j = r.s; j < r.e; j++) r.y = Math.min(r.y, o.p[j * 3 + 1]);
    return r;
  }).filter(b => b.e > b.s);
  if (hook) return hook({ pieces, srcs: [...srcs.keys()] });      // 장인: the finished elements, before they are baked (master_core.js)
  const xf = q => new THREE.Matrix4().makeRotationY(q.ry).setPosition(q.ox, q.oy, q.oz);
  const stages = ORDERS[order].stages, groups = new Map();
  for (const q of pieces) {
    const o = q.src || q; q.gs = [];
    o.b.forEach((b, bi) => {
      const st = TM ? STAGE_T[b.t] : stages.findIndex(s => s.panels.includes(q.panel));
      const id = TM ? st + '/' + tradeId(q, b) : placeId(q, b);
      let g = groups.get(id);
      if (!g) groups.set(id, g = { id, t: b.t, st, panel: q.panel, td: q.td, mem: new Map(), lo: 1e9 });
      if (!g.mem.has(q)) { g.mem.set(q, []); q.gs.push(g); }
      g.mem.get(q).push(bi); g.lo = Math.min(g.lo, b.y + q.oy);
    });
  }
  /* bake: groups made of the same elements in the same relative placement share one geometry and one key */
  const cache = new Map(), out = [];
  let tris = 0;
  for (const g of groups.values()) {
    const first = g.mem.keys().next().value, inv = xf(first).invert(), many = g.mem.size > 1, rel = [];
    for (const [q, list] of g.mem) { const m = inv.clone().multiply(xf(q)); rel.push([q.src || q, list, m, srcs.get(q.src || q) + '|' + list.join() + '|' + m.elements.map(e => Math.round(e * 100) || 0).join()]); }
    const sig = rel.map(r => r[3]).join('/');
    let c = cache.get(sig);
    if (!c) {
      let n = 0; for (const [o, list] of rel) for (const i of list) n += o.b[i].e - o.b[i].s;
      const P3 = new Float32Array(n * 3), N3 = new Float32Array(n * 3), G1 = new Float32Array(n), op = many ? new Float32Array(n * 3) : null, on = many ? new Float32Array(n * 3) : null, role = new Uint8Array(n), shade = new Float32Array(n), v = new THREE.Vector3();
      let j = 0;
      for (const [o, list, m] of rel) for (const i of list) for (let k = o.b[i].s; k < o.b[i].e; k++, j++) {
        v.set(o.p[k * 3], o.p[k * 3 + 1], o.p[k * 3 + 2]); if (many) { v.toArray(op, j * 3); v.applyMatrix4(m); } v.toArray(P3, j * 3);
        v.set(o.n[k * 3], o.n[k * 3 + 1], o.n[k * 3 + 2]); if (many) { v.toArray(on, j * 3); v.transformDirection(m); } v.toArray(N3, j * 3);
        G1[j] = o.g[k]; role[j] = o.r[k]; shade[j] = o.s[k];
      }
      const geo = new THREE.BufferGeometry(), A1 = (k, a, s) => geo.setAttribute(k, new THREE.BufferAttribute(a, s));
      A1('position', P3, 3); A1('normal', N3, 3); A1('color', new Float32Array(n * 3), 3); A1('glow', G1, 1);
      if (many) { A1('op', op, 3); A1('on', on, 3); }                    // stone joints keep following each block's own coordinates
      geo.computeBoundingBox(); geo.computeBoundingSphere();
      cache.set(sig, c = { geo, role, shade, key: g.id });
    }
    const p = g.piece = { part: g.id, key: c.key, panel: g.panel, loc: g.panel, trade: TM ? g.t : null, geo: c.geo, role: c.role, shade: c.shade, baked: many, halos: [], lamp: null, ox: first.ox, oy: first.oy, oz: first.oz, ry: first.ry, td: g.td, stage: g.st, low: g.lo };
    p.top = p.geo.boundingBox.max.y + p.oy; p.tris = p.role.length / 3; tris += p.tris; p.n0 = out.length;
    out.push(p);
  }
  for (const q of pieces) {                                              // glows ride on the glass when it is its own piece
    if (!q.halos.length && !q.lamp) continue;
    const p = ((TM && q.gs.find(g => g.t === 'glazing')) || q.gs[0]).piece;
    for (const h of q.halos) { const w = V(h.x, h.y, h.z).applyMatrix4(xf(p).invert()); p.halos.push({ x: w.x, y: w.y, z: w.z, s: h.s, o: h.o }); }
    if (q.lamp && !p.lamp) p.lamp = q.lamp;
  }
  out.sort((p, q) => p.stage - q.stage || p.low - q.low || p.n0 - q.n0); // inside a stage: lowest first
  out.forEach((p, i) => { p.id = i; });
  out.tris = tris;
  return out;
}

return { id: 'paris_gothic', displayName: '파리의 고딕 대성당', MODEL_H, COLOR_KEYS, ROLE_KEYS, PALETTES, ORDERS, STAGE_T, TRADE_NAME, PANEL_NAME, COUNTS: [[73, 124, 205], [82, 140, 229]],
  lede: '강 위의 섬에 선 고딕 대성당.<br>버팀벽부터 첨탑까지 올려 보세요.', view: 2.42, head: 14, soloNight: 1.35, build };
})();

/* =========================================================
   Third landmark (internal id: seoul_gate), a self-contained module.
   Needs only the global THREE (r128). Exposes SEOUL_GATE (see sn_notes.md).
   A stylised Joseon-dynasty city gate: battered stone base with an arched passage and a two-storey
   timber pavilion with tiled hipped roofs. Sculpted from general knowledge of traditional Korean timber
   building; the simplification and the piece cutting are our own, the painted bands are plain colour
   blocks and the name plaque is left blank.
   x: west (−) → east (+), y: up, z: north (−) → south (+). 1 unit ≈ 0.4 m.
   The sculpting kit and the baker are frozen copies of the second landmark's.
   ========================================================= */
const SEOUL_GATE = (() => {
const MODEL_H = 66;
const COLOR_KEYS = ['red', 'green', 'tile', 'accent'];
const ROLE_KEYS = ['main', 'base', 'dark', 'accent', 'tile', 'ridge', 'lime', 'wood', 'red', 'green', 'blue', 'white', 'verm', 'brick', 'iron', 'pane', 'grass', 'leaf', 'bark', 'soil', 'rock', 'pave', 'teal'];
const PALETTES = [
  { id:'day', main:'#a8a294', base:'#bdb6a6', dark:'#332c2a', accent:'#eab030', tile:'#343b47', ridge:'#454d5b', lime:'#f0e6d0', wood:'#a8612f', red:'#bc3a22', green:'#1fa078', blue:'#2664c0', white:'#f4ead2', verm:'#d03a1c', brick:'#94806a', iron:'#38363a', pane:'#d4924a', grass:'#62b030', leaf:'#27803c', bark:'#7a4426', soil:'#6c4a2c', rock:'#8d7e68', pave:'#c0ae8e', teal:'#46a688', glow:'#ff9420',
    sun:'#ffe9c4', sunI:1.22, sky:'#bcd8ff', ground:'#8a6240', hemiI:0.42, rim:'#ffd9a0', rimI:0.28, glowK:0.18, lamp:0.25, exposure:1 },
  { id:'dusk', main:'#ada292', base:'#c2b6a2', dark:'#3a2829', accent:'#ffc43a', tile:'#363d4a', ridge:'#48505e', lime:'#f6e2c4', wood:'#b4632c', red:'#bc3a22', green:'#2c9c74', blue:'#2850bc', white:'#f8e6c8', verm:'#e44018', brick:'#a07c64', iron:'#3e363a', pane:'#ffa030', grass:'#78b034', leaf:'#437a30', bark:'#7c3c28', soil:'#623a2a', rock:'#8e6c62', pave:'#c4ab90', teal:'#5aa482', glow:'#ff8c28',
    sun:'#ffd8ac', sunI:1.28, sky:'#e2c6b8', ground:'#8a5a40', hemiI:0.46, rim:'#ffa262', rimI:0.36, glowK:0.65, lamp:1, exposure:1 },
  { id:'night', main:'#959084', base:'#aca596', dark:'#26221f', accent:'#ffca42', tile:'#363b45', ridge:'#4a505b', lime:'#cfc8b8', wood:'#97603a', red:'#a83e28', green:'#2c8a6a', blue:'#2d5cae', white:'#d3cbb8', verm:'#c23c24', brick:'#80735f', iron:'#38353a', pane:'#ffac3c', grass:'#40682f', leaf:'#2a5a30', bark:'#5f3a28', soil:'#43362a', rock:'#6d675d', pave:'#93886f', teal:'#4a9078', glow:'#ffa030',
    sun:'#e0e4ea', sunI:0.8, sky:'#99a2b4', ground:'#7a6048', hemiI:0.55, rim:'#a9bbdc', rimI:0.26, glowK:1.2, lamp:2, exposure:1 }
];
const ORDERS = [{ stages: [
  { name: '터와 광장',           panels: ['ground'] },
  { name: '성벽과 육축',         panels: ['base'] },
  { name: '홍예문과 문짝',       panels: ['arch'] },
  { name: '여장과 계단',         panels: ['parapet'] },
  { name: '1층 기둥과 벽',       panels: ['floor1'] },
  { name: '1층 공포와 처마',     panels: ['eave1'] },
  { name: '아래 지붕',           panels: ['roof1'] },
  { name: '2층 기둥과 난간',     panels: ['floor2'] },
  { name: '2층 공포와 처마',     panels: ['eave2'] },
  { name: '위 지붕',             panels: ['roof2'] },
  { name: '용마루와 장식·현판',  panels: ['crown'] }
] }, { stages: [
  { name: '터 닦기와 기초',       cap: '땅을 고르고 단단히 다져 문이 앉을 자리를 만듭니다.' },
  { name: '육축 쌓기',            cap: '큰 화강석을 층층이 쌓고 가운데에 홍예 통로를 틉니다.' },
  { name: '초석과 기둥 세우기',   cap: '육축 위에 초석을 놓고 나무 기둥을 똑바로 세웁니다.' },
  { name: '가구 짜기',            cap: '기둥머리를 창방과 평방으로 묶고 그 위로 보를 겁니다.' },
  { name: '공포 짜기',            cap: '작은 나무토막을 엇갈려 쌓아 처마를 받칠 공포를 짭니다.' },
  { name: '서까래와 추녀 걸기',   cap: '네 귀퉁이에 추녀를 걸고 서까래와 부연을 나란히 폅니다.' },
  { name: '기와 잇기',            cap: '처마 끝부터 위로 기와를 이어 지붕을 덮습니다.' },
  { name: '용마루와 잡상',        cap: '지붕이 만나는 선에 마루를 쌓아 회를 바르고 잡상을 앉힙니다.' },
  { name: '창호·문짝·난간 달기',  cap: '기둥 사이를 판벽과 창으로 막고 문짝과 난간을 답니다.' },
  { name: '단청과 현판',          cap: '맨 나무에 색을 입혀 보호하고 현판을 겁니다.' },
  { name: '조경',                 cap: '광장에 돌을 깔고 둔덕과 소나무를 정돈합니다.' }
] }];
const STAGE_T = { ground: 0, base: 1, col: 2, beam: 3, bracket: 4, rafter: 5, tile: 6, ridge: 7, fit: 8, paint: 9, site: 10 };
const TRADE_NAME = { ground: '땅', base: '', col: '기둥', beam: '보', bracket: '공포', rafter: '서까래', tile: '기와', ridge: '마루', fit: '창호', paint: '단청', site: '' };
const PANEL_NAME = { ground: '터와 광장', base: '육축', arch: '홍예문', parapet: '여장', floor1: '1층', eave1: '1층 처마', roof1: '아래 지붕', floor2: '2층', eave2: '2층 처마', roof2: '위 지붕', crown: '지붕마루' };

const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function h3(x, y, z) {                                // cheap integer hash → 0..1
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0;
  n = Math.imul(n ^ (n >>> 13), 1103515245);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function build(level, order, hook) {
  const M = 0, B = 1, D = 2, A = 3, TL = 4, RI = 5, LI = 6, WD = 7, RE = 8, GN = 9, BL = 10, WH = 11, VM = 12, BR = 13, IR = 14, PN = 15, GR = 16, LF = 17, BK = 18, SO = 19, RK = 20, PV = 21, TE = 22;
  const STONE = { [M]: 1, [B]: 1 };                          // roles that get stone courses in the shader
  const TAU = Math.PI * 2, Y0 = 4.6;
  let seed = 20261223;
  const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rr = (a, b) => a + (b - a) * rnd();
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  /* ---------- a tiny sculpting kit ---------- */
  const pieces = [];
  let cur = null;
  const piece = (part, panel, key) => { cur = { part, panel, key: key || part, p: [], n: [], r: [], s: [], g: [], b: [], halos: [], lamp: null, ox: 0, oy: 0, oz: 0, ry: 0, td: 0.9 }; pieces.push(cur); return cur; };
  /* a prototype is sculpted once around its own origin; every repeat shares that geometry */
  const protos = [];
  const proto = (panel, fn) => { cur = { panel, p: [], n: [], r: [], s: [], g: [], b: [], halos: [] }; protos.push(cur); fn(); return cur; };
  const inst = (part, panel, key, src, ox, oz, ry, oy) => { const q = { part, panel, key, src, halos: src.halos, lamp: null, ox, oy: oy || 0, oz, ry: ry || 0, td: 0.9 }; pieces.push(q); return q; };
  /* every element carries the trade that puts it up on site */
  let T = null, TW = null;
  const tag = (t, fn) => { const was = T, ww = TW; if (t === 'paint') TW = T; T = t; fn(); T = was; TW = ww; };
  const DEF = { ground: 'ground', base: 'base', arch: 'base', parapet: 'base', floor1: 'col', eave1: 'bracket', roof1: 'tile', floor2: 'col', eave2: 'bracket', roof2: 'tile', crown: 'ridge' };
  const begin = () => cur.b.push({ s: cur.s.length, t: T || DEF[cur.panel], w: TW });
  const ground = y => 0.8 + 0.2 * sstep(-3, 16, y);
  const fnv = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  /* one triangle; winding is fixed against the supplied normals so nothing ends up inside out */
  function tri(a, b, c, na, nb, nc, role, sa, sb, sc, glow) {
    e1.subVectors(b, a); e2.subVectors(c, a); fnv.crossVectors(e1, e2);
    if (fnv.lengthSq() < 1e-10) return;
    fnv.normalize();
    if (na) { if (fnv.x * (na.x + nb.x + nc.x) + fnv.y * (na.y + nb.y + nc.y) + fnv.z * (na.z + nb.z + nc.z) < 0) { let t = b; b = c; c = t; t = nb; nb = nc; nc = t; t = sb; sb = sc; sc = t; } }
    else na = nb = nc = fnv;
    cur.p.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    cur.n.push(na.x, na.y, na.z, nb.x, nb.y, nb.z, nc.x, nc.y, nc.z);
    cur.r.push(role, role, role); cur.s.push(sa, sb, sc); cur.g.push(glow, glow, glow);
  }
  const mat = (pos, rot, scl) => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    if (rot) q.setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2], 'YXZ'));
    const s = scl == null ? V(1, 1, 1) : typeof scl === 'number' ? V(scl, scl, scl) : V(scl[0], scl[1], scl[2]);
    return m.compose(V(pos[0], pos[1], pos[2]), q, s);
  };
  /* add any three.js geometry: bakes a bottom-to-top gradient, lighter tops, darker undersides,
     a per-element tint (hand-painted blocks) and a darker band near the ground */
  function add(geo, m, role, o) {
    o = o || {}; begin();
    const src = geo.index ? geo.toNonIndexed() : geo, P = src.attributes.position, Nn = o.smooth ? src.attributes.normal : null;
    const n = P.count, pts = new Array(n), nrm = Nn ? new Array(n) : null, nm = Nn ? new THREE.Matrix3().getNormalMatrix(m) : null;
    let y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < n; i++) {
      const v = pts[i] = V(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(m);
      if (v.y < y0) y0 = v.y; if (v.y > y1) y1 = v.y;
      if (Nn) nrm[i] = V(Nn.getX(i), Nn.getY(i), Nn.getZ(i)).applyMatrix3(nm).normalize();
    }
    const span = Math.max(0.001, y1 - y0), glow = o.glow || (STONE[role] && !o.plain && span > 2.2 ? -1 : 0);
    const tint = (o.shade || 1) * (o.tint != null ? o.tint : 0.955 + 0.09 * rnd());
    const lo = o.lo != null ? o.lo : span < 3 ? 0.93 : 0.8, hi = o.hi != null ? o.hi : 1.06;
    const sh = (v, ny) => glow >= 1 ? (o.shade || 1) * (0.92 + 0.16 * (v.y - y0) / span)
      : tint * (lo + (hi - lo) * (v.y - y0) / span) * (ny > 0.55 ? 1.09 : ny < -0.55 ? 0.72 : 1) * ground(v.y);
    for (let i = 0; i < n; i += 3) {
      const a = pts[i], b = pts[i + 1], c = pts[i + 2];
      if (Nn) tri(a, b, c, nrm[i], nrm[i + 1], nrm[i + 2], role, sh(a, nrm[i].y), sh(b, nrm[i + 1].y), sh(c, nrm[i + 2].y), glow);
      else {
        e1.subVectors(b, a); e2.subVectors(c, a); const ny = e1.z * e2.x - e1.x * e2.z, l = Math.hypot(e1.y * e2.z - e1.z * e2.y, ny, e1.x * e2.y - e1.y * e2.x) || 1;
        tri(a, b, c, null, null, null, role, sh(a, ny / l), sh(b, ny / l), sh(c, ny / l), glow);
      }
    }
  }
  /* chamfered box: 6 faces, 12 edge bevels, 8 corner facets */
  const boxCache = {};
  function cboxGeo(w, h, d, c) {
    const k = w + '|' + h + '|' + d + '|' + c;
    if (boxCache[k]) return boxCache[k];
    c = Math.min(c, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01);
    const hx = w / 2, hy = h / 2, hz = d / 2, out = [];
    const face = pts => {
      const cx = pts.reduce((s, p) => s + p[0], 0), cy = pts.reduce((s, p) => s + p[1], 0), cz = pts.reduce((s, p) => s + p[2], 0);
      for (let i = 1; i < pts.length - 1; i++) {
        let a = pts[0], b = pts[i], q = pts[i + 1];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = q[0] - a[0], vy = q[1] - a[1], vz = q[2] - a[2];
        if ((uy * vz - uz * vy) * cx + (uz * vx - ux * vz) * cy + (ux * vy - uy * vx) * cz < 0) { const t = b; b = q; q = t; }
        out.push(a[0], a[1], a[2], b[0], b[1], b[2], q[0], q[1], q[2]);
      }
    };
    const X = (s, a, b) => [s * hx, a * (hy - c), b * (hz - c)], Y = (s, a, b) => [a * (hx - c), s * hy, b * (hz - c)], Z = (s, a, b) => [a * (hx - c), b * (hy - c), s * hz];
    for (const s of [-1, 1]) {
      face([X(s, -1, -1), X(s, 1, -1), X(s, 1, 1), X(s, -1, 1)]);
      face([Y(s, -1, -1), Y(s, 1, -1), Y(s, 1, 1), Y(s, -1, 1)]);
      face([Z(s, -1, -1), Z(s, 1, -1), Z(s, 1, 1), Z(s, -1, 1)]);
      for (const t of [-1, 1]) {
        face([X(s, t, -1), X(s, t, 1), Y(t, s, 1), Y(t, s, -1)]);
        face([X(s, -1, t), X(s, 1, t), Z(t, s, 1), Z(t, s, -1)]);
        face([Y(s, -1, t), Y(s, 1, t), Z(t, 1, s), Z(t, -1, s)]);
        for (const u of [-1, 1]) face([X(s, t, u), Y(t, s, u), Z(u, s, t)]);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
    return boxCache[k] = g;
  }
  const box = (w, h, d, c, pos, role, o, rot) => add(cboxGeo(w, h, d, c), mat(pos, rot), role, o);
  /* lathe: profile rows are [radius, y, role?]; a role holds until the next one given */
  function lathe(cx, cz, prof, segs, o) {
    o = o || {}; begin();
    prof = prof.reduce((out, p) => {                    // drop repeated points, keeping the role change
      const q = out[out.length - 1];
      if (q && Math.abs(q[0] - p[0]) < 1e-6 && Math.abs(q[1] - p[1]) < 1e-6) { if (p[2] != null) q[2] = p[2]; } else out.push(p.slice());
      return out;
    }, []);
    const n = prof.length, nr = [], ao = [];
    let y0 = Infinity, y1 = -Infinity;
    for (const p of prof) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let i = 0; i < n; i++) {
      const a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)];
      let dr = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dr, dy) || 1;
      nr.push([dy / l, -dr / l]);
      const bend = i > 0 && i < n - 1 ? (a[0] + b[0]) / 2 - prof[i][0] : 0;      // crease → darker, ridge → lighter
      ao.push(1 - 0.22 * clamp01(bend / 0.5) + 0.07 * clamp01(-bend / 0.5));
    }
    const span = Math.max(0.001, y1 - y0), tint = (o.shade || 1) * (0.97 + 0.06 * rnd()), ph = o.phase || 0, id = Math.floor(rnd() * 9999);
    const P = (i, j) => { const a = ph + j / segs * TAU; return V(cx + prof[i][0] * Math.cos(a), prof[i][1], cz + prof[i][0] * Math.sin(a)); };
    const Nv = (i, j) => { const a = ph + j / segs * TAU; return V(nr[i][0] * Math.cos(a), nr[i][1], nr[i][0] * Math.sin(a)); };
    const S = (i, j) => tint * ao[i] * (0.8 + 0.27 * (prof[i][1] - y0) / span) * (nr[i][1] > 0.55 ? 1.08 : 1) * ground(prof[i][1]) * (0.955 + 0.09 * h3(i, j % segs, id));
    let role = o.role != null ? o.role : M;
    for (let i = 0; i < n - 1; i++) {
      if (prof[i][2] != null) role = prof[i][2];
      for (let j = 0; j < segs; j++) {
        const rl = o.roleFn ? o.roleFn(i, j, role) : role;
        const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
        const na = Nv(i, j), nb = Nv(i + 1, j), nc = Nv(i + 1, j + 1), nd = Nv(i, j + 1);
        const sa = S(i, j), sb = S(i + 1, j), sc = S(i + 1, j + 1), sd = S(i, j + 1);
        tri(a, b, c, na, nb, nc, rl, sa, sb, sc, STONE[rl] && !o.plain ? -2 : 0);
        tri(a, c, d, na, nc, nd, rl, sa, sc, sd, STONE[rl] && !o.plain ? -2 : 0);
      }
    }
  }
  /* extruded outline with a bevel; pts are [u, y]; the solid runs from d = 0 to depth */
  function extrude(pts, holes, depth, bevel, m, role, o) {
    const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
    for (const h of holes || []) sh.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1]))));
    const g = new THREE.ExtrudeGeometry(sh, { depth: depth - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1, curveSegments: 4 });
    g.translate(0, 0, bevel);
    add(g, m, role, o);
    g.dispose();
  }
  const frame = (o, u, y, d) => new THREE.Matrix4().makeBasis(u, y, d).setPosition(o);
  const UP = V(0, 1, 0);
  /* a horizontal slab from an outline in plan: pts are [x, z] */
  const slab = (pts, y0, h, bevel, role, o) => extrude(pts.map(p => [p[0], -p[1]]), null, h, bevel, frame(V(0, y0, 0), V(1, 0, 0), V(0, 0, -1), UP), role, o);
  const ball = (r, pos, role, o, scl) => add(new THREE.IcosahedronGeometry(r, 1), mat(pos, null, scl), role, o);
  const gem = (r, pos, role, o, scl, rot) => add(new THREE.OctahedronGeometry(r, 0), mat(pos, rot, scl), role, o);
  const cone = (r, h, segs, pos, role, o, rot) => add(new THREE.ConeGeometry(r, h, segs), mat(pos, rot), role, o);
  const cyl = (r0, r1, h, segs, pos, role, o, rot) => add(new THREE.CylinderGeometry(r1, r0, h, segs), mat(pos, rot), role, Object.assign({ smooth: true }, o));
  const torus = (r, t, pos, role, o, rot) => add(new THREE.TorusGeometry(r, t, 6, 18), mat(pos, rot || [Math.PI / 2, 0, 0]), role, Object.assign({ smooth: true }, o));

  /* a wall-plane frame at (x, z) facing plan angle a: local axes are along the wall, up, outward */
  const face = (x, z, a, y) => frame(V(x, y || 0, z), V(Math.sin(a), 0, -Math.cos(a)), UP, V(Math.cos(a), 0, Math.sin(a)));
  const mv = (F, u, y, d) => F.clone().multiply(new THREE.Matrix4().makeTranslation(u, y, d));
  const lbox = (F, w, h, dp, c, u, y, d, role, o, rot) => add(cboxGeo(w, h, dp, c), F.clone().multiply(mat([u, y, d], rot)), role, o);
  const at = (F, u, y, d) => V(u, y, d).applyMatrix4(F).toArray();
  const archPts = (cu, w, y0, ys, ya) => {
    const pts = [[cu - w, y0], [cu + w, y0], [cu + w, ys]], k = (ya - ys) / (Math.sqrt(3) * w);
    for (let i = 1; i <= 4; i++) { const f = i / 4 * Math.PI / 3; pts.push([cu - w + 2 * w * Math.cos(f), ys + 2 * w * Math.sin(f) * k]); }
    for (let i = 3; i >= 0; i--) { const f = i / 4 * Math.PI / 3; pts.push([cu + w - 2 * w * Math.cos(f), ys + 2 * w * Math.sin(f) * k]); }
    return pts;
  };
  /* just the moulding round a pointed arch, open at the foot */
  const archBand = (cu, w, ya, t, y0, ys) => { const o = archPts(cu, w, y0, ys, ya), i = archPts(cu, w - t, y0, ys, ya - t * 1.55); return o.slice(1).concat([o[0], i[0]], i.slice(1).reverse()); };
  /* smooth turned member along p0→p1; prof rows are [t 0..1, radius] */
  function turned(p0, p1, prof, segs, role, o) {
    const dir = V(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]), len = dir.length(), P = [], N = [];
    const pt = (i, j) => { const a = j / segs * TAU; return [prof[i][1] * Math.cos(a), prof[i][0] * len, prof[i][1] * Math.sin(a)]; };
    const nm = (i, j) => { const a = j / segs * TAU, p = prof[Math.max(0, i - 1)], q = prof[Math.min(prof.length - 1, i + 1)], dy = (q[0] - p[0]) * len, dr = q[1] - p[1], l = Math.hypot(dy, dr) || 1; return [dy / l * Math.cos(a), -dr / l, dy / l * Math.sin(a)]; };
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < segs; j++) for (const c of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) { P.push(...pt(c[0], c[1])); N.push(...nm(c[0], c[1])); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    const m = new THREE.Matrix4().compose(V(p0[0], p0[1], p0[2]), new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize()), V(1, 1, 1));
    add(g, m, role, Object.assign({ smooth: true, plain: true }, o));
  }

  /* ---------- helpers for this model ---------- */
  const HP = Math.PI / 2, YB = 19.6, ID = new THREE.Matrix4(), F0 = face(0, 0, HP);           // F0: along +x, up, outward +z
  const put = (k, side, i, panel, src, ox, oz, ry, oy, td) => { const q = inst(k + side + i, panel, k, src, ox, oz, ry, oy); q.k = k; q.side = side; q.i = i; q.td = td == null ? HP - (ry || 0) : td; return q; };
  const atom = (k, side, i, panel, td) => { const q = piece(k + side + i, panel); q.k = k; q.side = side; q.i = i; q.td = td == null ? 0.9 : td; return q; };
  const bx = (F, w, h, d, u, y, z, role, o, rot) => add(new THREE.BoxGeometry(w, h, d), F.clone().multiply(mat([u, y, z], rot)), role, Object.assign({ plain: true }, o));
  const rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
  const semi = (r, y0, ys, n) => { const p = [[-r, y0], [r, y0]]; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; p.push([r * Math.cos(a), ys + r * Math.sin(a)]); } return p; };
  /* timber is always plain wood; the painter's coat is a separate thin sleeve on top of it (trade: paint) */
  const E = 0.08, coat = fn => tag('paint', fn);
  function timber(F, w, h, d, u, y, z, role, rot, o) { o = o || {}; bx(F, w, h, d, u, y, z, WD, null, rot); if (role != null) coat(() => bx(F, w + (o.flush ? 0 : E), h + E, d + E, u, y, z, role, null, rot)); }
  function beam(a, b, w, h, role, o) {
    const A0 = V(...a), B0 = V(...b), dz = B0.clone().sub(A0), L = dz.length(); dz.normalize();
    const u = V(0, 0, 0).crossVectors(Math.abs(dz.y) > 0.95 ? V(1, 0, 0) : UP, dz).normalize(), y = V(0, 0, 0).crossVectors(dz, u);
    add(new THREE.BoxGeometry(w, h, L), frame(A0.add(B0).multiplyScalar(0.5), u, y, dz), role, Object.assign({ plain: true, lo: 0.95 }, o));
  }
  function geoOf(P, N) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g; }
  function hexa(q, role, o, fn) {
    const v = q.map(p => { const a = V(...p); if (fn) fn(a); return a; }), c = v.reduce((s, p) => s.add(p), V(0, 0, 0)).multiplyScalar(1 / 8), out = [];
    for (const f of [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]) {
      const [a, b, d, e] = f.map(i => v[i]), n = V(0, 0, 0).crossVectors(b.clone().sub(a), d.clone().sub(a));
      const fl = n.dot(a.clone().add(d).multiplyScalar(0.5).sub(c)) < 0;
      for (const t of fl ? [a, d, b, a, e, d] : [a, b, d, a, d, e]) out.push(t.x, t.y, t.z);
    }
    add(geoOf(out), ID, role, o);
  }
  /* rectangular section swept along a path, upright; closed at both ends */
  function sweep(pts, w, h, role, o) {
    const n = pts.length, R = pts.map((p, i) => { const d = pts[Math.min(n - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]), s = V(-d.z, 0, d.x).normalize().multiplyScalar(w / 2); return [p.clone().add(s), p.clone().sub(s), p.clone().sub(s).setY(p.y + h), p.clone().add(s).setY(p.y + h)]; }), out = [];
    const quad = (a, b, c, d, dir) => { const m = V(0, 0, 0).crossVectors(b.clone().sub(a), c.clone().sub(a)); for (const t of m.dot(dir) < 0 ? [a, c, b, a, d, c] : [a, b, c, a, c, d]) out.push(t.x, t.y, t.z); };
    for (let i = 0; i + 1 < n; i++) for (let k = 0; k < 4; k++) { const k1 = (k + 1) % 4, mid = R[i][k].clone().add(R[i][k1]).sub(pts[i].clone().setY(pts[i].y + h / 2).multiplyScalar(2)); quad(R[i][k], R[i][k1], R[i + 1][k1], R[i + 1][k], mid); }
    quad(...R[0], pts[0].clone().sub(pts[1])); quad(...R[n - 1], pts[n - 1].clone().sub(pts[n - 2]));
    add(geoOf(out), ID, role, Object.assign({ plain: true, lo: 0.94, tint: 1 }, o));
  }

  /* ---------- the floating ground ---------- */
  const sup = (a, b, n, t) => Math.pow(Math.pow(Math.abs(Math.cos(t) / a), n) + Math.pow(Math.abs(Math.sin(t) / b), n), -1 / n);
  const isleR = t => sup(69, 54, 2.5, t) + 0.5 * Math.sin(4 * t + 0.6);
  const plazaR = t => sup(47, 46, 2.6, t);
  const NQ = 18, qt = (q, i) => (q + i / NQ) * HP;
  const wedge = (q, f, k) => { const pts = [[0, 0]]; for (let i = 0; i <= NQ; i++) { const t = qt(q, i); pts.push([f(t) * k * Math.cos(t), f(t) * k * Math.sin(t)]); } return pts; };
  const arc = (q, f0, f1) => { const a = [], b = []; for (let i = 0; i <= NQ; i++) { const t = qt(q, i); a.push([f0(t) * Math.cos(t), f0(t) * Math.sin(t)]); b.unshift([f1(t) * Math.cos(t), f1(t) * Math.sin(t)]); } return a.concat(b); };
  const isle = [0, 1].map(q => proto('ground', () => {
    slab(wedge(q, isleR, 0.72), -7.4, 2.7, 0.6, RK, { tint: 0.72, lo: 0.7 });
    slab(wedge(q, isleR, 0.88), -5, 3.2, 0.5, SO, { tint: 0.92, lo: 0.74 });
    slab(wedge(q, isleR, 0.965), -2.2, 4, 0.4, SO, { tint: 1.06, lo: 0.8 });
    slab(wedge(q, isleR, 1), 1.4, 3.2, 0, GR, { tint: 0.96, lo: 0.82, hi: 1 });
    for (let k = 0; k < 9; k++) { const t = (q + (k + rr(0.1, 0.9)) / 9) * HP, r = isleR(t) * rr(0.84, 0.93); box(rr(4.5, 7), rr(2.6, 4), rr(4, 6), 1, [r * Math.cos(t), rr(-4.4, -2.6), r * Math.sin(t)], RK, { tint: rr(0.84, 1.08), lo: 0.74 }, [rr(-0.15, 0.15), -t + HP + rr(-0.4, 0.4), rr(-0.15, 0.15)]); }
  }));
  const plaza = [0, 1].map(q => proto('ground', () => tag('site', () => {      // plain square slabs, a broader run of flagstones down the middle, a stone kerb
    const sx = q ? -1 : 1, z1 = x => { const v = 1 - Math.pow(Math.abs(x) / 47, 2.6); return v > 0 ? 46 * Math.pow(v, 1 / 2.6) - 0.9 : 0; }, x1 = z => 47 * Math.pow(Math.max(0, 1 - Math.pow(z / 46, 2.6)), 1 / 2.6) - 0.9;
    slab(wedge(q, t => plazaR(t) - 0.8, 1), 4.5, 0.42, 0, PV, { tint: 0.98, lo: 0.98, hi: 1 });
    slab(arc(q, t => plazaR(t) - 0.85, t => plazaR(t) + 0.15), 4.4, 0.75, 0.1, B, { tint: 1.0, lo: 0.9, plain: true });
    const line = (a, b, c, d) => slab([[a * sx, b], [c * sx, b], [c * sx, d], [a * sx, d]], 4.9, 0.08, 0, RK, { tint: 1.13, lo: 1, hi: 1 });
    for (let z = 22.5; z < 45; z += 3.4) line(5.2, z - 0.08, x1(z), z + 0.08);
    for (let x = 8.6; x < 44; x += 3.4) if (z1(x) > 20) line(x - 0.08, 19, x + 0.08, z1(x));
    slab([[0, 0], [5.1 * sx, 0], [5.1 * sx, 44.6], [0, 45]], 4.88, 0.16, 0.04, B, { tint: 0.95, lo: 1, hi: 1, plain: true });
    for (let z = 2.6; z < 44; z += 2.6) slab([[0, z - 0.07], [5.05 * sx, z - 0.07], [5.05 * sx, z + 0.07], [0, z + 0.07]], 5.02, 0.06, 0, RK, { tint: 1.1, lo: 1, hi: 1 });
  })));
  const pad = proto('ground', () => slab([[0, -21.4], [41, -21.4], [41, 21.4], [0, 21.4]], 4.4, 0.62, 0.12, B, { tint: 0.86, lo: 0.95, plain: true }));
  for (let q = 0; q < 4; q++) { const ry = q > 1 ? Math.PI : 0; put('isle', '', q, 'ground', isle[q % 2], 0, 0, ry, 0, (q + 0.5) * HP); put('plaza', '', q, 'ground', plaza[q % 2], 0, 0, ry, 0, (q + 0.5) * HP); }
  put('pad', 'E', 0, 'ground', pad, 0, 0, 0, 0, 0.6); put('pad', 'W', 0, 'ground', pad, 0, 0, Math.PI, 0, 2.5);
  /* lawn rising gently to the wall stubs */
  const lawnH = (x, z) => { const r = Math.hypot(x, z) / isleR(Math.atan2(z, x)), n = z < 0; return (n ? 3.2 : 6.4) * (1 - sstep(n ? 9 : 3, n ? 25 : 27, Math.abs(z))) * sstep(29, 43, Math.abs(x)) * (1 - sstep(0.72, 0.9, r)); };
  for (const s of [1, -1]) for (const e of [1, -1]) {
    atom('lawn', e > 0 ? 'E' : 'W', s > 0 ? 0 : 1, 'ground', Math.atan2(s * 0.6, e));
    tag('site', () => {
      const nx = 14, nz = 12, X = i => e * (33 + 35 * i / nx), Z = j => s * (0.4 + 27 * j / nz), LO = Y0 - 0.12, H = (i, j) => Math.max(LO, LO + lawnH(X(i), Z(j)) * 1.02);
      const p = (i, j) => V(X(i), H(i, j), Z(j)), nr = (i, j) => { const x = X(i), z = Z(j), d = 0.5; return V((lawnH(x - d, z) - lawnH(x + d, z)) / (2 * d), 1, (lawnH(x, z - d) - lawnH(x, z + d)) / (2 * d)).normalize(); };
      begin();
      const S = v => (0.94 + 0.012 * (v.y - Y0)) * ground(v.y) * 1.1, on = (...a) => a.some(v => v.y > LO + 0.02);
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = p(i, j), b = p(i + 1, j), c = p(i + 1, j + 1), d = p(i, j + 1); if (!on(a, b, c, d)) continue; tri(a, b, c, nr(i, j), nr(i + 1, j), nr(i + 1, j + 1), GR, S(a), S(b), S(c), 0); tri(a, c, d, nr(i, j), nr(i + 1, j + 1), nr(i, j + 1), GR, S(a), S(c), S(d), 0); }
      const skirt = (a, b, n) => { if (!on(a, b)) return; const a0 = a.clone().setY(LO), b0 = b.clone().setY(LO); tri(a, b, b0, n, n, n, SO, 0.9, 0.9, 0.8, 0); tri(a, b0, a0, n, n, n, SO, 0.9, 0.8, 0.8, 0); };
      for (let i = 0; i < nx; i++) skirt(p(i, 0), p(i + 1, 0), V(0, 0, -s));
      for (let j = 0; j < nz; j++) skirt(p(0, j), p(0, j + 1), V(-e, 0, 0));
    });
  }
  const pine = proto('ground', () => tag('site', () => {                  // our own red-trunk pine: a leaning stem and flat clouds of needles
    turned([0, 0, 0], [0.7, 3.4, 0.2], [[0, 0.62], [0.12, 0.46], [1, 0.36]], 7, BK, { tint: 1 }); turned([0.7, 3.3, 0.2], [0.2, 6.6, -0.2], [[0, 0.37], [1, 0.26]], 7, BK, { tint: 1.06 }); turned([0.2, 6.5, -0.2], [0.7, 9.6, 0], [[0, 0.26], [1, 0.16]], 6, BK, { tint: 1.1 });
    turned([0.6, 4.4, 0.1], [-2, 6, 0.8], [[0, 0.2], [1, 0.12]], 5, BK, { tint: 1 }); turned([0.3, 5.6, -0.1], [2.6, 7, -0.6], [[0, 0.2], [1, 0.12]], 5, BK, { tint: 1 });
    for (const [x, y, z, r, h] of [[-2.2, 6.4, 0.9, 2.1, 0.52], [2.7, 7.4, -0.7, 2.2, 0.5], [0.3, 8.6, 0.8, 2.3, 0.5], [0.7, 10.2, -0.1, 1.9, 0.6]]) ball(r, [x, y, z], LF, { lo: 0.66, hi: 1.14, tint: rr(0.96, 1.06) }, [1, h, 0.9]);
  }));
  [[52, 29, 1, 0.4], [44.5, 37.5, 0.8, 2.2], [-53, 28, 0.95, 3.4], [-45, 37, 0.75, 5], [52, -29, 0.95, 1.2], [-51, -30, 1, 4.1], [43, -39, 0.8, 0], [-41, -40, 0.85, 2.7]].forEach(([x, z, s, r], i) => put('pine', x > 0 ? 'E' : 'W', i, 'ground', pine, x, z, r, 4.45 + lawnH(x, z), Math.atan2(z, x)));
  const shrub = proto('ground', () => tag('site', () => { for (const [x, z, r] of [[0, 0, 1.25], [1.7, 0.5, 0.95], [-1.5, 0.6, 1.05], [0.3, 1.3, 0.8]]) ball(r, [x, r * 0.5, z], LF, { lo: 0.72, hi: 1.12, tint: rr(1.02, 1.14) }, [1, 0.78, 1]); }));
  [[50, 24.5, 0], [57, 18.5, 1], [-50.5, 24.5, 3.5], [-57.5, 19, 2], [58, -20, 1], [-58, -20, 3]].forEach(([x, z, r], i) => put('shrub', x > 0 ? 'E' : 'W', i, 'ground', shrub, x, z, r, 4.4 + lawnH(x, z), Math.atan2(z, x)));

  /* ---------- stone base ---------- */
  const lean = v => { const k = (v.y - Y0) / (YB - Y0), ax = Math.abs(v.x); v.z *= 1 - k * 1.9 / 19.6; if (ax > 8) v.x = Math.sign(v.x) * (8 + (ax - 8) * (1 - k * 2.2 / 31)); return v; };
  const solid = (x0, x1, y0, y1, z0, z1, role, o, fn) => hexa([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], role, o, fn);
  const LAY = [4.7, 7.6, 11.4, 15.2, 19.5], spoutAt = (x, z, s) => { beam([x, 17.9, z - s], [x, 17.6, z + s * 2.1], 0.9, 0.7, B, { tint: 0.98 }); beam([x, 18.1, z + s * 0.9], [x, 17.98, z + s * 2.12], 0.4, 0.42, D, { tint: 1.1 }); };
  for (let l = 0; l < 4; l++) for (let c = 0; c < 2; c++) {
    const x0 = c ? 23.5 : 8, x1 = c ? 39 : 23.5, src = proto('base', () => {
      const n = 4 - (l >> 1) - c % 2, w = (x1 - x0) / n;                       // big dressed blocks; the joints between courses come from the stone shader
      solid(x0, x1, LAY[l], LAY[l + 1], -19.6, 19.6, M, { tint: 1.02 - l * 0.012, lo: 0.95, hi: 1.03 }, lean);
      if (!l) solid(x0, x1 + c * 0.7, 4.6, 6, -20.3, 20.3, B, { tint: 0.95, plain: true }, lean);
      if (l === 3) { solid(x0, x1 + c * 0.45, 18.9, 19.62, -20.05, 20.05, B, { tint: 1.03, plain: true }, lean); for (const s of [1, -1]) spoutAt(c ? 31 : 14.5, s * 17.9, s); }
    });
    put('bs', 'E', l * 2 + c, 'base', src, 0, 0, 0, 0, 0.8); put('bs', 'W', l * 2 + c, 'base', src, 0, 0, Math.PI, 0, 2.3);
  }
  for (let l = 0; l < 2; l++) for (let c = 0; c < 2; c++) {                // stubs of the city wall, cut off square before the edge
    const src = proto('base', () => { const h0 = l ? 9.5 : 4.4, h1 = l ? 13.6 : 9.5, x0 = c ? 50 : 36.6, x1 = c ? 63.4 : 50, z = y => 3.9 - (y - 4.6) * 0.06;
      hexa([[x0, h0, -z(h0)], [x1, h0, -z(h0)], [x1, h1, -z(h1)], [x0, h1, -z(h1)], [x0, h0, z(h0)], [x1, h0, z(h0)], [x1, h1, z(h1)], [x0, h1, z(h1)]], M, { tint: 0.93 + 0.02 * l, lo: 0.94, hi: 1.02 });
      if (l) bx(F0, x1 - x0, 0.35, 7.3, (x0 + x1) / 2, 13.6, 0, B, { tint: 0.96 }); });
    put('wl', 'E', l * 2 + c, 'base', src, 0, 0, 0, 0, 0.5); put('wl', 'W', l * 2 + c, 'base', src, 0, 0, Math.PI, 0, 2.6);
  }
  /* the arched passage: a real hole through the middle of the base */
  const RA = 5, YS = 10.4, leanGeo = g => { const p = g.attributes.position, v = V(0, 0, 0); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); lean(v); p.setXYZ(i, v.x, v.y, v.z); } return g; };
  const ctr = proto('arch', () => {
    const n = 20, sh = new THREE.Shape(), pts = [[-8, 4.7], [-RA, 4.7]]; for (let i = n; i >= 0; i--) { const a = Math.PI * i / n; pts.push([RA * Math.cos(a), YS + RA * Math.sin(a)]); } pts.push([RA, 4.7], [8, 4.7], [8, 19.5], [-8, 19.5]);
    sh.setFromPoints(pts.map(p => new THREE.Vector2(p[0], p[1])));
    const g = new THREE.ExtrudeGeometry(sh, { depth: 19.6, bevelEnabled: false }); add(leanGeo(g), ID, M, { tint: 1, lo: 0.95, hi: 1.03 });
    solid(-8, 8, 18.9, 19.62, 0, 20.05, B, { tint: 1.03, plain: true }, lean);
    for (const s of [-1, 1]) solid(s * RA, s * 8, 4.6, 6, 0, 20.3, B, { tint: 0.95, plain: true }, lean);
  });
  for (const [S, ry] of [['S', 0], ['N', Math.PI]]) put('ctr', S, 0, 'arch', ctr, 0, 0, ry);
  const NV = 13, vous = [0, 1].map(h => proto('arch', () => {              // voussoirs, keystone and long-and-short jamb stones
    const s = h ? -1 : 1, z0 = 18.7, z1 = 19.9, R2 = 6.75;
    for (let i = h ? 7 : 0; i < (h ? NV : 7); i++) {
      const a0 = Math.PI * i / NV + 0.012, a1 = Math.PI * (i + 1) / NV - 0.012, key = i === 6, r0 = RA - 0.12, r1 = R2 + (key ? 0.45 : 0), zz = z1 + (key ? 0.18 : 0), q = (r, a, z) => [r * Math.cos(a), YS + r * Math.sin(a), z];
      hexa([q(r0, a0, z0), q(r1, a0, z0), q(r1, a1, z0), q(r0, a1, z0), q(r0, a0, zz), q(r1, a0, zz), q(r1, a1, zz), q(r0, a1, zz)], B, { tint: i % 2 ? 0.95 : 1.04, plain: true, lo: 0.98, hi: 1.02 }, lean);
    }
    for (let i = 0; i < 3; i++) solid(s * (RA - 0.12), s * (i % 2 ? 6.7 : 7.5), 4.75 + i * 1.88, 6.58 + i * 1.88, z0, z1, B, { tint: i % 2 ? 1.03 : 0.96, plain: true, lo: 0.97 }, lean);
  }));
  for (const [S, ry] of [['S', 0], ['N', Math.PI]]) for (const h of [0, 1]) put('vous', S, h, 'arch', vous[h], 0, 0, ry);
  const YD = 10.5, leaf = proto('arch', () => tag('fit', () => {              // hinge on the origin, the leaf runs along +x; plated with iron on both faces
    bx(F0, 4.6, YD - 5.2, 0.42, 2.3, (YD + 5.2) / 2, 0, RE, { tint: 0.86 });
    for (const s of [1, -1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const u = 0.62 + i * 1.12, y = 5.75 + j * 1.05; bx(F0, 1.02, 0.95, 0.1, u, y, s * 0.23, IR, { tint: 1 + 0.05 * ((i + j) % 2) }); add(new THREE.OctahedronGeometry(0.13, 0), mat([u, y, s * 0.3]), RI, { plain: true }); }
    cyl(0.24, 0.24, YD - 5, 6, [0, (YD + 5) / 2, 0], IR, { tint: 0.95 });
  }));
  atom('dframe', '', 0, 'arch', HP); tag('fit', () => { bx(F0, 9.9, 0.8, 0.9, 0, YD + 0.35, 2, RE, { tint: 0.8 }); for (const s of [-1, 1]) bx(F0, 0.5, YD - 4.9, 0.8, s * 4.78, (YD + 4.9) / 2, 2, RE, { tint: 0.8 }); });
  cur.halos.push({ x: 0, y: 10, z: 15.5, s: 17, o: 0.3 }, { x: 0, y: 10, z: -15.5, s: 17, o: 0.3 }); cur.lamp = { x: 0, y: 11, z: 13 };
  put('leaf', '', 0, 'arch', leaf, -4.45, 2, 1.05, 0, HP); put('leaf', '', 1, 'arch', leaf, 4.45, 2, Math.PI - 1.05, 0, HP);

  /* ---------- platform, parapet, stairs ---------- */
  const plat = proto('parapet', () => { slab([[0, -16.9], [36, -16.9], [36, 16.9], [0, 16.9]], 19.5, 0.36, 0, PV, { tint: 0.92, lo: 0.98 }); slab([[0, -12.3], [31.6, -12.3], [31.6, 12.3], [0, 12.3]], 19.8, 0.5, 0.1, B, { tint: 1, lo: 0.92, plain: true }); });
  put('plat', 'E', 0, 'parapet', plat, 0, 0, 0, 0, 0.9); put('plat', 'W', 0, 'parapet', plat, 0, 0, Math.PI, 0, 2.2);
  const par = proto('parapet', () => {                                     // one length of brick parapet: three small openings, a tiled coping
    const w = 3.24, y = YB - 0.05;
    extrude(rect(-w, y, w, y + 2.45), [-2, 0, 2].map(u => rect(u - 0.3, y + 0.95, u + 0.3, y + 1.7)), 0.9, 0, mv(F0, 0, 0, -0.45), BR, { tint: 1, lo: 0.94, plain: true });
    for (const f of [0.8, 1.85]) for (const s of [1, -1]) bx(F0, 2 * w, 0.09, 0.05, 0, y + f, s * 0.46, LI, { tint: 0.94 });
    extrude([[-0.85, 0], [0.85, 0], [0.16, 0.62], [-0.16, 0.62]], null, 2 * w, 0, frame(V(-w, y + 2.4, 0), V(0, 0, -1), UP, V(1, 0, 0)), TL, { tint: 1.1, lo: 0.9 });
    for (let i = 0; i < 8; i++) for (const s of [1, -1]) beam([-w + 0.45 + i * 0.8, y + 3.02, s * 0.12], [-w + 0.45 + i * 0.8, y + 2.52, s * 0.86], 0.24, 0.2, RI, { tint: 1.08 });
  });
  for (const [S, s] of [['S', 1], ['N', -1]]) for (let i = 0; i < 11; i++) put('par', S, i, 'parapet', par, s * (i - 5) * 6.6, s * 16.95, s > 0 ? 0 : Math.PI);
  for (const [S, s] of [['E', 1], ['W', -1]]) {
    [12.8, 6.2, -0.4, -13].forEach((z, i) => put('pare', S, i, 'parapet', par, s * 36.15, z, s * HP));
    for (let i = 0; i < 4; i++) put('parw', S, i, 'parapet', par, s * (40.3 + i * 6.6), 2.75, 0, 13.7 - YB + 0.05, HP);
  }
  const stair = proto('parapet', () => {                                   // climbs towards −x between two solid cheeks
    const n = 18, x1 = 25.2;
    for (let i = 0; i < n; i++) { const top = 4.6 + (i + 1) * 15 / n, a = x1 - i * x1 / n; bx(F0, x1 / n + 0.02, top - 4.4, 5, a - x1 / n / 2, (top + 4.4) / 2, 0, B, { tint: i % 2 ? 0.97 : 1.02, lo: 0.94, hi: 1 }); }
    for (const s of [-1, 1]) extrude([[x1 + 0.8, 4.4], [x1 + 0.8, 5.6], [0, 20.3], [0, 4.4]], null, 0.6, 0, mv(F0, 0, 0, s * 2.7 - 0.3), M, { tint: 0.98, lo: 0.92 });
  });
  put('stair', 'E', 0, 'parapet', stair, 36.75, -7.2, 0, 0, -0.6); put('stair', 'W', 0, 'parapet', stair, -36.75, -7.2, Math.PI, 0, Math.PI + 0.6);
  const sgate = proto('parapet', () => tag('fit', () => {                  // little side door at the head of the stairs, opening towards ±x
    for (const s of [-1, 1]) bx(F0, 0.7, 4.6, 0.7, 0, 21.8, s * 2.45, RE, { tint: 1 });
    bx(F0, 0.6, 0.6, 5.6, 0, 24, 0, GN); bx(F0, 0.25, 4, 2.1, 0, 21.7, -1.1, RE, { tint: 0.9 }); bx(F0, 0.25, 4, 2.1, 0, 21.7, 1.1, RE, { tint: 0.94 }); for (const s of [-1, 1]) bx(F0, 0.34, 0.24, 1.9, 0, 21.9, s * 1.1, IR);
    extrude([[-1.9, 0], [1.9, 0], [1.9, 0.3], [0.9, 0.85], [0.2, 1.75], [-0.2, 1.75], [-0.9, 0.85], [-1.9, 0.3]], null, 6.4, 0, frame(V(0, 24.2, 3.2), V(1, 0, 0), UP, V(0, 0, 1)).multiply(new THREE.Matrix4().makeTranslation(0, 0, -6.4)), TL, { tint: 1.05, lo: 0.88 });
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { beam([s * 0.2, 25.95, -2.75 + i * 1.1], [s * 0.9, 25.1, -2.75 + i * 1.1], 0.34, 0.24, RI, { tint: 1.05 }); beam([s * 0.88, 25.12, -2.75 + i * 1.1], [s * 1.95, 24.54, -2.75 + i * 1.1], 0.34, 0.24, RI, { tint: 1.05 }); }
    bx(F0, 0.55, 0.5, 6.5, 0, 26.1, 0, LI);
  }));
  put('sgate', 'E', 0, 'parapet', sgate, 36.1, -6.7, 0); put('sgate', 'W', 0, 'parapet', sgate, -36.1, -6.7, Math.PI);

  /* ---------- roof surface ----------
     One height rule for both tiers: shallow at the eave, steeper towards the ridge, and a long gentle rise
     towards each corner. d = distance in from the eave, t = d / D, a = position along the eave. */
  const roofOf = o => {
    const N = 80, tab = [0], m = d => o.m0 + (o.m1 - o.m0) * sstep(o.d0, o.d1, d); o.D = o.ez - o.rz;
    for (let i = 1; i <= N; i++) tab.push(tab[i - 1] + m((i - 0.5) / N * o.D) * o.D / N);
    const prof = t => { const f = clamp01(t) * N, i = Math.min(N - 1, Math.floor(f)); return tab[i] + (tab[i + 1] - tab[i]) * (f - i); };
    o.half = s => s ? o.ez : o.ex; o.top = s => s ? o.rz : o.rx;
    o.hip = (s, t) => o.half(s) - (o.half(s) - o.top(s)) * t;
    o.tm = (s, a) => Math.abs(a) <= o.top(s) ? 1 : Math.max(0, (o.half(s) - Math.abs(a)) / (o.half(s) - o.top(s)));
    /* s = 0: south slope (a = x), s = 1: east slope (a = z) */
    o.at = (s, a, t) => {
      const q = Math.max(0, o.hip(s, t) - Math.abs(a)), g = Math.pow(1 - clamp01(q / (o.half(s) * 0.92)), 2.3), L = (1 - t) * (1 - t) * g, e = s && o.rz === 0 ? 1 : s ? 1 : Math.pow(Math.min(1, Math.abs(a) / o.rx), 2);
      const y = o.ye + prof(t) + o.lift * L + o.sag * e * t * t, along = a + Math.sign(a) * o.out * L, away = (s ? o.ex - (o.ex - o.rx) * t : o.ez - o.D * t) + o.out * L;
      return s ? V(away, y, along) : V(along, y, away);
    };
    o.nrm = (s, a, t) => { const h = 0.02, m1 = o.at(s, a, Math.min(1, t + h)).sub(o.at(s, a, Math.max(0, t - h))), m2 = s ? V(0, 0, 1) : V(1, 0, 0), n = V(0, 0, 0).crossVectors(m1, m2).normalize(); return n.y < 0 ? n.negate() : n; };
    return o;
  };
  const TH = 0.46;                                                        // thickness of tiles and boards
  const W1 = { x: [6.5, 16.75, 27], z: 9.5, WP: 28.8 }, W2 = { x: [6.5, 16.75, 24.5], z: 7.4, WP: 43.2 };
  const R1 = roofOf({ ex: 33.6, ez: 16.1, rx: 25.2, rz: 8.1, ye: 31.3, m0: 0.44, m1: 0.8, d0: 2.5, d1: 7, lift: 2.0, out: 0.7, sag: 0, wall: W1, over: 6.6, NS: [26, 12] });
  const R2 = roofOf({ ex: 30.9, ez: 13.8, rx: 16.2, rz: 0, ye: 45.65, m0: 0.47, m1: 0.98, d0: 2.5, d1: 10, lift: 2.15, out: 0.7, sag: 0.9, wall: W2, over: 6.4, NS: [24, 11] });

  /* one strip of tiled slope between tile rows i0 and i1: board below, tile bed, round tile ribs with end caps */
  function tiles(R, s, i0, i1) {
    const N = R.NS[s], st = R.half(s) / N, NT = 7, out = s ? V(1, 0, 0) : V(0, 0, 1), dn = V(0, -1, 0), low = v => v.clone().setY(v.y - TH), al = s ? V(0, 0, 1) : V(1, 0, 0);
    begin();
    for (let i = i0; i < i1; i++) {
      const a0 = i * st, a1 = a0 + st, m0 = R.tm(s, a0), m1 = R.tm(s, a1), k = 0.9 + 0.05 * h3(i, s, 7);
      for (let j = 0; j < NT; j++) {
        const u0 = j / NT, u1 = (j + 1) / NT, a = R.at(s, a0, m0 * u0), b = R.at(s, a1, m1 * u0), c = R.at(s, a1, m1 * u1), d = R.at(s, a0, m0 * u1), na = R.nrm(s, a0, m0 * u0), nb = R.nrm(s, a1, m1 * u0), nc = R.nrm(s, a1, m1 * u1), nd = R.nrm(s, a0, m0 * u1);
        tri(a, b, c, na, nb, nc, TL, k * 0.96, k * 0.96, k, 0); tri(a, c, d, na, nc, nd, TL, k * 0.96, k, k, 0);
        const la = low(a), lb = low(b), lc = low(c), ld = low(d); tri(la, lb, lc, dn, dn, dn, RE, 0.78, 0.78, 0.7, 0); tri(la, lc, ld, dn, dn, dn, RE, 0.78, 0.7, 0.7, 0);
        if (i === i0 && m0 > 0) { const n = al.clone().negate(); tri(a, d, ld, n, n, n, TL, 0.9, 0.9, 0.8, 0); tri(a, ld, la, n, n, n, TL, 0.9, 0.8, 0.8, 0); }
        if (i === i1 - 1 && m1 > 0) { tri(b, c, lc, al, al, al, TL, 0.9, 0.9, 0.8, 0); tri(b, lc, lb, al, al, al, TL, 0.9, 0.8, 0.8, 0); }
      }
      const p = R.at(s, a0, 0), q = R.at(s, a1, 0), lp = low(p), lq = low(q); tri(p, q, lq, out, out, out, RI, 1.02, 1.02, 0.86, 0); tri(p, lq, lp, out, out, out, RI, 1.02, 0.86, 0.86, 0);
      if (R.top(s)) { const nA = out.clone().negate(), c = R.at(s, a0, m0), d = R.at(s, a1, m1); tri(c, d, low(d), nA, nA, nA, TL, 0.9, 0.9, 0.8, 0); tri(c, low(d), low(c), nA, nA, nA, TL, 0.9, 0.8, 0.8, 0); }
    }
    for (let i = i0; i < i1; i++) {
      const a = (i + 0.5) * st, m = R.tm(s, a), r = 0.36; begin();
      const k = 1.06 + 0.07 * h3(i, s, 3), ring = j => { const t = m * j / NT, c = R.at(s, a, t), n = R.nrm(s, a, t); if (!j) c.addScaledVector(out, 0.16); return [0, 1, 2, 3].map(q => { const g = Math.PI * q / 3, v = al.clone().multiplyScalar(Math.cos(g)).addScaledVector(n, Math.sin(g)); return [c.clone().addScaledVector(v, r), v]; }); };
      let A0 = ring(0); { const c = R.at(s, a, 0).addScaledVector(out, 0.17), n = out, pts = Array.from({ length: 7 }, (_, q) => { const g = Math.PI * q / 3; return c.clone().addScaledVector(al, r * 1.12 * Math.cos(g)).add(V(0, r * 1.12 * Math.sin(g), 0)); }); for (let q = 0; q < 6; q++) tri(c, pts[q], pts[q + 1], n, n, n, RI, 1.35, 1.2, 1.2, 0); }
      for (let j = 1; j <= NT; j++) { const B0 = ring(j); for (let q = 0; q < 3; q++) { const [a1, n1] = A0[q], [a2, n2] = A0[q + 1], [b1, m1] = B0[q], [b2, m2] = B0[q + 1]; tri(a1, a2, b2, n1, n2, m2, TL, k, k, k, 0); tri(a1, b2, b1, n1, m2, m1, TL, k, k, k, 0); } A0 = B0; }
    }
  }
  /* straight timber laid under the roof surface from distance d0 to d1, pushed down until it clears the boards */
  function chord(R, s, a0, d0, a1, d1, gap) {
    const P = f => { const d = d0 + (d1 - d0) * f, t = d / R.D, a = a0 + (a1 - a0) * f, h = R.hip(s, t) - 0.05; return R.at(s, Math.max(-h, Math.min(h, a)), t); }, p = P(0), q = P(1); let sink = 0;
    for (let i = 0; i <= 8; i++) { const f = i / 8, v = P(f); sink = Math.max(sink, p.y + (q.y - p.y) * f - v.y); }
    p.y -= gap + TH + sink; q.y -= gap + TH + sink; return [p, q];
  }
  function rod(p, q, r, role, tip) {                                       // round rafter: wood core, painted sleeve, coloured end
    const d = q.clone().sub(p), L = d.length(), m = new THREE.Matrix4().compose(p.clone().add(q).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), V(1, 1, 1));
    add(new THREE.CylinderGeometry(r, r, L, 6, 1), m, WD, { plain: true, smooth: true, lo: 0.95 });
    coat(() => { add(new THREE.CylinderGeometry(r + 0.04, r + 0.04, L + 0.04, 6, 1, true), m, role, { plain: true, smooth: true, lo: 0.95 }); add(new THREE.CircleGeometry(r + 0.045, 6, HP).rotateX(HP), m.clone().multiply(new THREE.Matrix4().makeTranslation(0, -L / 2 - 0.03, 0)), tip, { tint: 1.05, lo: 1, hi: 1 }); });
  }
  function spar(p, q, w, h, role, tip) {                                   // square flying rafter
    const a = p.toArray(), b = q.toArray(), d = q.clone().sub(p).normalize(); beam(a, b, w, h, WD);
    coat(() => { beam(a, b, w + E, h + E, role); if (tip != null) beam(p.clone().addScaledVector(d, -0.12).toArray(), p.clone().addScaledVector(d, 0.1).toArray(), w + E, h + E, tip); });
  }
  const SP = 1.32;
  function rafters(R, s, a0, a1, endLo, endHi) {
    const w = s ? R.wall.z : R.wall.x[2], n = Math.round((a1 - a0) / SP), L = [];
    for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + 0.5) / n; L.push([a, Math.max(-w + 0.6, Math.min(w - 0.6, a))]); }
    const fan = e => { const k = 4, h = R.half(s) - 0.9; for (let i = 0; i < k; i++) { const a = w + 0.2 + (h - w - 0.4) * (i + 0.5) / k; L.push([e * a, e * (w - 1 + 0.18 * i)]); } };
    if (endLo) fan(-1); if (endHi) fan(1);
    for (const [ao, ai] of L) {
      const lim = d => R.hip(s, d / R.D) - 0.55, cl = (a, d) => Math.sign(a) * Math.min(Math.abs(a), lim(d)), mix = d => ao + (ai - ao) * d / (R.over + 0.9);
      const [p, q] = chord(R, s, cl(ao, 0.25), 0.25, cl(mix(3.1), 3.1), 3.1, 0.2); spar(p, q, 0.36, 0.36, GN, TE);
      const [u, v] = chord(R, s, cl(mix(1.7), 1.7), 1.7, cl(ai, R.over + 0.9), R.over + 0.9, 0.62); rod(u, v, 0.25, TE, WH);
    }
    /* thin battens running along the eave under each layer */
    for (const [d, g, role] of [[0.55, 0.42, RE], [2, 0.42, RE]]) { const pts = [], h = R.hip(s, d / R.D) - 0.1, lo = endLo ? -h : a0, hi = endHi ? h : a1; for (let i = 0; i <= 8; i++) { const v = R.at(s, lo + (hi - lo) * i / 8, d / R.D); v.y -= TH + g + 0.16 + (d > 1 ? 0.1 : 0); pts.push(v); } sweep(pts, 0.2, 0.2, WD); coat(() => sweep(pts.map(v => v.clone().setY(v.y - 0.03)), 0.27, 0.26, role)); }
  }
  /* corner beam and, on the upper tier, the hip beam that carries on to the ridge */
  function hipBeam(R, far) {
    const P = t => R.at(0, R.hip(0, t), t), run = (t0, t1, w, h, paint) => {
      const p = P(t0), q = P(t1); let sink = 0; for (let i = 0; i <= 8; i++) { const f = i / 8; sink = Math.max(sink, p.y + (q.y - p.y) * f - P(t0 + (t1 - t0) * f).y); } p.y -= sink + TH + h / 2 + 0.12; q.y -= sink + TH + h / 2 + 0.12;
      if (paint) spar(p, q, w, h, GN, WH); else beam(p.toArray(), q.toArray(), w, h, WD);
    };
    run(0.012, (R.over + 1) / R.D, 0.85, 1, true); if (far) run((R.over + 0.8) / R.D, 0.985, 0.7, 0.8);
  }

  /* ---------- timber frame ---------- */
  const post = (k, side, i, panel, y0, y1, r, base) => proto(panel, () => {
    if (base) lathe(0, 0, [[0, 20.2, B], [1.2, 20.2], [1.2, 20.6], [0.95, 20.95], [0, 20.96]], 10, { role: B, plain: true });
    const h = y1 - y0; cyl(r, r * 0.95, h, 12, [0, (y0 + y1) / 2, 0], WD, { plain: true, tint: 1 });
    coat(() => { const ring = (ra, a, b, role) => add(new THREE.CylinderGeometry(ra * 0.985, ra, b - a, 12, 1, true), mat([0, (a + b) / 2, 0]), role, { smooth: true, plain: true, tint: 1 }); ring(r + 0.05, y0 + 0.02, y1, RE); ring(r + 0.08, y1 - 2.35, y1 - 1.25, GN); ring(r + 0.11, y1 - 2.5, y1 - 2.32, WH); ring(r + 0.11, y1 - 1.95, y1 - 1.7, VM); });
  });
  const X1 = [-27, -16.75, -6.5, 6.5, 16.75, 27], X2 = [-24.5, -16.75, -6.5, 6.5, 16.75, 24.5];
  const c1 = post('', '', 0, 'floor1', 20.8, 28.1, 0.64, true), t1 = proto('floor1', () => { lathe(0, 0, [[0, 20.2, B], [1.1, 20.2], [1.1, 20.6], [0.9, 20.9], [0, 20.91]], 8, { role: B, plain: true }); cyl(0.62, 0.6, 15, 10, [0, 28.3, 0], WD, { plain: true, tint: 1 }); }), c2 = post('', '', 0, 'floor2', 35.7, 42.5, 0.6, false);
  for (const [S, s] of [['S', 1], ['N', -1]]) for (let i = 0; i < 6; i++) { put('col1', S, i, 'floor1', c1, s * X1[i], s * 9.5, s > 0 ? 0 : Math.PI); put('tall1', S, i, 'floor1', t1, s * X2[i], s * 7.4, s > 0 ? 0 : Math.PI); put('col2', S, i, 'floor2', c2, s * X2[i], s * 7.4, s > 0 ? 0 : Math.PI); }
  put('col1', 'E', 0, 'floor1', c1, 27, 0, HP); put('col1', 'W', 0, 'floor1', c1, -27, 0, -HP);
  for (const [S, s] of [['E', 1], ['W', -1]]) { put('tall1', S, 0, 'floor1', t1, s * 24.5, 0, s * HP); put('col2', S, 0, 'floor2', c2, s * 24.5, 0, s * HP); put('tall1', S, 1, 'floor1', t1, s * 6.5, 0, s * HP); put('col2', S, 1, 'floor2', c2, s * 6.5, 0, s * HP); }

  /* lintel and plate over one bay, with our own plain bands at the ends */
  const girt = (panel, w, WP, end) => proto(panel, () => tag('beam', () => {
    const y = WP - 1.3, e = end ? 0.03 : 0; timber(F0, w, 1.2, 0.8, 0, y, 0, GN, null, { flush: true }); timber(F0, w + (end ? 0 : 1.7), 0.7 - e, 1.7 - e, 0, WP - 0.35 - e / 2, 0, TE, null, { flush: !!end });
    coat(() => { const h = w / 2 - 0.68; for (const s of [-1, 1]) { bx(F0, 2.2, 1.32, 0.94, s * (h - 1.1), y, 0, TE); bx(F0, 0.62, 1.34, 0.96, s * (h - 0.66), y, 0, WH); bx(F0, 0.34, 1.36, 0.98, s * (h - 0.66), y, 0, VM); bx(F0, 0.2, 1.34, 0.96, s * (h - 2.1), y, 0, A); } bx(F0, w + (end ? 0 : 1.7), 0.2, 1.84 - e, 0, WP - 0.36, 0, VM); });
  }));
  const BW1 = [[-21.875, 10.25], [-11.625, 10.25], [0, 13], [11.625, 10.25], [21.875, 10.25]], BW2 = [[-20.625, 7.75], [-11.625, 10.25], [0, 13], [11.625, 10.25], [20.625, 7.75]];
  const gp = {}, G = (p, w, WP, e) => gp[[p, w, e]] || (gp[[p, w, e]] = girt(p, w, WP, e));
  const bays = (k, lvl, make) => {                                         // walks the ring of bays: S 0–4, N 0–4, E 0–1, W 0–1
    const BW = lvl === 1 ? BW1 : BW2, W = lvl === 1 ? W1 : W2, panel = null;
    for (const [S, s] of [['S', 1], ['N', -1]]) BW.forEach(([u, w], i) => make(S, i, w, s * u, s * W.z, s > 0 ? 0 : Math.PI, false));
    for (const [S, s] of [['E', 1], ['W', -1]]) [0, 1].forEach(i => make(S, i, W.z, s * W.x[2], s * (i ? -1 : 1) * W.z / 2, s * HP, true));
  };
  bays('beam1', 1, (S, i, w, x, z, ry, e) => put('beam1', S, i, 'floor1', G('floor1', w, W1.WP, e), x, z, ry));
  bays('beam2', 2, (S, i, w, x, z, ry, e) => put('beam2', S, i, 'floor2', G('floor2', w, W2.WP, e), x, z, ry));
  /* upper floor with its cross beams */
  for (const [S, s] of [['E', 1], ['W', -1]]) put('deck', S, 0, 'floor2', cur && (gp.deck = gp.deck || proto('floor2', () => tag('beam', () => { for (const x of [6.5, 16.75, 24.5]) bx(F0, 0.8, 1, 15.2, x, 35.1, 0, WD); for (const z of [-7.4, 0, 7.4]) bx(F0, 25, 0.8, 0.7, 12.4, 35.05, z, WD, { tint: 0.96 }); bx(F0, 25.1, 0.4, 15.8, 12.55, 35.75, 0, WD, { tint: 0.92 }); }))), 0, 0, s > 0 ? 0 : Math.PI);
  /* roof frame over the upper storey: tie beams, struts, purlins */
  const purl = (z) => { const [p, q] = chord(R2, 0, 0, R2.over + 0.8, 0, R2.D - 0.3, 0.3), f = (p.z - z) / (p.z - q.z); return p.y + (q.y - p.y) * f - 0.6; };
  const yM = purl(3.9), yR = purl(0.3) - 0.1, truss = proto('floor2', () => tag('beam', () => {
    beam([0, 43.85, -7.25], [0, 43.85, 7.25], 0.9, 1.3, WD); for (const s of [-1, 1]) bx(F0, 0.6, yM - 44.4, 0.6, 0, (yM + 44.4) / 2, s * 3.9, WD); bx(F0, 0.62, 0.8, 8.4, 0, yM - 0.7, 0, WD, { tint: 0.97 }); bx(F0, 0.75, yR - yM + 0.5, 0.75, 0, (yR + yM - 0.5) / 2, 0, WD);
  }));
  [-16.2, -6.5, 6.5, 16.2].forEach((x, i) => put('truss', x < 0 ? 'W' : 'E', i, 'floor2', truss, x, 0, 0));
  atom('purlin', '', 0, 'floor2', HP); tag('beam', () => { for (const [z, y, h] of [[3.9, yM, 20.2], [-3.9, yM, 20.2], [0, yR, 16.4]]) add(new THREE.CylinderGeometry(0.42, 0.42, 2 * h, 8), mat([0, y, z], [0, 0, HP]), WD, { plain: true, smooth: true }); for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.4, 0.4, 8.2, 8), mat([s * 20, yM - 0.05, 0], [HP, 0, 0]), WD, { plain: true, smooth: true }); });

  /* ---------- bracket clusters ----------
     Our own reduction: a bearing block, three stepped tiers of crossing arms and small bearing cubes. */
  const TI = 0.8, OUTS = [0.85, 1.65, 2.4];
  const armTip = (F, d, y) => coat(() => { bx(F, 0.46, 0.5, 0.16, 0, y, d, WH); bx(F, 0.48, 0.2, 0.18, 0, y - 0.05, d, VM); });
  const cube = (F, u, y, d) => timber(F, 0.42, 0.38, 0.46, u, y + 0.06, d, VM);
  function cluster(F, WP) {
    timber(F, 1, 0.52, 1, 0, WP + 0.26, 0, VM);
    for (let i = 0; i < 3; i++) {
      const y = WP + 0.52 + TI * i + 0.22, d = OUTS[i] + 0.55; timber(F, 0.38, 0.46, d + 0.8, 0, y, (d - 0.8) / 2, GN); armTip(F, d, y);
      const w = i % 2 ? 2.7 : 2; timber(F, w, 0.38, 0.34, 0, y + 0.02, 0, TE); for (const s of [-1, 1]) cube(F, s * (w / 2 - 0.2), y + 0.34, 0);
      if (i) { const w2 = i === 1 ? 2 : 2.7; timber(F, w2, 0.38, 0.32, 0, y + 0.02, OUTS[i - 1], BL); for (const s of [-1, 1]) cube(F, s * (w2 / 2 - 0.2), y + 0.34, OUTS[i - 1]); }
      if (i === 2) timber(F, 2, 0.38, 0.32, 0, y + 0.02, OUTS[0], TE);
    }
  }
  function cornerCluster(WP) {
    timber(F0, 1.15, 0.52, 1.15, 0, WP + 0.26, 0, VM);
    const FE = face(0, 0, 0), FD = face(0, 0, Math.PI / 4);
    for (let i = 0; i < 3; i++) {
      const y = WP + 0.52 + TI * i + 0.22, d = OUTS[i] + 0.55;
      for (const [F, h] of [[F0, 0.46], [FE, 0.43]]) { timber(F, 0.38, h, d + 1.6, 0, y, (d - 1.6) / 2, GN); armTip(F, d, y); }
      const dd = d * 1.38; timber(FD, 0.46, 0.4, dd + 0.6, 0, y, (dd - 0.6) / 2, TE); armTip(FD, dd, y);
      if (i) for (const F of [F0, FE]) { const o = OUTS[i - 1]; timber(F, o + 1.3, 0.34, 0.32, F === F0 ? (o - 0.3) / 2 : -(o - 0.3) / 2, y + 0.02, o, BL); cube(F, F === F0 ? -0.6 : 0.6, y + 0.34, o); cube(F, F === F0 ? o : -o, y + 0.34 - (F === F0 ? 0 : 0.03), o); }
    }
  }
  for (const [n, W, panel, cols, near] of [[1, W1, 'eave1', X1, c => c === 13 ? 3 : 2], [2, W2, 'eave2', X2, c => c === 13 ? 3 : c === 10.25 ? 2 : 1]]) {
    const lit = src => { src.r.forEach((r, i) => { if (r === GN || r === TE || r === BL || r === WH || r === VM) src.s[i] *= 1.34; }); return src; };   // the bracket band sits in the shade of the eave, so its paint is mixed lighter
    const one = lit(proto(panel, () => cluster(F0, W.WP))), cor = lit(proto(panel, () => cornerCluster(W.WP))), mids = {};
    const mid = w => mids[w] || (mids[w] = lit(proto(panel, () => { const k = near(w); for (let i = 1; i <= k; i++) cluster(mv(F0, -w / 2 + w * i / (k + 1), 0, 0), W.WP); })));
    bays('', n, (S, i, w, x, z, ry) => put('brk' + n, S, i, panel, mid(w), x, z, ry));
    for (const [S, s] of [['S', 1], ['N', -1]]) for (let i = 1; i < 5; i++) put('brc' + n, S, i, panel, one, s * cols[i], s * W.z, s > 0 ? 0 : Math.PI);
    for (const [S, s] of [['E', 1], ['W', -1]]) put('brc' + n, S, 0, panel, one, s * cols[5], 0, s * HP);
    [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([a, b], i) => put('brq' + n, 'ENWS'[i], i, panel, cor, a * W.x[2], b * W.z, i * HP, 0, Math.atan2(b, a)));
  }
  /* wall plate above the brackets: infill boards, purlins, white plaster between the rafters */
  for (const [n, W, R, panel] of [[1, W1, R1, 'eave1'], [2, W2, R2, 'eave2']]) for (const s of [0, 1]) {
    const w = s ? W.z : W.x[2], F = s ? face(0, 0, 0) : F0, off = s ? W.x[2] : W.z, tW = (R.over) / R.D, src = proto(panel, () => {
      const y0 = W.WP, y1 = y0 + 2.86, L = 2 * w - (s ? 0.3 : 0);
      tag('bracket', () => timber(F, L, y1 - y0, 0.2, 0, (y0 + y1) / 2, off, RE, null, { flush: true }));
      tag('rafter', () => {
        const o = OUTS[2], [p, q] = chord(R, s, 0, 1.7, 0, R.over + 0.9, 0.62), yo = p.y + (q.y - p.y) * ((R.over - o - 1.7) / (R.over - 0.8)) - 0.62, LL = 2 * (w + o) + 0.8;
        timber(F, LL, 0.5, 0.42, 0, yo - 0.45 - s * 0.02, off + o, GN); add(new THREE.CylinderGeometry(0.3, 0.3, LL, 8), F.clone().multiply(mat([0, yo, off + o], [0, 0, HP])), WD, { plain: true, smooth: true }); coat(() => add(new THREE.CylinderGeometry(0.34, 0.34, LL + 0.08, 8), F.clone().multiply(mat([0, yo, off + o], [0, 0, HP])), VM, { plain: true, smooth: true }));
        const yw = R.at(s, 0, tW).y - TH; timber(F, L, 0.55, 0.6, 0, y1 + 0.2, off, GN, null, { flush: true });
        const pts = [], N = 14; begin();                                   // plaster strip up to the curved boards
        for (let i = 0; i <= N; i++) { const a = -w + 2 * w * i / N; pts.push([a, R.at(s, a, tW).y - TH + 0.04]); }
        const v = (a, y, d) => V(a, y, d).applyMatrix4(F), nO = s ? V(1, 0, 0) : V(0, 0, 1), nI = nO.clone().negate();
        for (let i = 0; i < N; i++) for (const [d, nn] of [[off + 0.12, nO], [off - 0.12, nI]]) { const [a, ya] = pts[i], [b, yb] = pts[i + 1], sx = s ? -1 : 1; const A1 = v(a * sx, y1 + 0.4, d), B1 = v(b * sx, y1 + 0.4, d), C1 = v(b * sx, yb, d), D1 = v(a * sx, ya, d); tri(A1, B1, C1, nn, nn, nn, LI, 0.86, 0.86, 0.8, 0); tri(A1, C1, D1, nn, nn, nn, LI, 0.86, 0.8, 0.8, 0); }
      });
    });
    put('plate' + n, s ? 'E' : 'S', 0, panel, src, 0, 0, 0, 0, s ? 0 : HP); put('plate' + n, s ? 'W' : 'N', 0, panel, src, 0, 0, Math.PI, 0, s ? Math.PI : -HP);
  }
  /* rafters by bay, corner beams, tile fields */
  for (const [n, W, R] of [[1, W1, R1], [2, W2, R2]]) {
    const pe = 'eave' + n, pr = 'roof' + n, xs = [-W.x[2], -W.x[1] + 3, 0, W.x[1] - 3, W.x[2]];
    const rf = [0, 1, 2, 3].map(i => proto(pe, () => tag('rafter', () => { rafters(R, 0, xs[i], xs[i + 1], i === 0, i === 3); if (n === 2) upperRafters(0, xs[i], xs[i + 1]); })));
    const re = [0, 1].map(i => proto(pe, () => tag('rafter', () => { rafters(R, 1, i ? 0 : -W.z, i ? W.z : 0, !i, !!i); if (n === 2) upperRafters(1, i ? 0 : -W.z, i ? W.z : 0); })));
    rf.forEach((p, i) => { put('raft' + n, 'S', i, pe, p, 0, 0, 0, 0, HP); put('raft' + n, 'N', i, pe, p, 0, 0, Math.PI, 0, -HP); });
    re.forEach((p, i) => { put('raft' + n, 'E', i, pe, p, 0, 0, 0, 0, 0); put('raft' + n, 'W', i, pe, p, 0, 0, Math.PI, 0, Math.PI); });
    const hipA = proto(pe, () => tag('rafter', () => hipBeam(R, n === 2))), mirror = src => { const m = proto(src.panel, () => {}); for (const k of ['r', 's', 'g']) m[k] = src[k].slice(); m.b = src.b.map(b => Object.assign({}, b)); m.p = src.p.slice(); m.n = src.n.slice(); for (let i = 2; i < m.p.length; i += 3) { m.p[i] *= -1; m.n[i] *= -1; } for (let i = 0; i < m.r.length; i += 3) { for (const A1 of [m.p, m.n]) for (let c = 0; c < 3; c++) { const x = (i + 1) * 3 + c, y = (i + 2) * 3 + c, t = A1[x]; A1[x] = A1[y]; A1[y] = t; } for (const A1 of [m.s, m.g]) { const t = A1[i + 1]; A1[i + 1] = A1[i + 2]; A1[i + 2] = t; } } return m; };
    const four = (k, panel, a) => { const b = mirror(a); [[a, 0, 0.6], [b, 0, -0.6], [a, Math.PI, Math.PI + 0.6], [b, Math.PI, Math.PI - 0.6]].forEach(([p, ry, td], i) => put(k, '', i, panel, p, 0, 0, ry, 0, td)); };
    four('hip' + n, pe, hipA);
    const NS = R.NS[0], cut = n === 1 ? [-NS, -13, 0, 13, NS] : [-NS, -12, 0, 12, NS];
    for (let i = 0; i < 4; i++) { const p = proto(pr, () => tiles(R, 0, cut[i], cut[i + 1])); put('tile' + n, 'S', i, pr, p, 0, 0, 0, 0, HP); put('tile' + n, 'N', i, pr, p, 0, 0, Math.PI, 0, -HP); }
    for (let i = 0; i < 2; i++) { const p = proto(pr, () => tiles(R, 1, i ? 0 : -R.NS[1], i ? R.NS[1] : 0)); put('tile' + n, 'E', i, pr, p, 0, 0, 0, 0, 0); put('tile' + n, 'W', i, pr, p, 0, 0, Math.PI, 0, Math.PI); }
    /* hip ridges in white plaster with a tile line on top; a plain stepped block part-way, small abstract figures below it */
    const H = t => R.at(0, R.hip(0, t), t), pc = n === 1 ? 'roof1' : 'crown', tE = n === 1 ? 0.96 : 0.97, run = (t0, t1, k, dy) => Array.from({ length: k + 1 }, (_, i) => { const v = H(t0 + (t1 - t0) * i / k); v.y += dy; return v; });
    const T0 = 0.5;
    const hr = proto(pc, () => tag('ridge', () => {
      sweep(run(T0, tE, 8, -0.35), 1.25, 1.75, LI); sweep(run(T0 - 0.01, tE, 8, 1.38), 0.95, 0.34, RI, { tint: 1.05 });
      sweep(run(0.035, T0, 8, -0.35), 1.05, 1.15, LI); sweep(run(0.02, T0, 8, 0.78), 0.8, 0.28, RI, { tint: 1.05 });
      const e = H(T0), dir = H(T0 - 0.05).sub(e).setY(0).normalize(), F = frame(e, V(dir.z, 0, -dir.x), UP, dir); bx(F, 1.35, 2.3, 0.8, 0, 0.8, 0, RI, { tint: 1.1 }); bx(F, 1, 0.7, 0.7, 0, 2.2, 0.1, RI, { tint: 1.18 });
    }));
    four('ridge' + n, pc, hr);
    const fig = proto(pc, () => tag('ridge', () => { const k = n === 1 ? 4 : 5; for (let i = 0; i < k; i++) { const p = H(0.09 + i * 0.075); p.y += 1; add(new THREE.CylinderGeometry(0.15, 0.36, 0.95, 5), mat([p.x, p.y + 0.42, p.z]), BR, { plain: true, tint: 0.98, lo: 0.9 }); add(new THREE.IcosahedronGeometry(0.24, 0), mat([p.x, p.y + 1.02, p.z]), BR, { plain: true, tint: 1.06 }); } }));
    four('figs' + n, pc, fig);
  }
  function upperRafters(s, a0, a1) {
    const R = R2, n = Math.round((a1 - a0) / 2.3), lo = Math.min(...[a0, a1].map(Math.abs)) === (s ? W2.z : W2.x[2]);
    for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + 0.5) / n, dm = Math.min(R.D - 0.3, R.tm(s, a) * R.D - 0.7); if (dm < R.over + 2) continue; const [p, q] = chord(R, s, a, R.over + 0.8, a, dm, 0.3); beam(p.toArray(), q.toArray(), 0.44, 0.44, WD); }
  }
  /* white band where the lower roof meets the upper storey */
  { const y = R1.at(0, 0, 1).y - 0.35, bS = proto('roof1', () => tag('ridge', () => { bx(F0, 51.8, 1.3, 1, 0, y + 0.6, 8.35, LI, { lo: 0.95 }); bx(F0, 52, 0.3, 1.2, 0, y + 1.35, 8.35, RI, { tint: 1.05 }); })), bE = proto('roof1', () => tag('ridge', () => { bx(F0, 1, 1.28, 15.7, 25.4, y + 0.6, 0, LI, { lo: 0.95 }); bx(F0, 1.2, 0.28, 15.5, 25.4, y + 1.35, 0, RI, { tint: 1.05 }); }));
    for (const [S, s] of [['S', 0], ['N', Math.PI]]) put('band', S, 0, 'roof1', bS, 0, 0, s); for (const [S, s] of [['E', 0], ['W', Math.PI]]) put('band', S, 0, 'roof1', bE, 0, 0, s, 0, s); }

  /* ---------- panels, windows, balustrade ---------- */
  const wallBay = (w, door) => proto('floor1', () => tag('fit', () => {
    const h = w / 2 - 0.6, y0 = 20.2, yT = 26.95, n = w > 12 ? 5 : w > 10 ? 4 : 4, lw = (2 * h) / n;
    timber(F0, 2 * h, 0.5, 0.7, 0, y0 + 0.25, 0, GN, null, { flush: true }); timber(F0, 2 * h, 0.4, 0.6, 0, yT - 0.2, 0, GN, null, { flush: true }); if (!door) timber(F0, 2 * h, 0.36, 0.56, 0, 23.2, 0, GN, null, { flush: true });
    for (let i = 0; i <= n; i++) timber(F0, 0.34, yT - y0 - 0.8, 0.5, -h + (2 * h) * i / n, (y0 + yT) / 2 + 0.05, 0, GN);
    for (let i = 0; i < n; i++) {
      const u = -h + lw * (i + 0.5), lat = door ? false : i % 2 === (w > 12 ? 1 : 0) ;
      if (door) { timber(F0, lw - 0.3, yT - y0 - 0.9, 0.2, u, (y0 + yT) / 2 + 0.05, 0, RE); for (const y of [21.9, 24.2]) coat(() => bx(F0, lw - 0.36, 0.2, 0.34, u, y, 0, VM)); continue; }
      timber(F0, lw - 0.3, 2.35, 0.2, u, 21.85, 0, RE);
      if (lat) { bx(F0, lw - 0.36, 3.1, 0.08, u, 25, 0, PN, { glow: 0.8, tint: 1, lo: 0.9 }); for (let k = 1; k < 5; k++) timber(F0, 0.13, 3.1, 0.24, u - lw / 2 + 0.15 + (lw - 0.3) * k / 5, 25, 0, GN); }
      else { timber(F0, lw - 0.3, 3.1, 0.2, u, 25, 0, RE); coat(() => bx(F0, lw - 0.8, 0.18, 0.36, u, 25, 0, VM)); }
    }
  }));
  const wb = {}; bays('', 1, (S, i, w, x, z, ry) => { const d = i === 2; put('wall1', S, i, 'floor1', wb[w] || (wb[w] = wallBay(w, d)), x, z, ry); });
  const rail = w => proto('floor2', () => tag('fit', () => {
    const y = 36.6, n = Math.max(3, Math.round(w / 1.7)), zR = 1.05;
    timber(F0, w, 0.26, 0.4, 0, y + 0.13, zR, GN, null, { flush: true }); timber(F0, w, 0.24, 0.3, 0, y + 1.25, zR, GN, null, { flush: true }); timber(F0, w, 0.28, 0.44, 0, y + 2.05, zR + 0.1, RE, null, { flush: true });
    timber(F0, w, 0.8, 0.12, 0, y + 0.7, zR, RE, null, { flush: true });
    for (let i = 0; i < n; i++) { const u = -w / 2 + w * (i + 0.5) / n; timber(F0, 0.26, 2.1, 0.42, u, y + 1.05, zR + 0.02, RE); coat(() => bx(F0, 0.36, 0.26, 0.56, u, y + 1.64, zR + 0.06, A)); }
  }));
  const rl = {}; bays('', 2, (S, i, w, x, z, ry, e) => { const ww = e ? w + 1.05 : w; put('rail', S, i, 'floor2', rl[w + '' + e] || (rl[w + '' + e] = e ? rail(ww) : rail(w)), x + 0, e ? z + Math.sign(z) * 0.525 : z, ry); });
  for (const [S, s] of [['S', 1], ['N', -1]]) for (const e of [-1, 1]) put('railq', S, e, 'floor2', gp.rq = gp.rq || proto('floor2', () => tag('fit', () => { timber(F0, 1.5, 0.27, 0.41, 0, 36.735, 0, GN); timber(F0, 1.5, 0.25, 0.31, 0, 37.85, 0, GN); timber(F0, 1.7, 0.29, 0.45, 0.05, 38.65, 0.1, RE); timber(F0, 0.44, 2.7, 0.44, 0.75, 37.95, 0.02, RE); coat(() => gem(0.36, [0.75, 39.45, 0.02], A)); })), s * e * 25.1, s * 8.45, s > 0 ? 0 : Math.PI);
  atom('ceil', '', 0, 'floor2', HP); tag('fit', () => { bx(F0, 48.6, 0.22, 14.4, 0, 41.75, 0, WD, { glow: 0.5, tint: 0.9 }); for (let i = -7; i <= 7; i++) bx(F0, 0.3, 0.28, 14.4, i * 3.3, 41.62, 0, GN, { tint: 0.9 }); for (const z of [-3.6, 0, 3.6]) bx(F0, 48.6, 0.24, 0.3, 0, 41.62, z, GN, { tint: 0.9 }); });
  for (const x of [-18, -6, 6, 18]) cur.halos.push({ x, y: 39.6, z: 0, s: 13, o: 0.3 }); cur.lamp = { x: 0, y: 39.4, z: 0 };

  /* ---------- crown ---------- */
  const rx = R2.rx, ridgeY = x => R2.at(0, x, 1).y - 0.55, rs = [-rx - 0.9, -6, 6, rx + 0.9];
  const seg = (a, b) => () => { const pts = k => Array.from({ length: 9 }, (_, i) => { const x = a + (b - a) * i / 8; return V(x, ridgeY(Math.max(-rx, Math.min(rx, x))) + k, 0); }); sweep(pts(0), 1.6, 2.55, LI); sweep(pts(0.95), 1.72, 0.16, RI, { tint: 1.1 }); sweep(pts(2.5), 1.25, 0.42, RI, { tint: 1.05 }); };
  const rEnd = proto('crown', seg(6, rs[3])), rMid = proto('crown', seg(-6, 6));
  put('main', 'E', 0, 'crown', rEnd, 0, 0, 0, 0, HP); put('main', 'C', 1, 'crown', rMid, 0, 0, 0, 0, HP); put('main', 'W', 2, 'crown', rEnd, 0, 0, Math.PI, 0, HP);
  const fin = proto('crown', () => {                                       // ridge-end block: a plain tapering slab with a stepped top, no figure
    const x = rx + 0.7, y = ridgeY(rx); hexa([[x - 1.1, y + 1.4, -1.02], [x + 1, y + 0.2, -1.02], [x + 1.25, y + 3.6, -0.85], [x - 0.9, y + 3.2, -0.85], [x - 1.1, y + 1.4, 1.02], [x + 1, y + 0.2, 1.02], [x + 1.25, y + 3.6, 0.85], [x - 0.9, y + 3.2, 0.85]], RI, { tint: 1.1, plain: true });
    hexa([[x - 0.75, y + 3.1, -0.6], [x + 1.15, y + 3.4, -0.6], [x + 0.75, y + 4.7, -0.5], [x - 0.35, y + 4.3, -0.5], [x - 0.75, y + 3.1, 0.6], [x + 1.15, y + 3.4, 0.6], [x + 0.75, y + 4.7, 0.5], [x - 0.35, y + 4.3, 0.5]], RI, { tint: 1.2, plain: true }); });
  put('fin', 'E', 0, 'crown', fin, 0, 0, 0, 0, HP); put('fin', 'W', 0, 'crown', fin, 0, 0, Math.PI, 0, HP);
  atom('plaque', '', 0, 'crown', HP); tag('paint', () => {                 // deliberately blank
    const F = frame(V(0, 42.75, 10.75), V(1, 0, 0), V(0, Math.cos(0.16), Math.sin(0.16)), V(0, -Math.sin(0.16), Math.cos(0.16)));
    bx(F, 2.9, 4.3, 0.3, 0, 0, 0, D, { tint: 0.8 }); for (const s of [-1, 1]) { bx(F, 0.42, 5, 0.5, s * 1.6, 0, 0.02, WH); bx(F, 3.6, 0.42, 0.48, 0, s * 2.3, 0.02, WH); }
    for (const s of [-1, 1]) beam([s * 1.1, 44.4, 8.6], [s * 1.1, 44.75, 11], 0.24, 0.3, IR); });

  /* ---------- from elements to pieces ----------
     Every atom above carries k (kind), side and i; every primitive in it carries its trade.
     A piece id is a pure function of those, the level and the order, so all modes share one geometry. */
  const L = level, TM = order === 1, pick = (a, b, c) => [a, b, c][L];
  const HALF = { S: 'S', E: 'S', N: 'N', W: 'N' }, five = i => i < 2 ? 0 : i > 2 ? 2 : 1;
  function placeId(q, b) {                                               // bottom-up (retired, model checks only)
    const { k, side: S, i } = q, own = k + S + i, n = k.slice(-1);
    switch (k) {
      case 'isle': return pick('isle' + (i >> 1), 'isle' + (i >> 1), own);
      case 'pad': return 'pad';
      case 'plaza': return pick('plaza' + (i >> 1), own, own);
      case 'lawn': return pick('lawn' + S, 'lawn' + S, own);
      case 'pine': return pick('green' + S, 'pine' + S, 'pine' + S + (i & 1));
      case 'shrub': return pick('green' + S, 'shrub' + S, 'shrub' + S);
      case 'bs': return pick('bs' + S + (i >> 2), 'bs' + S + (i >> 1), own);
      case 'wl': return pick('wl' + S, 'wl' + S + (i >> 1), 'wl' + S + (i >> 1));
      case 'vous': return pick('ctr' + S, 'vous' + S, 'vous' + S);
      case 'ctr': return 'ctr' + S;
      case 'leaf': return pick('doors', 'doors', own);
      case 'dframe': return pick('doors', own, own);
      case 'par': return pick('par' + S, 'par' + S, 'par' + S + (i < 4 ? 0 : i < 7 ? 1 : 2));
      case 'pare': return pick('end' + S, 'pare' + S, 'pare' + S);
      case 'parw': return pick('end' + S, 'parw' + S, 'parw' + S);
      case 'stair': case 'sgate': return pick('stair' + S, own, own);
      case 'plat': return pick('plat', own, own);
      case 'col1': return pick('col1' + HALF[S], S === 'E' || S === 'W' ? 'col1' + HALF[S] + 2 : 'col1' + S + (i >> 1), own);
      case 'tall1': return pick('tall1', 'tall1' + HALF[S], 'tall1' + HALF[S]);
      case 'beam1': case 'beam2': return pick(k + HALF[S], k + S, k + S + (i < 2 ? 0 : i > 2 ? 2 : 1) );
      case 'wall1': return pick('wall1' + S, 'wall1' + S + (S === 'S' || S === 'N' ? five(i) : 0), S === 'S' || S === 'N' ? own : 'wall1' + S);
      case 'brk1': case 'brk2': case 'brc1': case 'brc2': case 'brq1': case 'brq2':
        if (L === 0) return 'brk' + n + S;
        if (L === 1) return 'brk' + n + S + (S === 'S' || S === 'N' ? +(k[2] === 'k' ? i > 2 : k[2] === 'c' && i > 2) : 0);
        return k[2] === 'q' ? own : k[2] === 'c' ? 'brk' + n + S + (S === 'S' || S === 'N' ? five(i > 2 ? i : i - 1) : 0) : 'brk' + n + S + (S === 'S' || S === 'N' ? five(i) : 0);
      case 'plate1': case 'plate2': return pick('brk' + n + S, 'brk' + n + S + 0, k + HALF[S]);
      case 'raft1': case 'raft2': return pick(k + S, S === 'S' || S === 'N' ? k + S + (i >> 1) : k + S, S === 'S' || S === 'N' ? own : k + S);
      case 'hip1': case 'hip2': return pick('raft' + n + (i & 1 ? i > 1 ? 'W' : 'E' : i ? 'N' : 'S'), k + (i >> 1), own);
      case 'tile1': case 'tile2': return pick(k + S, S === 'S' || S === 'N' ? k + S + (i >> 1) : k + S, S === 'S' || S === 'N' ? own : k + S);
      case 'ridge1': case 'ridge2': return own;
      case 'figs1': case 'figs2': return pick('ridge' + n + i, 'ridge' + n + i, own);
      case 'band': return 'band';
      case 'col2': return pick('col2' + HALF[S], 'col2' + HALF[S], S === 'E' || S === 'W' ? 'col2C' : 'col2' + S + +(i > 2));
      case 'deck': return pick('deck', 'deck', own);
      case 'truss': case 'purlin': return pick('truss', 'truss', k === 'purlin' ? k : 'truss');
      case 'rail': return pick('rail' + HALF[S], 'rail' + S, S === 'S' || S === 'N' ? k + S + five(i) : k + S);
      case 'railq': return pick('rail' + HALF[S], 'rail' + S, 'rail' + S + (i < 0 ? 0 : 2));
      case 'main': return pick('main', own, own);
      case 'fin': return pick('main', own, own);
    }
    return own;
  }
  function tradeId(q, b) {                                               // 시공 순서
    const { k, side: S, i } = q, own = k + S + i, n = k.slice(-1), long = S === 'S' || S === 'N';
    if (b.t === 'paint') {
      if (k === 'plaque') return 'plaque';
      if (k === 'col1' || k === 'beam1' || k === 'wall1') return pick('p1' + HALF[S], 'p1' + HALF[S], 'p1' + (k === 'wall1' ? 'w' : 'f') + HALF[S]);
      if (k === 'col2' || k === 'beam2' || k === 'rail' || k === 'railq') return pick('p2' + HALF[S], 'p2' + HALF[S], 'p2' + (k[0] === 'r' ? 'r' : 'f') + HALF[S]);
      if (/^(brk|brc|brq)/.test(k)) return pick('pe' + n + HALF[S], 'pb' + n + HALF[S], 'pb' + n + S);
      if (/^hip/.test(k)) return pick('pe' + n + (i > 1 ? 'N' : 'S'), 'pr' + n + (i > 1 ? 'N' : 'S'), 'pr' + n + 'SENW'[i]);
      if (/^plate/.test(k)) return b.w === 'bracket' ? pick('pe' + n + HALF[S], 'pb' + n + HALF[S], 'pb' + n + S) : pick('pe' + n + HALF[S], 'pr' + n + HALF[S], 'pr' + n + S);
      return pick('pe' + n + HALF[S], 'pr' + n + HALF[S], 'pr' + n + S);   // rafters
    }
    if (L === 0 && /^br[kcq]/.test(k)) return 'brk' + n + HALF[S];
    switch (k) {
      case 'col1': return pick('colc' + HALF[S], 'colc' + (long ? S + +(i > 2) : HALF[S] + (S === 'S' || S === 'E' ? 1 : 0)), long ? 'colc' + S + (i >> 1) : own);
      case 'tall1': case 'col2': return pick('tallc' + HALF[S], 'tallc' + HALF[S], long ? 'tallc' + S + (i >> 1) : 'tallcC');
      case 'plaza': return pick('plaza', 'plaza' + (i >> 1), own);
      case 'pine': case 'shrub': return pick('green' + S, 'green' + S, k === 'shrub' ? k + S : 'pine' + S + (i & 1));
      case 'pare': case 'parw': return 'end' + S;
      case 'stair': return pick('end' + S, own, own);
      case 'par': return pick('par' + S, 'par' + S, 'par' + S + +(i > 5));
      case 'fin': return pick('main', 'main' + S + (S === 'E' ? 0 : 2), own);
      case 'figs1': case 'figs2': case 'ridge1': case 'ridge2': return pick('ridge' + n + i, 'ridge' + n + i, k[0] === 'f' ? k + (i >> 1) : own);
      case 'wl': return pick('wl' + S, 'wl' + S, 'wl' + S + (i >> 1));
      case 'plate1': case 'plate2': return b.t === 'bracket' ? pick('brk' + n + HALF[S], 'brk' + n + S + 0, 'plate' + n) : pick('purl' + n, 'purl' + n + HALF[S], 'purl' + n);
      case 'truss': return pick('truss', 'truss' + S, 'truss' + S);
      case 'purlin': return pick('truss', own, own);
      case 'deck': return own;
      case 'hip1': case 'hip2': return pick('purl' + n, 'hip' + n + (i >> 1), own);
      case 'vous': return pick('ctr', 'vous' + S, 'vous' + S);
      case 'ctr': return pick('ctr', own, own);
      case 'sgate': return pick('sgate', own, own);
      case 'wall1': return pick('wall1' + S, 'wall1' + S + (long ? five(i) : 0), 'wall1' + S + (long ? five(i) : 0));
    }
    return placeId(q, b);
  }
  const srcs = new Map();
  for (const q of pieces) { const o = q.src || q; if (!srcs.has(o)) srcs.set(o, srcs.size); }
  /* the pavilion is drawn at its own scale and then enlarged as a whole about the top of its plinth, so every joint stays closed */
  const PK = 1.1, PY = 20.2, big = q => /^(floor|eave|roof|crown)/.test(q.panel);
  for (const o of srcs.keys()) if (big(o)) {
    for (let i = 0; i < o.p.length; i += 3) { o.p[i] *= PK; o.p[i + 1] = PY + (o.p[i + 1] - PY) * PK; o.p[i + 2] *= PK; }
    for (const h of o.lamp ? o.halos.concat(o.lamp) : o.halos) { h.x *= PK; h.y = PY + (h.y - PY) * PK; h.z *= PK; if (h.s) h.s *= PK; }
  }
  for (const q of pieces) if (big(q)) { q.ox *= PK; q.oz *= PK; }
  for (const o of srcs.keys()) o.b = o.b.map((b, i) => {
    const r = { s: b.s, e: i + 1 < o.b.length ? o.b[i + 1].s : o.s.length, t: b.t, w: b.w, y: 1e9 };
    for (let j = r.s; j < r.e; j++) r.y = Math.min(r.y, o.p[j * 3 + 1]);
    return r;
  }).filter(b => b.e > b.s);
  if (hook) return hook({ pieces, srcs: [...srcs.keys()] });      // 장인: the finished elements, before they are baked (master_core.js)
  const xf = q => new THREE.Matrix4().makeRotationY(q.ry).setPosition(q.ox, q.oy, q.oz);
  const stages = ORDERS[order].stages, groups = new Map();
  for (const q of pieces) {
    const o = q.src || q; q.gs = [];
    o.b.forEach((b, bi) => {
      const st = TM ? STAGE_T[b.t] : stages.findIndex(s => s.panels.includes(q.panel));
      const id = TM ? st + '/' + tradeId(q, b) : placeId(q, b);
      let g = groups.get(id);
      if (!g) groups.set(id, g = { id, t: b.t, st, panel: q.panel, td: q.td, mem: new Map(), lo: 1e9 });
      if (!g.mem.has(q)) { g.mem.set(q, []); q.gs.push(g); }
      g.mem.get(q).push(bi); g.lo = Math.min(g.lo, b.y + q.oy);
    });
  }
  /* bake: groups made of the same elements in the same relative placement share one geometry and one key */
  const cache = new Map(), out = [];
  let tris = 0;
  for (const g of groups.values()) {
    const first = g.mem.keys().next().value, inv = xf(first).invert(), many = g.mem.size > 1, rel = [];
    for (const [q, list] of g.mem) { const m = inv.clone().multiply(xf(q)); rel.push([q.src || q, list, m, srcs.get(q.src || q) + '|' + list.join() + '|' + m.elements.map(e => Math.round(e * 100) || 0).join()]); }
    const sig = rel.map(r => r[3]).join('/');
    let c = cache.get(sig);
    if (!c) {
      let n = 0; for (const [o, list] of rel) for (const i of list) n += o.b[i].e - o.b[i].s;
      const P3 = new Float32Array(n * 3), N3 = new Float32Array(n * 3), G1 = new Float32Array(n), op = many ? new Float32Array(n * 3) : null, on = many ? new Float32Array(n * 3) : null, role = new Uint8Array(n), shade = new Float32Array(n), v = new THREE.Vector3();
      let j = 0;
      for (const [o, list, m] of rel) for (const i of list) for (let k = o.b[i].s; k < o.b[i].e; k++, j++) {
        v.set(o.p[k * 3], o.p[k * 3 + 1], o.p[k * 3 + 2]); if (many) { v.toArray(op, j * 3); v.applyMatrix4(m); } v.toArray(P3, j * 3);
        v.set(o.n[k * 3], o.n[k * 3 + 1], o.n[k * 3 + 2]); if (many) { v.toArray(on, j * 3); v.transformDirection(m); } v.toArray(N3, j * 3);
        G1[j] = o.g[k]; role[j] = o.r[k]; shade[j] = o.s[k];
      }
      const geo = new THREE.BufferGeometry(), A1 = (k, a, s) => geo.setAttribute(k, new THREE.BufferAttribute(a, s));
      A1('position', P3, 3); A1('normal', N3, 3); A1('color', new Float32Array(n * 3), 3); A1('glow', G1, 1);
      if (many) { A1('op', op, 3); A1('on', on, 3); }                    // stone joints keep following each block's own coordinates
      geo.computeBoundingBox(); geo.computeBoundingSphere();
      cache.set(sig, c = { geo, role, shade, key: g.id });
    }
    const p = g.piece = { part: g.id, key: c.key, panel: g.panel, loc: g.panel, trade: TM ? g.t : null, geo: c.geo, role: c.role, shade: c.shade, baked: many, halos: [], lamp: null, ox: first.ox, oy: first.oy, oz: first.oz, ry: first.ry, td: g.td, stage: g.st, low: g.lo };
    p.top = p.geo.boundingBox.max.y + p.oy; p.tris = p.role.length / 3; tris += p.tris; p.n0 = out.length;
    out.push(p);
  }
  for (const q of pieces) {                                              // glows ride on the glass when it is its own piece
    if (!q.halos.length && !q.lamp) continue;
    const p = ((TM && q.gs.find(g => g.t === 'fit')) || q.gs[0]).piece;
    for (const h of q.halos) { const w = V(h.x, h.y, h.z).applyMatrix4(xf(p).invert()); p.halos.push({ x: w.x, y: w.y, z: w.z, s: h.s, o: h.o }); }
    if (q.lamp && !p.lamp) p.lamp = q.lamp;
  }
  out.sort((p, q) => p.stage - q.stage || p.low - q.low || p.n0 - q.n0); // inside a stage: lowest first
  out.forEach((p, i) => { p.id = i; });
  out.tris = tris;
  return out;
}


return { id: 'seoul_gate', displayName: '숭례문', MODEL_H, COLOR_KEYS, ROLE_KEYS, PALETTES, ORDERS, STAGE_T, TRADE_NAME, PANEL_NAME, COUNTS: [[78, 131, 223], [81, 136, 230]],
  lede: '돌을 쌓고 기둥을 세워 지붕을 얹는 조선의 성문.<br>기와 한 장까지 올려 보세요.', view: 1.98, head: 14, trim: 12, soloNight: 1.45, build };
})();

/* =========================================================
   Fourth landmark (internal id: beijing_temple), a self-contained module.
   Needs only the global THREE (r128). Exposes BEIJING_TEMPLE (see cn_notes.md).
   A stylised round timber hall with three blue-tiled eaves on a three-tier marble terrace.
   Sculpted from general knowledge of traditional Chinese timber building; the simplification and the piece
   cutting are our own, painted decoration is plain colour bands and the name board is left blank.
   x: west (−) → east (+), y: up, z: north (−) → south (+). The hall stands at 1 unit ≈ 0.55 m,
   the terrace is about 0.63 of its true width so that the hall stays the main thing on screen.
   The sculpting kit and the baker are frozen copies of the third landmark's.
   ========================================================= */
const BEIJING_TEMPLE = (() => {
/* ===== DISPLAY NAME: the only place it is written. e.g. '베이징의 푸른 기와 원형 전각' / ['베이징의 푸른', '기와 원형 전각'] ===== */
const DISPLAY = { name: '천단 기년전', lines: ['천단', '기년전'] };
/* ============================================================================================================== */
const MODEL_H = 74;
const COLOR_KEYS = ['red', 'green', 'tile', 'accent'];
const ROLE_KEYS = ['main', 'base', 'dark', 'accent', 'tile', 'ridge', 'wood', 'red', 'green', 'blue', 'white', 'verm', 'brick', 'pane', 'grass', 'leaf', 'bark', 'soil', 'rock', 'pave', 'teal'];
const PALETTES = [
  { id:'day', main:'#ece9e1', base:'#dcd8ce', dark:'#332c2a', accent:'#f0b428', tile:'#23499e', ridge:'#3563bc', wood:'#a8612f', red:'#bc3420', green:'#1fa078', blue:'#1f58c4', white:'#f6eed8', verm:'#d8401c', brick:'#9a5236', pane:'#d8943c', grass:'#62b030', leaf:'#22763c', bark:'#7a4426', soil:'#7a5230', rock:'#8d7e68', pave:'#c4b596', teal:'#35a898', glow:'#ff9420',
    sun:'#ffe9c4', sunI:1.22, sky:'#bcd8ff', ground:'#8a6240', hemiI:0.42, rim:'#ffd9a0', rimI:0.28, glowK:0.18, lamp:0.25, exposure:1 },
  { id:'dusk', main:'#f1e8da', base:'#ded2c2', dark:'#3a2829', accent:'#ffc43a', tile:'#2a478f', ridge:'#3c60ae', wood:'#b4632c', red:'#bc3420', green:'#2c9c74', blue:'#2850bc', white:'#f8e6c8', verm:'#e44018', brick:'#a2583a', pane:'#ffa030', grass:'#78b034', leaf:'#437a30', bark:'#7c3c28', soil:'#74482e', rock:'#8e6c62', pave:'#c8ad8c', teal:'#4aa48c', glow:'#ff8c28',
    sun:'#ffd8ac', sunI:1.28, sky:'#e2c6b8', ground:'#8a5a40', hemiI:0.46, rim:'#ffa262', rimI:0.36, glowK:0.65, lamp:1, exposure:1 },
  { id:'night', main:'#b4b2aa', base:'#a4a29a', dark:'#26221f', accent:'#ffca42', tile:'#2a4586', ridge:'#3c5da0', wood:'#97603a', red:'#a83a26', green:'#2c8a6a', blue:'#2d5cae', white:'#d3cbb8', verm:'#c23c24', brick:'#84503a', pane:'#ffac3c', grass:'#40682f', leaf:'#2a5a30', bark:'#5f3a28', soil:'#4e3c2c', rock:'#6d675d', pave:'#958a72', teal:'#4a9088', glow:'#ffa030',
    sun:'#e0e4ea', sunI:0.8, sky:'#99a2b4', ground:'#7a6048', hemiI:0.55, rim:'#a9bbdc', rimI:0.26, glowK:1.2, lamp:2, exposure:1 }
];
const STAGES = [
  { name: '터 다지기',           cap: '땅을 고르고 흙을 다진 뒤 둘레에 돌을 깔아 둥근 단이 앉을 자리를 만듭니다.' },
  { name: '석조 기단 3단',       cap: '다진 흙 둘레에 흰 돌을 둥글게 둘러 단을 세 겹 쌓습니다.' },
  { name: '계단과 난간',         cap: '동서남북에 계단을 놓고 단마다 흰 돌난간을 두릅니다.' },
  { name: '초석 놓기',           cap: '전각 바닥을 깔고 기둥 자리마다 둥근 초석을 놓습니다.' },
  { name: '기둥 세 겹',          cap: '가운데 네 개, 그 둘레 열두 개, 바깥 열두 개로 기둥 스물여덟 개를 세웁니다.' },
  { name: '창방과 보',           cap: '기둥머리를 둥글게 휜 창방으로 묶고 안팎의 기둥을 보로 잇습니다.' },
  { name: '공포 짜기',           cap: '작은 나무토막을 엇갈려 쌓아 세 겹 처마를 받칠 공포를 짭니다.' },
  { name: '서까래와 지붕틀',     cap: '부챗살처럼 서까래를 펴고 꼭대기 한가운데에 지붕 기둥을 세웁니다.' },
  { name: '푸른 기와 잇기',      cap: '처마 끝부터 위로 푸른 유약 기와를 이어 지붕 세 겹을 덮습니다.' },
  { name: '창호 달기',           cap: '바깥 기둥 사이에 살창과 문짝을 달고 위층 틈을 막습니다.' },
  { name: '단청과 보주',         cap: '나무에 색을 입히고 꼭대기에 금빛 보주를 올린 뒤 둘레에 나무를 심습니다.' }
];
const ORDERS = [{ stages: STAGES }, { stages: STAGES }];                  // the game plays order 1; order 0 is the same thing so that nothing can ask for a missing one
const STAGE_T = { ground: 0, terrace: 1, rail: 2, stone: 3, col: 4, beam: 5, bracket: 6, rafter: 7, tile: 8, fit: 9, paint: 10, site: 10 };
const TRADE_NAME = { ground: '땅', terrace: '', rail: '', stone: '', col: '기둥', beam: '보', bracket: '공포', rafter: '서까래', tile: '기와', fit: '창호', paint: '단청', site: '' };
const PANEL_NAME = { ground: '터', terrace: '석조 기단', rail: '난간', stair: '계단', floor: '전각 바닥', ring1: '바깥 둘레', ring2: '가운데 둘레', ring3: '안쪽 둘레', roof1: '아래 처마', roof2: '가운데 처마', roof3: '위 처마', crown: '꼭대기', garden: '정원' };

const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function h3(x, y, z) {                                // cheap integer hash → 0..1
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0;
  n = Math.imul(n ^ (n >>> 13), 1103515245);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function build(level, order, hook) {
  const [M, B, D, A, TL, RD, WD, RE, GN, BL, WH, VM, BR, PN, GR, LF, BK, SO, RK, PV, TE] = ROLE_KEYS.map((k, i) => i);
  const STONE = { [M]: 1, [B]: 1 };                          // roles that get stone courses in the shader
  const TAU = Math.PI * 2, Y0 = 4.6;
  let seed = 20261224;
  const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rr = (a, b) => a + (b - a) * rnd();
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  /* ---------- a tiny sculpting kit ---------- */
  const pieces = [];
  let cur = null;
  const piece = (part, panel, key) => { cur = { part, panel, key: key || part, p: [], n: [], r: [], s: [], g: [], b: [], halos: [], lamp: null, ox: 0, oy: 0, oz: 0, ry: 0, td: 0.9 }; pieces.push(cur); return cur; };
  /* a prototype is sculpted once around its own origin; every repeat shares that geometry */
  const protos = [];
  const proto = (panel, fn) => { cur = { panel, p: [], n: [], r: [], s: [], g: [], b: [], halos: [] }; protos.push(cur); fn(); return cur; };
  const inst = (part, panel, key, src, ox, oz, ry, oy) => { const q = { part, panel, key, src, halos: src.halos, lamp: null, ox, oy: oy || 0, oz, ry: ry || 0, td: 0.9 }; pieces.push(q); return q; };
  /* every element carries the trade that puts it up on site */
  let T = null, TW = null, TAG = '';
  const tag = (t, fn) => { const was = T, ww = TW; if (t === 'paint') TW = T; T = t; fn(); T = was; TW = ww; };
  const DEF = { ground: 'ground', terrace: 'terrace', rail: 'rail', stair: 'rail', floor: 'stone', ring1: 'col', ring2: 'col', ring3: 'col', roof1: 'bracket', roof2: 'bracket', roof3: 'bracket', crown: 'rafter', garden: 'site' };
  const begin = () => cur.b.push({ s: cur.s.length, t: T || DEF[cur.panel], w: TW, tag: TAG });
  const ground = y => 0.8 + 0.2 * sstep(-3, 16, y);
  const fnv = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  /* one triangle; winding is fixed against the supplied normals so nothing ends up inside out */
  function tri(a, b, c, na, nb, nc, role, sa, sb, sc, glow) {
    e1.subVectors(b, a); e2.subVectors(c, a); fnv.crossVectors(e1, e2);
    if (fnv.lengthSq() < 1e-10) return;
    fnv.normalize();
    if (na) { if (fnv.x * (na.x + nb.x + nc.x) + fnv.y * (na.y + nb.y + nc.y) + fnv.z * (na.z + nb.z + nc.z) < 0) { let t = b; b = c; c = t; t = nb; nb = nc; nc = t; t = sb; sb = sc; sc = t; } }
    else na = nb = nc = fnv;
    cur.p.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    cur.n.push(na.x, na.y, na.z, nb.x, nb.y, nb.z, nc.x, nc.y, nc.z);
    cur.r.push(role, role, role); cur.s.push(sa, sb, sc); cur.g.push(glow, glow, glow);
  }
  const mat = (pos, rot, scl) => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    if (rot) q.setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2], 'YXZ'));
    const s = scl == null ? V(1, 1, 1) : typeof scl === 'number' ? V(scl, scl, scl) : V(scl[0], scl[1], scl[2]);
    return m.compose(V(pos[0], pos[1], pos[2]), q, s);
  };
  /* add any three.js geometry: bakes a bottom-to-top gradient, lighter tops, darker undersides,
     a per-element tint (hand-painted blocks) and a darker band near the ground */
  function add(geo, m, role, o) {
    o = o || {}; begin();
    const src = geo.index ? geo.toNonIndexed() : geo, P = src.attributes.position, Nn = o.smooth ? src.attributes.normal : null;
    const n = P.count, pts = new Array(n), nrm = Nn ? new Array(n) : null, nm = Nn ? new THREE.Matrix3().getNormalMatrix(m) : null;
    let y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < n; i++) {
      const v = pts[i] = V(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(m);
      if (v.y < y0) y0 = v.y; if (v.y > y1) y1 = v.y;
      if (Nn) nrm[i] = V(Nn.getX(i), Nn.getY(i), Nn.getZ(i)).applyMatrix3(nm).normalize();
    }
    const span = Math.max(0.001, y1 - y0), glow = o.glow || (STONE[role] && !o.plain && span > 2.2 ? -1 : 0);
    const tint = (o.shade || 1) * (o.tint != null ? o.tint : 0.955 + 0.09 * rnd());
    const lo = o.lo != null ? o.lo : span < 3 ? 0.93 : 0.8, hi = o.hi != null ? o.hi : 1.06;
    const sh = (v, ny) => glow >= 1 ? (o.shade || 1) * (0.92 + 0.16 * (v.y - y0) / span)
      : tint * (lo + (hi - lo) * (v.y - y0) / span) * (ny > 0.55 ? 1.09 : ny < -0.55 ? 0.72 : 1) * ground(v.y);
    for (let i = 0; i < n; i += 3) {
      const a = pts[i], b = pts[i + 1], c = pts[i + 2];
      if (Nn) tri(a, b, c, nrm[i], nrm[i + 1], nrm[i + 2], role, sh(a, nrm[i].y), sh(b, nrm[i + 1].y), sh(c, nrm[i + 2].y), glow);
      else {
        e1.subVectors(b, a); e2.subVectors(c, a); const ny = e1.z * e2.x - e1.x * e2.z, l = Math.hypot(e1.y * e2.z - e1.z * e2.y, ny, e1.x * e2.y - e1.y * e2.x) || 1;
        tri(a, b, c, null, null, null, role, sh(a, ny / l), sh(b, ny / l), sh(c, ny / l), glow);
      }
    }
  }
  /* chamfered box: 6 faces, 12 edge bevels, 8 corner facets */
  const boxCache = {};
  function cboxGeo(w, h, d, c) {
    const k = w + '|' + h + '|' + d + '|' + c;
    if (boxCache[k]) return boxCache[k];
    c = Math.min(c, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01);
    const hx = w / 2, hy = h / 2, hz = d / 2, out = [];
    const face = pts => {
      const cx = pts.reduce((s, p) => s + p[0], 0), cy = pts.reduce((s, p) => s + p[1], 0), cz = pts.reduce((s, p) => s + p[2], 0);
      for (let i = 1; i < pts.length - 1; i++) {
        let a = pts[0], b = pts[i], q = pts[i + 1];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = q[0] - a[0], vy = q[1] - a[1], vz = q[2] - a[2];
        if ((uy * vz - uz * vy) * cx + (uz * vx - ux * vz) * cy + (ux * vy - uy * vx) * cz < 0) { const t = b; b = q; q = t; }
        out.push(a[0], a[1], a[2], b[0], b[1], b[2], q[0], q[1], q[2]);
      }
    };
    const X = (s, a, b) => [s * hx, a * (hy - c), b * (hz - c)], Y = (s, a, b) => [a * (hx - c), s * hy, b * (hz - c)], Z = (s, a, b) => [a * (hx - c), b * (hy - c), s * hz];
    for (const s of [-1, 1]) {
      face([X(s, -1, -1), X(s, 1, -1), X(s, 1, 1), X(s, -1, 1)]);
      face([Y(s, -1, -1), Y(s, 1, -1), Y(s, 1, 1), Y(s, -1, 1)]);
      face([Z(s, -1, -1), Z(s, 1, -1), Z(s, 1, 1), Z(s, -1, 1)]);
      for (const t of [-1, 1]) {
        face([X(s, t, -1), X(s, t, 1), Y(t, s, 1), Y(t, s, -1)]);
        face([X(s, -1, t), X(s, 1, t), Z(t, s, 1), Z(t, s, -1)]);
        face([Y(s, -1, t), Y(s, 1, t), Z(t, 1, s), Z(t, -1, s)]);
        for (const u of [-1, 1]) face([X(s, t, u), Y(t, s, u), Z(u, s, t)]);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
    return boxCache[k] = g;
  }
  const box = (w, h, d, c, pos, role, o, rot) => add(cboxGeo(w, h, d, c), mat(pos, rot), role, o);
  /* lathe: profile rows are [radius, y, role?]; a role holds until the next one given */
  function lathe(cx, cz, prof, segs, o) {
    o = o || {}; begin();
    prof = prof.reduce((out, p) => {                    // drop repeated points, keeping the role change
      const q = out[out.length - 1];
      if (q && Math.abs(q[0] - p[0]) < 1e-6 && Math.abs(q[1] - p[1]) < 1e-6) { if (p[2] != null) q[2] = p[2]; } else out.push(p.slice());
      return out;
    }, []);
    const n = prof.length, nr = [], ao = [];
    let y0 = Infinity, y1 = -Infinity;
    for (const p of prof) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let i = 0; i < n; i++) {
      const a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)];
      let dr = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dr, dy) || 1;
      nr.push([dy / l, -dr / l]);
      const bend = i > 0 && i < n - 1 ? (a[0] + b[0]) / 2 - prof[i][0] : 0;      // crease → darker, ridge → lighter
      ao.push(1 - 0.22 * clamp01(bend / 0.5) + 0.07 * clamp01(-bend / 0.5));
    }
    const span = Math.max(0.001, y1 - y0), tint = (o.shade || 1) * (0.97 + 0.06 * rnd()), ph = o.phase || 0, id = Math.floor(rnd() * 9999);
    const P = (i, j) => { const a = ph + j / segs * TAU; return V(cx + prof[i][0] * Math.cos(a), prof[i][1], cz + prof[i][0] * Math.sin(a)); };
    const Nv = (i, j) => { const a = ph + j / segs * TAU; return V(nr[i][0] * Math.cos(a), nr[i][1], nr[i][0] * Math.sin(a)); };
    const S = (i, j) => tint * ao[i] * (0.8 + 0.27 * (prof[i][1] - y0) / span) * (nr[i][1] > 0.55 ? 1.08 : 1) * ground(prof[i][1]) * (0.955 + 0.09 * h3(i, j % segs, id));
    let role = o.role != null ? o.role : M;
    for (let i = 0; i < n - 1; i++) {
      if (prof[i][2] != null) role = prof[i][2];
      for (let j = 0; j < segs; j++) {
        const rl = o.roleFn ? o.roleFn(i, j, role) : role;
        const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
        const na = Nv(i, j), nb = Nv(i + 1, j), nc = Nv(i + 1, j + 1), nd = Nv(i, j + 1);
        const sa = S(i, j), sb = S(i + 1, j), sc = S(i + 1, j + 1), sd = S(i, j + 1);
        tri(a, b, c, na, nb, nc, rl, sa, sb, sc, STONE[rl] && !o.plain ? -2 : 0);
        tri(a, c, d, na, nc, nd, rl, sa, sc, sd, STONE[rl] && !o.plain ? -2 : 0);
      }
    }
  }
  /* extruded outline with a bevel; pts are [u, y]; the solid runs from d = 0 to depth */
  function extrude(pts, holes, depth, bevel, m, role, o) {
    const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
    for (const h of holes || []) sh.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1]))));
    const g = new THREE.ExtrudeGeometry(sh, { depth: depth - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1, curveSegments: 4 });
    g.translate(0, 0, bevel);
    add(g, m, role, o);
    g.dispose();
  }
  const frame = (o, u, y, d) => new THREE.Matrix4().makeBasis(u, y, d).setPosition(o);
  const UP = V(0, 1, 0);
  /* a horizontal slab from an outline in plan: pts are [x, z] */
  const slab = (pts, y0, h, bevel, role, o) => extrude(pts.map(p => [p[0], -p[1]]), null, h, bevel, frame(V(0, y0, 0), V(1, 0, 0), V(0, 0, -1), UP), role, o);
  const ball = (r, pos, role, o, scl) => add(new THREE.IcosahedronGeometry(r, 1), mat(pos, null, scl), role, o);
  const gem = (r, pos, role, o, scl, rot) => add(new THREE.OctahedronGeometry(r, 0), mat(pos, rot, scl), role, o);
  const cone = (r, h, segs, pos, role, o, rot) => add(new THREE.ConeGeometry(r, h, segs), mat(pos, rot), role, o);
  const cyl = (r0, r1, h, segs, pos, role, o, rot) => add(new THREE.CylinderGeometry(r1, r0, h, segs), mat(pos, rot), role, Object.assign({ smooth: true }, o));
  const torus = (r, t, pos, role, o, rot) => add(new THREE.TorusGeometry(r, t, 6, 18), mat(pos, rot || [Math.PI / 2, 0, 0]), role, Object.assign({ smooth: true }, o));

  /* a wall-plane frame at (x, z) facing plan angle a: local axes are along the wall, up, outward */
  const face = (x, z, a, y) => frame(V(x, y || 0, z), V(Math.sin(a), 0, -Math.cos(a)), UP, V(Math.cos(a), 0, Math.sin(a)));
  const mv = (F, u, y, d) => F.clone().multiply(new THREE.Matrix4().makeTranslation(u, y, d));
  const lbox = (F, w, h, dp, c, u, y, d, role, o, rot) => add(cboxGeo(w, h, dp, c), F.clone().multiply(mat([u, y, d], rot)), role, o);
  const at = (F, u, y, d) => V(u, y, d).applyMatrix4(F).toArray();
  const archPts = (cu, w, y0, ys, ya) => {
    const pts = [[cu - w, y0], [cu + w, y0], [cu + w, ys]], k = (ya - ys) / (Math.sqrt(3) * w);
    for (let i = 1; i <= 4; i++) { const f = i / 4 * Math.PI / 3; pts.push([cu - w + 2 * w * Math.cos(f), ys + 2 * w * Math.sin(f) * k]); }
    for (let i = 3; i >= 0; i--) { const f = i / 4 * Math.PI / 3; pts.push([cu + w - 2 * w * Math.cos(f), ys + 2 * w * Math.sin(f) * k]); }
    return pts;
  };
  /* just the moulding round a pointed arch, open at the foot */
  const archBand = (cu, w, ya, t, y0, ys) => { const o = archPts(cu, w, y0, ys, ya), i = archPts(cu, w - t, y0, ys, ya - t * 1.55); return o.slice(1).concat([o[0], i[0]], i.slice(1).reverse()); };
  /* smooth turned member along p0→p1; prof rows are [t 0..1, radius] */
  function turned(p0, p1, prof, segs, role, o) {
    const dir = V(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]), len = dir.length(), P = [], N = [];
    const pt = (i, j) => { const a = j / segs * TAU; return [prof[i][1] * Math.cos(a), prof[i][0] * len, prof[i][1] * Math.sin(a)]; };
    const nm = (i, j) => { const a = j / segs * TAU, p = prof[Math.max(0, i - 1)], q = prof[Math.min(prof.length - 1, i + 1)], dy = (q[0] - p[0]) * len, dr = q[1] - p[1], l = Math.hypot(dy, dr) || 1; return [dy / l * Math.cos(a), -dr / l, dy / l * Math.sin(a)]; };
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < segs; j++) for (const c of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) { P.push(...pt(c[0], c[1])); N.push(...nm(c[0], c[1])); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    const m = new THREE.Matrix4().compose(V(p0[0], p0[1], p0[2]), new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize()), V(1, 1, 1));
    add(g, m, role, Object.assign({ smooth: true, plain: true }, o));
  }

  /* ---------- helpers for this model ---------- */
  const HP = Math.PI / 2, ID = new THREE.Matrix4(), F0 = face(0, 0, HP);           // F0: along +x, up, outward +z
  const put = (k, side, i, panel, src, ox, oz, ry, oy, td) => { const q = inst(k + side + i, panel, k, src, ox, oz, ry, oy); q.k = k; q.side = side; q.i = i; q.td = td == null ? HP - (ry || 0) : td; return q; };
  const atom = (k, side, i, panel, td) => { const q = piece(k + side + i, panel); q.k = k; q.side = side; q.i = i; q.td = td == null ? 0.9 : td; return q; };
  const bx = (F, w, h, d, u, y, z, role, o, rot) => add(new THREE.BoxGeometry(w, h, d), F.clone().multiply(mat([u, y, z], rot)), role, Object.assign({ plain: true }, o));
  const rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
  const semi = (r, y0, ys, n) => { const p = [[-r, y0], [r, y0]]; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; p.push([r * Math.cos(a), ys + r * Math.sin(a)]); } return p; };
  /* timber is always plain wood; the painter's coat is a separate thin sleeve on top of it (trade: paint) */
  const E = 0.08, coat = fn => tag('paint', fn);
  function timber(F, w, h, d, u, y, z, role, rot, o) { o = o || {}; bx(F, w, h, d, u, y, z, WD, null, rot); if (role != null) coat(() => bx(F, w + (o.flush ? 0 : E), h + E, d + E, u, y, z, role, null, rot)); }
  function beam(a, b, w, h, role, o) {
    const A0 = V(...a), B0 = V(...b), dz = B0.clone().sub(A0), L = dz.length(); dz.normalize();
    const u = V(0, 0, 0).crossVectors(Math.abs(dz.y) > 0.95 ? V(1, 0, 0) : UP, dz).normalize(), y = V(0, 0, 0).crossVectors(dz, u);
    add(new THREE.BoxGeometry(w, h, L), frame(A0.add(B0).multiplyScalar(0.5), u, y, dz), role, Object.assign({ plain: true, lo: 0.95 }, o));
  }
  function geoOf(P, N) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g; }
  function hexa(q, role, o, fn) {
    const v = q.map(p => { const a = V(...p); if (fn) fn(a); return a; }), c = v.reduce((s, p) => s.add(p), V(0, 0, 0)).multiplyScalar(1 / 8), out = [];
    for (const f of [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]) {
      const [a, b, d, e] = f.map(i => v[i]), n = V(0, 0, 0).crossVectors(b.clone().sub(a), d.clone().sub(a));
      const fl = n.dot(a.clone().add(d).multiplyScalar(0.5).sub(c)) < 0;
      for (const t of fl ? [a, d, b, a, e, d] : [a, b, d, a, d, e]) out.push(t.x, t.y, t.z);
    }
    add(geoOf(out), ID, role, o);
  }
  /* rectangular section swept along a path, upright; closed at both ends */
  function sweep(pts, w, h, role, o) {
    const n = pts.length, R = pts.map((p, i) => { const d = pts[Math.min(n - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]), s = V(-d.z, 0, d.x).normalize().multiplyScalar(w / 2); return [p.clone().add(s), p.clone().sub(s), p.clone().sub(s).setY(p.y + h), p.clone().add(s).setY(p.y + h)]; }), out = [];
    const quad = (a, b, c, d, dir) => { const m = V(0, 0, 0).crossVectors(b.clone().sub(a), c.clone().sub(a)); for (const t of m.dot(dir) < 0 ? [a, c, b, a, d, c] : [a, b, c, a, c, d]) out.push(t.x, t.y, t.z); };
    for (let i = 0; i + 1 < n; i++) for (let k = 0; k < 4; k++) { const k1 = (k + 1) % 4, mid = R[i][k].clone().add(R[i][k1]).sub(pts[i].clone().setY(pts[i].y + h / 2).multiplyScalar(2)); quad(R[i][k], R[i][k1], R[i + 1][k1], R[i + 1][k], mid); }
    quad(...R[0], pts[0].clone().sub(pts[1])); quad(...R[n - 1], pts[n - 1].clone().sub(pts[n - 2]));
    add(geoOf(out), ID, role, Object.assign({ plain: true, lo: 0.94, tint: 1 }, o));
  }
  /* ---------- helpers for a round building ----------
     A sector is 30° wide; sector 0 faces south (+z), 3 east, 6 north, 9 west. Everything is sculpted facing south and
     turned into place, so the twelve bays share one geometry. Columns stand on the sector edges, at 15° + 30° i. */
  const SEC = Math.PI / 6, HS = SEC / 2;
  const pf = (f, r, y) => face(r * Math.sin(f), r * Math.cos(f), HP - f, y);          // wall frame at angle f from south, radius r, facing out
  const pol = (r, f, y) => V(r * Math.sin(f), y, r * Math.cos(f));
  const sec = (k, i, panel, src, half) => { const q = put(k, '', i, panel, src, 0, 0, (i + (half ? 0.5 : 0)) * SEC, 0); q.i = i; return q; };
  const ring = (k, panel, src, half) => { for (let i = 0; i < 12; i++) sec(k, i, panel, typeof src === 'function' ? src(i) : src, half); };
  const nm = (n, fn) => { const w = TAG; TAG = n; fn(); TAG = w; };
  /* revolve an open outline [[r, y], …] through f0..f1: crisp along the outline, smooth round the axis */
  function turn(prof, f0, f1, n, role, o) {
    const P = [], N = [];
    for (let i = 0; i + 1 < prof.length; i++) { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], l = Math.hypot(r1 - r0, y1 - y0); if (l < 1e-6) continue; const nr = (y1 - y0) / l, ny = -(r1 - r0) / l;
      for (let j = 0; j < n; j++) { const a = f0 + (f1 - f0) * j / n, b = f0 + (f1 - f0) * (j + 1) / n, na = pol(nr, a, ny), nb = pol(nr, b, ny), A = pol(r0, a, y0), B = pol(r0, b, y0), C = pol(r1, b, y1), E = pol(r1, a, y1);
        for (const [p, m] of [[A, na], [B, nb], [C, nb], [A, na], [C, nb], [E, na]]) { P.push(p.x, p.y, p.z); N.push(m.x, m.y, m.z); } } }
    add(geoOf(P, N), ID, role, Object.assign({ smooth: true, plain: true }, o));
  }
  /* a curved beam or slab; ends closed unless told otherwise */
  function arcBox(r0, r1, y0, y1, f0, f1, n, role, o) {
    const P = [], N = [], q = (a, b, c, d, na, nb, nc, nd) => { for (const [p, m] of [[a, na], [b, nb], [c, nc], [a, na], [c, nc], [d, nd]]) { P.push(p.x, p.y, p.z); N.push(m.x, m.y, m.z); } };
    const dn = V(0, -1, 0);
    for (let j = 0; j < n; j++) { const a = f0 + (f1 - f0) * j / n, b = f0 + (f1 - f0) * (j + 1) / n, oa = pol(1, a, 0), ob = pol(1, b, 0), ia = pol(-1, a, 0), ib = pol(-1, b, 0);
      q(pol(r1, a, y0), pol(r1, b, y0), pol(r1, b, y1), pol(r1, a, y1), oa, ob, ob, oa); if (r0 > 0.01) q(pol(r0, a, y0), pol(r0, b, y0), pol(r0, b, y1), pol(r0, a, y1), ia, ib, ib, ia);
      q(pol(r0, a, y1), pol(r1, a, y1), pol(r1, b, y1), pol(r0, b, y1), UP, UP, UP, UP); q(pol(r0, a, y0), pol(r1, a, y0), pol(r1, b, y0), pol(r0, b, y0), dn, dn, dn, dn); }
    if (f1 - f0 < TAU - 0.01 && !(o && o.open)) for (const [f, s] of [[f0, -1], [f1, 1]]) { const m = V(Math.cos(f) * s, 0, -Math.sin(f) * s); q(pol(r0, f, y0), pol(r1, f, y0), pol(r1, f, y1), pol(r0, f, y1), m, m, m, m); }
    add(geoOf(P, N), ID, role, Object.assign({ smooth: true, plain: true, lo: 0.95 }, o));
  }
  const arcTimber = (r, w, y0, y1, a, n, role) => { arcBox(r - w / 2, r + w / 2, y0, y1, -a, a, n, WD); if (role != null) coat(() => arcBox(r - w / 2 - 0.04, r + w / 2 + 0.04, y0 - 0.04, y1 + 0.04, -a, a, n, role, { open: true })); };

  /* ---------- the floating ground ---------- */
  const isleR = t => 66 + 0.5 * Math.sin(4 * t + 0.6), NQ = 14;
  const wedge = (f, k) => { const pts = [[0, 0]]; for (let i = 0; i <= NQ; i++) { const t = i / NQ * HP; pts.push([f(t) * k * Math.cos(t), f(t) * k * Math.sin(t)]); } return pts; };
  const isle = [0, 1].map(q => proto('ground', () => {
    slab(wedge(isleR, 0.72), -7.4, 2.7, 0.6, RK, { tint: 0.72, lo: 0.7 });
    slab(wedge(isleR, 0.88), -5, 3.2, 0.5, SO, { tint: 0.86, lo: 0.74 });
    slab(wedge(isleR, 0.965), -2.2, 4, 0.4, SO, { tint: 0.98, lo: 0.8 });
    slab(wedge(isleR, 1), 1.4, 3.2, 0, GR, { tint: 0.96, lo: 0.82, hi: 1 });
    for (let k = 0; k < 9; k++) { const t = (k + rr(0.1, 0.9)) / 9 * HP, r = isleR(t) * rr(0.84, 0.93); box(rr(4.5, 7), rr(2.6, 4), rr(4, 6), 1, [r * Math.cos(t), rr(-4.4, -2.6), r * Math.sin(t)], RK, { tint: rr(0.84, 1.08), lo: 0.74 }, [rr(-0.15, 0.15), -t + HP + rr(-0.4, 0.4), rr(-0.15, 0.15)]); }
  }));
  for (let q = 0; q < 4; q++) put('isle', '', q, 'ground', isle[q % 2], 0, 0, q * HP, 0, HP / 2 - q * HP);

  /* ---------- measurements ---------- */
  const RT = [51.5, 45, 38.5], TY = [4.6, 7.7, 10.8, 13.9], YF = 14.5, PK = 1.16, RO = 20.4, RM = 15, RI3 = 10.3, RPL = 24;
  const PO = [8, 7, 6], RP = 49.5, RG = 58.2;                               // balustrade posts per sector, paving ring
  const pad = proto('ground', () => { turn([[0.01, 4.86], [RP + 0.4, 4.86]].reverse(), 0, HP, 9, SO, { tint: 1.12, lo: 1, hi: 1 }); turn([[RP + 0.4, 4.4], [RP + 0.4, 4.86]], 0, HP, 9, SO, { tint: 1 }); for (const r of [14, 27, 40]) turn([[r + 0.25, 4.89], [r - 0.25, 4.89]], 0, HP, 9, SO, { tint: 0.86, lo: 1, hi: 1 }); });
  for (let q = 0; q < 4; q++) put('pad', '', q, 'ground', pad, 0, 0, q * HP, 0, -q * HP + HP / 2);
  const pave = proto('ground', () => {
    nm('slab', () => arcBox(RP - 0.2, RG, 4.4, 4.92, -HS, HS, 5, PV, { tint: 0.98, lo: 0.98, hi: 1 }));
    nm('kerb', () => arcBox(RG - 0.1, RG + 0.9, 4.4, 5.12, -HS, HS, 5, B, { tint: 0.98, lo: 0.92 }));
    nm('line', () => { for (const r of [53.2, 55.9]) arcBox(r - 0.07, r + 0.07, 4.9, 4.95, -HS, HS, 5, RK, { tint: 1.12, lo: 1, hi: 1, open: true }); for (let i = 0; i < 6; i++) { const F = pf(-HS + SEC * (i + 0.5) / 6, 0); bx(F, 0.14, 0.05, 8.2, 0, 4.925, 54.4, RK, { tint: 1.12, lo: 1, hi: 1 }); } });
  });
  ring('pave', 'ground', pave);
  const path = proto('ground', () => { bx(F0, 9, 0.6, 6.9, 0, 4.7, 62.4, PV, { tint: 1.04, lo: 0.98 }); for (const s of [-1, 1]) bx(F0, 0.8, 0.8, 6.9, s * 4.8, 4.72, 62.4, B, { tint: 1 }); bx(F0, 3, 0.1, 6.9, 0, 5.02, 62.4, B, { tint: 1.02, lo: 1 }); for (let i = 0; i < 3; i++) bx(F0, 8.8, 0.06, 0.14, 0, 5.03, 60.6 + i * 2, RK, { tint: 1.1, lo: 1, hi: 1 }); });
  for (const i of [0, 6]) sec('path', i, 'ground', path);

  /* ---------- the marble terrace ---------- */
  const RC = [44.6, 38.1, RPL * PK - 0.2];
  for (let n = 0; n < 3; n++) {
    const y0 = TY[n], y1 = TY[n + 1], R = RT[n], inn = n < 2 ? RT[n + 1] - 0.9 : RPL * PK - 0.8;
    const core = proto('terrace', () => { turn([[RC[n], y0 + 0.2], [RC[n], y1 - 0.12], [0.01, y1 - 0.12]], -HP, HP, 14, SO, { tint: 1.14, lo: 0.86, hi: 1 }); for (const f of [0.33, 0.66]) turn([[RC[n] + 0.05, y0 + 3 * f - 0.08], [RC[n] + 0.05, y0 + 3 * f + 0.08]], -HP, HP, 14, SO, { tint: 0.8, lo: 1, hi: 1 }); });
    for (const i of [0, 1]) put('core' + (n + 1), '', i, 'terrace', core, 0, 0, i * Math.PI, 0);
    ring('tw' + (n + 1), 'terrace', proto('terrace', () => {
      nm('foot', () => turn([[R + 0.5, y0 + 0.1], [R + 0.5, y0 + 0.62], [R + 0.18, y0 + 0.8], [R - 0.2, y0 + 1.0]], -HS, HS, 6, B, { tint: 1.02, lo: 0.92, hi: 1.02 }));
      nm('waist', () => { turn([[R - 0.2, y0 + 1.0], [R - 0.2, y0 + 2.12]], -HS, HS, 6, M, { tint: 0.94, lo: 0.98, hi: 1 }); for (let i = 0; i < PO[n]; i++) bx(pf(-HS + SEC * (i + 0.5) / PO[n], R - 0.16), 0.5, 1.12, 0.2, 0, y0 + 1.56, 0, B, { tint: 1.03 }); });
      nm('lip', () => { turn([[R - 0.2, y0 + 2.12], [R + 0.15, y0 + 2.32], [R + 0.5, y0 + 2.5], [R + 0.5, y1], [R - 1.2, y1]], -HS, HS, 6, M, { tint: 1.03, lo: 0.94, hi: 1.02 }); });
      nm('spout', () => { for (let i = 0; i < PO[n]; i++) hexa([[-0.26, 2.3, 0.1], [0.26, 2.3, 0.1], [0.26, 2.95, 0.1], [-0.26, 2.95, 0.1], [-0.18, 2.42, 1.35], [0.18, 2.42, 1.35], [0.18, 2.8, 1.35], [-0.18, 2.8, 1.35]], M, { tint: 1.04, plain: true }, v => { v.y += y0; v.applyMatrix4(pf(-HS + SEC * i / PO[n], R + 0.3)); }); });
    }));
    ring('tf' + (n + 1), 'terrace', proto('terrace', () => {
      nm('slab', () => turn([[R - 1.1, y1 + 0.02], [inn, y1 + 0.02]], -HS, HS, 6, B, { tint: 0.86, lo: 1, hi: 1 }));
      nm('line', () => { const m = n < 2 ? 2 : 4, w = R - 1.1 - inn; for (let j = 1; j <= m; j++) { const r = inn + w * j / (m + 0.6); turn([[r + 0.07, y1 + 0.05], [r - 0.07, y1 + 0.05]], -HS, HS, 6, RK, { tint: 1.4, lo: 1, hi: 1 }); } for (let i = 0; i < 4; i++) { const F = pf(-HS + SEC * (i + 0.5) / 4, 0); bx(F, 0.13, 0.05, w, 0, y1 + 0.03, inn + w / 2, RK, { tint: 1.16, lo: 1, hi: 1 }); } });
    }));
  }

  /* ---------- stairs and balustrades ---------- */
  const PH = 1.75, post0 = (F, y, h) => { bx(F, 0.52, h || PH, 0.52, 0, y + (h || PH) / 2, 0, M, { tint: 1.02, lo: 0.94 }); add(new THREE.CylinderGeometry(0.24, 0.27, 0.62, 6), F.clone().multiply(mat([0, y + (h || PH) + 0.31, 0])), M, { plain: true, smooth: true, tint: 1.05 }); };
  const rails = (R, y, f0, f1, per, last) => {
    const r = R - 0.55, n = Math.max(1, Math.round((f1 - f0) / per));
    for (let i = 0; i < n + (last ? 1 : 0); i++) nm('post', () => post0(pf(f0 + (f1 - f0) * i / n, r), y));
    for (let i = 0; i < n; i++) nm('panel', () => { const a = f0 + (f1 - f0) * (i + 0.5) / n, F = pf(a, r * Math.cos((f1 - f0) / n / 2)), w = 2 * r * Math.sin((f1 - f0) / n / 2) - 0.45;
      bx(F, w, 0.78, 0.26, 0, y + 0.4, 0, M, { tint: 0.98, lo: 0.95 }); bx(F, w * 0.74, 0.4, 0.34, 0, y + 0.42, 0, B, { tint: 0.94 }); bx(F, w, 0.26, 0.4, 0, y + 1.32, 0, M, { tint: 1.04 }); for (const u of w > 2 ? [-0.25, 0.25] : [0]) bx(F, 0.42, 0.44, 0.24, u * w, y + 0.98, 0, M, { tint: 1 }); });
  };
  const RUN = 4.7, NST = 7, CW = 3.5, SX = 6.4, SW = 1.6;                  // stairs: half widths of the middle and side flights
  for (let n = 0; n < 3; n++) {
    const y0 = TY[n], y1 = TY[n + 1], R = RT[n], per = SEC / PO[n];
    const gap = w => Math.asin(w / (R - 0.55));
    const plain = proto('rail', () => rails(R, y1, -HS, HS, per)), open = w => proto('rail', () => { const g = gap(w); rails(R, y1, -HS, -g, per, true); rails(R, y1, g, HS, per); }), tri3 = open(SX + SW + 0.75), one = open(CW + 0.75);
    ring('rl' + (n + 1), 'rail', i => i % 6 === 0 ? tri3 : i % 3 === 0 ? one : plain);
    /* one straight flight whose head meets the round edge at offset x */
    const flight = (x, w, ramp) => proto('stair', () => {
      const ze = Math.sqrt(R * R - (Math.abs(x) + w) * (Math.abs(x) + w)) + 0.2, top = y1 + 0.03, g = y0 + 0.02, dy = (top - g) / NST, dz = RUN / NST, mid = ramp ? 1.25 : 0;
      nm('step', () => { for (let j = 0; j < NST; j++) { const h = top - dy * j - (j ? 0 : 0.0), z0 = ze - 0.6 + dz * j, z1 = ze - 0.6 + dz * (j + 1); for (const s of ramp ? [-1, 1] : [0]) { const ww = ramp ? w - mid : 2 * w, u = x + s * (mid + ww / 2); bx(F0, ww, h - g + 0.1, z1 - z0 + 0.01, u, (h + g - 0.1) / 2, (z0 + z1) / 2, j % 2 ? B : M, { tint: j % 2 ? 1.06 : 0.99, lo: 0.95, hi: 1.02 }); } } });
      const zA = ze - 0.6, zB = zA + RUN, slope = (yA, yB, t, u, role, o, e) => hexa([[u - t, g - 0.05, zA], [u + t, g - 0.05, zA], [u + t, yA, zA], [u - t, yA, zA], [u - t, g - 0.05, zB + (e || 0)], [u + t, g - 0.05, zB + (e || 0)], [u + t, yB, zB + (e || 0)], [u - t, yB, zB + (e || 0)]], role, Object.assign({ plain: true }, o));
      if (ramp) nm('ramp', () => { slope(top + 0.01, g + 0.3, mid, x, M, { tint: 1.06, lo: 0.95 }, 0.3); slope(top + 0.05, g + 0.34, mid - 0.35, x, B, { tint: 1.0, lo: 0.95 }, 0.2); });
      nm('cheek', () => { for (const s of [-1, 1]) { const u = x + s * (w + 0.22); slope(top + 0.12, g + 0.45, 0.24, u, B, { tint: 1.02, lo: 0.94 }, 0.35); } });
      nm('hand', () => { for (const s of [-1, 1]) { const u = x + s * (w + 0.22); post0(face(u, zB + 0.05, HP), g + 0.1, 1.5); post0(face(u, zA + 0.1, HP), top, 1.6); hexa([[u - 0.13, top + 0.1, zA + 0.3], [u + 0.13, top + 0.1, zA + 0.3], [u + 0.13, top + 1.3, zA + 0.3], [u - 0.13, top + 1.3, zA + 0.3], [u - 0.13, g + 0.4, zB - 0.1], [u + 0.13, g + 0.4, zB - 0.1], [u + 0.13, g + 1.45, zB - 0.1], [u - 0.13, g + 1.45, zB - 0.1]], M, { plain: true, tint: 1.0 }); } });
    });
    const mid = flight(0, CW, true), lf = flight(-SX, SW), rt = flight(SX, SW);
    for (const [S, i] of [['S', 0], ['E', 3], ['N', 6], ['W', 9]]) { put('st' + (n + 1), S, 0, 'stair', mid, 0, 0, i * SEC, 0); if (i % 6 === 0) { put('st' + (n + 1), S, 1, 'stair', lf, 0, 0, i * SEC, 0); put('st' + (n + 1), S, 2, 'stair', rt, 0, 0, i * SEC, 0); } }
  }

  /* ---------- hall floor and column bases ---------- */
  ring('pl', 'floor', proto('floor', () => {
    nm('kerb', () => turn([[RPL + 0.3, 13.8], [RPL + 0.3, 14.3], [RPL, YF], [RPL - 1.6, YF]], -HS, HS, 5, M, { tint: 1.02, lo: 0.94 }));
    nm('slab', () => { turn([[RPL - 1.6, YF], [19.4, YF]], -HS, HS, 4, PV, { tint: 0.94, lo: 1, hi: 1 }); turn([[19.4, YF], [6, YF]], -HS, HS, 4, RK, { tint: 0.62, lo: 1, hi: 1 }); for (const r of [9.4, 12.8, 17.7]) turn([[r + 0.07, YF + 0.03], [r - 0.07, YF + 0.03]], -HS, HS, 4, RK, { tint: 0.44, lo: 1, hi: 1 }); turn([[6, YF], [6, 13.8]], -HS, HS, 4, B, { tint: 0.8 }); });
  }));
  atom('plc', '', 0, 'floor', HP); turn([[6.05, 13.75], [6.05, YF + 0.01], [1.9, YF + 0.01]], 0, TAU, 24, RK, { tint: 0.72, lo: 0.98 }); turn([[1.9, YF + 0.01], [1.9, YF + 0.12], [0.01, YF + 0.12]], 0, TAU, 18, B, { tint: 0.9 });
  const hstep = proto('floor', () => { bx(F0, 10.4, 0.3, 1.5, 0, 14.05, 24.8, B, { tint: 1.02 }); for (const s of [-1, 1]) bx(F0, 0.5, 0.75, 1.9, s * 5.3, 14.2, 24.8, M, { tint: 1.03 }); });
  for (const i of [0, 6]) sec('hs', i, 'floor', hstep);
  const baseOf = (r, s) => proto('floor', () => { const F = pf(0, r); add(new THREE.BoxGeometry(2.3 * s, 0.24, 2.3 * s), F.clone().multiply(mat([0, YF + 0.08, 0])), B, { plain: true, tint: 1 }); lathe(0, r, [[1.12 * s, YF + 0.18, M], [1.12 * s, YF + 0.42], [0.92 * s, YF + 0.72], [0, YF + 0.73]], 10, { role: M, plain: true }); });
  ring('bo', 'ring1', baseOf(RO, 1), true); ring('bm', 'ring2', baseOf(RM, 1), true);
  { const b = baseOf(RI3, 1.3); for (let i = 0; i < 4; i++) sec('bi', i * 3 + 1, 'ring3', b, true); }

  /* ---------- roof surface: one rule for the three cones, shallow at the eave and steeper towards the middle ---------- */
  const TH = 0.42, NT = 8;
  const roofOf = o => { o.D = o.re - o.ri; const N = 60, tab = [0], m = o.m = d => o.m0 + (o.m1 - o.m0) * sstep(o.d0, o.d1, d); for (let i = 1; i <= N; i++) tab.push(tab[i - 1] + m((i - 0.5) / N * o.D) * o.D / N);
    o.y = d => { const f = clamp01(d / o.D) * N, i = Math.min(N - 1, Math.floor(f)); return o.ye + tab[i] + (tab[i + 1] - tab[i]) * (f - i); }; o.at = (d, f) => pol(o.re - d, f, o.y(d)); o.nr = (d, f) => pol(m(d), f, 1).normalize(); return o; };
  const RF = [null, roofOf({ re: 27.4, ri: 15.8, ye: 26, m0: 0.4, m1: 0.52, d0: 2.5, d1: 9, N: 11, rw: RO, WP: 24.3, s: 0.92, cl: 3 }), roofOf({ re: 21.8, ri: 11.1, ye: 36, m0: 0.4, m1: 0.54, d0: 2.5, d1: 9, N: 9, rw: RM, WP: 34.85, s: 0.78, cl: 2 }), roofOf({ re: 16.8, ri: 1.5, ye: 45.6, m0: 0.42, m1: 1.0, d0: 1.5, d1: 11, N: 7, rw: RI3, WP: 44.45, s: 0.78, cl: 1 })];
  const LOW = [0, 4, 4, 3];                                                 // tile rows in the first course of each roof
  function tiles(R, j0, j1) {
    const st = SEC / R.N, dn = V(0, -1, 0), low = v => v.clone().setY(v.y - TH), dd = j => R.D * j / NT;
    nm(j0 ? 'bed' : 'bed', () => { begin();
      for (let i = 0; i < R.N; i++) { const a0 = -HS + i * st, a1 = a0 + st, k = 0.92 + 0.05 * h3(i, j0, 7);
        for (let j = j0; j < j1; j++) { const d0 = dd(j), d1 = dd(j + 1), a = R.at(d0, a0), b = R.at(d0, a1), c = R.at(d1, a1), d = R.at(d1, a0), n0 = R.nr(d0, a0), n1 = R.nr(d0, a1), n2 = R.nr(d1, a1), n3 = R.nr(d1, a0), s0 = k * 0.8, s1 = k * 0.94;
          tri(a, b, c, n0, n1, n2, TL, s0, s0, s1, 0); tri(a, c, d, n0, n2, n3, TL, s0, s1, s1, 0);
          if (i === 0) { const n = V(-Math.cos(a0), 0, Math.sin(a0)); tri(a, d, low(d), n, n, n, TL, 0.8, 0.8, 0.7, 0); tri(a, low(d), low(a), n, n, n, TL, 0.8, 0.7, 0.7, 0); }
          if (i === R.N - 1) { const n = V(Math.cos(a1), 0, -Math.sin(a1)); tri(b, c, low(c), n, n, n, TL, 0.8, 0.8, 0.7, 0); tri(b, low(c), low(b), n, n, n, TL, 0.8, 0.7, 0.7, 0); } }
        const d1 = dd(j1), n = pol(-1, a0 + st / 2, 0), p = R.at(d1, a0), q = R.at(d1, a1); tri(p, q, low(q), n, n, n, TL, 0.8, 0.8, 0.7, 0); tri(p, low(q), low(p), n, n, n, TL, 0.8, 0.7, 0.7, 0);
        if (!j0) { const m = pol(1, a0 + st / 2, 0), u = R.at(0, a0), w = R.at(0, a1); tri(u, w, low(w), m, m, m, RD, 1.02, 1.02, 0.86, 0); tri(u, low(w), low(u), m, m, m, RD, 1.02, 0.86, 0.86, 0); } } });
    nm('under', () => { begin(); for (let i = 0; i < 3; i++) { const a0 = -HS + i * SEC / 3, a1 = a0 + SEC / 3; for (let j = j0; j < j1; j++) { const a = low(R.at(dd(j), a0)), b = low(R.at(dd(j), a1)), c = low(R.at(dd(j + 1), a1)), d = low(R.at(dd(j + 1), a0)); tri(a, b, c, dn, dn, dn, BR, 1.05, 1.05, 0.9, 0); tri(a, c, d, dn, dn, dn, BR, 1.05, 0.9, 0.9, 0); } } });
    nm('rib', () => { for (let i = 0; i < R.N; i++) { const f = -HS + (i + 0.5) * st, al = V(Math.cos(f), 0, -Math.sin(f)), out = pol(1, f, 0), k = 1.06 + 0.07 * h3(i, 3, 3); begin();
      const rg = d => { const c = R.at(d, f), n = R.nr(d, f), r = Math.max(0.1, 0.37 * Math.pow((R.re - d) / R.re, 0.8)); if (!d) c.addScaledVector(out, 0.16); return [0, 1, 2, 3].map(q => { const g = Math.PI * q / 3, v = al.clone().multiplyScalar(Math.cos(g)).addScaledVector(n, Math.sin(g)); return [c.clone().addScaledVector(v, r), v]; }); };
      let A0 = rg(dd(j0)); for (let j = j0 + 1; j <= j1; j++) { const B0 = rg(dd(j)), kk = k * (j % 2 ? 1 : 0.95); for (let q = 0; q < 3; q++) { const [a1, n1] = A0[q], [a2, n2] = A0[q + 1], [b1, m1] = B0[q], [b2, m2] = B0[q + 1]; tri(a1, a2, b2, n1, n2, m2, TL, kk * 0.94, kk * 0.94, kk * 1.03, 0); tri(a1, b2, b1, n1, m2, m1, TL, kk * 0.94, kk * 1.03, kk * 1.03, 0); } A0 = B0; } } });
    if (!j0) nm('cap', () => { for (let i = 0; i < R.N; i++) { const f = -HS + (i + 0.5) * st, al = V(Math.cos(f), 0, -Math.sin(f)), out = pol(1, f, 0), c = R.at(0, f).addScaledVector(out, 0.17); begin(); const r = 0.42, pts = Array.from({ length: 7 }, (_, q) => { const g = Math.PI * q / 3; return c.clone().addScaledVector(al, r * Math.cos(g)).add(V(0, r * Math.sin(g), 0)); }); for (let q = 0; q < 6; q++) tri(c, pts[q], pts[q + 1], out, out, out, RD, 1.3, 1.12, 1.12, 0); } });
  }

  /* ---------- timber frame ---------- */
  const red = (r, y0, y1, bands) => coat(() => { const rg = (ra, a, b, role) => add(new THREE.CylinderGeometry(ra * 0.985, ra, b - a, 12, 1, true), mat([0, (a + b) / 2, bands.r]), role, { smooth: true, plain: true, tint: 1 }); nm('body', () => rg(r + 0.05, y0 + 0.02, y1, RE)); nm('band', () => { for (const [a, b, role] of bands.l) rg(r + 0.09, a, b, role); }); });
  const column = (panel, R, r, y0, y1, l) => proto(panel, () => { cyl(r, r * 0.95, y1 - y0, 12, [0, (y0 + y1) / 2, R], WD, { plain: true, tint: 1 }); red(r, y0, y1, { r: R, l }); });
  ring('co', 'ring1', column('ring1', RO, 0.72, YF + 0.7, 24, [[20.5, 21.6, GN], [20.3, 20.5, A], [21.6, 21.8, A]]), true);
  ring('cm', 'ring2', column('ring2', RM, 0.78, YF + 0.7, 34.5, [[31.6, 32.9, BL], [31.4, 31.6, A]]), true);
  { const c = column('ring3', RI3, 1.0, YF + 0.7, 44.1, [[16, 16.3, A], [17.2, 17.4, A], [23, 23.2, A], [24.4, 24.7, A]]), sp = proto('ring3', () => tag('beam', () => { cyl(0.6, 0.57, 9.8, 10, [0, 39.2, RI3], WD, { plain: true, tint: 1 }); red(0.6, 34.4, 44.1, { r: RI3, l: [[41.8, 42.6, GN]] }); }));      // short posts riding on the inner ring beam
    for (let i = 0; i < 12; i++) if (i % 3 === 1) sec('ci', i, 'ring3', c, true); else sec('cs', i, 'ring3', sp, true); }
  const bandArc = (r, w, y0, y1, f, a, role) => arcBox(r - w / 2, r + w / 2, y0, y1, f - a, f + a, 1, role, { tint: 1 });
  /* a curved lintel over one bay: plain colour fields and straight gold and white lines, no figures */
  const lintel = (R, w, y0, y1, n) => { arcTimber(R, w, y0, y1, HS, 4, n % 2 ? GN : BL); coat(() => { const y = y0 - 0.05, z = y1 + 0.05, W = w + 0.14; bandArc(R, W, y, z, 0, HS * 0.36, n % 2 ? BL : GN); for (const s of [-1, 1]) { bandArc(R, W + 0.03, y, z, s * HS * 0.4, HS * 0.04, A); bandArc(R, W, y, z, s * HS * 0.55, HS * 0.035, WH); bandArc(R, W, y, z, s * HS * 0.72, HS * 0.05, VM); bandArc(R, W + 0.03, y, z, s * HS * 0.8, HS * 0.025, A); } nm('dot', () => { for (const u of [-0.2, 0, 0.2]) add(new THREE.OctahedronGeometry(0.2, 0), pf(u * HS, R + W / 2 + 0.02, (y0 + y1) / 2), A, { plain: true }); }); }); };
  const plate = (R, w, y0, y1) => { arcBox(R - w / 2, R + w / 2, y0, y1, -HS, HS, 4, WD); coat(() => { arcBox(R - w / 2 - 0.04, R + w / 2 + 0.04, y0 - 0.03, y1 + 0.02, -HS, HS, 4, TE, { open: true }); nm('line', () => arcBox(R + w / 2, R + w / 2 + 0.09, y0 + 0.1, y1 - 0.1, -HS, HS, 4, A, { open: true })); }); };
  ring('be1', 'ring1', proto('ring1', () => tag('beam', () => { nm('low', () => { arcTimber(RO, 0.6, 20.6, 21.5, HS, 4, GN); coat(() => { for (const s of [-1, 1]) bandArc(RO, 0.74, 20.55, 21.55, s * HS * 0.5, HS * 0.03, A); }); }); nm('pad', () => arcTimber(RO, 0.3, 21.5, 22.3, HS, 4, RE)); nm('lin', () => lintel(RO, 0.95, 22.3, 23.8, 0)); nm('plate', () => plate(RO, 1.7, 23.85, 24.3)); })));
  ring('be2', 'ring2', proto('ring2', () => tag('beam', () => { nm('lin', () => lintel(RM, 0.9, 33.1, 34.4, 1)); nm('plate', () => plate(RM, 1.5, 34.45, 34.85)); })));
  ring('be3', 'ring3', proto('ring3', () => tag('beam', () => { nm('lin', () => lintel(RI3, 0.85, 42.8, 44, 0)); nm('plate', () => plate(RI3, 1.4, 44.05, 44.45)); })));
  { const q3 = proto('ring3', () => tag('beam', () => { arcBox(RI3 - 0.6, RI3 + 0.6, 32.9, 34.4, -HP / 2, HP / 2, 12, WD); coat(() => { arcBox(RI3 - 0.64, RI3 + 0.64, 32.86, 34.44, -HP / 2, HP / 2, 12, GN, { open: true }); }); })); for (let i = 0; i < 4; i++) sec('bq', i * 3, 'ring3', q3); }
  ring('tr1', 'ring1', proto('ring1', () => tag('beam', () => timber(pf(0, 0), 0.7, 1.1, RO - RM, 0, 23.1, (RO + RM) / 2, GN))), true);
  ring('tr2', 'ring2', proto('ring2', () => tag('beam', () => timber(pf(0, 0), 0.6, 1.0, RM - RI3, 0, 33.75, (RM + RI3) / 2, GN))), true);

  /* ---------- bracket clusters: our own reduction, a bearing block and three stepped tiers of crossing arms ---------- */
  const TI = 0.8, OUTS = [0.85, 1.65, 2.4];
  function cluster(F) {
    nm('b0', () => timber(F, 1, 0.52, 1, 0, 0.26, 0, BL));
    for (let i = 0; i < 3; i++) nm('b' + (i ? i : 0), () => {
      const y = 0.74 + TI * i, d = OUTS[i] + 0.55; timber(F, 0.38, 0.46, d + 0.8, 0, y, (d - 0.8) / 2, i % 2 ? BL : GN); coat(() => bx(F, 0.48, 0.52, 0.16, 0, y, d, A));
      timber(F, i % 2 ? 2.5 : 1.9, 0.4, 0.34, 0, y + 0.02, 0, i % 2 ? GN : BL);
      if (i) timber(F, i === 1 ? 1.8 : 2.2, 0.4, 0.34, 0, y + 0.02, OUTS[i - 1], i % 2 ? GN : BL);
      if (i) for (const s of [-1, 1]) timber(F, 0.4, 0.4, 0.44, s * 0.75, y + 0.42, OUTS[i - 1], GN);
    });
  }
  const lit = src => { src.r.forEach((r, i) => { if (r === GN || r === TE || r === BL || r === WH || r === VM || r === A) src.s[i] *= 1.34; }); return src; };   // the bracket band sits in the shade of the eave, so its paint is mixed lighter
  const scl = (F, y, s) => F.clone().multiply(new THREE.Matrix4().compose(V(0, y, 0), new THREE.Quaternion(), V(s, s, s)));
  for (const n of [1, 2, 3]) { const R = RF[n], p = 'roof' + n;
    ring('bk' + n, p, lit(proto(p, () => tag('bracket', () => { const m = R.cl; for (let i = 1; i <= m; i++) cluster(scl(pf(-HS + SEC * i / (m + 1), R.rw), R.WP, R.s)); }))));
    ring('bb' + n, p, lit(proto(p, () => tag('bracket', () => nm('board', () => { const y1 = R.y(R.re - R.rw) - TH - 0.04; arcBox(R.rw - 0.12, R.rw + 0.12, R.WP, y1, -HS, HS, 5, WD); coat(() => arcBox(R.rw - 0.16, R.rw + 0.16, R.WP, y1, -HS, HS, 5, RE, { open: true })); })))));
    ring('bc' + n, p, lit(proto(p, () => tag('bracket', () => cluster(scl(pf(0, R.rw), R.WP, R.s * 1.04))))), true); }

  /* ---------- rafters ---------- */
  function chord(R, f, d0, d1, gap) { const P = k => R.at(d0 + (d1 - d0) * k, f), p = P(0), q = P(1); let sink = 0; for (let i = 0; i <= 8; i++) sink = Math.max(sink, p.y + (q.y - p.y) * i / 8 - P(i / 8).y); p.y -= gap + TH + sink; q.y -= gap + TH + sink; return [p, q]; }
  function rod(p, q, r, role, tip) { const d = q.clone().sub(p), L = d.length(), m = new THREE.Matrix4().compose(p.clone().add(q).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), V(1, 1, 1));
    add(new THREE.CylinderGeometry(r, r, L, 5, 1, true), m, WD, { plain: true, smooth: true, lo: 0.95 }); add(new THREE.CircleGeometry(r, 5, HP).rotateX(HP), m.clone().multiply(new THREE.Matrix4().makeTranslation(0, -L / 2, 0)), WD, { tint: 1.05 });
    coat(() => { add(new THREE.CylinderGeometry(r + 0.04, r + 0.04, L + 0.04, 5, 1, true), m, role, { plain: true, smooth: true, lo: 0.95 }); add(new THREE.CircleGeometry(r + 0.045, 5, HP).rotateX(HP), m.clone().multiply(new THREE.Matrix4().makeTranslation(0, -L / 2 - 0.03, 0)), tip, { tint: 1.05, lo: 1, hi: 1 }); }); }
  function spar(p, q, w, h, role, tip) { const a = p.toArray(), b = q.toArray(), d = q.clone().sub(p).normalize(); beam(a, b, w, h, WD); coat(() => { beam(a, b, w + E, h + E, role); beam(p.clone().addScaledVector(d, -0.12).toArray(), p.clone().addScaledVector(d, 0.1).toArray(), w + E, h + E, tip); }); }
  for (const n of [1, 2, 3]) { const R = RF[n], ov = R.re - R.rw, p = 'roof' + n;
    ring('ra' + n, p, proto(p, () => tag('rafter', () => {
      for (let i = 0; i < R.N; i++) { const f = -HS + (i + 0.5) * SEC / R.N; nm('fly', () => { const [a, b] = chord(R, f, 0.25, 3, 0.2); spar(a, b, 0.36, 0.36, GN, A); }); nm('round', () => { const [a, b] = chord(R, f, 1.6, ov + 0.9, 0.62); rod(a, b, 0.25, TE, BL); }); }
      nm('batten', () => { for (const [d, g] of [[0.55, 0.42], [2, 0.52]]) { const y = R.y(d) - TH - g - 0.12; arcBox(R.re - d - 0.1, R.re - d + 0.1, y, y + 0.2, -HS, HS, 5, WD, { open: true }); coat(() => arcBox(R.re - d - 0.14, R.re - d + 0.14, y - 0.03, y + 0.23, -HS, HS, 5, RE, { open: true })); } });
      nm('up', () => { const m = n === 3 ? 2 : 3; for (let i = 0; i < m; i++) { const f = -HS + (i + 0.5) * SEC / m, [a, b] = chord(R, f, ov + 0.7, R.D - (n === 3 ? 0.2 : 0.1), 0.3); beam(a.toArray(), b.toArray(), 0.44, 0.44, WD); } });
      if (n === 3) nm('up', () => { for (const r of [4.6]) { const y = R.y(R.re - r) - TH - 1.5; arcBox(r - 0.3, r + 0.3, y, y + 0.6, -HS, HS, 3, WD, { open: true }); } });
    })));
    const o = OUTS[2] * R.s, [a, b] = chord(R, 0, 1.6, ov + 0.9, 0.62), yo = a.y + (b.y - a.y) * ((ov - o - 1.6) / (ov - 0.7)) - 0.55;
    ring('pu' + n, p, proto(p, () => tag('rafter', () => { arcTimber(R.rw + o, 0.5, yo - 0.3, yo + 0.3, HS, 4, GN); arcTimber(R.rw + o, 0.34, yo - 0.75, yo - 0.3, HS, 4, BL); })));
  }
  /* the middle of the top roof: two crossed beams and the king post that carries the finial */
  atom('kp', '', 0, 'crown', HP); tag('rafter', () => { nm('cross', () => { for (const s of [0, 1]) bx(pf(s ? HP : 0, 0), 0.9, 1.1 - s * 0.06, 2 * RI3 + 0.4, 0, 45 - s * 0.03, 0, WD, { tint: 0.98 }); }); nm('king', () => { const y = RF[3].y(RF[3].D) - 0.2; cyl(0.85, 0.75, y - 45, 10, [0, (y + 45) / 2, 0], WD, { plain: true }); }); });

  /* ---------- glazed tiles ---------- */
  for (const n of [1, 2, 3]) { const R = RF[n], p = 'roof' + n;
    ring('tl' + n, p, proto(p, () => tag('tile', () => tiles(R, 0, LOW[n])))); ring('tu' + n, p, proto(p, () => tag('tile', () => tiles(R, LOW[n], NT))));
    if (n < 3) ring('rg' + n, p, proto(p, () => tag('tile', () => { const y = R.y(R.D) - 0.35, r = R.ri + 0.25; nm('ridge', () => turn([[r + 0.5, y], [r + 0.5, y + 0.45], [r + 0.2, y + 0.6], [r + 0.2, y + 1], [r + 0.42, y + 1.15], [r + 0.42, y + 1.4], [r - 0.6, y + 1.4], [r - 0.6, y]], -HS, HS, 5, RD, { tint: 1.04, lo: 0.9 })); }))); }

  /* ---------- doors, lattice windows, bands between the roofs ---------- */
  const ZB = RO * Math.cos(HS), bay = kind => proto('ring1', () => tag('fit', () => {
    const h = RO * Math.sin(HS) - 0.62, y0 = YF, yT = 20.65, n = 4, F = pf(0, ZB), lw = 2 * h / n, sill = kind === 'win' ? 16.7 : 15;
    nm('frame', () => { timber(F, 2 * h + 0.3, 0.45, 0.7, 0, y0 + 0.22, 0, RE, null, { flush: true }); timber(F, 2 * h + 0.3, 0.4, 0.6, 0, yT - 0.2, 0, RE, null, { flush: true }); for (let i = 0; i <= n; i++) if (kind !== 'open' || i !== 2) timber(F, 0.3, yT - y0 - 0.8, 0.5, -h + lw * i, (y0 + yT) / 2, 0, RE); });
    if (kind === 'win') nm('dado', () => { bx(F, 2 * h, sill - y0 - 0.45, 0.42, 0, (sill + y0 + 0.45) / 2, 0, TL, { tint: 1.1, lo: 0.95 }); bx(F, 2 * h + 0.1, 0.22, 0.6, 0, sill, 0, B, { tint: 1.02 }); });
    const leaf = G => { const w = lw - 0.34, ys = kind === 'win' ? sill + 0.1 : y0 + 0.5, yp = kind === 'win' ? ys + 0.2 : 16.9, yt = yT - 0.45;
      if (kind !== 'win') { timber(G, w, yp - ys, 0.2, 0, (ys + yp) / 2, 0, RE); coat(() => { for (const y of [ys + 0.3, yp - 0.3]) bx(G, w * 0.76, 0.12, 0.3, 0, y, 0, A); for (const s of [-1, 1]) bx(G, 0.12, yp - ys - 0.6, 0.3, s * w * 0.35, (ys + yp) / 2, 0, A); }); }
      bx(G, w, yt - yp, 0.08, 0, (yp + yt) / 2, 0, PN, { glow: 0.8, tint: 1, lo: 0.9 });
      for (const y of [yp + 0.08, yt - 0.08]) timber(G, w, 0.2, 0.26, 0, y, 0, RE); for (const s of [-1, 1]) timber(G, 0.18, yt - yp, 0.26, s * (w / 2 - 0.09), (yp + yt) / 2, 0, RE);
      for (let k = 1; k < 4; k++) bx(G, 0.1, yt - yp - 0.2, 0.18, -w / 2 + w * k / 4, (yp + yt) / 2, 0, RE, { tint: 1.06 }); const m = 5; for (let k = 1; k <= m; k++) bx(G, w - 0.2, 0.1, 0.16, 0, yp + (yt - yp) * k / (m + 1), 0, RE, { tint: 1.06 }); };
    for (let i = 0; i < n; i++) nm(kind === 'win' ? 'sash' : 'leaf', () => { const u = -h + lw * (i + 0.5); if (kind === 'open' && (i === 1 || i === 2)) { const s = i === 1 ? -1 : 1; leaf(F.clone().multiply(mat([s * (lw - 0.1), 0, -lw / 2 - 0.05], [0, HP * 0.94 * s, 0]))); } else leaf(mv(F, u, 0, 0)); });
  }));
  { const O = bay('open'), DR = bay('door'), W = bay('win'); ring('dr', 'ring1', i => i === 0 ? O : i === 1 || i === 11 || i % 3 === 0 ? DR : W); }
  const DOOR = i => i === 1 || i === 11 || i % 3 === 0;
  for (const q of pieces) if (q.k === 'dr' && DOOR(q.i)) { q.halos = [{ x: 0, y: 18.4, z: ZB + 1.6, s: q.i ? 11 : 16, o: q.i ? 0.2 : 0.32 }]; if (!q.i) q.lamp = { x: 0, y: 18.6, z: ZB + 3.6 }; }
  for (const [n, r, y0, y1] of [[2, RM + 0.1, RF[1].y(RF[1].D) + 0.6, 33.15], [3, RI3 + 0.1, RF[2].y(RF[2].D) + 0.6, 42.85]]) ring('bt' + n, 'ring' + n, proto('ring' + n, () => tag('fit', () => nm('band', () => { const h = r * Math.sin(HS) - 0.5, F = pf(0, r * Math.cos(HS)), m = 3;
    timber(F, 2 * h, y1 - y0, 0.2, 0, (y0 + y1) / 2, 0, RE); for (let i = 0; i < m; i++) { const u = -h + 2 * h * (i + 0.5) / m, w = 2 * h / m - 0.35; bx(F, w, 0.62, 0.32, u, y1 - 0.52, 0, PN, { glow: 0.7, tint: 0.95 }); for (const v of [-0.25, 0, 0.25]) timber(F, 0.09, 0.62, 0.4, u + v * w, y1 - 0.52, 0, GN); coat(() => bx(F, w + 0.2, 0.1, 0.42, u, y1 - 0.9, 0, A)); } }))));

  /* ---------- gilded finial, blank name board ---------- */
  { const y = RF[3].y(RF[3].D) - 0.25; tag('paint', () => {
    atom('fn', '', 0, 'crown', HP); lathe(0, 0, [[2.35, y - 0.35, RD], [2.35, y + 0.2], [1.95, y + 0.45, A], [2.1, y + 0.8], [1.75, y + 1.2], [1.35, y + 1.5], [1.5, y + 1.75], [0, y + 1.76]], 16, { role: A, plain: true });
    atom('fn', '', 1, 'crown', HP); lathe(0, 0, [[1.1, y + 1.7, A], [0.95, y + 2.2], [1.45, y + 2.6], [1.95, y + 3.3], [2.0, y + 3.9], [1.6, y + 4.7], [0.95, y + 5.2], [0, y + 5.25]], 16, { role: A, plain: true });
    atom('fn', '', 2, 'crown', HP); lathe(0, 0, [[0.95, y + 5.15, A], [0.62, y + 5.5], [0.8, y + 5.9], [0.72, y + 6.4], [0.3, y + 7.1], [0.02, y + 7.6]], 12, { role: A, plain: true }); });
    cur.halos.push({ x: 0, y: y + 4, z: 0, s: 12, o: 0.16 }); }
  atom('pq', '', 0, 'crown', HP); tag('paint', () => {                      // deliberately blank
    const F = frame(V(0, 42.9, 14.5), V(1, 0, 0), V(0, Math.cos(0.2), Math.sin(0.2)), V(0, -Math.sin(0.2), Math.cos(0.2)));
    nm('field', () => bx(F, 2.6, 4, 0.3, 0, 0, 0, BL, { tint: 0.72, lo: 1 })); nm('rim', () => { for (const s of [-1, 1]) { bx(F, 0.5, 4.9, 0.5, s * 1.5, 0, 0.02, A); bx(F, 3.5, 0.5, 0.48, 0, s * 2.2, 0.02, A); } });
    nm('rod', () => { for (const s of [-1, 1]) beam([s * 1, 43.5, 10.6], [s * 1, 44.6, 14.7], 0.24, 0.3, D); }); });

  /* ---------- planting ---------- */
  const cyp = proto('garden', () => tag('site', () => { turned([0, 0, 0], [0, 2.2, 0], [[0, 0.45], [1, 0.3]], 6, BK, { tint: 1 }); for (const [y, r, h, k] of [[1.4, 1.9, 4.6, 0.94], [3.8, 1.55, 4.2, 1], [6.2, 1.1, 3.8, 1.07]]) add(new THREE.ConeGeometry(r, h, 8), mat([0, y + h / 2, 0], [0, y, 0]), LF, { plain: true, lo: 0.74, hi: 1.12, tint: k }); }));
  const shrub = proto('garden', () => tag('site', () => { for (const [x, z, r] of [[0, 0, 1.15], [1.6, 0.5, 0.85], [-1.4, 0.5, 0.95]]) ball(r, [x, r * 0.5, z], LF, { lo: 0.72, hi: 1.12, tint: rr(1.04, 1.16) }, [1, 0.78, 1]); }));
  [[30, 1], [44, 0.82], [60, 0.95], [118, 0.9], [135, 1.05], [151, 0.8], [206, 1], [226, 0.85], [241, 0.95], [298, 0.85], [314, 1.05], [331, 0.9]].forEach(([a, h], i) => { const f = a * Math.PI / 180, r = 62.6; put('cy', '', i, 'garden', cyp, r * Math.sin(f), r * Math.cos(f), 0.7 * i, 4.4, HP - f); });
  [[22, 63], [52, 63.4], [127, 63], [159, 62.6], [216, 63.2], [250, 62.8], [306, 63.3], [340, 62.8]].forEach(([a, r], i) => { const f = a * Math.PI / 180; put('sh', '', i, 'garden', shrub, r * Math.sin(f), r * Math.cos(f), f, 4.5, HP - f); });

  /* ---------- from elements to pieces ----------
     Every atom above carries k (kind), side and i; every primitive in it carries its trade and a tag. A piece id is a pure
     function of those and the level, so the three levels share one geometry and differ only in where they are cut. */
  const L = level, pick = (a, b, c) => [a, b, c][L];
  const c8 = i => i % 3 === 0 ? 'c' + i / 3 : 'd' + (i / 3 | 0);          // a cardinal bay alone, the two between them together
  const q4 = i => 'q' + ((i + 1) % 12 / 3 | 0), o4 = i => 'o' + (i / 3 | 0), h2 = i => 'h' + (i / 6 | 0), p6 = i => 'p' + ((i + 1) % 12 / 2 | 0), one = () => '';
  function pieceId(q, b) {
    const { k, side: S, i } = q, n = +k.slice(-1), u = b.tag, by = (a, c, d) => pick(a, c, d)(i);
    if (b.t === 'paint') {
      if (k === 'fn') return 'fn' + pick('', i ? 1 : 0, i); if (k === 'pq') return k;
      if (/^(co|be1|tr1|bo)$/.test(k)) return pick('pa' + h2(i), 'pc' + h2(i), 'pc' + o4(i));
      if (k === 'dr') return pick('pa' + h2(i), 'pd' + q4(i), 'pd' + c8(i));
      if (/^(cm|be2|bt2|tr2|bq)$/.test(k)) return pick('pm', 'p2', 'p2' + h2(k === 'bq' ? i + (i % 6 ? 0 : 0) : i));
      if (/^(ci|cs|be3|bt3)$/.test(k)) return pick('pm', 'p3', 'p3' + h2(i));
      if (/^b[kbc]/.test(k)) return 'pe' + n + pick('', h2(i), 'b' + h2(i));
      return 'pe' + n + pick('', h2(i), 'r' + h2(i));                     // rafters and purlins
    }
    switch (k) {
      case 'isle': return k + pick(i >> 1, i, i); case 'pad': return k + pick('', i >> 1, i); case 'pave': return k + by(o4, o4, c8); case 'path': return k + pick('', i, i);
      case 'core1': case 'core2': case 'core3': return k;
      case 'tw1': return 't1' + pick(q4(i), 'w' + c8(i), 'w' + c8(i)); case 'tf1': return pick('t1' + q4(i), 'tf1' + o4(i), 'tf1' + o4(i));
      case 'tw2': return 't2' + pick(o4(i), 'w' + q4(i), 'w' + q4(i)); case 'tf2': return pick('t2' + o4(i), 't2w' + q4(i), 'tf2' + h2(i));
      case 'tw3': return 't3' + pick(h2(i), 'w' + o4(i), 'w' + q4(i)); case 'tf3': return pick('t3' + h2(i), 'tf3' + h2(i), 'tf3' + o4(i));
      case 'rl1': return k + by(q4, q4, c8); case 'rl2': return k + by(h2, q4, q4); case 'rl3': return k + by(h2, h2, q4);
      case 'st1': case 'st2': case 'st3': return 'st' + S + pick('', n > 1 ? 2 : 1, S === 'E' || S === 'W' ? (n > 1 ? 2 : 1) : n + (i ? 's' : 'm'));
      case 'pl': return 'pl' + by(h2, o4, o4); case 'plc': return k; case 'hs': return k + pick('', i, i);
      case 'bo': return k + by(o4, o4, p6); case 'bm': return pick('bm', 'bm' + h2(i), 'bm' + o4(i)); case 'bi': return pick('bm', k, 'bi' + h2(i));
      case 'co': return k + by(o4, p6, x => x); case 'cm': return k + by(h2, o4, p6); case 'ci': return k + pick(h2(i), i, i);
      case 'cs': return pick('bq', 'cs' + h2(i), 'cs' + h2(i)); case 'bq': return pick('bq', 'bq' + h2(i), k + i); case 'tr2': return pick('bq', 'tr2', 'tr2' + h2(i));
      case 'be1': return k + pick(q4(i), q4(i), (u === 'plate' ? 'p' + h2(i) : u === 'lin' ? 'l' + c8(i) : 'k' + q4(i))); case 'tr1': return pick('tr1', 'tr1' + h2(i), 'tr1' + o4(i));
      case 'be2': return k + by(h2, q4, q4); case 'be3': return k + by(one, h2, q4);
      case 'bk1': return 'bk1' + pick(q4(i), q4(i), (u === 'b2' ? 't' : 'l') + q4(i)); case 'bb1': return pick('bk1' + q4(i), 'bb1' + h2(i), 'bb1' + o4(i)); case 'bc1': return pick('bc1', 'bc1' + o4(i), k + p6(i));
      case 'bk2': return 'bk2' + by(h2, q4, q4); case 'bb2': return pick('bk2' + h2(i), 'bk2' + q4(i), 'bb2' + h2(i)); case 'bc2': return pick('bk2' + h2(i), 'bc2' + h2(i), 'bc2' + o4(i));
      case 'bk3': return 'bk3' + by(one, h2, q4); case 'bb3': return pick('bk3', 'bk3' + h2(i), 'bb3'); case 'bc3': return pick('bk3', 'bc3', 'bc3' + h2(i));
      case 'pu1': return k + by(one, h2, o4); case 'pu2': return k + by(one, one, h2); case 'pu3': return k;
      case 'ra1': return k + by(q4, q4, c8); case 'ra2': return k + by(h2, q4, q4); case 'ra3': return k + pick(h2(i), h2(i), u === 'up' ? 'u' + h2(i) : q4(i));
      case 'kp': return k;
      case 'tl1': return k + by(q4, q4, c8); case 'tu1': return k + by(h2, o4, o4); case 'rg1': return pick('tu1' + h2(i), k, 'rg1' + h2(i));
      case 'tl2': return k + by(q4, q4, c8); case 'tu2': return k + by(one, h2, o4); case 'rg2': return pick('tu2', k, 'rg2' + h2(i));
      case 'tl3': return k + by(h2, q4, q4); case 'tu3': return k + by(one, h2, h2);
      case 'dr': return k + pick(q4(i), c8(i), i); case 'bt2': return pick('bt', 'bt2' + h2(i), 'bt2' + o4(i)); case 'bt3': return pick('bt', k, 'bt3' + h2(i));
      case 'cy': return 'cy' + pick(i / 6 | 0, i / 6 | 0, i / 3 | 0); case 'sh': return pick('cy' + (i >> 2), 'sh', 'sh' + (i >> 2));
    }
    return k + S + i;
  }
  const srcs = new Map();
  for (const q of pieces) { const o = q.src || q; if (!srcs.has(o)) srcs.set(o, srcs.size); }
  /* the hall is drawn at its own scale and then enlarged as a whole about its floor, so every joint stays closed */
  const big = q => /^(floor|ring|roof|crown)/.test(q.panel);
  for (const o of srcs.keys()) if (big(o)) for (let i = 0; i < o.p.length; i += 3) { o.p[i] *= PK; o.p[i + 1] = YF + (o.p[i + 1] - YF) * PK; o.p[i + 2] *= PK; }
  for (const q of pieces) if (big(q)) { const f = h => Object.assign({}, h, { x: h.x * PK, y: YF + (h.y - YF) * PK, z: h.z * PK }, h.s ? { s: h.s * PK } : null); q.halos = q.halos.map(f); if (q.lamp) q.lamp = f(q.lamp); }
  for (const o of srcs.keys()) o.b = o.b.map((b, i) => {
    const r = { s: b.s, e: i + 1 < o.b.length ? o.b[i + 1].s : o.s.length, t: b.t, w: b.w, tag: b.tag, y: 1e9 };
    for (let j = r.s; j < r.e; j++) r.y = Math.min(r.y, o.p[j * 3 + 1]);
    return r;
  }).filter(b => b.e > b.s);
  if (hook) return hook({ pieces, srcs: [...srcs.keys()] });      // 장인: the finished elements, before they are baked (master_core.js)
  const xf = q => new THREE.Matrix4().makeRotationY(q.ry).setPosition(q.ox, q.oy, q.oz);
  const groups = new Map();
  for (const q of pieces) {
    const o = q.src || q; q.gs = [];
    o.b.forEach((b, bi) => {
      const st = STAGE_T[b.t], id = st + '/' + pieceId(q, b);
      let g = groups.get(id);
      if (!g) groups.set(id, g = { id, t: b.t, st, panel: q.panel, td: q.td, mem: new Map(), lo: 1e9 });
      if (!g.mem.has(q)) { g.mem.set(q, []); q.gs.push(g); }
      g.mem.get(q).push(bi); g.lo = Math.min(g.lo, b.y + q.oy);
    });
  }
  /* equal arcs must list their members alike wherever they start: go round from just after the widest gap */
  const turnOf = q => ((q.ry / TAU) % 1 + 1) % 1;
  for (const g of groups.values()) {
    const m = [...g.mem.keys()]; if (m.length < 2 || m.some(q => Math.abs(q.ox) + Math.abs(q.oz) > 0.01)) continue;
    const A = [...new Set(m.map(q => Math.round(turnOf(q) * 24) % 24))].sort((a, b) => a - b); let best = 0, gap = -1; A.forEach((a, i) => { const w = (a - A[(i + A.length - 1) % A.length] + 24) % 24 || 24; if (w > gap) { gap = w; best = a; } });
    const key = q => (Math.round(turnOf(q) * 24) - best + 48) % 24;
    g.mem = new Map([...g.mem].sort(([p], [q]) => key(p) - key(q) || srcs.get(p.src || p) - srcs.get(q.src || q)));
    const mid = A.map(a => (a - best + 24) % 24).sort((a, b) => a - b); g.td = HP - (best + mid[mid.length - 1] / 2) / 24 * TAU;
  }
  /* bake: groups made of the same elements in the same relative placement share one geometry and one key */
  const cache = new Map(), out = [];
  let tris = 0;
  for (const g of groups.values()) {
    const first = g.mem.keys().next().value, inv = xf(first).invert(), many = g.mem.size > 1, rel = [];
    for (const [q, list] of g.mem) { const m = inv.clone().multiply(xf(q)); rel.push([q.src || q, list, m, srcs.get(q.src || q) + '|' + list.join() + '|' + m.elements.map(e => Math.round(e * 100) || 0).join()]); }
    const sig = rel.map(r => r[3]).join('/');
    let c = cache.get(sig);
    if (!c) {
      let n = 0; for (const [o, list] of rel) for (const i of list) n += o.b[i].e - o.b[i].s;
      const P3 = new Float32Array(n * 3), N3 = new Float32Array(n * 3), G1 = new Float32Array(n), op = many ? new Float32Array(n * 3) : null, on = many ? new Float32Array(n * 3) : null, role = new Uint8Array(n), shade = new Float32Array(n), v = new THREE.Vector3();
      let j = 0;
      for (const [o, list, m] of rel) for (const i of list) for (let k = o.b[i].s; k < o.b[i].e; k++, j++) {
        v.set(o.p[k * 3], o.p[k * 3 + 1], o.p[k * 3 + 2]); if (many) { v.toArray(op, j * 3); v.applyMatrix4(m); } v.toArray(P3, j * 3);
        v.set(o.n[k * 3], o.n[k * 3 + 1], o.n[k * 3 + 2]); if (many) { v.toArray(on, j * 3); v.transformDirection(m); } v.toArray(N3, j * 3);
        G1[j] = o.g[k]; role[j] = o.r[k]; shade[j] = o.s[k];
      }
      const geo = new THREE.BufferGeometry(), A1 = (k, a, s) => geo.setAttribute(k, new THREE.BufferAttribute(a, s));
      A1('position', P3, 3); A1('normal', N3, 3); A1('color', new Float32Array(n * 3), 3); A1('glow', G1, 1);
      if (many) { A1('op', op, 3); A1('on', on, 3); }                    // stone joints keep following each block's own coordinates
      geo.computeBoundingBox(); geo.computeBoundingSphere();
      cache.set(sig, c = { geo, role, shade, key: g.id });
    }
    const p = g.piece = { part: g.id, key: c.key, panel: g.panel, loc: g.panel, trade: g.t, geo: c.geo, role: c.role, shade: c.shade, baked: many, halos: [], lamp: null, ox: first.ox, oy: first.oy, oz: first.oz, ry: first.ry, td: g.td, stage: g.st, low: g.lo };
    p.top = p.geo.boundingBox.max.y + p.oy; p.tris = p.role.length / 3; tris += p.tris; p.n0 = out.length;
    out.push(p);
  }
  for (const q of pieces) {                                              // glows ride on the glass when it is its own piece
    if (!q.halos.length && !q.lamp) continue;
    const p = (q.gs.find(g => g.t === 'fit') || q.gs[0]).piece;
    for (const h of q.halos) { const w = V(h.x, h.y, h.z).applyMatrix4(xf(p).invert()); p.halos.push({ x: w.x, y: w.y, z: w.z, s: h.s, o: h.o }); }
    if (q.lamp && !p.lamp) p.lamp = q.lamp;
  }
  out.sort((p, q) => p.stage - q.stage || p.low - q.low || p.n0 - q.n0); // inside a stage: lowest first
  out.forEach((p, i) => { p.id = i; });
  out.tris = tris;
  return out;
}

return { id: 'beijing_temple', displayName: DISPLAY.name, COMB: /서까래|부연/,      // stages whose slots are combs of thin rafters: the outline goes round each comb, not round every rafter
  SHEER: /^단청/,
  NEAR: [3, 9, 9, 33],                  // stages first..last frame only the hall: from this height up, this far out
  displayLines: DISPLAY.lines, MODEL_H, COLOR_KEYS, ROLE_KEYS, PALETTES, ORDERS, STAGE_T, TRADE_NAME, PANEL_NAME, COUNTS: [[108, 187, 305], [108, 187, 305]],
  lede: '푸른 지붕 세 겹을 얹은 둥근 전각.<br>주춧돌부터 금빛 보주까지 올려 보세요.', view: 1.98, head: 14, trim: 4, soloNight: 1.45,
  world: { ground: 4.9, drop: 4.67, fp: [68, 68, 2], hole: [57.5, 57.5, 2], low: [3.2, 1.25], grass: ['grass'] }, build };
})();

/* =========================================================
   Fifth landmark (internal id: london_bridge), a self-contained module.
   Needs only the global THREE (r128). Exposes LONDON_BRIDGE (see uk_notes.md).
   A stylised Victorian bascule bridge: two stone-clad steel towers on river piers, a pair of opening leaves (shown shut),
   two high-level footways and side spans hung from curved lattice chains. Sculpted from general knowledge of the bridge and
   of Victorian bridge building; simplification, colours and piece cutting are our own. No arms, lettering, flags or people.
   x: along the bridge, west bank (−) → east bank (+); y: up; z: across it, upstream (−) → downstream (+).
   1 unit ≈ 1.2 m in height; along the bridge the opening span is about 0.7 and the side spans about 0.4 of true length,
   so that the towers stay large on screen. The sculpting kit and the baker are frozen copies of the fourth landmark's.
   ========================================================= */
const LONDON_BRIDGE = (() => {
/* ===== DISPLAY NAME: the only place it is written. e.g. '런던의 쌍둥이 탑 도개교' / ['런던의 쌍둥이', '탑 도개교'] ===== */
const DISPLAY = { name: '타워 브리지', lines: ['타워', '브리지'] };
/* ================================================================================================================ */
const MODEL_H = 63;
const COLOR_KEYS = ['main', 'blue', 'slate', 'accent'];
const ROLE_KEYS = ['main', 'base', 'dark', 'accent', 'slate', 'steel', 'blue', 'azure', 'white', 'pane', 'water', 'foam', 'grass', 'leaf', 'bark', 'soil', 'rock', 'pave', 'road'];
const PALETTES = [
  { id:'day', main:'#e4d6b6', base:'#96908a', dark:'#2f2e34', accent:'#f0b428', slate:'#3f5272', steel:'#7f868c', blue:'#1f5cb4', azure:'#3c9ed6', white:'#f4ecd8', pane:'#2c5596', water:'#1f98b4', foam:'#8adbe4', grass:'#62b030', leaf:'#22763c', bark:'#7a4426', soil:'#7a5230', rock:'#8d7e68', pave:'#c4b596', road:'#5c5a5c', glow:'#ff9420',
    sun:'#ffe9c4', sunI:1.22, sky:'#bcd8ff', ground:'#8a6240', hemiI:0.42, rim:'#ffd9a0', rimI:0.28, glowK:0.18, lamp:0.25, exposure:1 },
  { id:'dusk', main:'#e8d0a8', base:'#9f8f84', dark:'#38272c', accent:'#ffc43a', slate:'#434f6c', steel:'#8a8280', blue:'#2a55aa', azure:'#4a94bc', white:'#f8e6c8', pane:'#ff9c2a', water:'#2a8aa0', foam:'#f0c49c', grass:'#78b034', leaf:'#437a30', bark:'#7c3c28', soil:'#74482e', rock:'#8e6c62', pave:'#c8ad8c', road:'#61545a', glow:'#ff8c28',
    sun:'#ffd8ac', sunI:1.28, sky:'#e2c6b8', ground:'#8a5a40', hemiI:0.46, rim:'#ffa262', rimI:0.36, glowK:0.65, lamp:1, exposure:1 },
  { id:'night', main:'#b0a68f', base:'#77746e', dark:'#24211f', accent:'#ffca42', slate:'#3b475e', steel:'#6e7376', blue:'#2a549c', azure:'#3f82a6', white:'#cdc4b2', pane:'#ffac3c', water:'#123f52', foam:'#4a7480', grass:'#40682f', leaf:'#2a5a30', bark:'#5f3a28', soil:'#4e3c2c', rock:'#6d675d', pave:'#958a72', road:'#4a484a', glow:'#ffa030',
    sun:'#e0e4ea', sunI:0.8, sky:'#99a2b4', ground:'#7a6048', hemiI:0.55, rim:'#a9bbdc', rimI:0.26, glowK:1.2, lamp:2, exposure:1 }
];
const STAGES = [
  { name: '강바닥과 케이슨',       cap: '강바닥에 바닥 없는 철제 상자를 내려 박고 속을 콘크리트로 채워 교각이 설 자리를 만듭니다.' },
  { name: '교각 석조',             cap: '상자 위에 화강석을 쌓아 물살을 가르는 뾰족한 교각 두 개와 강가의 교대를 올립니다.' },
  { name: '탑 철골',               cap: '교각 위에 강철 기둥 네 개씩을 세우고 층마다 보와 가새로 묶어 탑의 뼈대를 만듭니다.' },
  { name: '탑 석재 외장',          cap: '철골 둘레에 화강석과 밝은 석회석을 입히고 뾰족한 창을 끼웁니다.' },
  { name: '상부 보행교',           cap: '두 탑의 높은 층에서 격자 보를 내밀어 가운데에서 맞잇습니다.' },
  { name: '측경간 체인과 행어',    cap: '탑에서 강가의 작은 탑까지 휘어진 격자 체인을 걸고 가는 행어를 늘어뜨립니다.' },
  { name: '상판과 도개 장치',        cap: '행어 끝에 보를 매달아 길바닥을 깔고, 교각 속 빈방에는 회전축과 평형추를 놓습니다.' },
  { name: '다리 날개',             cap: '회전축에 물려 들어 올릴 수 있는 다리 날개 두 장을 강 한가운데에서 맞댑니다.' },
  { name: '탑 지붕과 첨탑',        cap: '가파른 슬레이트 지붕을 덮고 모서리마다 돌 첨탑을 세웁니다.' },
  { name: '난간과 가로등',         cap: '다리 양쪽에 난간을 두르고 가로등을 세웁니다.' },
  { name: '도장과 마무리',         cap: '드러난 강철에 푸른색과 흰색을 칠해 녹을 막고 강가에 나무를 심습니다.' }
];
const ORDERS = [{ stages: STAGES }, { stages: STAGES }];                  // the game plays order 1; order 0 is the same thing so that nothing can ask for a missing one
const STAGE_T = { ground: 0, pier: 1, frame: 2, clad: 3, glass: 3, walk: 4, chain: 5, side: 6, leaf: 7, roof: 8, rail: 9, paint: 10, site: 10 };
const TRADE_NAME = { ground: '', pier: '돌', frame: '철골', clad: '돌', glass: '창', walk: '', chain: '', side: '', leaf: '', roof: '', rail: '', paint: '도장', site: '' };
const PANEL_NAME = { bed: '강바닥', bank: '강가', pier: '교각', abut: '교대', tower: '탑', gate: '작은 탑', walkway: '보행교', chain: '체인', deck: '상판', leaf: '다리 날개', roof: '지붕', rail: '난간', lamp: '가로등', garden: '나무' };
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
const sstep = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function h3(x, y, z) {                                // cheap integer hash → 0..1
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0;
  n = Math.imul(n ^ (n >>> 13), 1103515245);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
function build(level, order, hook) {
  const [M, B, D, A, SG, SL, BL, AZ, WH, PN, WA, FO, GR, LF, BK, SO, RK, PV, RO] = ROLE_KEYS.map((k, i) => i);
  const STONE = { [M]: 1, [B]: 1 };                          // roles that get stone courses in the shader
  const TAU = Math.PI * 2;
  let seed = 20270105;
  const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rr = (a, b) => a + (b - a) * rnd();
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  /* ---------- a tiny sculpting kit ---------- */
  const pieces = [];
  let cur = null;
  const piece = (part, panel, key) => { cur = { part, panel, key: key || part, p: [], n: [], r: [], s: [], g: [], b: [], halos: [], lamp: null, ox: 0, oy: 0, oz: 0, ry: 0, td: 0.9 }; pieces.push(cur); return cur; };
  /* a prototype is sculpted once around its own origin; every repeat shares that geometry */
  const protos = [];
  const proto = (panel, fn) => { cur = { panel, p: [], n: [], r: [], s: [], g: [], b: [], halos: [] }; protos.push(cur); fn(); return cur; };
  const inst = (part, panel, key, src, ox, oz, ry, oy) => { const q = { part, panel, key, src, halos: src.halos, lamp: null, ox, oy: oy || 0, oz, ry: ry || 0, td: 0.9 }; pieces.push(q); return q; };
  /* every element carries the trade that puts it up on site */
  let T = null, TW = null, TAG = '';
  const tag = (t, fn) => { const was = T, ww = TW; if (t === 'paint') TW = T; T = t; fn(); T = was; TW = ww; };
  const DEF = { bed: 'ground', bank: 'ground', pier: 'pier', abut: 'pier', tower: 'frame', gate: 'clad', walkway: 'walk', chain: 'chain', deck: 'side', leaf: 'leaf', roof: 'roof', rail: 'rail', lamp: 'rail', garden: 'site' };
  const begin = () => cur.b.push({ s: cur.s.length, t: T || DEF[cur.panel], w: TW, tag: TAG });
  const ground = y => 0.8 + 0.2 * sstep(-3, 16, y);
  const fnv = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  /* one triangle; winding is fixed against the supplied normals so nothing ends up inside out */
  function tri(a, b, c, na, nb, nc, role, sa, sb, sc, glow) {
    e1.subVectors(b, a); e2.subVectors(c, a); fnv.crossVectors(e1, e2);
    if (fnv.lengthSq() < 1e-10) return;
    fnv.normalize();
    if (na) { if (fnv.x * (na.x + nb.x + nc.x) + fnv.y * (na.y + nb.y + nc.y) + fnv.z * (na.z + nb.z + nc.z) < 0) { let t = b; b = c; c = t; t = nb; nb = nc; nc = t; t = sb; sb = sc; sc = t; } }
    else na = nb = nc = fnv;
    cur.p.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    cur.n.push(na.x, na.y, na.z, nb.x, nb.y, nb.z, nc.x, nc.y, nc.z);
    cur.r.push(role, role, role); cur.s.push(sa, sb, sc); cur.g.push(glow, glow, glow);
  }
  const mat = (pos, rot, scl) => {
    const m = new THREE.Matrix4(), q = new THREE.Quaternion();
    if (rot) q.setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2], 'YXZ'));
    const s = scl == null ? V(1, 1, 1) : typeof scl === 'number' ? V(scl, scl, scl) : V(scl[0], scl[1], scl[2]);
    return m.compose(V(pos[0], pos[1], pos[2]), q, s);
  };
  /* add any three.js geometry: bakes a bottom-to-top gradient, lighter tops, darker undersides,
     a per-element tint (hand-painted blocks) and a darker band near the ground */
  function add(geo, m, role, o) {
    o = o || {}; begin();
    const src = geo.index ? geo.toNonIndexed() : geo, P = src.attributes.position, Nn = o.smooth ? src.attributes.normal : null;
    const n = P.count, pts = new Array(n), nrm = Nn ? new Array(n) : null, nm = Nn ? new THREE.Matrix3().getNormalMatrix(m) : null;
    let y0 = Infinity, y1 = -Infinity;
    for (let i = 0; i < n; i++) {
      const v = pts[i] = V(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(m);
      if (v.y < y0) y0 = v.y; if (v.y > y1) y1 = v.y;
      if (Nn) nrm[i] = V(Nn.getX(i), Nn.getY(i), Nn.getZ(i)).applyMatrix3(nm).normalize();
    }
    const span = Math.max(0.001, y1 - y0), glow = o.glow || (STONE[role] && !o.plain && span > 2.2 ? -1 : 0);
    const tint = (o.shade || 1) * (o.tint != null ? o.tint : 0.955 + 0.09 * rnd());
    const lo = o.lo != null ? o.lo : span < 3 ? 0.93 : 0.8, hi = o.hi != null ? o.hi : 1.06;
    const sh = (v, ny) => glow >= 1 ? (o.shade || 1) * (0.92 + 0.16 * (v.y - y0) / span)
      : tint * (lo + (hi - lo) * (v.y - y0) / span) * (ny > 0.55 ? 1.09 : ny < -0.55 ? 0.72 : 1) * ground(v.y);
    for (let i = 0; i < n; i += 3) {
      const a = pts[i], b = pts[i + 1], c = pts[i + 2];
      if (Nn) tri(a, b, c, nrm[i], nrm[i + 1], nrm[i + 2], role, sh(a, nrm[i].y), sh(b, nrm[i + 1].y), sh(c, nrm[i + 2].y), glow);
      else {
        e1.subVectors(b, a); e2.subVectors(c, a); const ny = e1.z * e2.x - e1.x * e2.z, l = Math.hypot(e1.y * e2.z - e1.z * e2.y, ny, e1.x * e2.y - e1.y * e2.x) || 1;
        tri(a, b, c, null, null, null, role, sh(a, ny / l), sh(b, ny / l), sh(c, ny / l), glow);
      }
    }
  }
  /* chamfered box: 6 faces, 12 edge bevels, 8 corner facets */
  const boxCache = {};
  function cboxGeo(w, h, d, c) {
    const k = w + '|' + h + '|' + d + '|' + c;
    if (boxCache[k]) return boxCache[k];
    c = Math.min(c, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01);
    const hx = w / 2, hy = h / 2, hz = d / 2, out = [];
    const face = pts => {
      const cx = pts.reduce((s, p) => s + p[0], 0), cy = pts.reduce((s, p) => s + p[1], 0), cz = pts.reduce((s, p) => s + p[2], 0);
      for (let i = 1; i < pts.length - 1; i++) {
        let a = pts[0], b = pts[i], q = pts[i + 1];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = q[0] - a[0], vy = q[1] - a[1], vz = q[2] - a[2];
        if ((uy * vz - uz * vy) * cx + (uz * vx - ux * vz) * cy + (ux * vy - uy * vx) * cz < 0) { const t = b; b = q; q = t; }
        out.push(a[0], a[1], a[2], b[0], b[1], b[2], q[0], q[1], q[2]);
      }
    };
    const X = (s, a, b) => [s * hx, a * (hy - c), b * (hz - c)], Y = (s, a, b) => [a * (hx - c), s * hy, b * (hz - c)], Z = (s, a, b) => [a * (hx - c), b * (hy - c), s * hz];
    for (const s of [-1, 1]) {
      face([X(s, -1, -1), X(s, 1, -1), X(s, 1, 1), X(s, -1, 1)]);
      face([Y(s, -1, -1), Y(s, 1, -1), Y(s, 1, 1), Y(s, -1, 1)]);
      face([Z(s, -1, -1), Z(s, 1, -1), Z(s, 1, 1), Z(s, -1, 1)]);
      for (const t of [-1, 1]) {
        face([X(s, t, -1), X(s, t, 1), Y(t, s, 1), Y(t, s, -1)]);
        face([X(s, -1, t), X(s, 1, t), Z(t, s, 1), Z(t, s, -1)]);
        face([Y(s, -1, t), Y(s, 1, t), Z(t, 1, s), Z(t, -1, s)]);
        for (const u of [-1, 1]) face([X(s, t, u), Y(t, s, u), Z(u, s, t)]);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
    return boxCache[k] = g;
  }
  const box = (w, h, d, c, pos, role, o, rot) => add(cboxGeo(w, h, d, c), mat(pos, rot), role, o);
  /* lathe: profile rows are [radius, y, role?]; a role holds until the next one given */
  function lathe(cx, cz, prof, segs, o) {
    o = o || {}; begin();
    prof = prof.reduce((out, p) => {                    // drop repeated points, keeping the role change
      const q = out[out.length - 1];
      if (q && Math.abs(q[0] - p[0]) < 1e-6 && Math.abs(q[1] - p[1]) < 1e-6) { if (p[2] != null) q[2] = p[2]; } else out.push(p.slice());
      return out;
    }, []);
    const n = prof.length, nr = [], ao = [];
    let y0 = Infinity, y1 = -Infinity;
    for (const p of prof) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let i = 0; i < n; i++) {
      const a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)];
      let dr = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dr, dy) || 1;
      nr.push([dy / l, -dr / l]);
      const bend = i > 0 && i < n - 1 ? (a[0] + b[0]) / 2 - prof[i][0] : 0;      // crease → darker, ridge → lighter
      ao.push(1 - 0.22 * clamp01(bend / 0.5) + 0.07 * clamp01(-bend / 0.5));
    }
    const span = Math.max(0.001, y1 - y0), tint = (o.shade || 1) * (0.97 + 0.06 * rnd()), ph = o.phase || 0, id = Math.floor(rnd() * 9999);
    const P = (i, j) => { const a = ph + j / segs * TAU; return V(cx + prof[i][0] * Math.cos(a), prof[i][1], cz + prof[i][0] * Math.sin(a)); };
    const Nv = (i, j) => { const a = ph + j / segs * TAU; return V(nr[i][0] * Math.cos(a), nr[i][1], nr[i][0] * Math.sin(a)); };
    const S = (i, j) => tint * ao[i] * (0.8 + 0.27 * (prof[i][1] - y0) / span) * (nr[i][1] > 0.55 ? 1.08 : 1) * ground(prof[i][1]) * (0.955 + 0.09 * h3(i, j % segs, id));
    let role = o.role != null ? o.role : M;
    for (let i = 0; i < n - 1; i++) {
      if (prof[i][2] != null) role = prof[i][2];
      for (let j = 0; j < segs; j++) {
        const rl = o.roleFn ? o.roleFn(i, j, role) : role;
        const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
        const na = Nv(i, j), nb = Nv(i + 1, j), nc = Nv(i + 1, j + 1), nd = Nv(i, j + 1);
        const sa = S(i, j), sb = S(i + 1, j), sc = S(i + 1, j + 1), sd = S(i, j + 1);
        tri(a, b, c, na, nb, nc, rl, sa, sb, sc, STONE[rl] && !o.plain ? -2 : 0);
        tri(a, c, d, na, nc, nd, rl, sa, sc, sd, STONE[rl] && !o.plain ? -2 : 0);
      }
    }
  }
  /* extruded outline with a bevel; pts are [u, y]; the solid runs from d = 0 to depth */
  function extrude(pts, holes, depth, bevel, m, role, o) {
    const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
    for (const h of holes || []) sh.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1]))));
    const g = new THREE.ExtrudeGeometry(sh, { depth: depth - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1, curveSegments: 4 });
    g.translate(0, 0, bevel);
    add(g, m, role, o);
    g.dispose();
  }
  const frame = (o, u, y, d) => new THREE.Matrix4().makeBasis(u, y, d).setPosition(o);
  const UP = V(0, 1, 0);
  /* a horizontal slab from an outline in plan: pts are [x, z] */
  const slab = (pts, y0, h, bevel, role, o) => extrude(pts.map(p => [p[0], -p[1]]), null, h, bevel, frame(V(0, y0, 0), V(1, 0, 0), V(0, 0, -1), UP), role, o);
  const ball = (r, pos, role, o, scl) => add(new THREE.IcosahedronGeometry(r, 1), mat(pos, null, scl), role, o);
  const gem = (r, pos, role, o, scl, rot) => add(new THREE.OctahedronGeometry(r, 0), mat(pos, rot, scl), role, o);
  const cone = (r, h, segs, pos, role, o, rot) => add(new THREE.ConeGeometry(r, h, segs), mat(pos, rot), role, o);
  const cyl = (r0, r1, h, segs, pos, role, o, rot) => add(new THREE.CylinderGeometry(r1, r0, h, segs), mat(pos, rot), role, Object.assign({ smooth: true }, o));
  const torus = (r, t, pos, role, o, rot) => add(new THREE.TorusGeometry(r, t, 6, 18), mat(pos, rot || [Math.PI / 2, 0, 0]), role, Object.assign({ smooth: true }, o));

  /* a wall-plane frame at (x, z) facing plan angle a: local axes are along the wall, up, outward */
  const face = (x, z, a, y) => frame(V(x, y || 0, z), V(Math.sin(a), 0, -Math.cos(a)), UP, V(Math.cos(a), 0, Math.sin(a)));
  const mv = (F, u, y, d) => F.clone().multiply(new THREE.Matrix4().makeTranslation(u, y, d));
  const lbox = (F, w, h, dp, c, u, y, d, role, o, rot) => add(cboxGeo(w, h, dp, c), F.clone().multiply(mat([u, y, d], rot)), role, o);
  const at = (F, u, y, d) => V(u, y, d).applyMatrix4(F).toArray();
  const archPts = (cu, w, y0, ys, ya) => {
    const pts = [[cu - w, y0], [cu + w, y0], [cu + w, ys]], k = (ya - ys) / (Math.sqrt(3) * w);
    for (let i = 1; i <= 4; i++) { const f = i / 4 * Math.PI / 3; pts.push([cu - w + 2 * w * Math.cos(f), ys + 2 * w * Math.sin(f) * k]); }
    for (let i = 3; i >= 0; i--) { const f = i / 4 * Math.PI / 3; pts.push([cu + w - 2 * w * Math.cos(f), ys + 2 * w * Math.sin(f) * k]); }
    return pts;
  };
  /* just the moulding round a pointed arch, open at the foot */
  const archBand = (cu, w, ya, t, y0, ys) => { const o = archPts(cu, w, y0, ys, ya), i = archPts(cu, w - t, y0, ys, ya - t * 1.55); return o.slice(1).concat([o[0], i[0]], i.slice(1).reverse()); };
  /* smooth turned member along p0→p1; prof rows are [t 0..1, radius] */
  function turned(p0, p1, prof, segs, role, o) {
    const dir = V(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]), len = dir.length(), P = [], N = [];
    const pt = (i, j) => { const a = j / segs * TAU; return [prof[i][1] * Math.cos(a), prof[i][0] * len, prof[i][1] * Math.sin(a)]; };
    const nm = (i, j) => { const a = j / segs * TAU, p = prof[Math.max(0, i - 1)], q = prof[Math.min(prof.length - 1, i + 1)], dy = (q[0] - p[0]) * len, dr = q[1] - p[1], l = Math.hypot(dy, dr) || 1; return [dy / l * Math.cos(a), -dr / l, dy / l * Math.sin(a)]; };
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < segs; j++) for (const c of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]) { P.push(...pt(c[0], c[1])); N.push(...nm(c[0], c[1])); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    const m = new THREE.Matrix4().compose(V(p0[0], p0[1], p0[2]), new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize()), V(1, 1, 1));
    add(g, m, role, Object.assign({ smooth: true, plain: true }, o));
  }

  /* ---------- helpers for this model ---------- */
  const HP = Math.PI / 2, ID = new THREE.Matrix4(), F0 = face(0, 0, HP);           // F0: along +x, up, outward +z
  const put = (k, side, i, panel, src, ox, oz, ry, oy, td) => { const q = inst(k + side + i, panel, k, src, ox, oz, ry, oy); q.k = k; q.side = side; q.i = i; q.td = td == null ? HP - (ry || 0) : td; return q; };
  const atom = (k, side, i, panel, td) => { const q = piece(k + side + i, panel); q.k = k; q.side = side; q.i = i; q.td = td == null ? 0.9 : td; return q; };
  const bx = (F, w, h, d, u, y, z, role, o, rot) => add(new THREE.BoxGeometry(w, h, d), F.clone().multiply(mat([u, y, z], rot)), role, Object.assign({ plain: true }, o));
  const rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
  const semi = (r, y0, ys, n) => { const p = [[-r, y0], [r, y0]]; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; p.push([r * Math.cos(a), ys + r * Math.sin(a)]); } return p; };
  /* structural steel is always bare metal; the painter's coat is a separate thin sleeve on top of it (trade: paint) */
  const E = 0.08, coat = fn => tag('paint', fn);
  function st(F, w, h, d, u, y, z, role, rot, o) { bx(F, w, h, d, u, y, z, SL, o, rot); if (role != null) coat(() => bx(F, w + E, h + E, d + E, u, y, z, role, Object.assign({ tint: 1 }, o), rot)); }
  function stb(a, b, w, h, role, o) { beam(a, b, w, h, SL, o); if (role != null) coat(() => beam(a, b, w + E, h + E, role, Object.assign({ tint: 1 }, o))); }
  function beam(a, b, w, h, role, o) {
    const A0 = V(...a), B0 = V(...b), dz = B0.clone().sub(A0), L = dz.length(); dz.normalize();
    const u = V(0, 0, 0).crossVectors(Math.abs(dz.y) > 0.95 ? V(1, 0, 0) : UP, dz).normalize(), y = V(0, 0, 0).crossVectors(dz, u);
    add(new THREE.BoxGeometry(w, h, L), frame(A0.add(B0).multiplyScalar(0.5), u, y, dz), role, Object.assign({ plain: true, lo: 0.95 }, o));
  }
  function geoOf(P, N) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g; }
  function hexa(q, role, o, fn) {
    const v = q.map(p => { const a = V(...p); if (fn) fn(a); return a; }), c = v.reduce((s, p) => s.add(p), V(0, 0, 0)).multiplyScalar(1 / 8), out = [];
    for (const f of [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]) {
      const [a, b, d, e] = f.map(i => v[i]), n = V(0, 0, 0).crossVectors(b.clone().sub(a), d.clone().sub(a));
      const fl = n.dot(a.clone().add(d).multiplyScalar(0.5).sub(c)) < 0;
      for (const t of fl ? [a, d, b, a, e, d] : [a, b, d, a, d, e]) out.push(t.x, t.y, t.z);
    }
    add(geoOf(out), ID, role, o);
  }
  /* rectangular section swept along a path, upright; closed at both ends */
  function sweep(pts, w, h, role, o) {
    const n = pts.length, R = pts.map((p, i) => { const d = pts[Math.min(n - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]), s = V(-d.z, 0, d.x).normalize().multiplyScalar(w / 2); return [p.clone().add(s), p.clone().sub(s), p.clone().sub(s).setY(p.y + h), p.clone().add(s).setY(p.y + h)]; }), out = [];
    const quad = (a, b, c, d, dir) => { const m = V(0, 0, 0).crossVectors(b.clone().sub(a), c.clone().sub(a)); for (const t of m.dot(dir) < 0 ? [a, c, b, a, d, c] : [a, b, c, a, c, d]) out.push(t.x, t.y, t.z); };
    for (let i = 0; i + 1 < n; i++) for (let k = 0; k < 4; k++) { const k1 = (k + 1) % 4, mid = R[i][k].clone().add(R[i][k1]).sub(pts[i].clone().setY(pts[i].y + h / 2).multiplyScalar(2)); quad(R[i][k], R[i][k1], R[i + 1][k1], R[i + 1][k], mid); }
    quad(...R[0], pts[0].clone().sub(pts[1])); quad(...R[n - 1], pts[n - 1].clone().sub(pts[n - 2]));
    add(geoOf(out), ID, role, Object.assign({ plain: true, lo: 0.94, tint: 1 }, o));
  }
  const nm = (n, fn) => { const w = TAG; TAG = n; fn(); TAG = w; };
  /* ---------- helpers for a two-ended bridge ----------
     Everything is sculpted for the east half (or round its own origin) and set down a second time turned half round. */
  const E2 = (k, i, panel, src, ox, oz, ry, td) => [0, 1].map(s => put(k, s ? 'w' : 'e', i, panel, src, s ? -ox : ox, s ? -oz : oz, (ry || 0) + s * Math.PI, 0, td == null ? HP : td + s * Math.PI));
  const T4 = (k, panel, src) => { for (const s of [0, 1]) for (let j = 0; j < 4; j++) put(k, s ? 'w' : 'e', j, panel, src, s ? -TX : TX, 0, j * HP + s * Math.PI, 0); };
  const flat = (pts, holes, z, t, role, o, bev) => extrude(pts, holes, t, bev || 0, mat([0, 0, z - t / 2]), role, Object.assign({ plain: true }, o));       // an outline in the x–y plane, t thick, centred on z
  const plan = (pts, y0, h, bev, role, o) => slab(pts, y0, h, bev, role, o);
  const stud = (x, y, z, r, role) => gem(r, [x, y, z], role, { plain: true, tint: 1.08 });
  const TX = 26.5, DK = 9, WL = 0.9, PT = 7.2, LV = [PT, 20, 29.5, 37, 43.4];         // tower centre, road level, water level, pier top, storeys

  /* ---------- the floating stretch of river ---------- */
  const NR = 5, RA = 76, RB = 31, sup = (a, b, t) => { const c = Math.cos(t), s = Math.sin(t), p = v => Math.sign(v) * Math.pow(Math.abs(v), 2 / NR); return [a * p(c), b * p(s)]; };
  const halfIsle = (k, x0) => { const out = []; for (let i = 0; i <= 40; i++) { const [x, z] = sup(RA * k, RB * k, -HP + Math.PI * i / 40); out.push([Math.max(x0 || 0, x), z]); } return out.filter((p, i) => !i || Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) > 0.02); };
  const zAt = x => RB * Math.pow(1 - Math.pow(Math.abs(x) / RA, NR), 1 / NR);
  const HX = 8.9, HZ = 12.6, NZ = 21.9;                                      // outer reach of the twelve caissons under one pier
  const hexOut = [[TX - HX, -HZ], [TX, -NZ], [TX + HX, -HZ], [TX + HX, HZ], [TX, NZ], [TX - HX, HZ]];
  E2('isle', 0, 'bed', proto('bed', () => {
    nm('rock', () => plan(halfIsle(0.8), -7.4, 2.6, 0.5, RK, { tint: 0.72, lo: 0.7 }));
    nm('deep', () => extrude(halfIsle(0.93).map(p => [p[0], -p[1]]), [hexOut.map(p => [p[0], -p[1]])], 1.6, 0, frame(V(0, -5.2, 0), V(1, 0, 0), V(0, 0, -1), UP), SO, { tint: 0.86, lo: 0.8 }));
    nm('bed', () => extrude(halfIsle(1).map(p => [p[0], -p[1]]), [hexOut.map(p => [p[0], -p[1]])], 1.6, 0, frame(V(0, -3.8, 0), V(1, 0, 0), V(0, 0, -1), UP), SO, { tint: 1.06, lo: 0.86 }));
    nm('rock', () => { for (let k = 0; k < 13; k++) { const t = -HP + Math.PI * (k + rr(0.15, 0.85)) / 13, [x, z] = sup(RA * 0.86, RB * 0.86, t); box(rr(4.5, 7), rr(2.4, 3.8), rr(3.6, 5.4), 0.9, [x, rr(-5.2, -3.6), z], RK, { tint: rr(0.84, 1.08), lo: 0.74 }, [rr(-0.15, 0.15), rr(-0.5, 0.5), rr(-0.15, 0.15)]); } });
  }), 0, 0, 0);
  E2('plug', 0, 'bed', proto('bed', () => plan(hexOut, -5.2, 3, 0, SO, { tint: 1.02, lo: 0.86 })), 0, 0, 0);
  /* water, a quarter at a time: a slab whose light slivers follow the stream (z) and bend round the pier noses */
  const XQ = 62.6, quarter = s => { const e = 0.12, p = [[-e, -s * e]]; for (const x of [-e, 20, 40, 52, XQ]) p.push([x, s * zAt(x)]); p.push([XQ, -s * e]); return p; };
  const slip = (cx, cz, len, w, bend) => { const a = [], b = []; for (let i = 0; i <= 8; i++) { const f = i / 8, h = w * Math.pow(Math.sin(Math.PI * f), 0.8) + 0.02, z = cz + len * (f - 0.5), x = cx + bend * Math.sin(f * 5); a.push([x + h, z]); b.unshift([x - h * 0.7, z]); } plan(a.concat(b), WL - 0.02, 0.07, 0, FO, { tint: 1.02, lo: 1, hi: 1 }); };
  for (const s of [1, -1]) E2('wt', s > 0 ? 0 : 1, 'bed', proto('bed', () => {
    nm('water', () => { plan(quarter(s), -2.2, WL + 1.5, 0, WA, { tint: 1, lo: 0.8, hi: 0.96 });      // the top layer has no walls along the joints: they would show as a thin line of shadow
      const g = new THREE.ExtrudeGeometry(new THREE.Shape(quarter(s).map(p => new THREE.Vector2(p[0], -p[1]))), { depth: 0.7, bevelEnabled: false }), q = g.attributes.position, keep = [];
      for (let i = 0; i < q.count; i += 3) { const on = f => [0, 1, 2].every(k => f(q.getX(i + k), -q.getY(i + k))); if (on(x => Math.abs(x + 0.12) < 1e-3) || on((x, z) => Math.abs(z + s * 0.12) < 1e-3)) continue; for (let k = 0; k < 3; k++) keep.push(q.getX(i + k), q.getY(i + k), q.getZ(i + k)); }
      const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(keep, 3)); add(t, frame(V(0, WL - 0.7, 0), V(1, 0, 0), V(0, 0, -1), UP), WA, { tint: 1, lo: 0.96, hi: 1.02 }); });
    nm('foam', () => { for (const [x, z, l, w, b] of [[5, 9, 9, 0.16, 0.5], [9.5, 20, 11, 0.2, -0.6], [2.5, 25, 6, 0.14, 0.4], [14, 27, 5, 0.13, 0.3], [40, 8, 10, 0.17, 0.5], [46, 19, 12, 0.2, -0.5], [54, 11, 8, 0.15, 0.5], [58, 24, 6, 0.14, 0.3], [39.5, 26, 5, 0.14, -0.3]]) slip(x, s * z, l, w, b);
      for (const u of [-1, 1]) { const a = [], b = []; for (let i = 0; i <= 9; i++) { const f = i / 9, x = TX + u * (0.7 + 9.4 * f), z = s * (23.6 - 9.6 * f * f), h = 0.05 + 0.24 * Math.sin(Math.PI * f); a.push([x + u * h, z + s * h]); b.unshift([x - u * h, z - s * h]); } plan(a.concat(b), WL - 0.02, 0.07, 0, FO, { tint: 1.03, lo: 1, hi: 1 }); } });
  }), 0, 0, 0);
  /* the two banks: embankment wall, coping, grass and a paved walk */
  { const strip = (x0, k) => { const z = zAt(x0) * k; return [[x0, -z]].concat(halfIsle(k).filter(p => p[0] > x0 + 0.05), [[x0, z]]); }, zb = zAt(XQ), g = proto('bank', () => {
    nm('soil', () => plan(strip(XQ + 0.5, 0.995), -2.3, 5.2, 0, SO, { tint: 1.06, lo: 0.8 }));
    nm('grass', () => plan(strip(XQ + 0.5, 1), 2.8, 1.5, 0, GR, { tint: 0.98, lo: 0.84, hi: 1 }));
    nm('quay', () => { bx(ID, 1.5, 6.5, 2 * zb - 0.3, XQ + 0.35, 0.95, 0, B, { tint: 0.98, plain: false, lo: 0.82 }); for (const s of [-1, 1]) for (const z of [11.4, 17, 22.6]) bx(ID, 0.6, 6.4, 1.2, XQ - 0.5, 0.9, s * z, B, { tint: 1.06, lo: 0.84 }); });
    nm('cop', () => { bx(ID, 2.3, 0.55, 2 * zb - 0.2, XQ + 0.2, 4.4, 0, M, { tint: 0.98 }); });
    nm('walk', () => { for (const s of [-1, 1]) { bx(ID, 4.4, 0.26, zb - 9.2, XQ + 3.4, 4.36, s * (zb + 8.7) / 2, PV, { tint: 0.98, lo: 1 }); for (let i = 0; i < 5; i++) bx(ID, 4.3, 0.05, 0.12, XQ + 3.4, 4.5, s * (11 + i * 4), RK, { tint: 1.1, lo: 1, hi: 1 }); } });
  }); E2('bank', 0, 'bank', g, 0, 0, 0); }

  /* ---------- foundations: twelve caissons to a pier, eight square and four three-cornered ---------- */
  const CY0 = -6.4, CY1 = 1.5, shell = (pts) => { const n = pts.length; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = -Math.atan2(b[1] - a[1], b[0] - a[0]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; bx(ID, L, CY1 - CY0, 0.24, m[0], (CY0 + CY1) / 2, m[1], SL, { tint: 0.94, lo: 0.8 }, [0, ang, 0]); for (const y of [-4.2, -1.6]) bx(ID, L, 0.22, 0.44, m[0], y, m[1], SL, { tint: 0.8 }, [0, ang, 0]); bx(ID, L + 0.16, 0.2, 0.42, m[0], CY1 - 0.08, m[1], SL, { tint: 1.1 }, [0, ang, 0]); } };
  const inset = (pts, d) => { const c = pts.reduce((s, p) => [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length], [0, 0]); return pts.map(p => { const v = [p[0] - c[0], p[1] - c[1]], l = Math.hypot(...v); return [p[0] - v[0] / l * d, p[1] - v[1] / l * d]; }); };
  const cais = pts => proto('bed', () => { const q = inset(pts, 0.22); nm('shell', () => shell(q)); nm('conc', () => plan(inset(pts, 0.4), 0.9, 0.42, 0, PV, { tint: 0.86, lo: 0.98 })); });
  const CQ = cais([[-4.4, -3.1], [4.4, -3.1], [4.4, 3.1], [-4.4, 3.1]]), CTa = cais([[0.05, 0.05], [8.75, 0.05], [0.05, 9.2]]), CTb = cais([[-0.05, 0.05], [-0.05, 9.2], [-8.75, 0.05]]);
  const ends = (k, i, panel, src, ox, oz, td) => { for (const s of [0, 1]) for (const e of [0, 1]) put(k, s ? 'w' : 'e', i + e, panel, src, (s ? -TX : TX) + (e ? -ox : ox), e ? -oz : oz, (e + 0) * Math.PI, 0, td == null ? (e ? -HP : HP) : td); };       // one element at each nose of each pier
  for (const [i, x, z] of [[0, 1, 3], [1, -1, 3], [2, 1, 1], [3, -1, 1], [4, 1, -1], [5, -1, -1], [6, 1, -3], [7, -1, -3]]) for (const s of [0, 1]) put('cq', s ? 'w' : 'e', i, 'bed', CQ, (s ? -TX : TX) + x * 4.45, z * 3.15, 0, 0, HP);
  ends('ct', 0, 'bed', CTa, 0, 12.7); ends('ct', 2, 'bed', CTb, 0, 12.7);

  /* ---------- pier masonry: granite courses with pointed noses, an open chamber on the river side for the tails of the leaves ---------- */
  const PC = [[1.35, 3.2, 8.35], [3.2, 4.8, 8.1], [4.8, 6.4, 7.95]], SZ = 5.4, BZ = 12.4;
  const nose = (r, z0, zt, y, h, role, o) => { const p = [[r, z0]]; for (let i = 0; i <= 7; i++) { const f = i / 7; p.push([r * (1 - Math.pow(f, 1.75)), z0 + (zt - z0) * f * 0.999]); } for (let i = 6; i >= 0; i--) { const f = i / 7; p.push([-r * (1 - Math.pow(f, 1.75)), z0 + (zt - z0) * f * 0.999]); } p.push([-r, z0]); plan(p, y, h, 0.12, role, Object.assign({ plain: false }, o)); };
  const wet = { lo: 0.86, hi: 1.02 };
  PC.forEach(([y0, y1, r], n) => {
    const ns = proto('pier', () => nose(r, BZ, 21 - n * 0.35, y0, y1 - y0, B, Object.assign({ tint: 0.92 + n * 0.05 }, wet))); ends('pn' + n, 0, 'pier', ns, 0, 0);
    const sd = proto('pier', () => box(2 * r, y1 - y0, BZ - SZ, 0.12, [0, (y0 + y1) / 2, (BZ + SZ) / 2], B, Object.assign({ tint: 0.94 + n * 0.05 }, wet))); ends('ps' + n, 0, 'pier', sd, 0, 0);
    const co = proto('pier', () => { if (!n) box(2 * r, y1 - y0, 2 * SZ, 0.12, [TX, (y0 + y1) / 2, 0], B, Object.assign({ tint: 0.95 }, wet)); else { box(r + 0.8, y1 - y0, 2 * SZ, 0.12, [TX + (r - 0.8) / 2, (y0 + y1) / 2, 0], B, Object.assign({ tint: 0.95 + n * 0.04 }, wet)); } });
    E2('pc' + n, 0, 'pier', co, 0, 0, 0);
  });
  { const r = 8.45, y = 6.4, h = PT - y;
    ends('pn3', 0, 'pier', proto('pier', () => { nm('cap', () => nose(r, BZ, 21.4, y, h, M, { tint: 1, plain: true })); nm('top', () => nose(r - 1.2, BZ, 19, PT - 0.1, 0.18, PV, { tint: 1, plain: true })); nm('par', () => { const P = f => [(r - 0.45) * (1 - Math.pow(f, 1.75)), BZ + 0.2 + (21 - BZ - 0.2) * f]; for (const u of [-1, 1]) for (let i = 0; i < 7; i++) { const a = P(i / 7), b = P((i + 1) / 7); beam([u * a[0], PT + 0.45, a[1]], [u * b[0], PT + 0.45, b[1]], 0.5, 0.95, M, { tint: 0.98 }); } add(new THREE.CylinderGeometry(0.75, 0.85, 1.7, 8), mat([0, PT + 0.8, 20.7]), M, { plain: true, tint: 1.03 }); }); }), 0, 0);
    ends('ps3', 0, 'pier', proto('pier', () => { nm('cap', () => box(2 * r, h, BZ - SZ, 0.12, [0, y + h / 2, (BZ + SZ) / 2], M, { tint: 1, plain: true })); nm('top', () => bx(ID, 2 * r - 2.2, 0.1, BZ - SZ - 0.1, 0, PT + 0.03, (BZ + SZ) / 2, PV, { tint: 1, lo: 1 })); nm('par', () => { for (const u of [-1, 1]) bx(ID, 0.5, 0.95, 4.4, u * (r - 0.45), PT + 0.45, BZ - 2.2, M, { tint: 0.98 }); }); }), 0, 0);
    E2('pc3', 0, 'pier', proto('pier', () => nm('cap', () => box(2 * r, h, 2 * SZ, 0.12, [TX, y + h / 2, 0], M, { tint: 1, plain: true }))), 0, 0, 0); }

  /* ---------- abutments on the banks ---------- */
  const GX = 66.6, AY = 8.2;                                                 // the small tower's centre, the top of the abutment
  E2('ab', 0, 'abut', proto('abut', () => {
    nm('low', () => { box(12.2, 1.7, 18.4, 0.12, [69.3, 5.1, 0], B, { tint: 0.96, plain: false }); box(12.7, 0.5, 18.9, 0.1, [69.2, 4.5, 0], B, { tint: 0.86 }); });
    nm('up', () => box(11.9, 1.9, 17.8, 0.12, [69.3, 6.9, 0], B, { tint: 1.02, plain: false }));
    nm('cap', () => box(12.3, 0.5, 18.4, 0.1, [69.3, AY - 0.2, 0], M, { tint: 1, plain: true }));
    nm('up', () => { for (const s of [-1, 1]) for (const x of [66, 69.6, 73.2]) { const F = face(x, s * 8.95, s * HP); extrude(archPts(0, 1.25, 4.9, 6.2, 7.4), null, 0.2, 0, F, D, { plain: true, tint: 1.5 }); extrude(archBand(0, 1.55, 7.75, 0.3, 4.9, 6.2), null, 0.34, 0, F, M, { plain: true, tint: 0.98 }); } });
  }), 0, 0, 0);
  E2('ap', 0, 'abut', proto('abut', () => { nm('fill', () => bx(ID, 11.8, 0.62, 13.4, 69.35, AY + 0.33, 0, PV, { tint: 0.92, lo: 0.98 })); nm('road', () => { bx(ID, 12, 0.2, 7.8, 69.4, DK - 0.12, 0, RO, { tint: 1, lo: 1 }); for (let i = 0; i < 4; i++) bx(ID, 1.4, 0.04, 0.2, 64.8 + 3 * i, DK, 0, WH, { tint: 1, lo: 1 }); }); nm('foot', () => { for (const s of [-1, 1]) { bx(ID, 5.8, 0.42, 2.6, 72.4, DK - 0.02, s * 5.25, PV, { tint: 1.03, lo: 0.95 }); bx(ID, 5.8, 0.5, 0.25, 72.4, DK, s * 3.95, M, { tint: 1 }); } }); }), 0, 0, 0);

  /* ---------- steel frames of the two towers: four riveted columns, floor girders, cross bracing ---------- */
  const CO = 4.35;
  T4('fc', 'tower', proto('tower', () => { for (let n = 0; n < 4; n++) nm('c' + n, () => { const a = LV[n] + (n ? 0 : 0.0), b = LV[n + 1];
    add(new THREE.CylinderGeometry(0.72, 0.72, b - a, 8), mat([CO, (a + b) / 2, CO], [0, Math.PI / 8, 0]), SL, { plain: true, tint: 1 }); bx(ID, 2.0, 0.24, 2.0, CO, a + 0.12, CO, SL, { tint: 1.12 }); bx(ID, 1.9, 0.24, 1.9, CO, b - 0.1, CO, SL, { tint: 0.9 });
    for (let j = 0; j < 8; j++) { const t = j * TAU / 8, x = CO + 0.7 * Math.cos(t), z = CO + 0.7 * Math.sin(t); bx(ID, 0.24, b - a - 0.4, 0.14, x, (a + b) / 2, z, SL, { tint: 1.16 }, [0, -t, 0]); }
    for (const y of n ? [a + (b - a) / 2] : [a + 4.3, a + 8.6]) add(new THREE.CylinderGeometry(0.98, 0.98, 0.5, 8), mat([CO, y, CO], [0, Math.PI / 8, 0]), SL, { plain: true, tint: 0.86 }); }); }));
  const ibeam = (a, b, h, w) => { const v = V(...b).sub(V(...a)).normalize(), up = Math.abs(v.y) > 0.9 ? V(1, 0, 0) : UP; beam(a, b, w * 0.28, h, SL, { tint: 0.94 }); for (const s of [-1, 1]) beam([a[0], a[1] + s * h / 2, a[2]], [b[0], b[1] + s * h / 2, b[2]], w, 0.16, SL, { tint: 1.1 }); };
  T4('fg', 'tower', proto('tower', () => { for (let n = 0; n < 4; n++) nm('g' + n, () => { const y = LV[n + 1] - 0.55, L = CO - 0.7; ibeam([CO, y, -L], [CO, y, L], 0.95, 0.62); for (const s of [-1, 1]) stud(CO + 0.14, y, s * (L - 0.3), 0.2, SL); }); }));
  E2('fl', 0, 'tower', proto('tower', () => { for (let n = 0; n < 4; n++) nm('j' + n, () => { const y = LV[n + 1] - 0.5; for (const x of [-2.2, 0, 2.2]) ibeam([TX + x, y, -CO + 0.2], [TX + x, y, CO - 0.2], 0.62, 0.4); bx(ID, 2 * CO - 0.6, 0.16, 2 * CO - 0.6, TX, y + 0.42, 0, RO, { tint: 1.12, lo: 1 }); }); }), 0, 0, 0);
  /* bracing: every storey on the upstream and downstream sides, above the road arch on the other two */
  const brace = lo => proto('tower', () => { for (let n = lo; n < 4; n++) nm('x' + n, () => { const a = LV[n] + 0.4, b = LV[n + 1] - 1.2, L = CO - 0.6; for (const s of [-1, 1]) { beam([CO + s * 0.12, a, -L * s], [CO + s * 0.12, b, L * s], 0.16, 0.42, SL, { tint: 1.04 + 0.05 * s }); } bx(ID, 0.5, 1.1, 1.1, CO, (a + b) / 2, 0, SL, { tint: 0.88 }, [Math.PI / 4, 0, 0]); }); if (lo) nm('x0', () => { for (const s of [-1, 1]) { const P = [[3.55, 13.4], [3.0, 16], [1.9, 18], [0, 18.9]]; for (let i = 0; i < 3; i++) beam([CO, P[i][1], s * P[i][0]], [CO, P[i + 1][1], s * P[i + 1][0]], 0.5, 0.32, SL, { tint: 1.06 }); } }); });
  { const X = brace(1), Z = brace(0); for (const s of [0, 1]) for (let j = 0; j < 4; j++) put('fx', s ? 'w' : 'e', j, 'tower', j % 2 ? Z : X, s ? -TX : TX, 0, j * HP + s * Math.PI, 0); }

  /* ---------- stone cladding ---------- */
  const HB = 6.7, HW = 5.15, TK = 1.0, WF = face(HB, 0, 0), IN = mv(WF, 0, 0, -TK);
  const win = (cu, w, y0, ys, ya, o) => { o = o || {}; nm('hood', () => { extrude(archBand(cu, w + 0.34, ya + 0.55, 0.32, y0, ys), null, 0.3, 0, WF, M, { plain: true, tint: 1.06 }); bx(WF, 2 * w + 0.9, 0.3, 0.5, cu, y0 - 0.12, 0.14, M, { tint: 1.08 }); });
    tag('glass', () => nm('win', () => { extrude(archPts(cu, w + 0.05, y0 - 0.05, ys, ya + 0.05), null, 0.12, 0, mv(WF, 0, 0, -0.62), PN, { glow: 0.8, tint: 1, lo: 0.92, hi: 1.06 }); if (!o.bare) { bx(WF, 0.13, ya - y0, 0.24, cu, (ya + y0) / 2 - 0.05, -0.42, M, { tint: 0.94 }); bx(WF, 2 * w, 0.13, 0.22, cu, y0 + (ys - y0) * 0.52, -0.42, M, { tint: 0.94 }); } })); };
  const panelW = (y0, y1, holes, tint) => nm('wall', () => extrude(rect(-HW, y0, HW, y1), holes, TK, 0, IN, M, { tint: tint || 1, lo: 0.94, hi: 1.02 }));
  const strCourse = (y, h, d, k) => nm('band', () => { bx(WF, 2 * HW, h, d, 0, y, d / 2 - 0.05, M, { tint: k || 1.08 }); bx(WF, 2 * HW, h * 0.5, d * 0.55, 0, y - h * 0.7, d * 0.275 - 0.05, M, { tint: 0.92 }); });
  const lanc = l => l.map(([cu, w, y0, ys, ya]) => archPts(cu, w, y0, ys, ya));
  const PW = 3.15, PLT = 10.4;
  /* storey 1, road side: granite plinth, pointed portal in three orders */
  const portal = (F, w, yb, y0, ys, ya, hw, y1, t, role) => { const a = archPts(0, w, y0, ys, ya).slice(1).reverse(); const pts = [[-hw, y0], [-w, y0]].concat(a.slice(0, -1), [[w, y0], [hw, y0], [hw, y1], [-hw, y1]]); extrude(pts, null, t, 0, mv(F, 0, 0, -t), role, { tint: 1, lo: 0.94, hi: 1.02 }); };
  const W1x = proto('tower', () => tag('clad', () => {
    nm('base', () => { for (const s of [-1, 1]) { bx(WF, HW - PW, PLT - PT, TK + 0.35, s * (HW + PW) / 2, (PT + PLT) / 2, 0.17 - TK / 2, B, { plain: false, tint: 1, lo: 0.9 }); bx(WF, HW - PW + 0.05, 0.36, 0.3, s * (HW + PW) / 2, PLT + 0.02, 0.35, M, { tint: 1.06 }); } });
    nm('wall', () => portal(WF, PW, PT, PLT, 13.2, 17.5, HW, LV[1], TK, M));
    nm('hood', () => { extrude(archBand(0, PW + 0.45, 18.15, 0.5, PLT, 13.2), null, 0.42, 0, WF, M, { plain: true, tint: 1.08 }); extrude(archBand(0, PW + 0.04, 17.55, 0.4, PLT, 13.2), null, 0.5, 0, mv(WF, 0, 0, -0.6), B, { plain: true, tint: 1.16 }); for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.62, 0.62, 0.3, 8), mv(WF, s * 3.95, 17.3, 0.1).multiply(mat([0, 0, 0], [HP, 0, 0])), M, { plain: true, tint: 1.05 }); });
    strCourse(19.5, 0.5, 0.55);
  }));
  const L1z = [[-1.75, 0.85, 12, 15, 16.7], [1.75, 0.85, 12, 15, 16.7]];
  const W1z = proto('tower', () => tag('clad', () => {
    nm('base', () => { bx(WF, 2 * HW, PLT - PT, TK + 0.35, 0, (PT + PLT) / 2, 0.17 - TK / 2, B, { plain: false, tint: 1, lo: 0.9 }); bx(WF, 2 * HW, 0.36, 0.3, 0, PLT + 0.02, 0.35, M, { tint: 1.06 }); extrude(archPts(0, 0.8, PT, 8.8, 9.9), null, 0.12, 0, mv(WF, 0, 0, 0.34), D, { plain: true, tint: 1.3 }); extrude(archBand(0, 1.12, 10.25, 0.3, PT, 8.8), null, 0.3, 0, mv(WF, 0, 0, 0.34), M, { plain: true, tint: 1.04 }); });
    panelW(PLT, LV[1], lanc(L1z)); for (const q of L1z) win(...q); strCourse(19.5, 0.5, 0.55); strCourse(18.2, 0.24, 0.24, 1.03);
    nm('hood', () => { for (const s of [-1, 0, 1]) bx(WF, 0.55, 7.6, 0.4, s * 3.95, 14.2, 0.15, M, { tint: 1.03 }); });
  }));
  const L2z = [[-2.75, 0.85, 21.8, 25.4, 27], [0, 1.0, 21.8, 26, 28], [2.75, 0.85, 21.8, 25.4, 27]], L2x = [[-3.75, 0.55, 22, 25.2, 26.4], [3.75, 0.55, 22, 25.2, 26.4]], L3 = [[-3.1, 0.72, 31.2, 34, 35.3], [-1.05, 0.72, 31.2, 34, 35.3], [1.05, 0.72, 31.2, 34, 35.3], [3.1, 0.72, 31.2, 34, 35.3]];
  const W2z = proto('tower', () => tag('clad', () => { panelW(LV[1], LV[2], lanc(L2z)); for (const q of L2z) win(...q); strCourse(29.05, 0.46, 0.5); strCourse(20.7, 0.24, 0.26, 1.03); }));
  const W2x = proto('tower', () => tag('clad', () => { panelW(LV[1], LV[2], lanc(L2x)); for (const q of L2x) win(...q, { bare: true }); strCourse(29.05, 0.46, 0.5); }));
  const W3 = proto('tower', () => tag('clad', () => { panelW(LV[2], LV[3], lanc(L3)); for (const q of L3) win(...q); strCourse(36.6, 0.42, 0.46); nm('band', () => { for (const s of [-1, 1]) bx(WF, 0.5, 6.2, 0.36, s * 4.6, 33, 0.12, M, { tint: 1.03 }); }); }));
  const L4 = [-3.5, -1.75, 0, 1.75, 3.5].map(u => [u, 0.52, 38.5, 40.3, 41.2]);
  const W4 = proto('tower', () => tag('clad', () => { panelW(LV[3], LV[4], lanc(L4)); for (const q of L4) win(...q, { bare: true });
    nm('band', () => { for (let i = 0; i < 9; i++) bx(WF, 0.42, 0.8, 0.5, -4.6 + 1.15 * i, 42.5, 0.2, M, { tint: 0.96 }); bx(WF, 2 * HW, 0.6, 0.85, 0, 43.2, 0.32, M, { tint: 1.1 }); });
    nm('crown', () => { bx(WF, 2 * HW, 0.9, 0.5, 0, 43.9, 0.38, M, { tint: 1 }); for (let i = 0; i < 6; i++) bx(WF, 1.0, 0.75, 0.52, -4.5 + 1.8 * i, 44.7, 0.38, M, { tint: 1.05 }); }); }));
  const wallsAt = (k, a, b) => { for (const s of [0, 1]) for (let j = 0; j < 4; j++) put(k, s ? 'w' : 'e', j, 'tower', j % 2 ? b : a, s ? -TX : TX, 0, j * HP + s * Math.PI, 0); };
  wallsAt('w0', W1x, W1z); wallsAt('w1', W2x, W2z); wallsAt('w2', W3, W3); wallsAt('w3', W4, W4);
  /* the bay window over each road arch */
  { const or = proto('tower', () => { const w0 = 1.9, w1 = 1.15, d = 1.25, y0 = 21.2, y1 = 27.2, P = k => [[-w0 * k, 0], [-w1 * k, d * k], [w1 * k, d * k], [w0 * k, 0]], solidB = (y, h, k, role, o) => extrude(P(k).map(p => [p[0], -p[1]]), null, h, 0, mv(WF, 0, y, -0.05).multiply(new THREE.Matrix4().makeRotationX(-HP).multiply(new THREE.Matrix4().makeScale(1, -1, 1)).multiply(new THREE.Matrix4().makeScale(1, -1, 1))), role, Object.assign({ plain: true }, o));
      tag('clad', () => { nm('oriel', () => { const F = WF, sl = (y, h, k, role, t) => { const q = P(k); hexa([[q[0][0], y, -0.05], [q[1][0], y, q[1][1]], [q[2][0], y, q[2][1]], [q[3][0], y, -0.05], [q[0][0], y + h, -0.05], [q[1][0], y + h, q[1][1]], [q[2][0], y + h, q[2][1]], [q[3][0], y + h, -0.05]], role, { plain: true, tint: t }, v => v.applyMatrix4(F)); };
        for (let i = 0; i < 4; i++) sl(y0 - 1.6 + 0.4 * i, 0.4, 0.35 + 0.18 * i, M, 0.94 + 0.04 * i); sl(y0, 1.5, 1, M, 1); sl(y0 + 1.4, 0.25, 1.1, M, 1.08); sl(y1 - 0.9, 0.9, 1, M, 1.02); sl(y1, 0.3, 1.14, M, 1.1); sl(y1 + 0.3, 0.55, 1.0, SG, 1); sl(y1 + 0.85, 0.55, 0.72, SG, 1.06); sl(y1 + 1.4, 0.5, 0.42, SG, 1.12);
        for (const u of [-w1, w1, 0]) bx(F, 0.24, y1 - y0 - 2.2, 0.24, u, (y0 + y1) / 2 + 0.2, d - 0.1, M, { tint: 1.05 }); for (const u of [-1.82, 1.82]) bx(F, 0.22, y1 - y0 - 2.2, 0.24, u, (y0 + y1) / 2 + 0.2, 0.08, M, { tint: 1.05 }); });
      tag('glass', () => nm('win', () => { const q = P(0.92), a = y0 + 1.6, b = y1 - 0.85; hexa([[q[0][0], a, -0.1], [q[1][0], a, q[1][1]], [q[2][0], a, q[2][1]], [q[3][0], a, -0.1], [q[0][0], b, -0.1], [q[1][0], b, q[1][1]], [q[2][0], b, q[2][1]], [q[3][0], b, -0.1]], PN, { glow: 0.85, tint: 1 }, v => v.applyMatrix4(WF)); })); }); });
    for (const s of [0, 1]) for (const j of [0, 2]) put('or', s ? 'w' : 'e', j, 'tower', or, s ? -TX : TX, 0, j * HP + s * Math.PI, 0); }
  /* corner turrets, eight-sided, in four storeys */
  const TR = 5.95, oct = (prof, o) => lathe(TR, TR, prof, 8, Object.assign({ role: M, phase: Math.PI / 8 }, o)), CSD = [];
  for (let n = 0; n < 4; n++) T4('t' + n, 'tower', proto('tower', () => tag('clad', () => { const a = LV[n], b = LV[n + 1], r = [1.85, 1.72, 1.68, 1.68][n];
    if (!n) { nm('base', () => { oct([[2.3, a, B], [2.3, a + 0.7], [2.12, a + 1], [2.12, PLT - 0.2], [2.25, PLT - 0.1, M], [2.25, PLT + 0.15], [r, PLT + 0.4]]); }); nm('wall', () => oct([[r, PLT + 0.35], [r, b - 0.7]])); }
    else nm('wall', () => oct([[r, a], [r, b - 0.7]]));
    nm('band', () => { oct([[r, b - 0.75], [r + 0.3, b - 0.45], [r + 0.3, b - 0.15], [r, b + 0.02]], { plain: true }); if (n === 3) oct([[r, b], [r + 0.42, b + 0.35], [r + 0.42, b + 0.75], [r + 0.15, b + 0.95], [r + 0.15, b + 2.1], [0, b + 2.11]], { plain: true }); });
    nm('slit', () => { for (const t of [0, HP, HP / 2]) for (const y of n ? [(a + b) / 2] : [13, 17]) { const F = face(TR + (r * Math.cos(Math.PI / 8)) * Math.cos(t), TR + (r * Math.cos(Math.PI / 8)) * Math.sin(t), t); extrude(archPts(0, 0.24, y - 1.1, y + 0.7, y + 1.2), null, 0.05, 0, F, D, { plain: true, tint: 1.2 }); extrude(archBand(0, 0.42, y + 1.5, 0.17, y - 1.1, y + 0.7), null, 0.13, 0, F, M, { plain: true, tint: 1.07 }); } });
  })));

  /* ---------- the two small towers on the banks ---------- */
  const GF = face(2.7, 0, 0), GW = 6.3, GA = 3.95;
  const gx = proto('gate', () => { nm('base', () => { for (const s of [-1, 1]) bx(GF, GW - GA, PLT - AY, 1.25, s * (GW + GA) / 2, (AY + PLT) / 2, -0.4, B, { plain: false, tint: 1 }); });
    nm('wall', () => portal(GF, GA, AY, PLT, 12.4, 16.6, GW, 21, 0.9, M));
    nm('band', () => { extrude(archBand(0, GA + 0.4, 17.15, 0.45, PLT, 12.4), null, 0.36, 0, GF, M, { plain: true, tint: 1.08 }); bx(GF, 2 * GW, 0.4, 0.45, 0, 17.9, 0.16, M, { tint: 1.06 }); for (let i = 0; i < 7; i++) { const u = -4.5 + 1.5 * i; extrude(archPts(u, 0.42, 18.4, 19.4, 20.1), null, 0.06, 0, GF, D, { plain: true, tint: 1.35 }); extrude(archBand(u, 0.62, 20.4, 0.2, 18.4, 19.4), null, 0.18, 0, GF, M, { plain: true, tint: 1.05 }); } bx(GF, 2 * GW, 0.5, 0.6, 0, 20.8, 0.2, M, { tint: 1.1 }); for (let i = 0; i < 8; i++) bx(GF, 0.85, 0.7, 0.5, -5.25 + 1.5 * i, 21.4, 0.1, M, { tint: 1.04 }); }); });
  const gz = proto('gate', () => { const F = face(0, 7.9, HP); nm('base', () => bx(F, 3.8, PLT - AY, 1.1, 0, (AY + PLT) / 2, -0.35, B, { plain: false, tint: 1 })); nm('wall', () => extrude(rect(-1.9, PLT, 1.9, 21), [archPts(0, 0.6, 12.5, 15.4, 16.7)], 0.9, 0, mv(F, 0, 0, -0.9), M, { tint: 1, lo: 0.94, hi: 1.02 })); tag('glass', () => nm('win', () => extrude(archPts(0, 0.64, 12.45, 15.4, 16.75), null, 0.1, 0, mv(F, 0, 0, -0.55), PN, { glow: 0.8, tint: 1 })));
    nm('band', () => { extrude(archBand(0, 0.92, 17.2, 0.3, 12.5, 15.4), null, 0.26, 0, F, M, { plain: true, tint: 1.07 }); bx(F, 3.8, 0.5, 0.6, 0, 20.8, 0.2, M, { tint: 1.1 }); bx(F, 3.8, 0.4, 0.4, 0, 17.9, 0.14, M, { tint: 1.06 }); }); nm('wall', () => bx(ID, 4.6, PLT + 3 - AY, 0.5, 0, (AY + PLT + 3) / 2, GA + 0.3, M, { tint: 0.92 })); });
  const gt = proto('gate', () => { const c = (p, o) => lathe(0, 0, p, 8, Object.assign({ role: M, phase: Math.PI / 8 }, o)); nm('base', () => c([[1.35, AY, B], [1.35, PLT - 0.1], [1.4, PLT, M], [1.4, PLT + 0.2], [1.12, PLT + 0.4]])); nm('wall', () => c([[1.12, PLT + 0.35], [1.12, 21]])); nm('band', () => { c([[1.12, 17.5], [1.32, 17.7], [1.32, 18], [1.12, 18.2]], { plain: true }); c([[1.12, 20.6], [1.4, 20.9], [1.4, 21.3], [1.2, 21.4], [1.2, 22.4], [0, 22.41]], { plain: true }); }); nm('slit', () => { for (let j = 0; j < 4; j++) { const t = j * HP, F = face(1.12 * 0.92 * Math.cos(t), 1.12 * 0.92 * Math.sin(t), t); extrude(archPts(0, 0.17, 13, 14.7, 15.1), null, 0.05, 0, F, D, { plain: true, tint: 1.2 }); } }); });
  const gp = proto('roof', () => { lathe(0, 0, [[1.0, 22.3, M], [1.0, 23.4], [1.25, 23.6], [1.05, 23.8], [0.12, 27.4]], 8, { role: M, phase: Math.PI / 8, plain: true }); ball(0.24, [0, 27.55, 0], A, { tint: 1 }); });
  E2('gx', 0, 'gate', gx, GX, 0, 0, 0); E2('gx', 1, 'gate', gx, GX, 0, Math.PI, 0); E2('gz', 0, 'gate', gz, GX, 0, 0, HP); E2('gz', 1, 'gate', gz, GX, 0, Math.PI, -HP);
  [[2.55, 7.0], [2.55, -7.0], [-2.55, 7.0], [-2.55, -7.0]].forEach(([x, z], i) => { E2('gt', i, 'gate', gt, GX + x, z, 0, z > 0 ? HP : -HP); E2('gp', i, 'roof', gp, GX + x, z, 0, z > 0 ? HP : -HP); });

  /* ---------- slate roofs: courses of slates on boards ---------- */
  const slates = (P0, P1, w0, w1, rows, wd) => {                              // P0, P1: mid-points of the lower and upper edge; the edges run along z
    const n = V(P1[1] - P0[1], P0[0] - P1[0], 0).normalize(); if (n.x < 0 && P0[0] > 0) n.multiplyScalar(-1); nm('slate', () => { begin(); for (let r = 0; r < rows; r++) { const f0 = r / rows, f1 = (r + 1) / rows, a = V(...P0).lerp(V(...P1), f0), b = V(...P0).lerp(V(...P1), f1), h0 = w0 + (w1 - w0) * f0, h1 = w0 + (w1 - w0) * f1, m = Math.max(1, Math.round(2 * h0 / wd)), a2 = a.clone().addScaledVector(n, 0.16), b2 = b.clone().addScaledVector(n, 0.03);
      for (let i = 0; i < m; i++) { const u0 = -1 + 2 * i / m, u1 = -1 + 2 * (i + 1) / m, k = 0.88 + 0.26 * h3(i, r, 5), p = a2.clone().setZ(u0 * h0), q = a2.clone().setZ(u1 * h0), s = b2.clone().setZ(u1 * h1), t = b2.clone().setZ(u0 * h1), dn = V(0, -1, 0); tri(p, q, s, n, n, n, SG, k * 0.95, k * 0.95, k * 1.05, 0); tri(p, s, t, n, n, n, SG, k * 0.95, k * 1.05, k * 1.05, 0); const lp = a.clone().setZ(u0 * h0), lq = a.clone().setZ(u1 * h0); tri(p, q, lq, dn, dn, dn, SG, 0.6, 0.6, 0.6, 0); tri(p, lq, lp, dn, dn, dn, SG, 0.6, 0.6, 0.6, 0); } } });
    nm('board', () => { begin(); const p = V(P0[0], P0[1], -w0), q = V(P0[0], P0[1], w0), s = V(P1[0], P1[1], w1), t = V(P1[0], P1[1], -w1), i = n.clone().multiplyScalar(-1); tri(p, q, s, i, i, i, BK, 1, 1, 0.9, 0); tri(p, s, t, i, i, i, BK, 1, 0.9, 0.9, 0); }); };
  const R0 = 44.2, R1 = 54.4, RW0 = 5.7, RW1 = 1.55;
  T4('rt', 'roof', proto('roof', () => nm('truss', () => { beam([RW0 - 0.4, R0 - 0.3, RW0 - 0.4], [RW1 - 0.3, R1 - 0.3, RW1 - 0.3], 0.4, 0.5, SL, { tint: 1 }); for (const [y, h] of [[R0 - 0.2, 0.6], [R0 + 3.4, 0.4], [R0 + 6.8, 0.4], [R1 - 0.35, 0.4]]) { const r = RW0 + (RW1 - RW0) * (y - R0) / (R1 - R0) - 0.45; beam([r, y, -r], [r, y, r], 0.35, h, SL, { tint: 1.05 }); } })));
  T4('rf', 'roof', proto('roof', () => slates([RW0, R0, 0], [RW1, R1, 0], RW0, RW1, 13, 0.95)));
  T4('rh', 'roof', proto('roof', () => { beam([RW0 + 0.05, R0 + 0.1, RW0 + 0.05], [RW1 + 0.05, R1 + 0.1, RW1 + 0.05], 0.42, 0.42, SG, { tint: 1.3 }); }));
  /* a stone gable with its own little saddle roof in the middle of each side */
  T4('gb', 'roof', proto('roof', () => { const F = face(6.75, 0, 0), g = [[-2.7, 43.4], [2.7, 43.4], [2.7, 47], [0, 51.4], [-2.7, 47]]; nm('gable', () => { extrude(g, [archPts(0, 0.95, 44.6, 47, 48.8)], 0.8, 0, mv(F, 0, 0, -0.8), M, { tint: 1.02, lo: 0.96 }); extrude(archBand(0, 1.3, 49.35, 0.32, 44.6, 47), null, 0.26, 0, F, M, { plain: true, tint: 1.08 });
      for (const s of [-1, 1]) { const a = [s * 2.95, 46.9], b = [0, 51.7], L = Math.hypot(a[0] - b[0], a[1] - b[1]); bx(F, L, 0.42, 1.1, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -0.3, M, { tint: 1.1 }, [0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])]); add(new THREE.CylinderGeometry(0.42, 0.5, 4.6, 8), mv(F, s * 2.8, 45.6, -0.2), M, { plain: true, tint: 1.03 }); add(new THREE.ConeGeometry(0.55, 2.2, 8), mv(F, s * 2.8, 49, -0.2), M, { plain: true, tint: 1.08 }); }
      add(new THREE.OctahedronGeometry(0.4, 0), mv(F, 0, 52.3, -0.3), A, { plain: true }); });
      nm('pane', () => { extrude(archPts(0, 1, 44.55, 47, 48.85), null, 0.1, 0, mv(F, 0, 0, -0.5), PN, { glow: 0.8, tint: 1 }); bx(F, 0.16, 4.2, 0.2, 0, 46.6, -0.34, M, { tint: 0.96 }); bx(F, 1.9, 0.16, 0.2, 0, 46.5, -0.34, M, { tint: 0.96 }); });
      nm('saddle', () => { for (const s of [-1, 1]) for (let r = 0; r < 4; r++) { const q = f => [s * 2.7 * (1 - f), 47 + 4.4 * f], a = q(r / 4), b = q((r + 1) / 4), xi = y => RW0 + (RW1 - RW0) * (y - R0) / (R1 - R0) - 0.3, v = [V(6.2, a[1] + 0.12, a[0] * 1.02), V(xi(a[1]), a[1] + 0.12, a[0] * 1.02), V(xi(b[1]), b[1], b[0]), V(6.2, b[1], b[0])], nn = V(0, 2.7, s * 4.4).normalize(); begin(); const k = 0.96 + 0.1 * (r % 2); tri(v[0], v[1], v[2], nn, nn, nn, SG, k, k, k * 1.05, 0); tri(v[0], v[2], v[3], nn, nn, nn, SG, k, k * 1.05, k * 1.05, 0); } }); }));
  /* turret spires, the lantern and its gilded tip */
  T4('tp', 'roof', proto('roof', () => { const y = 45.4; nm('drum', () => { oct([[1.5, y], [1.5, y + 2.7], [1.9, y + 3], [1.9, y + 3.35], [1.5, y + 3.5]], { plain: true }); for (let j = 0; j < 8; j++) { const t = j * TAU / 8 + 0, r = 1.5 * Math.cos(Math.PI / 8), F = face(TR + r * Math.cos(t), TR + r * Math.sin(t), t); extrude(archPts(0, 0.3, y + 0.5, y + 1.8, y + 2.4), null, 0.05, 0, F, D, { plain: true, tint: 1.25 }); add(new THREE.ConeGeometry(0.34, 1.1, 4), mv(F, 0, y + 3.8, 0), M, { plain: true, tint: 1.07 }); } });
    nm('spire', () => { oct([[1.45, y + 3.4], [1.0, y + 5.6], [0.55, y + 8], [0.12, y + 9.9]], { plain: true }); for (let r = 0; r < 4; r++) for (let j = 0; j < 4; j++) { const t = j * HP + Math.PI / 8, R = 1.32 - 0.33 * r; gem(0.2, [TR + R * Math.cos(t), y + 4.2 + 1.7 * r, TR + R * Math.sin(t)], M, { plain: true, tint: 1.1 }); } ball(0.32, [TR, y + 10.1, TR], A, { tint: 1 }); cone(0.16, 1.1, 6, [TR, y + 10.8, TR], A, { plain: true }); }); }));
  E2('ln', 0, 'roof', proto('roof', () => { const c = (p, o) => lathe(TX, 0, p, 8, Object.assign({ role: SG, phase: Math.PI / 8, plain: true }, o));
    nm('crest', () => { bx(ID, 3.7, 0.4, 3.7, TX, R1 + 0.1, 0, SG, { tint: 1.2 }); for (let j = 0; j < 4; j++) { const F = face(TX + 1.75 * Math.cos(j * HP), 1.75 * Math.sin(j * HP), j * HP); bx(F, 3.5, 0.12, 0.12, 0, R1 + 0.75, 0, A, { tint: 1 }); for (let i = 0; i < 6; i++) { bx(F, 0.1, 0.7, 0.1, -1.6 + 0.64 * i, R1 + 0.6, 0, A, { tint: 1 }); gem(0.17, at(F, -1.6 + 0.64 * i, R1 + 1.05, 0), A, { plain: true }); } } });
    nm('drum', () => { c([[1.05, R1 + 0.2, M], [1.05, R1 + 2.3], [1.35, R1 + 2.5], [1.35, R1 + 2.8, SG], [0.75, R1 + 4], [0.4, R1 + 5.6], [0.1, R1 + 6.6]]); for (let j = 0; j < 8; j++) { const t = j * TAU / 8, r = 1.05 * Math.cos(Math.PI / 8), F = face(TX + r * Math.cos(t), r * Math.sin(t), t); extrude(archPts(0, 0.24, R1 + 0.6, R1 + 1.6, R1 + 2.05), null, 0.05, 0, F, PN, { glow: 0.8, tint: 1 }); } });
    nm('tip', () => { ball(0.4, [TX, R1 + 6.8, 0], A, { tint: 1.02 }); cone(0.2, 1.6, 6, [TX, R1 + 7.8, 0], A, { plain: true }); }); }), 0, 0, 0);
  /* small-tower roofs: one long steep saddle between the four turrets */
  { const y0 = 21, y1 = 27, a = proto('roof', () => { slates([2.3, y0, 0], [0.12, y1, 0], 6.4, 5.2, 7, 1.05); }), r = proto('roof', () => { bx(ID, 0.5, 0.4, 10.6, 0, y1 + 0.1, 0, SG, { tint: 1.3 }); for (let i = 0; i < 9; i++) gem(0.24, [0, y1 + 0.5, -4.8 + 1.2 * i], A, { plain: true }); }), e = proto('roof', () => { hexa([[-2.3, y0, 6.4], [2.3, y0, 6.4], [2.3, y0, 6.2], [-2.3, y0, 6.2], [-0.12, y1, 5.2], [0.12, y1, 5.2], [0.12, y1, 5], [-0.12, y1, 5]], SG, { plain: true, tint: 0.98 }); });
    E2('gr', 0, 'roof', a, GX, 0, 0, 0); E2('gr', 1, 'roof', a, GX, 0, Math.PI, Math.PI); E2('gq', 0, 'roof', r, GX, 0, 0, 0.5); E2('ge', 0, 'roof', e, GX, 0, 0, HP); E2('ge', 1, 'roof', e, GX, 0, Math.PI, -HP); }

  /* ---------- high-level footways: lattice girders reaching out from both towers ---------- */
  { const X1 = 20.4, NW = 8, dx = X1 / NW, yb = 36.9, yt = 40.7, zz = 1.35, w = proto('walkway', () => {
      const cant = i => i >= 3 ? 'c' : 'm';                                    // the arm from the tower, the piece between the arms
      for (let i = 0; i < NW; i++) { const x0 = i * dx, x1 = x0 + dx, u = cant(i);
        nm(u + 'chord', () => { for (const s of [-1, 1]) for (const y of [yb, yt]) stb([x0, y, s * zz], [x1, y, s * zz], 0.42, 0.5, BL); });
        nm(u + 'web', () => { for (const s of [-1, 1]) { stb([x1, yb, s * zz], [x1, yt, s * zz], 0.24, 0.3, BL); stb([x0, yb + 0.2, s * (zz + 0.06)], [x1, yt - 0.2, s * (zz + 0.06)], 0.12, 0.26, WH); stb([x0, yt - 0.2, s * (zz - 0.06)], [x1, yb + 0.2, s * (zz - 0.06)], 0.12, 0.26, WH); coat(() => stud((x0 + x1) / 2, (yb + yt) / 2, s * (zz + 0.18), 0.26, AZ)); } });
        nm(u + 'floor', () => { bx(ID, dx, 0.2, 2 * zz, x0 + dx / 2, yb + 0.05, 0, RO, { tint: 1.1, lo: 1 }); st(ID, 0.24, 0.34, 2 * zz, x1 - 0.12, yb - 0.24, 0, BL); });
        nm(u + 'roof', () => { for (const s of [-1, 1]) st(ID, dx, 0.14, 1.75, x0 + dx / 2, yt + 0.72, s * 0.78, AZ, [s * 0.5, 0, 0]); }); }
      nm('cknee', () => { for (const s of [-1, 1]) { const P = [[X1, 32.6], [X1 - 1.5, 34.8], [X1 - 3.6, 36.1], [X1 - 6.6, 36.7]]; for (let i = 0; i < 3; i++) stb([P[i][0], P[i][1], s * zz], [P[i + 1][0], P[i + 1][1], s * zz], 0.36, 0.42, BL); stb([X1 - 1.6, 34.9, s * zz], [X1 - 1.6, yb, s * zz], 0.2, 0.24, WH); stb([X1 - 3.6, 36.2, s * zz], [X1 - 3.6, yb, s * zz], 0.2, 0.24, WH); } });
      nm('tie', () => { for (const s of [-1, 1]) stb([0, yb + 0.95, s * (zz + 0.36)], [X1, yb + 0.95, s * (zz + 0.36)], 0.14, 0.34, AZ); });      // the flat ties that link the chains of both sides through the footway
    }); E2('wk', 0, 'walkway', w, 0, 3.6, 0); E2('wk', 1, 'walkway', w, 0, -3.6, 0); }

  /* ---------- side spans: curved lattice chains, rods, floor ---------- */
  const CZ = 6.35, XA = 33.3, XM = 56.4, XB = 64.4, YM = 10.95, YA = 34.6, YB = 18.9;
  const cy = (x) => x <= XM ? YM + (YA - YM) * Math.pow(1 - (x - XA) / (XM - XA), 1.45) : YM + (YB - YM) * Math.pow((x - XM) / (XB - XM), 1.3);
  const cd = x => { const t = x <= XM ? (x - XA) / (XM - XA) : (x - XM) / (XB - XM); return (x <= XM ? 1.35 : 0.75) * Math.pow(Math.sin(Math.PI * clamp01(t)), 0.75) + 0.3; };
  const lowY = x => cy(x) - cd(x), upY = x => cy(x) + cd(x) * 0.75;
  const chainG = (x0, x1, n) => proto('chain', () => { const X = i => x0 + (x1 - x0) * i / n, sg = i => Math.min(3, i * 4 / n | 0);
    for (let i = 0; i < n; i++) { const a = X(i), b = X(i + 1), g = sg(i), m = (a + b) / 2;
      nm('lo' + g, () => stb([a, lowY(a), 0], [b, lowY(b), 0], 0.5, 0.4, BL)); nm('up' + g, () => stb([a, upY(a), 0], [b, upY(b), 0], 0.5, 0.4, BL));
      nm('we' + g, () => { if (i) stb([a, lowY(a), 0], [a, upY(a), 0], 0.26, 0.22, WH); if (i && i < n - 1) for (const s of [0, 1]) stb([s ? a : b, lowY(s ? a : b), s ? 0.09 : -0.09], [s ? b : a, upY(s ? b : a), s ? 0.09 : -0.09], 0.12, 0.2, WH); });
      if (i) nm('we' + g, () => { for (const y of [lowY(a), upY(a)]) { st(ID, 0.6, 0.56, 0.62, a, y, 0, BL); coat(() => { for (const s of [-1, 1]) stud(a, y, s * 0.36, 0.15, WH); }); } }); }
    nm('pin', () => { for (const [x, r] of x0 < 40 ? [[x0, 0.85], [x1, 0.8]] : [[x1, 0.7]]) { cyl(r, r, 0.95, 12, [x, cy(x), 0], SL, { plain: true }, [HP, 0, 0]); coat(() => { cyl(r + 0.04, r + 0.04, 0.99, 12, [x, cy(x), 0], AZ, { plain: true }, [HP, 0, 0]); cyl(r * 0.45, r * 0.45, 1.2, 8, [x, cy(x), 0], WH, { plain: true }, [HP, 0, 0]); }); } }); });
  { const a = chainG(XA, XM, 12), b = chainG(XM, XB, 5); for (const i of [0, 1]) { const z = i ? -CZ : CZ, t = i ? -HP : HP; E2('ca', i, 'chain', a, 0, z, 0, t); E2('cb', i, 'chain', b, 0, z, 0, t); } }
  const HGX = []; for (let i = 1; i < 12; i++) HGX.push(XA + (XM - XA) * i / 12); for (let i = 1; i < 5; i++) HGX.push(XM + (XB - XM) * i / 5);
  { const h = proto('chain', () => { HGX.forEach((x, i) => nm('h' + Math.min(3, i / 4 | 0), () => { const y1 = lowY(x) - 0.1, y0 = 8.9; if (y1 - y0 < 0.4) return; stb([x, y0, 0], [x, y1, 0], 0.22, 0.22, WH); st(ID, 0.42, 0.5, 0.46, x, y1 - 0.2, 0, BL); st(ID, 0.42, 0.4, 0.46, x, y0 + 0.25, 0, BL); })); }); for (const i of [0, 1]) E2('hg', i, 'chain', h, 0, i ? -CZ : CZ, 0, i ? -HP : HP); }
  const SX = 34.4, SL6 = (63.4 - SX) / 6;
  { const L = SL6, d = proto('deck', () => {
      nm('edge', () => { for (const s of [-1, 1]) { st(ID, L - 0.04, 1.35, 0.3, 0, 8.2, s * CZ, BL); for (const y of [7.5, 8.88]) st(ID, L - 0.02, 0.18, 0.66, 0, y, s * CZ, BL); for (let i = 0; i < 4; i++) { const x = -L / 2 + L * (i + 0.5) / 4; coat(() => bx(ID, L / 4 - 0.42, 0.7, 0.44, x, 8.2, s * CZ, WH, { tint: 1 })); } } });
      nm('beam', () => { for (const x of [-L / 4, L / 4]) { st(ID, 0.36, 1.0, 2 * CZ - 0.4, x, 7.75, 0, AZ); st(ID, 0.62, 0.16, 2 * CZ - 0.4, x, 7.25, 0, AZ); } for (const z of [-3.9, -1.3, 1.3, 3.9]) st(ID, L - 0.02, 0.6, 0.26, 0, 8.02, z, AZ); });
      nm('slab', () => bx(ID, L, 0.36, 2 * CZ - 0.4, 0, 8.55, 0, PV, { tint: 0.88 }));
      nm('road', () => { bx(ID, L, 0.24, 7.8, 0, DK - 0.12, 0, RO, { tint: 1, lo: 1 }); bx(ID, 1.7, 0.04, 0.2, 0, DK + 0.01, 0, WH, { tint: 1, lo: 1 }); });
      nm('foot', () => { for (const s of [-1, 1]) { bx(ID, L, 0.42, 1.95, 0, DK - 0.02, s * 5.0, PV, { tint: 1.04, lo: 0.95 }); bx(ID, L, 0.52, 0.24, 0, DK, s * 3.95, M, { tint: 1.02 }); for (let i = 0; i < 3; i++) bx(ID, 0.08, 0.03, 1.8, -L / 2 + L * (i + 0.5) / 3, DK + 0.2, s * 5, RK, { tint: 1.1, lo: 1 }); } });
    }); for (let i = 0; i < 6; i++) E2('sd', i, 'deck', d, SX + L * (i + 0.5), 0, 0); }
  E2('br', 0, 'deck', proto('deck', () => nm('bear', () => { for (const s of [-1, 1]) { bx(ID, 0.9, 0.6, 1.2, SX + 0.2, 7.35, s * CZ, SL, { tint: 0.9 }); bx(ID, 1.1, 0.5, 1.2, 63.3, 7.3, s * CZ, SL, { tint: 0.9 }); } })), 0, 0, 0);

  /* ---------- opening machinery and the two leaves ---------- */
  const PX = 19.6, PY = 5.35;
  { const sh = proto('deck', () => { nm('shaft', () => { cyl(0.5, 0.5, 10.4, 12, [PX, PY, 0], SL, { plain: true, tint: 1.1 }, [HP, 0, 0]); }); nm('bear', () => { for (const z of [-5, -3.05, 0, 3.05, 5]) { bx(ID, 1.7, 1.5, 0.7, PX, 4.0, z, SL, { tint: 0.86 }); cyl(0.85, 0.85, 0.72, 12, [PX, PY - 0.1, z], SL, { plain: true, tint: 0.92 }, [HP, 0, 0]); } }); }); E2('pv', 0, 'deck', sh, 0, 0, 0, Math.PI);
    const cw = proto('deck', () => { for (const y of [3.75, 4.75, 5.7]) box(2.9, 0.92, 2.7, 0.1, [0, y, 0], D, { plain: true, tint: 1.5 - 0.06 * y }); }); [-3.1, 0, 3.1].forEach((z, i) => E2('cw', i, 'deck', cw, 23.9, z, 0, Math.PI));
    const qr = proto('deck', () => { const p = []; for (let i = 0; i <= 10; i++) { const t = Math.PI * 0.55 + Math.PI * 0.55 * i / 10; p.push([PX + 2.05 * Math.cos(t), PY + 2.05 * Math.sin(t) * -1 + 0.0]); } p.push([PX, PY]); extrude(p, null, 0.3, 0, mat([0, 0, -0.15]), SL, { plain: true, tint: 1 }); for (let i = 0; i < 9; i++) { const t = Math.PI * 0.55 + Math.PI * 0.55 * (i + 0.5) / 9; bx(ID, 0.24, 0.24, 0.36, PX + 2.12 * Math.cos(t), PY - 2.12 * Math.sin(t), 0, SL, { tint: 1.16 }, [0, 0, -t]); } }); [-4.35, 4.35].forEach((z, i) => E2('qr', i, 'deck', qr, 0, z, 0, Math.PI)); }
  const LE = 17.75, LG = [-4.55, -1.5, 1.5, 4.55], under = (x, a, b) => a + (b - a) * Math.pow(1 - x / LE, 1.9), arcOut = (g, a, b, top) => { const p = [[0.08 + g, top + g * 0], [LE - g * 0, top]]; for (let i = 0; i <= 9; i++) { const x = LE - (LE - 0.08) * i / 9; p.push([x, under(x, a, b)]); } return p; };
  { const gd = proto('leaf', () => { nm('web', () => { const pts = arcOut(0, 4.55, 7.35, 8.3); flat(pts, null, 0, 0.3, SL, { tint: 0.98 }); coat(() => flat(pts, null, 0, 0.38, BL, { tint: 1 })); for (let i = 1; i < 9; i++) { const x = LE * i / 9, y = under(x, 4.55, 7.35); st(ID, 0.22, 8.25 - y, 0.62, x, (8.25 + y) / 2, 0, AZ); } });
      nm('flange', () => { for (let i = 0; i < 9; i++) { const a = LE - (LE - 0.08) * i / 9, b = LE - (LE - 0.08) * (i + 1) / 9; stb([a, under(a, 4.55, 7.35), 0], [b, under(b, 4.55, 7.35), 0], 0.8, 0.2, BL); } });
      nm('tail', () => { bx(ID, 5.2, 1.6, 0.4, 20.2, 5.35, 0, SL, { tint: 0.96 }); bx(ID, 5.2, 0.18, 0.76, 20.2, 6.1, 0, SL, { tint: 1.08 }); bx(ID, 5.2, 0.18, 0.76, 20.2, 4.6, 0, SL, { tint: 1.02 }); }); }); LG.forEach((z, i) => E2('lg', i, 'leaf', gd, 0, z, 0, Math.PI / 2)); }
  E2('lb', 0, 'leaf', proto('leaf', () => { for (let i = 0; i < 9; i++) nm('x' + (i / 3 | 0), () => { const x = LE * (i + 0.5) / 9; st(ID, 0.3, 0.6, 11.7, x, 7.95, 0, AZ); }); }), 0, 0, 0);
  { const f = proto('leaf', () => { const pts = arcOut(0, 5.9, 7.55, 9.05); nm('face', () => { flat(pts, null, 0, 0.24, SL, { tint: 1 }); coat(() => flat(pts, null, 0, 0.32, BL, { tint: 1 })); for (let i = 0; i < 9; i++) { const a = LE - (LE - 0.08) * i / 9, b = LE - (LE - 0.08) * (i + 1) / 9; stb([a, under(a, 5.9, 7.55), 0], [b, under(b, 5.9, 7.55), 0], 0.56, 0.24, AZ); } st(ID, LE - 0.1, 0.2, 0.56, LE / 2, 9.02, 0, AZ); for (let i = 0; i < 9; i++) { const x = LE * (i + 0.5) / 9, h = 8.75 - under(x, 5.9, 7.55) - 0.45; const w = LE / 9 - 0.3, L = Math.hypot(w, h), a = Math.atan2(h, w); for (const s of [-1, 1]) bx(ID, L, 0.17, 0.46, x, 8.78 - h / 2, 0, SL, { tint: 1.06 }, [0, 0, s * a]); coat(() => { for (const s of [-1, 1]) bx(ID, L, 0.24, 0.52 + 0.02 * s, x, 8.78 - h / 2, 0, WH, { tint: 1 }, [0, 0, s * a]); }); } }); }); for (const i of [0, 1]) E2('lf', i, 'leaf', f, 0, i ? -6.1 : 6.1, 0, i ? -HP : HP); }
  { const L = LE / 3, d = proto('leaf', () => { nm('slab', () => bx(ID, L - 0.03, 0.42, 11.9, 0, 8.45, 0, PV, { tint: 0.88 })); nm('road', () => { bx(ID, L - 0.02, 0.32, 7.8, 0, DK - 0.16, 0, RO, { tint: 1, lo: 1 }); bx(ID, 1.9, 0.04, 0.2, 0, DK + 0.01, 0, WH, { tint: 1, lo: 1 }); }); nm('foot', () => { for (const s of [-1, 1]) { bx(ID, L - 0.02, 0.5, 1.9, 0, DK - 0.06, s * 5, PV, { tint: 1.04, lo: 0.95 }); bx(ID, L - 0.02, 0.56, 0.24, 0, DK, s * 3.95, M, { tint: 1.02 }); } }); }); for (let i = 0; i < 3; i++) E2('ld', i, 'leaf', d, 0.04 + L * (i + 0.5), 0, 0); }
  E2('ls', 0, 'leaf', proto('leaf', () => { for (const z of [-5, -2.5, 0, 2.5, 5]) st(ID, 0.5, 0.36, 0.5, 0.2, 8.05, z, AZ); bx(ID, 0.3, 0.1, 11.8, 0.17, DK + 0.02, 0, SL, { tint: 1.14 }); }), 0, 0, 0);
  /* the road through each tower */
  E2('pd', 0, 'leaf', proto('leaf', () => { nm('fill', () => { bx(ID, 16.5, 1.5, 6.1, TX, 7.95, 0, B, { tint: 0.9, plain: false }); for (const s of [-1, 1]) { bx(ID, 1.0, 1.7, 2.9, 18.35, 7.95, s * 4.55, B, { tint: 1 }); bx(ID, 1.0, 1.7, 2.9, 34.3 - 0.4, 7.95, s * 4.55, B, { tint: 1 }); } }); nm('road', () => { bx(ID, 16.6, 0.32, 5.0, TX, DK - 0.16, 0, RO, { tint: 1, lo: 1 }); for (const s of [-1, 1]) bx(ID, 16.6, 0.42, 0.6, TX, DK - 0.05, s * 2.8, PV, { tint: 1.02, lo: 0.98 }); for (let i = 0; i < 4; i++) bx(ID, 1.6, 0.04, 0.2, TX - 6 + 4 * i, DK + 0.01, 0, WH, { tint: 1, lo: 1 }); }); }), 0, 0, 0);

  /* ---------- railings, approach parapets, lamps ---------- */
  const railP = L => proto('rail', () => { const n = Math.max(2, Math.round(L / 1.55)); st(ID, L, 0.17, 0.26, 0, 10.35, 0, BL); st(ID, L, 0.12, 0.16, 0, 9.42, 0, BL); for (let i = 0; i < n; i++) { const x = -L / 2 + L * (i + 0.5) / n; st(ID, 0.2, 1.25, 0.24, x, 9.72, 0, BL); } const m = Math.round(L / 0.36); for (let i = 0; i < m; i++) { const x = -L / 2 + L * (i + 0.5) / m; bx(ID, 0.09, 0.86, 0.09, x, 9.86, 0, SL, { tint: 1.1 }); coat(() => bx(ID, 0.12, 0.86, 0.12, x, 9.86, 0, WH, { tint: 1 })); } });
  { const a = railP(SL6), b = railP(LE / 3), c = railP(4.6); for (let i = 0; i < 6; i++) for (const z of [0, 1]) E2('rs', i * 2 + z, 'rail', a, SX + SL6 * (i + 0.5), z ? -5.85 : 5.85, 0, z ? -HP : HP); for (let i = 0; i < 3; i++) for (const z of [0, 1]) E2('rl', i * 2 + z, 'rail', b, 0.04 + LE / 3 * (i + 0.5), z ? -5.85 : 5.85, 0, z ? -HP : HP); }
  { const p = proto('rail', () => { nm('par', () => { bx(ID, 5.4, 1.5, 0.55, 0, 9.25, 0, M, { tint: 1, plain: false }); bx(ID, 5.6, 0.28, 0.8, 0, 10.1, 0, M, { tint: 1.08 }); for (const x of [-1.8, 0, 1.8]) for (const s of [-1, 1]) bx(ID, 1.3, 0.8, 0.1, x, 9.3, s * 0.3, B, { tint: 1.05 }); for (const x of [-2.7, 2.7]) { bx(ID, 0.8, 2, 0.8, x, 9.4, 0, M, { tint: 1.03 }); add(new THREE.ConeGeometry(0.6, 0.6, 4), mat([x, 10.7, 0], [0, HP / 2, 0]), M, { plain: true, tint: 1.08 }); } }); }); for (const z of [0, 1]) E2('ra', z, 'rail', p, 72.3, z ? -6.9 : 6.9, 0, z ? -HP : HP); }
  { const l = proto('lamp', () => { const post = (r0, r1, y0, y1) => { cyl(r0, r1, y1 - y0, 6, [0, (y0 + y1) / 2, 0], SL, { plain: true }); coat(() => cyl(r0 + 0.04, r1 + 0.04, y1 - y0, 6, [0, (y0 + y1) / 2, 0], BL, { plain: true, tint: 1 })); }; post(0.32, 0.24, 8.9, 10); post(0.13, 0.1, 10, 12.6); st(ID, 1.1, 0.1, 0.1, 0, 12.2, 0, BL); add(new THREE.CylinderGeometry(0.42, 0.26, 0.95, 6), mat([0, 13.05, 0]), PN, { glow: 1, plain: true, tint: 1 }); add(new THREE.ConeGeometry(0.55, 0.5, 6), mat([0, 13.75, 0]), D, { plain: true, tint: 1.3 }); gem(0.14, [0, 14.1, 0], A, { plain: true }); });
    l.halos = [{ x: 0, y: 13.1, z: 0, s: 6.5, o: 0.5 }]; const P = [[SX + SL6 * 1, 1], [SX + SL6 * 3, 1], [SX + SL6 * 5, 1], [9.2, 1]]; P.forEach(([x], i) => { for (const z of [0, 1]) E2('lp', i * 2 + z, 'lamp', l, x, z ? -5.55 : 5.55, 0, z ? -HP : HP); }); }

  /* ---------- planting on the banks ---------- */
  { const tree = proto('garden', () => { turned([0, 0, 0], [0, 2.6, 0], [[0, 0.42], [1, 0.26]], 6, BK, { tint: 1 }); for (const [x, y, z, r, k] of [[0, 4.3, 0, 1.9, 1], [1.1, 3.5, 0.5, 1.25, 0.92], [-1.0, 3.6, -0.6, 1.35, 0.95], [0.1, 5.7, 0.2, 1.2, 1.1]]) ball(r, [x, y, z], LF, { lo: 0.72, hi: 1.12, tint: k * 1.1 }, [1, 0.9, 1]); }), shrub = proto('garden', () => { for (const [x, z, r] of [[0, 0, 0.95], [1.2, 0.4, 0.7], [-1.1, 0.4, 0.8]]) ball(r, [x, r * 0.5, z], LF, { lo: 0.72, hi: 1.12, tint: 1.12 }, [1, 0.8, 1]); });
    [[71.6, 14.5, 0.3], [72.2, 20.5, 1.7], [71.8, -13.8, 2.2], [71.4, -20.2, 0.9]].forEach(([x, z, r], i) => { const q = E2('tr', i, 'garden', tree, x, z, r, z > 0 ? HP : -HP); for (const p of q) p.oy = 4.25; }); [[69.6, 25.2, 0.4], [70.6, -24.6, 1.2]].forEach(([x, z, r], i) => { for (const p of E2('sh', i, 'garden', shrub, x, z, r, z > 0 ? HP : -HP)) p.oy = 4.3; }); }
  /* window glow and two lamps under the road arches */
  for (const q of pieces) { if (/^w[123]$/.test(q.k) && q.i % 2) q.halos = [{ x: 8, y: { w1: 24.6, w2: 33, w3: 40 }[q.k], z: 0, s: 11, o: 0.16 }]; if (q.side === 'e' && (q.k === 'pd' || q.k === 'ls')) q.lamp = { x: q.k === 'pd' ? 18.2 : -18.2, y: 13, z: 0 }; }      // both ride on unturned pieces, so every reader of the lamp agrees on where it hangs

  const L = level, pick = (a, b, c) => [a, b, c][L];
/* Every atom above carries k (kind), side (e, w) and i; every primitive in it a trade and a tag. A piece id is a pure function of
     those and the level, so the three levels share one geometry and differ only in where they are cut. */
  function pieceId(q, b) {
    const { k, side: S, i } = q, u = b.tag, n = +k.slice(-1), f = (/^p[ns]\d/.test(k) ? !(i % 2) : q.oz > 0) ? 'f' : 'b', odd = i % 2, U = +u.slice(-1);
    if (b.t === 'paint') switch (k) {
      case 'wk': return pick('pw' + f, 'pw' + S + f, /tie|roof/.test(u) ? 'pwr' + f : /web|knee/.test(u) ? 'pww' + S + f : 'pwc' + S + f);
      case 'ca': case 'cb': return pick('pc' + S, 'pc' + S + f, /we|pin/.test(u) ? 'pcw' + S + f : 'pcc' + S + f);
      case 'hg': return pick('pd' + S, 'ph' + S, 'ph' + S);
      case 'sd': return pick('pd' + S, 'pd' + S, u === 'edge' ? 'pde' + S : 'pdb' + S);
      case 'lf': return pick('pl' + S, 'plf' + S, 'plf' + f); case 'lg': case 'lb': case 'ls': return pick('pl' + S, 'plg' + S, 'plg' + S);
      case 'rs': return pick('pr', 'pr' + S, 'pr' + S + f); case 'rl': return pick('pr', 'prl', 'prl'); case 'lp': return pick('pr', 'pr' + S, 'pp' + S);
    }
    switch (k) {
      case 'isle': case 'plug': return 'isle' + pick('', S, S); case 'wt': return 'wt' + pick(S, S + i, S + i); case 'bank': return k + S + pick('', '', /soil|grass/.test(u) ? 'g' : 'q');
      case 'cq': return 'cq' + S + pick('', f, 'r' + (i >> 1)); case 'ct': return pick('cq' + S, 'cq' + S + f, 'ct' + S + f);
      case 'pn0': case 'ps0': case 'pc0': return 'p0' + S + pick('', '', k === 'pc0' ? 'c' : f);
      case 'pn1': case 'ps1': case 'pn2': case 'ps2': return pick('p1' + S, 'p1' + S + f, 'p1' + S + f); case 'pc1': case 'pc2': return 'p1' + S + pick('', 'c', 'c');
      case 'pn3': case 'ps3': case 'pc3': return 'p3' + S + pick('', '', k === 'pc3' ? 'c' : f);
      case 'ab': return 'ab' + S + pick('', '', u === 'low' ? 'l' : 'u'); case 'ap': return pick('ab', 'ap', 'ap') + S;
      case 'fc': return 'fr' + S + U; case 'fg': case 'fl': return pick('fr', 'fr', 'fg') + S + U; case 'fx': return pick('fr', 'fx', 'fx') + S + U + pick('', '', U < 2 ? (odd ? 's' : 'r') : '');
      case 'w0': case 'w1': case 'w2': case 'w3': if (b.t === 'glass') return pick('w' + S + n, 'win' + S + (n >> 1), 'win' + S + Math.min(2, n)); if (u === 'base') return pick('w' + S + n, 'w' + S + n, 'wb' + S); return 'w' + S + n + pick('', '', odd ? 's' : 'r');
      case 'or': return pick('w' + S + 1, b.t === 'glass' ? 'win' + S + 0 : 'w' + S + 1, 'or' + S);
      case 't0': case 't1': case 't2': case 't3': return pick('w', 't', 't') + S + n;
      case 'gx': return pick('g', 'gw', 'gx') + S; case 'gz': return pick('g', 'gw', 'gz') + S; case 'gt': return pick('g', 'gt', 'gt') + S;
      case 'wk': { const m = u[0] === 'm'; if (u === 'tie') return pick('wm' + f, 'wm' + f, 'wtie' + f); if (/roof/.test(u)) return pick(m ? 'wm' + f : 'wa' + S + f, m ? 'wm' + f : 'wf' + S + f, 'wr' + S + f); if (/floor/.test(u)) return m ? 'wm' + pick('', '', 'f') + f : pick('wa', 'wf', 'wf') + S + f; return (m ? 'wm' : 'wa' + S) + f; }
      case 'ca': return 'ca' + S + f + pick('', u === 'pin' ? 1 : U >> 1, u === 'pin' ? 'p' : U); case 'cb': return 'cb' + S + f; case 'hg': return 'hg' + S + pick('', f, f + (U >> 1));
      case 'sd': { const p = i >> 1; if (u === 'edge' || u === 'beam') return 'sd' + S + pick(p, p, [0, 1, 1, 2, 2, 3][i]); return pick('sd', 'sr', u === 'foot' ? 'sf' : 'sr') + S + p; } case 'br': return 'sd' + S + 0;      // bearings, cross girders and weights ride on a neighbour that can be seen: alone they would hide under the deck
      case 'pv': return 'pv' + S; case 'qr': return pick('pv', 'pv', 'qr') + S; case 'cw': return pick('pv', 'pv', 'cw') + S;
      case 'lg': return 'lg' + S + pick('', '', i % 3 ? 'i' : 'o'); case 'lb': return 'lg' + S + pick('', '', 'i'); case 'lf': return pick('ld' + S, 'lf' + S, 'lf' + S + f);
      case 'ld': return 'ld' + S + pick('', i ? 1 : 0, i); case 'ls': return pick('ld' + S, 'ld' + S + 0, 'ls'); case 'pd': return 'pd' + S + pick('', '', u === 'fill' ? 'f' : 'r');
      case 'rt': return pick('rf', 'rt', 'rt') + S; case 'rf': return 'rf' + S + pick('', odd ? 's' : 'r', i); case 'rh': return pick('rf' + S, 'rf' + S + 's', 'rh' + S); case 'gb': return 'gb' + S + pick('', odd ? 's' : 'r', odd ? 's' : 'r');
      case 'tp': return 'tp' + S + pick('', '', i < 2 ? 0 : 1); case 'ln': return 'ln' + S + pick('', '', u === 'crest' ? 0 : 1);
      case 'gr': return 'gr' + S; case 'gq': case 'ge': return pick('gr', 'gr', 'gq') + S; case 'gp': return pick('gr' + S, 'gp' + S, 'gp' + S + f);
      case 'rs': return 'rs' + S + f + pick('', '', i > 5 ? 1 : 0); case 'rl': return pick('rl' + f, 'rl' + S + f, 'rl' + S + f); case 'ra': return pick('lp', 'ra', 'ra') + S; case 'lp': return pick('lp' + S, 'lp' + S + f, i > 5 ? 'lpc' + f : 'lp' + S + f);
      case 'tr': case 'sh': return 'tr' + S;
    }
    return k + S + i;
  }
  const srcs = new Map();
  for (const q of pieces) { const o = q.src || q; if (!srcs.has(o)) srcs.set(o, srcs.size); }
  for (const o of srcs.keys()) o.b = o.b.map((b, i) => {
    const r = { s: b.s, e: i + 1 < o.b.length ? o.b[i + 1].s : o.s.length, t: b.t, w: b.w, tag: b.tag, y: 1e9 };
    for (let j = r.s; j < r.e; j++) r.y = Math.min(r.y, o.p[j * 3 + 1]);
    return r;
  }).filter(b => b.e > b.s);
  if (hook) return hook({ pieces, srcs: [...srcs.keys()] });      // 장인: the finished elements, before they are baked (master_core.js)
  const xf = q => new THREE.Matrix4().makeRotationY(q.ry).setPosition(q.ox, q.oy, q.oz);
  const groups = new Map();
  for (const q of pieces) {
    const o = q.src || q; q.gs = [];
    o.b.forEach((b, bi) => {
      const st = STAGE_T[b.t], id = st + '/' + pieceId(q, b);
      let g = groups.get(id);
      if (!g) groups.set(id, g = { id, t: b.t, st, panel: q.panel, td: q.td, mem: new Map(), lo: 1e9 });
      if (!g.mem.has(q)) { g.mem.set(q, []); q.gs.push(g); }
      g.mem.get(q).push(bi); g.lo = Math.min(g.lo, b.y + q.oy);
    });
  }
  /* equal arcs must list their members alike wherever they start: go round from just after the widest gap */
  const turnOf = q => ((q.ry / TAU) % 1 + 1) % 1;
  for (const g of groups.values()) {
    const m = [...g.mem.keys()]; if (m.length < 2 || m.some(q => Math.abs(q.ox) + Math.abs(q.oz) > 0.01)) continue;
    const A = [...new Set(m.map(q => Math.round(turnOf(q) * 24) % 24))].sort((a, b) => a - b); let best = 0, gap = -1; A.forEach((a, i) => { const w = (a - A[(i + A.length - 1) % A.length] + 24) % 24 || 24; if (w > gap) { gap = w; best = a; } });
    const key = q => (Math.round(turnOf(q) * 24) - best + 48) % 24;
    g.mem = new Map([...g.mem].sort(([p], [q]) => key(p) - key(q) || srcs.get(p.src || p) - srcs.get(q.src || q)));
    const mid = A.map(a => (a - best + 24) % 24).sort((a, b) => a - b); g.td = HP - (best + mid[mid.length - 1] / 2) / 24 * TAU;
  }
  for (const g of groups.values()) { let z = 0; for (const q of g.mem.keys()) z += q.oz; if (g.mem.size > 1) g.td = z / g.mem.size < -3 ? -HP : HP; }      // a mixed group is best seen from the river
  /* bake: groups made of the same elements in the same relative placement share one geometry and one key */
  const cache = new Map(), out = [];
  let tris = 0;
  for (const g of groups.values()) {
    const first = g.mem.keys().next().value, inv = xf(first).invert(), many = g.mem.size > 1, rel = [];
    for (const [q, list] of g.mem) { const m = inv.clone().multiply(xf(q)); rel.push([q.src || q, list, m, srcs.get(q.src || q) + '|' + list.join() + '|' + m.elements.map(e => Math.round(e * 100) || 0).join()]); }
    const sig = rel.map(r => r[3]).join('/');
    let c = cache.get(sig);
    if (!c) {
      let n = 0; for (const [o, list] of rel) for (const i of list) n += o.b[i].e - o.b[i].s;
      const P3 = new Float32Array(n * 3), N3 = new Float32Array(n * 3), G1 = new Float32Array(n), op = many ? new Float32Array(n * 3) : null, on = many ? new Float32Array(n * 3) : null, role = new Uint8Array(n), shade = new Float32Array(n), v = new THREE.Vector3();
      let j = 0;
      for (const [o, list, m] of rel) for (const i of list) for (let k = o.b[i].s; k < o.b[i].e; k++, j++) {
        v.set(o.p[k * 3], o.p[k * 3 + 1], o.p[k * 3 + 2]); if (many) { v.toArray(op, j * 3); v.applyMatrix4(m); } v.toArray(P3, j * 3);
        v.set(o.n[k * 3], o.n[k * 3 + 1], o.n[k * 3 + 2]); if (many) { v.toArray(on, j * 3); v.transformDirection(m); } v.toArray(N3, j * 3);
        G1[j] = o.g[k]; role[j] = o.r[k]; shade[j] = o.s[k];
      }
      const geo = new THREE.BufferGeometry(), A1 = (k, a, s) => geo.setAttribute(k, new THREE.BufferAttribute(a, s));
      A1('position', P3, 3); A1('normal', N3, 3); A1('color', new Float32Array(n * 3), 3); A1('glow', G1, 1);
      if (many) { A1('op', op, 3); A1('on', on, 3); }                    // stone joints keep following each block's own coordinates
      geo.computeBoundingBox(); geo.computeBoundingSphere();
      cache.set(sig, c = { geo, role, shade, key: g.id });
    }
    const p = g.piece = { part: g.id, key: c.key, panel: g.panel, loc: g.panel, trade: g.t, geo: c.geo, role: c.role, shade: c.shade, baked: many, halos: [], lamp: null, ox: first.ox, oy: first.oy, oz: first.oz, ry: first.ry, td: g.td, stage: g.st, low: g.lo };
    p.top = p.geo.boundingBox.max.y + p.oy; p.tris = p.role.length / 3; tris += p.tris; p.n0 = out.length;
    out.push(p);
  }
  for (const q of pieces) {                                              // glows ride on the glass when it is its own piece
    if (!q.halos.length && !q.lamp) continue;
    const p = (q.gs.find(g => g.t === 'fit') || q.gs[0]).piece;
    for (const h of q.halos) { const w = V(h.x, h.y, h.z).applyMatrix4(xf(q)).applyMatrix4(xf(p).invert()); p.halos.push({ x: w.x, y: w.y, z: w.z, s: h.s, o: h.o }); }
    if (q.lamp && !p.lamp) p.lamp = q.lamp;
  }
  out.sort((p, q) => p.stage - q.stage || p.low - q.low || p.n0 - q.n0); // inside a stage: lowest first
  out.forEach((p, i) => { p.id = i; });
  out.tris = tris;
  return out;
}

return { id: 'london_bridge', displayName: DISPLAY.name, COMB: /체인|행어|난간|철골|보행교/,      // stages whose slots are lattices: the outline goes round the whole piece, not round every bar
  SHEER: /^도장|상판|날개|도개실|측경간 보/,               // the camera may drop under the deck
  /* stages that open from the side where the most slots show: [stage name, angle, height]; measured with uk_view.js */
  LOOK: [[/^교각 석조/, 0.57, 1.42], [/^다리 날개$/, 1.6, 0.75], [/지붕과 첨탑/, 1.2, 0.72], [/^난간과/, 1.4, 1.15], [/^교각 갓돌/, 0.4, 0.75], [/맞잇기/, 1, 1.15], [/작은 탑: 윗단/, 1.4, 1], [/^체인 아래/, 1.5, 0.62], [/^측경간 보$/, 1.45, 0.72], [/^측경간 길/, 1.5, 1],
    [/^도개실/, 0.57, 1.2], [/날개의 주보/, 1.85, 0.6], [/^날개 바닥/, 1.5, 0.66], [/외장: 밑단/, 1.2, 1.42], [/외장: 아치/, 1.2, 0.85], [/외장: 둘째/, 1.45, 1.12], [/외장: 셋째/, 0.45, 0.62], [/외장: 넷째/, 0.8, 0.95], [/^지붕틀/, 0.8, 1.15], [/^슬레이트/, 1.5, 0.56], [/^첨탑과/, 1.45, 0.82], [/^길 포장/, 1.5, 0.56]],
  fitW: 166,
  NEAR: [2, 2, 6, 36],                  // the bare frames: from this height up, this far out
  displayLines: DISPLAY.lines, MODEL_H, COLOR_KEYS, ROLE_KEYS, PALETTES, ORDERS, STAGE_T, TRADE_NAME, PANEL_NAME, COUNTS: [[92, 169, 298], [92, 169, 298]],
  lede: '강 위에 마주 선 두 탑과 열리는 다리.<br>강바닥 기초부터 푸른 칠까지 완성해 보세요.', view: 1.36, head: 10, trim: 14, soloNight: 1.4,
  world: { ground: 0.9, drop: 0.98, fp: [78, 36, 5], hole: null, moat: [72, 32, 5], low: [2.8, 1.05], grass: ['grass'] }, build };
})();

SAGRADA.build = buildModel;
const LANDMARKS = [SAGRADA, PARIS_GOTHIC, SEOUL_GATE, BEIJING_TEMPLE, LONDON_BRIDGE];
let LM = SAGRADA;

/* =========================================================
   장인 (master builder): the fourth difficulty. Needs only the global THREE (r128).
   A landmark's own build() hands over its finished elements through a small hook (see master_build.js); a plan
   (master_gate.js, master_sagrada.js, master_paris.js) cuts them into site-sized parts, adds the temporary works
   and the layers that end up hidden, and puts everything in working order. No finished triangle is ever invented,
   moved or recoloured here: finished parts are only cut along planes, so the finished building is the same one.

   MASTER.compile(id, model, plan) → level { id, stages, acts, by, autos, ROLE_KEYS, PALETTES, bake(act) }
   ========================================================= */
const MASTER = (() => {
const LABEL = '장인', HINTS = 1;
/* site materials, appended to the landmark's own roles (28 is the shader's limit) */
const EXTRA = ['mconc', 'mrebar', 'mply', 'mcord', 'mbed'];
const EXTRA_PAL = [
  { mconc: '#b4b6b2', mrebar: '#a4481f', mply: '#d9a251', mcord: '#fff3c8', mbed: '#d8cfba' },
  { mconc: '#b9b0ac', mrebar: '#a8481f', mply: '#dca04c', mcord: '#ffeec0', mbed: '#dccbb0' },
  { mconc: '#9a9ba6', mrebar: '#c76c3e', mply: '#c49458', mcord: '#efe6c8', mbed: '#b5b0ac' }];
const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), HP = Math.PI / 2;
const xf = q => new THREE.Matrix4().makeRotationY(q.ry || 0).setPosition(q.ox || 0, q.oy || 0, q.oz || 0);

function compile(id, model, plan) {
  const { pieces, srcs } = model;
  const NR = model.ROLE_KEYS.length, R = {}; [...model.ROLE_KEYS, ...EXTRA].forEach((k, i) => { R[k] = i; });
  for (const q of pieces) if (q.k == null) { const m = q.part.split(':'); q.k = m[0]; q.side = m[1] || ''; q.i = +((/\d+$/.exec(m[1] || '') || [0])[0]); }
  const stages = [], acts = [], problems = [], scenes = [];
  let stage = null, order = 0;

  /* ---------- finished elements: source primitives, and cutting them ---------- */
  srcs.forEach((o, si) => { o.si = si; o.b.forEach((b, i) => { b.n = i; b.cut = [0, 0, 0]; b.u = ''; b.lids = []; b.role = o.r[b.s]; bound(o, b); }); o.home = pieces.find(q => (q.src || q) === o); });
  function bound(o, b) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = b.s * 3; i < b.e * 3; i += 3) for (let a = 0; a < 3; a++) { const v = o.p[i + a]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
    b.lo = lo; b.hi = hi; b.c = lo.map((v, a) => (v + hi[a]) / 2); return b;
  }
  const like = (b, s, e) => ({ s, e, t: b.t, w: b.w, n: b.n, cut: b.cut.slice(), u: b.u, lids: b.lids.slice(), role: b.role, tag: b.tag });
  const pushV = (o, q, r, g) => { o.p.push(q.p[0], q.p[1], q.p[2]); o.n.push(q.n[0], q.n[1], q.n[2]); o.r.push(r); o.s.push(q.s); o.g.push(g); };
  /* saw one primitive at axis a = v; with lids, the raw face is closed (a mortar bed, or bare material) until its neighbour stands */
  function saw(o, b, a, v, lid) {
    const sides = [[], []], rim = [];
    const vert = i => ({ p: o.p.slice(i * 3, i * 3 + 3), n: o.n.slice(i * 3, i * 3 + 3), s: o.s[i] });
    const mix = (A, B) => { const t = (v - A.p[a]) / (B.p[a] - A.p[a]), l = (x, y) => x + (y - x) * t, q = { p: A.p.map((x, i) => l(x, B.p[i])), n: A.n.map((x, i) => l(x, B.n[i])), s: l(A.s, B.s) }; q.p[a] = v; return q; };
    for (let i = b.s; i < b.e; i += 3) {
      const T = [vert(i), vert(i + 1), vert(i + 2)], r = o.r[i], g = o.g[i], pts = [];
      for (const s of [0, 1]) {
        const inside = q => s ? q.p[a] >= v : q.p[a] <= v, poly = [];
        for (let k = 0; k < 3; k++) { const A = T[k], B = T[(k + 1) % 3]; if (inside(A)) poly.push(A); if ((A.p[a] - v) * (B.p[a] - v) < -1e-14) { const q = mix(A, B); poly.push(q); if (!s) pts.push(q.p); } }
        if (poly.length > 2 && (poly.some(q => Math.abs(q.p[a] - v) > 1e-9) || !s)) for (let k = 1; k < poly.length - 1; k++) sides[s].push([poly[0], poly[k], poly[k + 1], r, g]);
      }
      if (pts.length < 2) for (const q of T) if (Math.abs(q.p[a] - v) < 1e-9) pts.push(q.p);
      if (pts.length === 2) rim.push(pts);
    }
    const res = sides.map((ts, s) => { if (!ts.length) return null; const nb = like(b, o.s.length, 0); for (const [A, B, C, r, g] of ts) for (const q of [A, B, C]) pushV(o, q, r, g); nb.e = o.s.length; nb.cut[a] = b.cut[a] + s; return bound(o, nb); });
    if (lid && res[0] && res[1]) {
      const faces = capOf(rim, a), role = a === 1 && b.role < NR && lid !== true ? R[lid] : b.role, [u, w] = [[1, 2], [0, 2], [0, 1]][a];
      for (const s of a === 1 ? [0] : [0, 1]) if (faces.length) {
        const N = [0, 0, 0]; N[a] = s ? -1 : 1; const l = { s: o.s.length, e: 0, twin: res[1 - s] };
        for (let f of faces) { const [A, B, C] = f, sg = (B[1] - A[1]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[1] - A[1]); if ((a === 1 ? sg : -sg) * N[a] < 0) f = [A, C, B]; for (const q of f) { const p = [0, 0, 0]; p[a] = v - N[a] * 0.03; p[u] = q[0]; p[w] = q[1]; pushV(o, { p, n: N, s: a === 1 ? 1.02 : 0.86 }, role, 0); } }
        l.e = o.s.length; res[s].lids.push(l);
      }
    }
    return res;
  }
  /* chain the cut segments into loops, outer ones with their holes */
  function loopsOf(rim, a) {
    const [u, w] = [[1, 2], [0, 2], [0, 1]][a], K = p => Math.round(p[u] * 200) + ',' + Math.round(p[w] * 200), at = new Map(), seg = [], seen = new Set();
    for (const [p, q] of rim) { const k = K(p), l = K(q); if (k === l) continue; const id = k < l ? k + '|' + l : l + '|' + k; if (seen.has(id)) continue; seen.add(id); const s = { k, l, p, q, used: false }; seg.push(s); for (const c of [k, l]) { if (!at.has(c)) at.set(c, []); at.get(c).push(s); } }
    const loops = [];
    for (const s of seg) { if (s.used) continue; s.used = true; const pts = [s.p], keys = [s.k]; let end = s.l, pt = s.q; while (end !== s.k) { pts.push(pt); keys.push(end); const nx = at.get(end).find(x => !x.used); if (!nx) break; nx.used = true; if (nx.k === end) { end = nx.l; pt = nx.q; } else { end = nx.k; pt = nx.p; } } if (end === s.k && pts.length > 2) loops.push(pts.map(p => new THREE.Vector2(p[u], p[w]))); }
    const area = l => Math.abs(THREE.ShapeUtils.area(l)), inPoly = (p, l) => { let c = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i].y > p.y) !== (l[j].y > p.y) && p.x < (l[j].x - l[i].x) * (p.y - l[i].y) / (l[j].y - l[i].y) + l[i].x) c = !c; return c; };
    loops.sort((x, y) => area(y) - area(x)); const outer = [];
    for (const l of loops) { if (area(l) < 0.02) continue; const host = outer.find(o => inPoly(l[0].clone().lerp(l[1], 0.5), o.l)); if (host && !host.h.some(h => inPoly(l[0], h))) host.h.push(l); else if (!host) outer.push({ l, h: [] }); }
    return outer;
  }
  function capOf(rim, a) {
    const out = [], outer = loopsOf(rim, a);
    for (const { l, h } of outer) { if (THREE.ShapeUtils.area(l) < 0) l.reverse(); h.forEach(x => { if (THREE.ShapeUtils.area(x) > 0) x.reverse(); }); const all = [l, ...h].flat(); try { for (const f of THREE.ShapeUtils.triangulateShape(l, h)) out.push(f.map(i => [all[i].x, all[i].y])); } catch (e) { /* an open outline simply gets no lid */ } }
    return out;
  }
  /* cut every matching primitive of the matching sources; vals are in the source's own frame (y is world height unless the piece is raised) */
  function cut(ks, bf, a, vals, lid) {
    const AX = { x: 0, y: 1, z: 2 }[a];
    for (const o of srcs) { if (!o.home || !match(ks, o.home.k)) continue;
      const out = []; for (const b0 of o.b) { let l = [b0]; if (!bf || bf(b0, o)) for (const v of vals) l = l.flatMap(b => { if (b.hi[AX] <= v + 0.03) return [b]; if (b.lo[AX] >= v - 0.03) { b.cut[AX]++; return [b]; } return saw(o, b, AX, v, lid).filter(Boolean); }); out.push(...l); } o.b = out; }
  }
  /* sort one primitive's triangles into named parts, e.g. the boards under a tile field and the tiles on it */
  function part(ks, bf, fn) {
    for (const o of srcs) { if (!o.home || !match(ks, o.home.k)) continue; const out = [];
      for (const b of o.b) { if (bf && !bf(b, o)) { out.push(b); continue; } const g = new Map(); for (let i = b.s; i < b.e; i += 3) { const k = fn(o, i, b); if (!g.has(k)) g.set(k, []); g.get(k).push(i); }
        if (g.size === 1) { b.u = [...g.keys()][0]; b.role = o.r[b.s]; out.push(b); continue; }
        for (const [k, L] of g) { const nb = like(b, o.s.length, 0); for (const i of L) for (let j = i; j < i + 3; j++) pushV(o, { p: o.p.slice(j * 3, j * 3 + 3), n: o.n.slice(j * 3, j * 3 + 3), s: o.s[j] }, o.r[j], o.g[j]); nb.e = o.s.length; nb.u = k; nb.role = o.r[nb.s]; out.push(bound(o, nb)); } }
      o.b = out; }
  }
  /* the model's walls are outer faces only; give each course its thickness: a bed on top and the inner face, both dropped once the building is closed.
     skip(ax, az, bx, bz) names outline edges that are only seams inside the building */
  function lining(ks, bf, o) {
    for (const src of srcs) { if (!src.home || !match(ks, src.home.k)) continue; for (const b of src.b) { if (bf && !bf(b, src)) continue; const y = (b.lo[1] + b.hi[1]) / 2 + 0.0137, rim = [];
      for (let i = b.s; i < b.e; i += 3) { const P = [0, 1, 2].map(j => src.p.slice((i + j) * 3, (i + j) * 3 + 3)), c = []; for (let k = 0; k < 3; k++) { const A = P[k], B = P[(k + 1) % 3]; if ((A[1] - y) * (B[1] - y) < 0) { const t = (y - A[1]) / (B[1] - A[1]); c.push([A[0] + (B[0] - A[0]) * t, y, A[2] + (B[2] - A[2]) * t]); } } if (c.length === 2) rim.push(c); }
      const l = { s: src.s.length, e: 0, until: o.until }, role = R[o.role], y1 = b.hi[1] - 0.03, y0 = b.lo[1];
      for (const { l: loop } of loopsOf(rim, 1)) {
        const pts = loop.filter((p, i) => { const a = loop[(i + loop.length - 1) % loop.length], c = loop[(i + 1) % loop.length]; return Math.abs((p.x - a.x) * (c.y - p.y) - (p.y - a.y) * (c.x - p.x)) > 0.02; }), n = pts.length; if (n < 3) continue;
        const E = pts.map((p, i) => { const q = pts[(i + 1) % n], d = q.clone().sub(p).normalize(), t = o.skip && o.skip(p.x, p.y, q.x, q.y) ? 0 : o.t; return { p: new THREE.Vector2(p.x - d.y * t, p.y + d.x * t), d, t }; });      // loops run counter-clockwise: inside is on the left
        const inn = pts.map((p, i) => { const A = E[(i + n - 1) % n], B = E[i], k = A.d.x * B.d.y - A.d.y * B.d.x; if (Math.abs(k) < 0.05) return B.p.clone(); const w = B.p.clone().sub(A.p), t = (w.x * B.d.y - w.y * B.d.x) / k; return A.p.clone().addScaledVector(A.d, t); });
        const quad = (A, B, C, D, N, k) => { for (const q of [A, B, C, A, C, D]) pushV(src, { p: q, n: N, s: k }, role, 0); };
        for (let i = 0; i < n; i++) { if (!E[i].t) continue; const j = (i + 1) % n, a = pts[i], b2 = pts[j], c = inn[j], d = inn[i], N = [-E[i].d.y, 0, E[i].d.x]; quad([a.x, y1, a.y], [d.x, y1, d.y], [c.x, y1, c.y], [b2.x, y1, b2.y], [0, 1, 0], 1.02); quad([d.x, y0, d.y], [c.x, y0, c.y], [c.x, y1, c.y], [d.x, y1, d.y], N, 0.8); }
      }
      l.e = src.s.length; if (l.e > l.s) b.lids.push(l); } }
  }
  const match = (ks, k) => ks == null || (ks instanceof RegExp ? ks.test(k) : (' ' + ks + ' ').includes(' ' + k + ' '));
  let els = null;
  function elements() {
    if (els) return els; els = [];
    const v = V(0, 0, 0);
    pieces.forEach((q, qi) => { const o = q.src || q, m = xf(q); q.m = m; q.qi = qi;
      for (const b of o.b) { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = b.s; i < b.e; i++) { v.set(o.p[i * 3], o.p[i * 3 + 1], o.p[i * 3 + 2]).applyMatrix4(m); for (let a = 0; a < 3; a++) { const x = v.getComponent(a); if (x < lo[a]) lo[a] = x; if (x > hi[a]) hi[a] = x; } }
        els.push({ q, o, b, k: q.k, side: q.side, i: q.i, t: b.t, w: b.w, n: b.n, u: b.u, cut: b.cut, role: b.role, tag: b.tag, lo, hi, c: lo.map((x, a) => (x + hi[a]) / 2), act: null }); } });
    return els;
  }

  /* ---------- temporary works: small sources sculpted here ---------- */
  let cur = null;
  const sculpt = fn => { const was = cur; cur = { p: [], n: [], r: [], s: [], g: [], f: [], b: [], temp: true, si: 'T' + order++ }; fn(); const o = cur; cur = was; const b = { s: 0, e: o.s.length, n: 0, cut: [0, 0, 0], u: '', lids: [], role: o.r[0] }; bound(o, b); o.b = [b]; return o; };
  let fine = 0;                                                            // 1 while the small members are made that a weak phone leaves out
  const small = (on, f) => { if (on) fine = 1; f(); fine = 0; };
  function tri(a, b, c, role, k) { const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(), f = (n.y > 0.55 ? 1.09 : n.y < -0.55 ? 0.74 : 0.96) * (k || 1); for (const p of [a, b, c]) { cur.p.push(p.x, p.y, p.z); cur.n.push(n.x, n.y, n.z); cur.r.push(role); cur.s.push(f); cur.g.push(0); cur.f.push(fine); } }
  const solid = (geo, m, role, k) => { const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, p = i => V(P.getX(i), P.getY(i), P.getZ(i)).applyMatrix4(m); for (let i = 0; i < P.count; i += 3) tri(p(i), p(i + 1), p(i + 2), role, k); };
  const BOX = new THREE.BoxGeometry(1, 1, 1), M4 = (pos, rot, scl) => new THREE.Matrix4().compose(V(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(rot || [0, 0, 0]), 'YXZ')), scl ? V(...scl) : V(1, 1, 1));
  const box = (w, h, d, pos, role, k, rot) => solid(BOX, M4(pos, rot, [w, h, d]), R[role], k);
  const barGeo = {};
  function bar(a, b, r, role, segs, k) { segs = segs || 4; const A = V(...a), B = V(...b), d = B.clone().sub(A), L = d.length(), g = barGeo[segs] = barGeo[segs] || new THREE.CylinderGeometry(1, 1, 1, segs, 1, segs < 5); solid(g, new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(UP, d.normalize()), V(r, L, r)), R[role], k); }
  const disc = (r, h, pos, role, segs, k) => solid(new THREE.CylinderGeometry(r, r, h, segs || 10), M4(pos), R[role], k);
  const extr = (pts, holes, depth, m, role, k) => { const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))); for (const h of holes || []) sh.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1])))); solid(new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }), m || new THREE.Matrix4(), R[role], k); };
  /* a tie between two bars: a thin flat strip seen from both sides, half of what a round one costs */
  function strip(a, b, h, role, k) { const A = V(a[0], a[1] - h, a[2]), B = V(b[0], b[1] - h, b[2]), C = V(b[0], b[1] + h, b[2]), D = V(a[0], a[1] + h, a[2]); tri(A, B, C, R[role], k); tri(A, C, D, R[role], k); tri(A, C, B, R[role], k); tri(A, D, C, R[role], k); }
  /* a cage of upright bars tied by hoops: real thin bars, square section w × d or round (w = radius) */
  function cage(w, d, y0, y1, n, hoops, r, round) {
    r = r || 0.11; const P = []; if (round) for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; P.push([w * Math.cos(a), w * Math.sin(a)]); } else { const c = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]]; for (let i = 0; i < 4; i++) { const m = Math.max(1, Math.round(n / 4)); for (let j = 0; j < m; j++) P.push([c[i][0] + (c[(i + 1) % 4][0] - c[i][0]) * j / m, c[i][1] + (c[(i + 1) % 4][1] - c[i][1]) * j / m]); } }
    for (const [x, z] of P) bar([x, y0, z], [x, y1, z], r * 1.1, 'mrebar', 3);
    const C = round ? P : [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
    for (let h = 0; h < hoops; h++) { const y = y0 + (y1 - y0) * (h + 0.5) / hoops; small(h % 2, () => C.forEach((p, i) => { const q = C[(i + 1) % C.length]; strip([p[0] * 1.06, y, p[1] * 1.06], [q[0] * 1.06, y, q[1] * 1.06], r * 0.8, 'mrebar', 0.86); })); }
  }
  /* a mat of crossing bars, w × d */
  function mat(w, d, nx, nz, r) { r = r || 0.12; for (let i = 0; i < nx; i++) { const x = -w / 2 + w * (i + 0.5) / nx; bar([x, 0, -d / 2], [x, 0, d / 2], r, 'mrebar', 4); } for (let i = 0; i < nz; i++) { const z = -d / 2 + d * (i + 0.5) / nz; bar([-w / 2, r * 1.7, z], [w / 2, r * 1.7, z], r, 'mrebar', 4, 0.88); } }
  /* a boarded shutter panel with walers and a raking prop, standing along x, its boards facing −z */
  function shutter(w, h, prop) { box(w, h, 0.22, [0, h / 2, 0.11], 'mply'); const n = Math.max(2, Math.round(w / 2.4)); for (let i = 0; i < n; i++) small(i % 2, () => box(0.3, h + 0.3, 0.34, [-w / 2 + w * (i + 0.5) / n, h / 2 + 0.1, 0.38], 'mply', 0.76)); for (const y of [0.25, 0.75]) box(w, 0.28, 0.24, [0, h * y, 0.62], 'mply', 0.66); if (prop) bar([0, h * 0.75, 0.7], [0, 0, 0.7 + h * 0.6], 0.15, 'mply', 4, 0.7); }
  /* one bay of working platform: two pairs of standards, ledgers, a brace and a boarded deck at each lift */
  function platform(w, d, y0, lifts, step, o) { o = o || {}; const pole = o.pole || 'mply', r = o.r || 0.2, top = y0 + lifts * step + (o.over == null ? 1.6 : o.over); for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) bar([x, y0, z], [x, top, z], r, pole, 5, 0.82); for (let i = 1; i <= lifts; i++) { const y = y0 + i * step; for (const z of [-d / 2, d / 2]) bar([-w / 2 - 0.4, y - 0.25, z], [w / 2 + 0.4, y - 0.25, z], r * 0.8, pole, 4, 0.78); for (const x of [-w / 2, w / 2]) bar([x, y - 0.25, -d / 2 - 0.3], [x, y - 0.25, d / 2 + 0.3], r * 0.8, pole, 4, 0.78); const nb = 3; for (let k = 0; k < nb; k++) box(w + 0.5, 0.16, d / nb - 0.1, [0, y, -d / 2 + d * (k + 0.5) / nb], 'mply', 0.95 + 0.07 * (k % 2)); small(1, () => bar([(i % 2 ? -1 : 1) * w / 2, y - step, d / 2], [(i % 2 ? 1 : -1) * w / 2, y - 0.3, d / 2], r * 0.65, pole, 3, 0.74)); } }
  /* arch centering in the x–y plane, depth d: ribs, tie, struts and lagging boards under the arch line pts (left → right) */
  function centering(pts, yb, d, ribs, o) { o = o || {}; const role = o.role || 'mply', n = pts.length, x0 = pts[0][0], x1 = pts[n - 1][0], ys = Math.min(pts[0][1], pts[n - 1][1]), t = o.t || 0.4; for (let k = 0; k < ribs; k++) { const z = ribs === 1 ? 0 : -d / 2 + t / 2 + (d - t) * k / (ribs - 1); for (let i = 0; i + 1 < n; i++) bar([pts[i][0], pts[i][1] - t * 0.9, z], [pts[i + 1][0], pts[i + 1][1] - t * 0.9, z], t * 0.55, role, 4, 0.82); bar([x0, ys - t, z], [x1, ys - t, z], t * 0.5, role, 4, 0.74); const m = pts[n >> 1]; bar([m[0], ys - t, z], [m[0], m[1] - t, z], t * 0.45, role, 4, 0.74); for (const e of o.legs === false ? [] : [x0 + t * 0.6, x1 - t * 0.6]) bar([e, yb, z], [e, ys - t, z], t * 0.55, role, 4, 0.78); } if (!o.bare) for (let i = 0; i + 1 < n; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], L = Math.hypot(bx - ax, by - ay); solid(BOX, M4([(ax + bx) / 2, (ay + by) / 2 - t * 0.28, 0], [0, 0, Math.atan2(by - ay, bx - ax)], [L * 0.93, t * 0.4, d]), R[role], 1 + 0.06 * (i % 2)); } }
  /* a lumpy fill layer: a block with a slightly uneven top */
  function lump(w, h, d, role, k, seed) { box(w, h, d, [0, h / 2, 0], role, k); let s = seed || 7; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647; const n = Math.max(3, Math.round(w * d / 14)); for (let i = 0; i < n; i++) { const q = 0.35 + 0.45 * rnd(); solid(new THREE.OctahedronGeometry(1, 0), M4([(rnd() - 0.5) * (w - 1.4), h, (rnd() - 0.5) * (d - 1.4)], [0, rnd() * 3, 0], [q * 1.5, q * 0.3, q * 1.2]), R[role], (k || 1) * (0.86 + 0.26 * rnd())); } }

  /* ---------- acts ---------- */
  /* start a stage: everything added until the next call belongs to it */
  function begin(name, cap, o) { stage = Object.assign({ i: stages.length, name, cap, kind: 'place', auto: [] }, o); stages.push(stage); return stage.i; }
  function act(id, o) { const a = Object.assign({ aid: stage.i + '/' + id, stage: stage.i, kind: 'place', label: '', key: null, mem: new Map(), temp: false, until: null, after: null, seq: null, td: 0.9, n0: acts.length }, o); a.key = stage.i + ':' + (a.key || a.label); acts.push(a); return a; }
  /* claim finished elements for this stage: f selects, idf names the part, o gives label / order / options (values or functions of the element) */
  function take(f, idf, o) {
    const by = new Map(), val = (x, e) => typeof x === 'function' ? x(e) : x; o = o || {}; let last = null;
    for (const e of elements()) { if (e.act || !f(e)) continue; const id = idf ? idf(e) : e.k + e.side + e.i; let a = by.get(id); if (!a) { a = act(id, { label: val(o.label, e), key: val(o.key, e), seq: o.seq == null ? null : val(o.seq, e), after: o.after, fill: o.fill, grp: o.grp ? o.grp(e) : null, td: e.q.td, panel: e.q.panel, perm: true, replaces: null, soft: o.soft }); by.set(id, a); } if (!a.mem.has(e.q)) a.mem.set(e.q, []); a.mem.get(e.q).push(e.b); e.act = a; last = a; }
    if (!last) problems.push('stage ' + stage.i + ' ' + stage.name + ': nothing taken for ' + (o.label && !(o.label instanceof Function) ? o.label : '?'));
    return [...by.values()];
  }
  /* finished elements nobody has to place: 'before' the first stage, or silently once they are covered */
  function auto(f, at) { let n = 0; for (const e of elements()) if (!e.act && f(e)) { e.act = { auto: true, at }; n++; } if (!n) problems.push('auto found nothing at ' + at); }
  /* a temporary part; until: the stage at whose end it is covered and dropped without a move of its own */
  function temp(id, src, pos, o) { const q = { src, ox: pos[0], oy: pos[1], oz: pos[2], ry: pos[3] || 0 }; const a = act(id, Object.assign({ temp: true, label: '' }, o)); a.mem.set(q, src.b); return a; }
  /* something that is on site from the start and only ever gets removed */
  function dig(id, src, pos, o) { const a = temp(id, src, pos, Object.assign({ kind: 'remove', from: -1 }, o)); return a; }
  /* scenery nobody handles (the walls of the pit): shown from the end of stage `from` to the end of stage `until` */
  const scene = (src, pos, from, until) => { const q = { src, ox: pos[0], oy: pos[1], oz: pos[2], ry: pos[3] || 0 }; scenes.push({ mem: new Map([[q, src.b]]), from, until }); };
  /* removal of temporary parts placed earlier; g groups them */
  function strike(f, g, o) { const by = new Map(); let n = 0; for (const a of acts) { if (!a.temp || a.kind !== 'place' || a.gone || a.until != null || !f(a)) continue; n++; const id = g ? g(a) : a.aid; let r = by.get(id); if (!r) { r = act('x' + id, Object.assign({ kind: 'remove', temp: true, td: a.td }, o, { label: typeof o.label === 'function' ? o.label(a) : o.label, from: a.stage })); by.set(id, r); } r.from = Math.max(r.from, a.stage); for (const [q, l] of a.mem) r.mem.set(q, l); a.gone = r; } if (!n) problems.push('strike found nothing in ' + stage.name); return [...by.values()]; }
  /* the same finished surfaces in another colour, lying a hair under the final coat; the final coat takes their place */
  function undercoat(f, idf, role, o) {
    const by = new Map();
    for (const e of elements()) { if (!f(e)) continue; const id = idf ? idf(e) : e.k + e.side + e.i; let a = by.get(id); if (!a) { a = act(id, Object.assign({ temp: true, td: e.q.td, recolour: role, of: new Set() }, o, { label: typeof o.label === 'function' ? o.label(e) : o.label, seq: typeof o.seq === 'function' ? o.seq(e) : o.seq, grp: o.grp ? o.grp(e) : null })); by.set(id, a); } if (!a.mem.has(e.q)) a.mem.set(e.q, []); a.mem.get(e.q).push(e.b); a.of.add(e); }
    return [...by.values()];
  }
  const api = { R, V, pieces, srcs, stages, acts, cut, part, lining, elements, begin, take, auto, temp, dig, scene, strike, undercoat, sculpt, box, bar, disc, extr, tri, cage, mat, shutter, platform, centering, lump, M4, HP, bound, xf };
  plan(api);

  /* ---------- finishing: baking on demand, bounds, order ---------- */
  const loose = elements().filter(e => !e.act); if (loose.length) { const m = {}; for (const e of loose) { const k = e.k + '/' + e.t + (e.w ? '+' : '') + '/' + e.n + '/' + e.u; m[k] = (m[k] || 0) + 1; } problems.push('unclaimed: ' + JSON.stringify(m).slice(0, 1500)); }
  const paintOver = new Map(); for (const a of acts) if (a.of) for (const e of a.of) paintOver.set(e, a);
  for (const e of els) { const u = paintOver.get(e); if (u && e.act && e.act.aid) (e.act.under = e.act.under || new Set()).add(u); }
  for (const a of acts) { const w = V(0, 0, 0); a.lo = [1e9, 1e9, 1e9]; a.hi = [-1e9, -1e9, -1e9]; for (const [q, l] of a.mem) { const m = xf(q), o = q.src || q; for (const b of l) for (let c = 0; c < 8; c++) { w.set(c & 1 ? b.hi[0] : b.lo[0], c & 2 ? b.hi[1] : b.lo[1], c & 4 ? b.hi[2] : b.lo[2]).applyMatrix4(m); for (let x = 0; x < 3; x++) { const v = w.getComponent(x); if (v < a.lo[x]) a.lo[x] = v; if (v > a.hi[x]) a.hi[x] = v; } } } a.low = a.lo[1]; a.top = a.hi[1]; a.c = a.lo.map((v, i) => (v + a.hi[i]) / 2); if (a.of) a.of = null; }
  /* night lights: every halo and lamp of the finished model goes to the act that brings its glass (or, failing that, the last act of its part) */
  for (const a of acts) { a.halos = []; a.lamp = null; }
  for (const q of pieces) { if (!(q.halos && q.halos.length) && !q.lamp) continue; let best = null, bs = -1; for (const e of els) if (e.q === q && e.act && e.act.aid) { const s = e.act.stage + (e.t === 'glazing' ? 1000 : 0); if (s > bs) { bs = s; best = e.act; } } if (!best) { problems.push('no act for the lights of ' + q.part); continue; }
    const m = xf(best.mem.keys().next().value).invert().multiply(xf(q)), to = h => { const w = V(h.x, h.y, h.z).applyMatrix4(m); return { x: w.x, y: w.y, z: w.z, s: h.s, o: h.o }; }; for (const h of q.halos || []) best.halos.push(to(h)); if (q.lamp && !best.lamp) best.lamp = to(q.lamp); }
  acts.sort((p, q) => p.stage - q.stage || (p.kind === 'remove' ? q.top - p.top : p.low - q.low) || p.n0 - q.n0);
  for (const a of acts) if (a.recolour) { a.rec = {}; for (const k in a.recolour) a.rec[k === 'all' ? k : R[k]] = R[a.recolour[k]]; }
  acts.forEach((a, i) => { a.id = i; }); const by = stages.map((s, i) => acts.filter(a => a.stage === i));
  /* a lid may go once the part on its other side stands */
  const actOf = new Map(); for (const e of els) { if (!actOf.has(e.q)) actOf.set(e.q, new Map()); actOf.get(e.q).set(e.b, e.act); }
  const lidUntil = (q, l) => { if (l.until) return l.until(); const m = actOf.get(q); if (!m) return null; let t = -1; const walk = b => { const a = m.get(b); if (a) t = Math.max(t, a.auto ? (a.at === 'before' ? -1 : a.at) : a.stage); }; const heirs = twins(q, l.twin); heirs.forEach(walk); return t; };
  /* a twin that was itself cut again lives on in the primitives that share its number */
  function twins(q, b) { const o = q.src || q; return o.b.includes(b) ? [b] : o.b.filter(x => x.n === b.n && x.lo.every((v, i) => v >= b.lo[i] - 0.05 && x.hi[i] <= b.hi[i] + 0.05)); }

  /* geometry of one act, in the frame of its first member (or the world); repeats share it */
  const cache = new Map(), n3 = new THREE.Matrix3();
  const sigOf = a => { const f = a.mem.keys().next().value, inv = xf(f).invert(); return (a.rec ? 'rec' : '') + [...a.mem].map(([q, l]) => (q.src || q).si + '|' + l.map(b => b.s + '-' + b.e).join() + '|' + inv.clone().multiply(xf(q)).elements.map(e => Math.round(e * 100) || 0).join()).join('/'); };
  function gather(list, world, lids, sink) {                              // list: [q, prims, recolour, stage]; sink collects vertices
    const v = V(0, 0, 0);
    for (const [q, l, m, rec] of list) { const o = q.src || q; n3.setFromMatrix4(m);
      const run = (s, e) => { for (let i = s; i < e; i++) { if (sink.coarse && o.f && o.f[i]) continue; const x = i * 3; sink.op.push(o.p[x], o.p[x + 1], o.p[x + 2]); sink.on.push(o.n[x], o.n[x + 1], o.n[x + 2]); v.set(o.p[x], o.p[x + 1], o.p[x + 2]).applyMatrix4(m); sink.p.push(v.x, v.y, v.z); v.set(o.n[x], o.n[x + 1], o.n[x + 2]).applyMatrix3(n3).normalize(); sink.n.push(v.x, v.y, v.z); sink.r.push(rec == null ? o.r[i] : rec[o.r[i]] == null ? rec.all : rec[o.r[i]]); sink.s.push(o.s[i]); sink.g.push(rec == null ? o.g[i] : 0); } };
      for (const b of l) { if (lids !== 'only') run(b.s, b.e); if (lids) for (const d of b.lids) if (lids === true || lids === 'only' && d.keep) run(d.s, d.e); } }
    return sink;
  }
  const sink = () => ({ p: [], n: [], op: [], on: [], r: [], s: [], g: [] });
  function geoOf(k) {
    const g = new THREE.BufferGeometry(), A = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s)), n = k.r.length, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { col[i * 3] = k.r[i]; col[i * 3 + 1] = k.s[i] < 1 ? Math.pow(k.s[i], 1.35) : k.s[i]; }
    A('position', k.p, 3); A('normal', k.n, 3); A('glow', k.g, 1); A('op', k.op, 3); A('on', k.on, 3); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
  }
  function bake(a) {
    if (a.geo) return a; const f = a.mem.keys().next().value, sig = a.sig = a.sig || sigOf(a); let c = cache.get(sig);
    if (!c) { const inv = xf(f).invert(), all = a.cover ? [...a.mem, ...a.cover] : [...a.mem], k = gather(all.map(([q, l]) => [q, l, inv.clone().multiply(xf(q)), a.rec || null]), false, true, sink()); cache.set(sig, c = { geo: geoOf(k), role: Uint8Array.from(k.r), shade: Float32Array.from(k.s), uses: 0 }); }
    c.uses++; a.geo = c.geo; a.role = c.role; a.shade = c.shade; a.baked = true; a.ox = f.ox || 0; a.oy = f.oy || 0; a.oz = f.oz || 0; a.ry = f.ry || 0; a.tris = c.role.length / 3; return a;
  }
  function free(a) { if (!a.geo) return; const c = cache.get(a.sig); a.geo = null; if (--c.uses <= 0) { c.geo.dispose(); cache.delete(a.sig); } }
  /* one world-space geometry from many acts (for finished work, standing temporary works, …) */
  const merge = (list, coarse) => { const k = sink(); k.coarse = coarse; gather(list.flatMap(a => [...a.mem].map(([q, l]) => [q, l, xf(q), a.rec || null])), true, false, k); return k.r.length ? geoOf(k) : null; };
  const autosAt = s => { const m = new Map(); for (const e of els) if (e.act.auto && e.act.at === s) { if (!m.has(e.q)) m.set(e.q, []); m.get(e.q).push(e.b); } return m.size ? [{ mem: m }] : []; };
  /* the lids still open to view once stage s is done */
  const lidGeo = s => { const k = sink(); for (const e of els) { const st = e.act.auto ? (e.act.at === 'before' ? -1 : e.act.at) : e.act.stage; if (st > s || !e.b.lids.length) continue; const L = e.b.lids.filter(l => { l.till = l.till || new Map(); if (!l.till.has(e.q)) l.till.set(e.q, lidUntil(e.q, l)); return l.till.get(e.q) > s; }); if (!L.length) continue; gather([[e.q, L.map(l => ({ s: l.s, e: l.e, lids: [] })), xf(e.q), null]], true, false, k); } for (const a of acts) if (a.cover && a.stage <= s && a.coverUntil > s) gather(a.cover.map(([q, l]) => [q, l, xf(q), null]), true, false, k); return k.r.length ? geoOf(k) : null; };

  const level = { id, label: LABEL, stages, acts, scenes, by, problems, bake, free, merge, autosAt, lidGeo, els, xf, ROLE_KEYS: [...model.ROLE_KEYS, ...EXTRA], PALETTES: model.PALETTES.map((p, i) => Object.assign({}, p, EXTRA_PAL[i])) };
  return level;
}
/* what stands after stage s is complete, besides the finished work: temporary parts nobody has removed or covered yet */
const standing = (L, s) => L.scenes.filter(a => a.from <= s && a.until > s).concat(L.acts.filter(a => a.temp && (a.kind === 'remove' ? a.from <= s && a.stage > s : a.stage <= s && !a.gone && (a.until == null || a.until > s) && !(a.painted <= s))));
/* fold the ordering rules into a.needs (ids inside the same stage). table: the support graph worked out by master_check.js */
function applyNeeds(L, table) {
  L.by.forEach((list, s) => { const t = table && table[s]; list.forEach((a, i) => { const n = new Set((t && t[i] || []).map(j => list[j].id)); for (const b of list) { if (b === a) continue; if (a.seq != null && b.seq != null && b.seq === a.seq - 1 && (a.grp == null || b.grp == null || a.grp === b.grp)) n.add(b.id); if (a.after && a.after(a, b)) n.add(b.id); } a.needs = [...n]; }); });
  for (const a of L.acts) if (a.under) for (const u of a.under) u.painted = Math.max(u.painted == null ? -1 : u.painted, a.stage);
  return L;
}
return { LABEL, HINTS, EXTRA, EXTRA_PAL, compile, standing, applyNeeds, xf };
})();

/* 숭례문, 장인: from staking out to paving, the way a Joseon gate is put up. Plan for MASTER.compile(). */
const MASTER_GATE = K => {
  const { R, begin, take, auto, temp, dig, scene, strike, undercoat, sculpt, cut, part, box, bar, lump, platform, centering, elements } = K;
  const yy = y => 20.2 + (y - 20.2) * 1.1, PX = 41, PZ = 21.4, G0 = 4.6, PB = -1.1, long = S => S === 'S' || S === 'N';
  const wood = e => e.role === R.wood, BR = /^br[kcq]/;

  /* ---------- cutting the finished parts to site size ---------- */
  const isle = b => b.n === 2 || b.n === 3;
  cut('isle', isle, 'x', [-PX, PX]); cut('isle', isle, 'z', [-PZ, PZ]); cut('isle', b => b.n === 2, 'y', [PB]);
  cut('pad', null, 'x', [13.7, 27.4]); 
  const COURSE = [7.6, 9.5, 11.4, 13.3, 15.2, 17.1];                      // on the joints the stone shader draws
  cut('bs', b => b.n < 3, 'y', COURSE, 'mbed'); cut('bs', b => b.n < 3, 'z', [-13, 13]);
  cut('ctr', null, 'y', COURSE, 'mbed');
  cut('wl', null, 'y', [7.6, 11.4], 'mbed');
  cut('plat', null, 'x', [12, 24]);
  cut('purlin', b => b.hi[0] - b.lo[0] > 20, 'x', [-9, 9]); cut('ceil', null, 'x', [-9, 9]);
  cut('deck', b => b.hi[1] - b.lo[1] < 0.6, 'x', [9.5, 18.5]);
  part('tile1 tile2', null, (o, i, b) => b.n === 0 ? (o.r[i] === R.red ? 'under' : o.r[i] === R.ridge ? 'edge' : 'bed') : (o.r[i] === R.ridge ? 'cap' : 'rib'));
  for (const [k, z, x] of [['tile1', 13.2, 32.4], ['tile2', 7.6, 25]]) { cut(k, (b, o) => b.u === 'bed' && long(o.home.side), 'z', [z]); cut(k, (b, o) => b.u === 'bed' && !long(o.home.side), 'x', [x]); }
  part('raft1 raft2', b => b.role === R.wood, (o, i, b) => { const n = (b.e - b.s) / 3; return n > 40 ? 'batten' : n > 12 ? 'round' : o.lastSweep == null || b.n < o.lastSweep ? 'flying' : 'upper'; });
  for (const o of K.srcs) if (/^raft/.test(o.home.k)) { const sw = Math.min(...o.b.filter(b => b.u === 'batten').map(b => b.n)); for (const b of o.b) if (b.u === 'flying' && b.n > sw) b.u = 'upper'; }
  /* one stone course of the base: which one an element belongs to */
  const C = [4.7, 7.6, 9.5, 11.4, 13.3, 15.2, 17.1, 30], course = e => { for (let i = 0; i < 7; i++) if (e.c[1] < C[i + 1]) return i; };
  const bandOf = e => (e.k === 'bs' && e.n < 3 ? e.cut[2] : 0);

  /* ---------- 1 staking out ---------- */
  const HALF = { S: 'S', E: 'S', N: 'N', W: 'N' }, now = () => K.stages.length - 1;
  const post = sculpt(() => { bar([0, 0, 0], [0, 2.6, 0], 0.22, 'wood', 5); bar([-1.6, 2.1, 0], [1.6, 2.1, 0], 0.14, 'wood', 4, 0.9); bar([0, 1.6, -1.6], [0, 1.6, 1.6], 0.14, 'wood', 4, 0.85); });
  const peg = sculpt(() => { bar([0, 0, 0], [0, 2, 0], 0.2, 'wood', 5); solidCap(); }), solidCap2 = null;
  function solidCap() { box(0.7, 0.25, 0.7, [0, 2, 0], 'verm'); }
  const cordX = sculpt(() => bar([-43.5, 0, 0], [43.5, 0, 0], 0.13, 'mcord', 4)), cordZ = sculpt(() => bar([0, 0, -24], [0, 0, 24], 0.13, 'mcord', 4));
  const DIG = 1, FILL = 2, FOOT = 3;
  begin('측량과 줄치기', '터에 말뚝을 박고 줄을 띄워 건물이 앉을 자리와 높이를 정합니다.');
  [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([a, b], i) => temp('post' + i, post, [a * 43.2, G0 - 0.4, b * 23.6], { label: '규준틀', until: FOOT, seq: 0 }));
  [[0, 23.6], [0, -23.6], [43.2, 0], [-43.2, 0]].forEach(([x, z], i) => temp('peg' + i, peg, [x, G0 - 0.4, z], { label: '말뚝', until: FOOT, seq: 0 }));
  for (const s of [1, -1]) { temp('cx' + s, cordX, [0, G0 + 1.4, s * 23.6], { label: '수평줄', until: FOOT, seq: 1 }); temp('cz' + s, cordZ, [s * 43.2, G0 + 1.4, 0], { label: '수평줄', until: FOOT, seq: 1 }); }
  temp('mx', cordX, [0, G0 + 1.55, 0], { label: '중심줄', until: 0, seq: 1 }); temp('mz', cordZ, [0, G0 + 1.55, 0], { label: '중심줄', until: 0, seq: 1 });
  auto(e => e.k === 'isle' && !(isle(e.b) && e.cut[0] === 1 && e.cut[2] === 1 && e.c[1] > PB), 'before');

  /* ---------- 2 digging, lift by lift ---------- */
  begin('터파기', '줄 안쪽 흙을 위에서부터 한 켜씩 걷어 내 단단한 땅까지 내려갑니다.', { kind: 'remove', tool: '삽과 괭이' });
  const W5 = 2 * PX / 4, LIFT = [G0, 2.7, 0.8, PB];
  for (let l = 0; l < 3; l++) { const h = LIFT[l] - LIFT[l + 1], src = sculpt(() => { box(W5 - 0.06, h - (l ? 0 : 0.3), PZ - 0.06, [0, (h - (l ? 0 : 0.3)) / 2, 0], 'soil', [1.3, 1.02, 0.78][l]); if (!l) box(W5 - 0.06, 0.3, PZ - 0.06, [0, h - 0.15, 0], 'grass', 0.98); });
    for (let i = 0; i < 4; i++) for (const s of [0, 1]) dig('soil' + l + i + s, src, [-PX + W5 * (i + 0.5), LIFT[l + 1], (s - 0.5) * PZ], { label: (l + 1) + '켜 흙', grp: i + '' + s, seq: l }); }
  scene(sculpt(() => { const w = (x0, z0, x1, z1) => { for (const [a, b, r, k] of [[G0, 4.2, 'grass', 0.9], [4.2, 1.6, 'soil', 1.1], [1.6, PB, 'soil', 0.86]]) { K.tri(K.V(x0, a, z0), K.V(x0, b, z0), K.V(x1, b, z1), R[r], k); K.tri(K.V(x0, a, z0), K.V(x1, b, z1), K.V(x1, a, z1), R[r], k); } }; w(-PX, -PZ, PX, -PZ); w(PX, -PZ, PX, PZ); w(PX, PZ, -PX, PZ); w(-PX, PZ, -PX, -PZ); K.tri(K.V(-PX, PB, -PZ), K.V(-PX, PB, PZ), K.V(PX, PB, PZ), R.soil, 0.78); K.tri(K.V(-PX, PB, -PZ), K.V(PX, PB, PZ), K.V(PX, PB, -PZ), R.soil, 0.78); }), [0, 0, 0], -1, FOOT);

  /* ---------- 3 rammed footing ---------- */
  begin('지정: 잡석과 판축', '잡석을 깔고 흙을 얇게 펴 다지기를 되풀이해 무른 땅을 단단하게 만듭니다.', { kind: 'fill' });
  [['잡석 다짐', 'rock', 1.0, 1.1], ['판축 첫 켜', 'soil', 1.18, 1], ['판축 둘째 켜', 'pave', 0.86, 1], ['판축 셋째 켜', 'soil', 1.26, 1]].reduce((y, [n, r, k, h], l) => { const src = sculpt(() => l ? box(2 * PX / 4 - 0.05, h, 2 * PZ - 0.05, [0, h / 2, 0], r, k) : lump(2 * PX / 4 - 0.05, h, 2 * PZ - 0.05, r, k, 11)); for (let i = 0; i < 4; i++) temp('ram' + l + i, src, [-PX + PX / 2 * (i + 0.5), y, 0], { label: n, fill: true, seq: l, grp: i, until: FOOT }); return y + h; }, PB);

  /* ---------- 4 footing stones ---------- */
  begin('지대석 놓기', '다진 땅 위에 넓고 큰 돌을 수평으로 깔아 성문의 무게를 고르게 받칩니다.');
  { const src = sculpt(() => box(W5 - 0.14, 1.36, PZ - 0.14, [0, 0.68, 0], 'main', 0.92)); for (let i = 0; i < 4; i++) for (const s of [0, 1]) temp('ft' + i + s, src, [-PX + W5 * (i + 0.5), 3.02, (s - 0.5) * PZ], { label: '기초 장대석', seq: 0, until: FOOT }); }
  take(e => e.k === 'pad', e => 'pad' + e.side + e.cut[0] + e.cut[2], { label: '지대석', seq: 1 });
  auto(e => e.k === 'isle', FOOT);

  /* ---------- 5–8 the stone base, course by course, faces first and then the fill behind them ---------- */
  const fillSrc = {}, lay = (n0, n1) => { for (let c = n0; c <= n1; c++) {
    take(e => (e.k === 'bs' && e.n < 3 || e.k === 'ctr') && course(e) === c && !(e.k === 'bs' && e.cut[2] === 1 && e.i % 2 === 0), e => e.k + e.side + (e.k === 'bs' ? e.i % 2 + '' + e.cut[2] : '') + c, { label: e => e.k === 'ctr' ? '홍예 옆 면석' : e.cut[2] === 1 ? '옆면 면석' : '면석', seq: 2 * c });
    const y0 = C[c], y1 = Math.min(C[c + 1], 18.8), k = y0 + '', src = fillSrc[k] = fillSrc[k] || sculpt(() => lump(27.4, y1 - y0 - 0.12, 25.4, c % 2 ? 'rock' : 'soil', c % 2 ? 1.02 : 1.25, 5 + c));
    if (c < 7) for (const s of [1, -1]) temp('core' + c + s, src, [s * 22.4, y0, 0], { label: c % 2 ? '적심석 채우기' : '흙 채우기', fill: true, seq: 2 * c + 1, core: true });
  } };
  begin('육축 쌓기: 아랫단', '다듬은 면석을 줄 맞춰 쌓고, 그 뒤를 돌과 흙으로 채워 다집니다.'); lay(0, 1);
  take(e => e.k === 'vous' && e.o.b.indexOf(e.b) >= e.o.b.length - 3 && e.c[1] < 8.4, e => 'jamb' + e.side + e.i + Math.round(e.lo[1]), { label: '홍예 기둥돌', seq: null });
  begin('육축 쌓기: 홍예 높이까지', '통로 양옆의 돌을 무지개 모양이 시작되는 높이까지 올립니다.'); lay(2, 2);
  take(e => e.k === 'vous' && e.o.b.indexOf(e.b) >= e.o.b.length - 3, e => 'jamb' + e.side + e.i + Math.round(e.lo[1]), { label: '홍예 기둥돌' });
  take(e => e.k === 'wl' && e.i < 2, null, { label: '성벽 돌', key: '성벽', seq: null, grp: null });

  const semi = r => Array.from({ length: 11 }, (_, i) => { const a = Math.PI - Math.PI * i / 10; return [r * Math.cos(a), 10.4 + r * Math.sin(a)]; });
  begin('홍예 틀 세우기', '돌이 스스로 버티기 전까지 무지개 모양을 받쳐 줄 나무틀을 짭니다.');
  { const D = 38 / 6, rib = sculpt(() => centering(semi(4.86), 5, 1, 1, { role: 'mply', bare: true, t: 0.5 })), lag = sculpt(() => { const P = semi(4.86); for (let i = 0; i < 10; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1]; box(Math.hypot(bx - ax, by - ay) * 0.94, 0.2, 38 / 3 - 0.1, [(ax + bx) / 2, (ay + by) / 2 - 0.12, 0], 'mply', 1 + 0.07 * (i % 2), [0, 0, Math.atan2(by - ay, bx - ax)]); } });
    for (let i = 0; i < 7; i++) temp('rib' + i, rib, [0, 0, -18.4 + 36.8 * i / 6], { label: '틀 갈비', seq: 0 }); for (let i = 0; i < 3; i++) temp('lag' + i, lag, [0, 0, (i - 1) * 38 / 3], { label: '틀 널판', seq: 1 }); }
  begin('홍예석 쌓기', '양쪽 아래에서부터 쐐기 모양 돌을 올리고, 맨 위 이맛돌로 무지개를 잠급니다.');
  take(e => e.k === 'vous', e => 'v' + e.side + e.i + '_' + e.n, { label: e => Math.abs(e.c[0]) < 1.4 && e.c[1] > 15 ? '이맛돌' : '홍예석', grp: e => e.side, seq: e => { const a = Math.atan2(e.c[1] - 10.4, Math.abs(e.c[0])); return Math.max(0, Math.min(6, Math.round(a / Math.PI * 13 - 0.5))); } });
  take(e => e.k === 'ctr' && course(e) >= 3 && course(e) <= 5, e => 'in' + e.side + course(e), { label: '홍예 안쪽 돌', grp: e => 'c' + e.side, seq: e => course(e) });
  begin('홍예 틀 떼기', '이맛돌이 끼워져 돌끼리 서로 밀어 버티면 나무틀을 걷어 냅니다.', { kind: 'remove', tool: '나무망치' });
  strike(a => /틀/.test(a.label), a => a.label === '틀 널판' ? a.aid : 'r' + (+a.aid.slice(-1) >> 1), { label: a => a.label });
  begin('비계 매기', '높은 곳에서도 돌을 다룰 수 있게 통나무를 엮어 발판을 만듭니다.');
  const scafS = sculpt(() => platform(21, 2.2, 0, 1, 6.6, { pole: 'wood', r: 0.24, over: 0 })), scafT = sculpt(() => platform(21, 2.2, 0, 1, 6.6, { pole: 'wood', r: 0.24, over: 1.8 }));
  for (const [S, z] of [['S', 23], ['N', -23]]) for (let i = 0; i < 3; i++) for (const t of [0, 1]) temp('sc' + S + i + t, t ? scafT : scafS, [(i - 1) * 22.6, 4.5 + t * 6.6, z], { label: t ? '비계 윗단' : '비계 아랫단', grp: S + i, seq: t, scaf: S + i + t });
  begin('육축 쌓기: 가운데 단', '발판에 올라 면석과 뒤채움을 번갈아 올립니다. 위로 갈수록 벽을 조금씩 안으로 들입니다.'); lay(3, 4);
  take(e => e.k === 'wl', null, { label: '성벽 돌', key: '성벽 윗돌' });
  begin('육축 쌓기: 윗단', '마지막 단까지 돌을 채우고 빗물이 빠질 돌 홈통을 끼웁니다.'); lay(5, 6);
  take(e => e.k === 'bs' && e.n >= 3, e => 'sp' + e.side + e.i + '', { label: '돌 홈통' });
  begin('윗면 박석과 여장', '육축 윗면에 돌을 깔아 문루의 기단을 만들고, 벽돌로 몸을 가릴 낮은 담을 두릅니다.');
  auto(e => e.k === 'bs', now()); for (const a of K.acts) if (a.core) a.until = now();
  take(e => e.k === 'plat', e => 'pl' + e.side + e.n + e.cut[0] + e.cut[2], { label: e => e.n ? '문루 기단' : '윗면 박석', seq: e => e.n });
  take(e => e.k === 'par' || e.k === 'pare', e => e.k + e.side + (e.i >> 1), { label: '여장' }); take(e => e.k === 'parw', e => e.k + e.side + (e.i >> 1), { label: '성벽 여장' });
  begin('계단 놓기', '디딤돌을 아래에서부터 한 단씩 얹어 문루로 오르는 길을 냅니다.');
  take(e => e.k === 'stair', e => 'st' + e.side + (e.n > 17 ? 'c' + e.n : e.n / 6 | 0), { label: e => e.n > 17 ? '계단 옆돌' : '디딤돌' });
  begin('육축 비계 풀기', '돌 쌓기가 끝나면 위에서부터 발판을 풀어 내립니다.', { kind: 'remove', tool: '손' });
  strike(a => a.scaf, a => a.scaf, { label: a => a.label });

  /* ---------- the timber frame ---------- */
  begin('초석 놓기', '기둥 자리마다 초석을 놓고 높이를 맞춥니다.');
  const pillar = e => e.k + e.side + (e.k === 'tall1' ? long(e.side) ? e.i >> 1 : '' : e.i);
  take(e => (e.k === 'col1' || e.k === 'tall1') && e.n === 0, pillar, { label: e => e.k === 'col1' ? '바깥 초석' : '안 초석' });
  begin('아래층 기둥 세우기', '초석의 울퉁불퉁한 면에 맞춰 기둥 밑동을 깎는 그렝이질을 한 뒤 똑바로 세웁니다.');
  take(e => (e.k === 'col1' || e.k === 'tall1') && wood(e), pillar, { label: e => e.k === 'col1' ? '바깥 기둥' : '높은 안기둥' });
  const girts = n => { take(e => e.k === 'beam' + n && wood(e), e => 'g' + e.side + e.i + '_' + e.n, { label: e => e.n ? '평방' : '창방', seq: e => e.n ? 1 : 0, grp: e => e.side + e.i }); };
  begin('아래층 창방과 평방', '기둥머리를 창방으로 엮고 그 위에 넓적한 평방을 얹어 공포 자리를 만듭니다.'); girts(1);
  const tier = (e, n) => Math.max(0, Math.min(3, Math.floor((e.c[1] - yy(n === 1 ? 28.8 : 43.2) + 0.5) / 0.88 - 0.05))), unit = e => e.k + e.side + e.i, pads = e => e.k[2] === 'k' ? unit(e) : 'pc' + (e.k[2] === 'q' ? 'ENWS'[e.i] : e.side);
  begin('아래층 공포: 주두와 첫 단', '기둥 위와 사이에 주두를 놓고 첨차와 살미를 엇갈려 끼웁니다.');
  take(e => BR.test(e.k) && e.k.endsWith('1') && wood(e) && tier(e, 1) < 2, e => tier(e, 1) ? unit(e) + 1 : pads(e), { label: e => tier(e, 1) ? '첨차와 살미' : '주두', seq: e => tier(e, 1) });
  begin('아래층 공포: 둘째·셋째 단', '소로를 받치며 한 단씩 바깥으로 내밀어 처마를 멀리 받칠 팔을 만듭니다.');
  take(e => BR.test(e.k) && e.k.endsWith('1') && wood(e), pads, { label: '윗단 첨차와 소로' });
  take(e => e.k === 'plate1' && e.t === 'bracket' && wood(e), null, { label: '포벽 널' });
  begin('위층 마루와 기둥', '안기둥 사이에 마루를 깔고 위층 기둥을 이은 뒤, 아래층처럼 머리를 묶습니다.');
  take(e => e.k === 'deck', e => 'd' + e.side + (e.hi[1] - e.lo[1] < 0.6 ? 'b' + e.cut[0] : 'x'), { label: e => e.hi[1] - e.lo[1] < 0.6 ? '마루널' : '마루 귀틀' });
  take(e => e.k === 'col2' && wood(e), null, { label: '위층 기둥' });
  take(e => e.k === 'beam2' && wood(e), null, { label: '위층 창방과 평방' });
  begin('위층 공포 짜기', '못 없이 서로 물리는 부재를 층층이 짜 올립니다.');
  const bay2 = e => e.k[2] === 'q' ? unit(e) : e.k[2] === 'k' ? e.side + e.i : long(e.side) ? e.side + (e.i > 2 ? e.i : e.i - 1) : e.side + 0;
  take(e => BR.test(e.k) && e.k.endsWith('2') && wood(e), e => bay2(e) + (tier(e, 2) > 1 ? 1 : 0), { label: e => tier(e, 2) > 1 ? '윗단 첨차와 소로' : '주두와 첫 단', seq: e => tier(e, 2) > 1 ? 1 : 0, grp: bay2 });
  take(e => e.k === 'plate2' && e.t === 'bracket' && wood(e), null, { label: '포벽 널' });
  begin('보와 도리', '앞뒤로 큰 대들보를 건너지르고 짧은 기둥과 종보를 얹은 다음, 긴 도리를 걸어 서까래가 기댈 줄을 만듭니다.');
  take(e => e.k === 'truss', e => 't' + e.side + e.i + (e.n === 1 || e.n === 2 ? 's' : e.n), { label: e => ['대들보', '동자기둥', '동자기둥', '종보', '대공'][e.n] });
  take(e => e.k === 'purlin', e => 'pu' + e.n + e.cut[0], { label: '중도리와 종도리' });
  take(e => /^plate/.test(e.k) && wood(e), null, { label: '처마 도리' });

  /* ---------- roof framing, boards, fill, tiles ---------- */
  const side4 = e => e.k + e.side + e.i, side2 = e => e.k + e.side + (long(e.side) ? e.i >> 1 : ''), side1 = e => e.k + e.side;
  begin('추녀 걸기', '지붕 네 귀퉁이에 굵은 추녀를 먼저 걸어 처마 곡선의 끝을 잡습니다.');
  take(e => /^hip/.test(e.k) && wood(e), null, { label: '추녀' });
  begin('서까래 걸기', '도리 위로 둥근 서까래를 나란히 걸고 귀퉁이는 부챗살처럼 폅니다.');
  take(e => /^raft/.test(e.k) && (e.u === 'round' || e.u === 'upper'), e => (e.u === 'upper' ? side1(e) : side2(e)) + e.u, { label: e => e.u === 'upper' ? '윗서까래' : '서까래' });
  begin('부연과 평고대', '서까래 끝에 네모난 부연을 덧걸고 가는 평고대로 처마 선을 잡아 줍니다.');
  take(e => /^raft/.test(e.k) && wood(e), e => (e.u === 'batten' ? side1(e) : side2(e)) + e.u, { label: e => e.u === 'batten' ? '평고대' : '부연', seq: e => e.u === 'batten' ? 1 : 0, grp: side1 });
  const roofSkin = (u, dy, role, k) => new Map(K.srcs.filter(o => /^tile/.test(o.home.k)).map(o => [o, sculpt(() => { for (const b of o.b) if (b.u === 'bed') for (let i = b.s; i < b.e; i += 3) { const p = [0, 1, 2].map(j => K.V(o.p[(i + j) * 3], o.p[(i + j) * 3 + 1] - dy, o.p[(i + j) * 3 + 2])); if (Math.abs(o.n[i * 3 + 1]) > 0.3) K.tri(p[0], p[1], p[2], R[role], k * (0.97 + 0.06 * ((i / 6 | 0) % 2))); } })]));
  const TILES = K.pieces.filter(q => /^tile/.test(q.k)), skin = (n, dy, role, k, o) => { const m = roofSkin(null, dy, role, k), by = new Map(); for (const q of TILES) { const id = q.k + q.side, a = by.get(id); if (!a) by.set(id, temp(n + id, m.get(q.src), [q.ox, q.oy, q.oz, q.ry], Object.assign({ grp: id, td: q.td }, o))); else a.mem.set({ src: m.get(q.src), ox: q.ox, oy: q.oy, oz: q.oz, ry: q.ry }, m.get(q.src).b); } };
  begin('개판 깔기', '서까래 위를 널로 덮어 지붕 바탕을 만듭니다. 이 널은 처마 밑에서만 보입니다.');
  { const m = roofSkin(null, 0.44, 'wood', 1.06), S = K.stages.length - 1; take(e => /^tile/.test(e.k) && e.u === 'under', side2, { label: '개판' }).forEach(a => { a.cover = [...a.mem.keys()].map(q => [{ src: m.get(q.src), ox: q.ox, oy: q.oy, oz: q.oz, ry: q.ry }, m.get(q.src).b]); a.coverUntil = S + 1; }); }
  begin('적심과 보토', '널 위에 통나무 적심을 채우고 흙을 덮어 지붕의 무게와 곡선을 맞춥니다.', { kind: 'fill' });
  skin('jeok', 0.3, 'bark', 1.25, { label: '적심', fill: true, seq: 0, until: K.stages.length }); skin('boto', 0.12, 'soil', 1.3, { label: '보토', fill: true, seq: 1, until: K.stages.length });
  begin('암키와 깔기', '처마 끝에서 용마루 쪽으로, 오목한 암키와를 겹쳐 가며 바닥을 깝니다.');
  take(e => /^tile/.test(e.k) && (e.u === 'bed' || e.u === 'edge'), e => e.u === 'edge' ? side1(e) + 'e' : side2(e) + ( long(e.side) ? e.cut[2] : e.cut[0]), { label: e => e.u === 'edge' ? '암막새' : (long(e.side) ? e.cut[2] : e.cut[0]) ? '아랫단 암키와' : '윗단 암키와', seq: e => e.u === 'edge' ? 0 : (long(e.side) ? e.cut[2] : e.cut[0]) ? 1 : 2, grp: side1 });
  begin('수키와와 막새', '암키와 이음매를 둥근 수키와로 덮고 처마 끝은 막새로 마감합니다.');
  take(e => /^tile/.test(e.k), e => e.u === 'cap' ? side1(e) + 'c' : side2(e) + 'r', { label: e => e.u === 'cap' ? '수막새' : '수키와', seq: e => e.u === 'cap' ? 0 : 1, grp: side1 });
  const RID = /^(ridge[12]|main|band)$/;
  begin('마루 쌓기', '지붕면이 만나는 선을 따라 기와를 포개 쌓아 마루의 속을 만듭니다.');
  undercoat(e => RID.test(e.k) && e.role === R.lime, null, { all: 'tile' }, { label: '적새 쌓기' });
  begin('양성바름과 잡상', '쌓은 마루에 흰 회를 바르고 덮개 기와를 얹은 뒤, 추녀마루 끝에 작은 잡상을 줄지어 앉힙니다.');
  take(e => RID.test(e.k) && e.role === R.lime, null, { label: '양성바름', seq: 0 });
  take(e => RID.test(e.k) || e.k === 'fin', null, { label: e => e.k === 'fin' ? '용마루 끝 장식' : '덮개 기와', seq: 1 });
  take(e => /^figs/.test(e.k), e => e.k + e.i + '_' + (e.n >> 2 ? 1 : 0), { label: '잡상', seq: 2 });

  /* ---------- walls, doors, windows, balustrade ---------- */
  const dep = e => e.b.hi[2] - e.b.lo[2];
  begin('벽 뼈대와 당골벽', '기둥 사이에 틀을 짜고, 서까래 사이 틈은 가는 나무를 엮어 흙벽을 칠 준비를 합니다.');
  take(e => e.k === 'wall1' && wood(e) && dep(e) > 0.4, null, { label: '문틀과 인방' });
  undercoat(e => /^plate/.test(e.k) && e.role === R.lime, e => 'dg' + e.side, { all: 'soil' }, { label: '외엮기와 초벽' });
  begin('판벽과 창', '틀 사이에 널을 끼우고 살창을 달고, 당골벽에는 흰 회를 바릅니다.');
  take(e => /^plate/.test(e.k) && e.role === R.lime, e => 'dg' + e.side, { label: '회벽 바르기' });
  take(e => e.k === 'wall1' && !e.w && (wood(e) || e.role === R.pane), null, { label: e => e.i === 2 && long(e.side) ? '널문' : '판벽과 살창' });
  begin('문짝과 철엽', '두꺼운 문짝에 쇠판을 비늘처럼 덧대고 돌쩌귀에 겁니다.');
  take(e => e.k === 'dframe', e => 'df' + e.n, { label: '문얼굴' });
  take(e => e.k === 'leaf', e => 'lf' + e.i + (e.n === 0 ? 'b' : e.n === 81 ? 'h' : ((e.n - 1) % 40 / 10 | 0)), { label: e => e.n === 0 ? '문짝 널' : e.n === 81 ? '문장부' : '철엽' });
  take(e => e.k === 'sgate', e => 'sg' + e.side + (e.n < 7 ? 'f' : 'r'), { label: e => e.n < 7 ? '협문' : '협문 지붕' });
  begin('난간과 천장', '위층 둘레에 난간을 두르고 안쪽 천장을 막습니다.');
  const top = e => e.k === 'rail' && e.lo[1] > yy(37.4);
  take(e => /^railq?$/.test(e.k) && wood(e), e => top(e) ? 'rt' + e.side : e.k + e.side + (e.k === 'rail' && long(e.side) ? e.i < 2 ? 0 : e.i > 2 ? 2 : 1 : e.i), { label: e => e.k === 'railq' ? '난간 귀기둥' : top(e) ? '난간대' : '난간 아랫도리', seq: e => top(e) ? 1 : 0, grp: e => e.side });
  take(e => e.k === 'ceil', e => 'ce' + e.cut[0], { label: '천장' });

  /* ---------- paint ---------- */
  const SIDE = 'SENW', zone = e => (/^col/.test(e.k) ? 'c기둥' : /^beam/.test(e.k) ? 'g창방과 평방' : BR.test(e.k) || e.w === 'bracket' ? 'b공포' : /^(raft|hip|plate)/.test(e.k) ? 'r서까래' : /^wall/.test(e.k) ? 'w판벽' : 'n난간');
  const zs = e => zone(e) + (/^hip/.test(e.k) ? SIDE[e.i] : e.side), paint = e => e.t === 'paint' && e.k !== 'plaque', band = e => paint(e) && (e.role === R.white || e.role === R.accent || e.role === R.verm && !BR.test(e.k));
  begin('단청: 가칠', '마른 나무 전체에 바탕색을 먼저 칠해 습기와 벌레를 막습니다.');
  undercoat(e => paint(e) && !band(e), zs, { red: 'brick', all: 'green' }, { label: e => zone(e).slice(1) + ' 가칠' });
  begin('단청: 색 올리기', '기둥은 붉게, 처마 밑은 푸른색과 녹색으로 자리마다 제 색을 올립니다.');
  take(e => paint(e) && !band(e), zs, { label: e => zone(e).slice(1) + ' 색' });
  begin('단청: 띠와 현판', '부재 끝에 흰색과 붉은색, 노란색 띠를 두르고 정면 처마 아래에 현판을 겁니다.');
  take(paint, e => zone(e) + HALF[zs(e).slice(-1)], { label: e => zone(e).slice(1) + ' 띠' });
  take(e => e.k === 'plaque', e => 'pq' + (e.role === R.iron || e.role === R.white ? 'f' : 'b'), { label: e => e.role === R.iron || e.role === R.white ? '현판 테두리' : '현판' });

  /* ---------- site ---------- */
  begin('박석 깔기와 조경', '문 앞뒤 광장에 넓은 돌을 깔고, 둔덕에 잔디를 입히고 소나무를 심어 마무리합니다.');
  take(e => e.k === 'plaza', e => 'pz' + e.i + (e.n === 0 ? 'a' : e.n === 1 ? 'k' : 'w'), { label: e => e.n === 0 ? '광장 박석' : e.n === 1 ? '경계석' : '가운데 길과 줄눈', seq: e => e.n < 2 ? 0 : 1, grp: e => e.i });
  take(e => e.k === 'lawn', null, { label: '잔디 둔덕', seq: 0 }); take(e => e.k === 'pine', null, { label: '소나무', seq: 1 }); take(e => e.k === 'shrub', e => 'sh' + e.side, { label: '떨기나무', seq: 1 });
};

/* 바르셀로나의 첨탑 대성당, 장인: reinforced footing and columns, stone laid course by course, towers raised in lifts. Plan for MASTER.compile(). */
const MASTER_SAGRADA = K => {
  const { R, begin, take, auto, temp, dig, scene, strike, undercoat, sculpt, cut, part, lining, box, bar, lump, platform, centering, shutter, mat, cage, disc, elements } = K;
  const PX = 38, PZ = 26, G0 = 2.3, PB = -4.4, SX = 36.6, SZ = 24.6, now = () => K.stages.length - 1;
  const inPit = b => b.n >= 1 && b.n <= 3, big = b => b.t === 'wall' && b.role === R.main && b.hi[1] - b.lo[1] > 10 && b.hi[0] - b.lo[0] > 4 && b.hi[2] - b.lo[2] > 4;
  const at = { floor: 1e9, close: 1e9 };

  /* ---------- cutting the finished parts to site size ---------- */
  cut('isle', inPit, 'x', [-PX, PX]); cut('isle', inPit, 'z', [-PZ, PZ]); cut('isle', b => b.n === 1, 'y', [PB]);
  cut('isle', b => b.n === 4 || b.n === 5, 'x', [-27, 27]);
  const HULL = 'aisle nave arm choir chapel crossing';
  part(HULL, big, (o, i, b) => o.n[i * 3 + 1] > 0.9 && o.p[i * 3 + 1] > b.hi[1] - 0.6 ? 'top' : 'side');
  const side = b => b.u === 'side', LOW = [11.4, 17.1, 22.8];
  cut('aisle arm choir chapel', b => side(b) && b.lo[1] < 6, 'y', LOW); cut('nave', b => side(b) && b.lo[1] < 6, 'y', [26.6]); cut('nave arm choir', b => side(b) && b.lo[1] > 30, 'y', [38]);
  cut('aisle choir chapel', b => b.t === 'frame' && b.role === R.main && b.lo[1] < 6, 'y', LOW); cut('nave choir', b => (b.t === 'frame' || b.t === 'wall') && b.role === R.main && !big(b) && b.lo[1] > 31 && b.lo[1] < 33 && b.hi[1] > 45, 'y', [38]);
  /* the inner face of each course, seen until the building is closed. Seams between bays carry none */
  const seam = (vs, us) => (ax, az, bx, bz) => us.some(z => Math.abs(az - z) < 0.12 && Math.abs(bz - z) < 0.12) || vs.some(x => Math.abs(ax - x) < 0.12 && Math.abs(bx - x) < 0.12), L = { t: 1.15, role: 'mbed', until: () => at.close };
  const bays = [3.37, -3.37]; lining('aisle', side, Object.assign({}, L, { skip: (ax, az, bx, bz) => Math.abs(ax - bx) < 0.1 || Math.max(Math.abs(az), Math.abs(bz)) < 9 }));
  lining('nave', side, Object.assign({}, L, { skip: (ax, az, bx, bz) => Math.abs(ax - bx) < 0.1 }));
  lining('arm', b => b.u === 'side', Object.assign({}, L, { skip: seam([6], [8.5, -8.5]) }));
  lining('choir', b => b.u === 'side', Object.assign({}, L, { skip: (ax, az, bx, bz) => Math.abs(az) < 0.12 && Math.abs(bz) < 0.12 || (ax + bx) / 2 < 20 }));
  lining('chapel', b => b.u === 'side', L);
  cut('bent crossFrame armFrame', b => b.t === 'frame' && b.role === R.main, 'y', [14.6, 24.3]);
  const TH = [14.3, 23.8];
  cut('nativity', b => b.n < 6 && b.lo[1] < 6, 'y', [14.3], 'mbed'); cut('passion', b => b.n < 3, 'y', TH, 'mbed'); cut('glory', b => b.n < 6 && b.lo[1] < 6, 'y', [15.2], 'mbed');
  const pairOf = e => e.k + e.side + e.i + '_' + (e.k === 'armFrame' ? (e.n / 6 | 0) : e.k === 'bent' ? '' : (e.n / 6 | 0)), col = e => /^(bent|crossFrame|armFrame)$/.test(e.k) && e.t === 'frame' && e.role === R.main, colId = e => e.k + e.side + e.i + '_' + e.n;

  /* ---------- staking out and digging ---------- */
    const post = sculpt(() => { bar([0, 0, 0], [0, 2.6, 0], 0.22, 'mply', 5); bar([-1.6, 2.1, 0], [1.6, 2.1, 0], 0.14, 'mply', 4, 0.9); bar([0, 1.6, -1.6], [0, 1.6, 1.6], 0.14, 'mply', 4, 0.85); }), peg = sculpt(() => { bar([0, 0, 0], [0, 2, 0], 0.2, 'mply', 5); box(0.7, 0.25, 0.7, [0, 2, 0], 'orange'); });
  const ex = PX + 2, ez = PZ + 2, cordX = sculpt(() => bar([-ex, 0, 0], [ex, 0, 0], 0.13, 'mcord', 4)), cordZ = sculpt(() => bar([0, 0, -ez], [0, 0, ez], 0.13, 'mcord', 4)), CV = 7;
  begin('측량과 줄치기', '땅에 말뚝을 박고 줄을 띄워 기초가 앉을 자리와 높이를 표시합니다.');
  [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([a, b], i) => temp('post' + i, post, [a * ex, G0 - 0.4, b * ez], { label: '규준틀', until: CV, seq: 0 }));
  [[0, ez], [0, -ez], [ex, 0], [-ex, 0]].forEach(([x, z], i) => temp('peg' + i, peg, [x, G0 - 0.4, z], { label: '말뚝', until: CV, seq: 0 }));
  for (const s of [1, -1]) { temp('cx' + s, cordX, [0, G0 + 1.4, s * ez], { label: '수평줄', until: CV, seq: 1 }); temp('cz' + s, cordZ, [s * ex, G0 + 1.4, 0], { label: '수평줄', until: CV, seq: 1 }); }
  temp('mx', cordX, [0, G0 + 1.55, 0], { label: '중심줄', until: 0, seq: 1 }); temp('mz', cordZ, [0, G0 + 1.55, 0], { label: '중심줄', until: 0, seq: 1 });
  const inner = e => e.k === 'isle' && inPit(e.b) && e.cut[0] === 1 && e.cut[2] === 1 && e.c[1] > PB;
  auto(e => e.k === 'isle' && inPit(e.b) && !inner(e), 'before'); auto(e => e.k === 'isle' && e.t === 'ground' && e.role === R.rock && !inner(e), 'before');
  begin('터파기', '줄 안쪽 흙을 위에서부터 한 켜씩 걷어 내 단단한 땅까지 내려갑니다.', { kind: 'remove', tool: '굴착' });
  const W = PX / 2, LIFT = [G0, 0.1, -2.1, PB];
  for (let l = 0; l < 3; l++) { const h = LIFT[l] - LIFT[l + 1], src = sculpt(() => { box(W - 0.06, h - (l ? 0 : 0.3), PZ - 0.06, [0, (h - (l ? 0 : 0.3)) / 2, 0], l === 2 ? 'rock' : 'soil', [1.3, 0.98, 1][l]); if (!l) box(W - 0.06, 0.3, PZ - 0.06, [0, h - 0.15, 0], 'grass', 0.98); }); for (let i = 0; i < 4; i++) for (const s of [0, 1]) dig('soil' + l + i + s, src, [-PX + W * (i + 0.5), LIFT[l + 1], (s - 0.5) * PZ], { label: (l + 1) + '켜 흙', grp: i + '' + s, seq: l }); }
  scene(sculpt(() => { const w = (x0, z0, x1, z1) => { for (const [a, b, r, k] of [[G0, 1.9, 'grass', 0.9], [1.9, -0.6, 'soil', 1.1], [-0.6, -2.4, 'soil', 0.86], [-2.4, PB, 'rock', 0.9]]) { K.tri(K.V(x0, a, z0), K.V(x0, b, z0), K.V(x1, b, z1), R[r], k); K.tri(K.V(x0, a, z0), K.V(x1, b, z1), K.V(x1, a, z1), R[r], k); } }; w(-PX, -PZ, PX, -PZ); w(PX, -PZ, PX, PZ); w(PX, PZ, -PX, PZ); w(-PX, PZ, -PX, -PZ); K.tri(K.V(-PX, PB, -PZ), K.V(-PX, PB, PZ), K.V(PX, PB, PZ), R.rock, 0.78); K.tri(K.V(-PX, PB, -PZ), K.V(PX, PB, PZ), K.V(PX, PB, -PZ), R.rock, 0.78); }), [0, 0, 0], -1, CV);

  /* ---------- the footing: blinding, bars, forms, two pours, strike ---------- */
  const cell = f => { for (let i = 0; i < 4; i++) for (const s of [0, 1]) f(i, s, -SX + SX / 2 * (i + 0.5), (s - 0.5) * SZ); }, F0 = PB + 0.4, FT = -2.3;
  begin('버림콘크리트와 철근 배근', '얇은 콘크리트로 평평한 바닥을 만든 뒤, 아래위 철근망을 깔고 기둥으로 이어질 철근을 세웁니다.');
  { const src = sculpt(() => box(SX / 2 - 0.05, 0.4, SZ - 0.05, [0, 0.2, 0], 'mconc', 0.86)); cell((i, s, x, z) => temp('bl' + i + s, src, [x, PB, z], { label: '버림콘크리트', fill: true, seq: 0, grp: i + '' + s, until: CV })); }
  { const lo = sculpt(() => { for (const x of [-6, 0, 6]) for (const z of [-7, 7]) box(0.5, 0.3, 0.5, [x, 0.15, z], 'mconc'); K.mat(SX / 2 - 0.5, SZ - 0.7, 8, 10, 0.12); }), hi = sculpt(() => { for (const x of [-6, 0, 6]) for (const z of [-8, 0, 8]) bar([x, -0.95, z], [x, 0, z], 0.12, 'mrebar', 4, 0.8); mat(SX / 2 - 0.5, SZ - 0.7, 8, 10, 0.12); }), up = sculpt(() => cage(1.7, 1.7, -1.2, 3.4, 8, 3, 0.12));
    cell((i, s, x, z) => { temp('lo' + i + s, lo, [x, F0 + 0.12, z], { label: '아래 철근망', until: 4, seq: 1, grp: i + '' + s }); temp('hi' + i + s, hi, [x, F0 + 1.15, z], { label: '위 철근망', until: 4, seq: 2, grp: i + '' + s }); }); cell((i, s, x, z) => temp('up' + i + s, up, [x, F0 + 1.2, z * 0.62], { label: '이음 철근', until: 6, seq: 3, grp: i + '' + s })); }
  begin('기초 거푸집', '콘크리트가 굳을 때까지 모양을 잡아 줄 판을 둘레에 세우고 버팀대로 받칩니다.');
  { const a = sculpt(() => shutter(SX / 2 - 0.1, 2.5)), b = sculpt(() => shutter(SZ - 0.1, 2.5)); for (let i = 0; i < 4; i++) for (const s of [1, -1]) temp('fx' + i + s, a, [-SX + SX / 2 * (i + 0.5), F0 - 0.4, s * (SZ + 0.02), s > 0 ? 0 : Math.PI], { label: '긴 거푸집', side: s }); for (const s of [1, -1]) for (const t of [0, 1]) temp('fz' + s + t, b, [s * (SX + 0.02), F0 - 0.4, (t - 0.5) * SZ, s * Math.PI / 2], { label: '짧은 거푸집' }); }
  begin('기초 콘크리트 타설', '콘크리트를 두 번에 나누어 아래에서부터 고르게 붓고 다집니다.', { kind: 'fill' });
  for (const l of [0, 1]) { const h = (FT - F0) / 2, src = sculpt(() => box(SX / 2 - (l ? 0.05 : 0.02), h, SZ - (l ? 0.05 : 0.02), [0, h / 2, 0], 'mconc', l ? 1 : 0.88)); cell((i, s, x, z) => temp('po' + l + i + s, src, [x, F0 + l * h, z], { label: l ? '윗켜 콘크리트' : '아랫켜 콘크리트', fill: true, seq: l, until: CV })); }
  begin('기초 거푸집 떼기', '콘크리트를 촉촉하게 덮어 충분히 굳힌 다음 거푸집을 떼어 냅니다.', { kind: 'remove', tool: '지렛대' });
  strike(a => /거푸집/.test(a.label), a => /fx/.test(a.aid) ? 'x' + (+/fx(\d)/.exec(a.aid)[1] >> 1) + a.side : 'z' + /fz(-?1)/.exec(a.aid)[1], { label: a => a.label });

  /* ---------- crypt: hidden under the floor ---------- */
  begin('지하 성당 벽과 볼트', '지하에 돌벽과 굵은 기둥을 세우고 낮은 볼트를 얹은 뒤 둘레를 흙으로 되메웁니다.');
  { const H = 2.2, wl = sculpt(() => { for (let c = 0; c < 2; c++) for (let j = 0; j < 6; j++) box(SX / 12 - 0.06, H / 2 - 0.05, 1.5, [-SX / 4 + SX / 12 * (j + 0.5) + (c ? 0.2 : 0), H / 2 * (c + 0.5), 0], 'main', 0.9 + 0.05 * ((j + c) % 3)); }), pr = sculpt(() => { disc(1.5, 0.4, [0, 0.2, 0], 'main', 10, 0.95); disc(1.1, H - 0.8, [0, H / 2, 0], 'main', 10); disc(1.6, 0.4, [0, H - 0.2, 0], 'main', 10, 0.95); }), va = sculpt(() => { const n = 8, w = SX / 2 - 0.1, g = i => { const a = Math.PI * i / n; return [-SZ / 2 * 0.96 * Math.cos(a), 1.55 * Math.sin(a)]; }; for (let i = 0; i < n; i++) { const [z0, y0] = g(i), [z1, y1] = g(i + 1), Lg = Math.hypot(z1 - z0, y1 - y0); K.box(w, 0.35, Lg, [0, (y0 + y1) / 2 + 0.12, (z0 + z1) / 2], 'mconc', 0.96 + 0.05 * (i % 2), [-Math.atan2(y1 - y0, z1 - z0), 0, 0]); } }), bf = sculpt(() => lump(SX, 6, 1.2, 'soil', 1.1, 9)), be = sculpt(() => lump(1.2, 6, SZ * 2, 'soil', 1.1, 9));
    for (let i = 0; i < 4; i++) for (const s of [1, -1]) temp('cw' + i + s, wl, [-SX + SX / 2 * (i + 0.5), FT, s * (SZ - 0.8)], { label: '지하 벽 돌', seq: 0, until: CV }); for (const x of [-27, -9, 9, 27]) temp('cp' + x, pr, [x, FT, 0], { label: '지하 기둥', seq: 0, until: CV });
    cell((i, s, x, z) => temp('cv' + i + s, va, [x, FT + H, z], { label: '지하 볼트', seq: 1, until: CV })); for (let i = 0; i < 4; i++) for (const s of [1, -1]) i < 2 && temp('bf' + i + s, bf, [-SX + SX * (i + 0.5), PB, s * (PZ - 0.68)], { label: '되메우기', fill: true, seq: 1, until: CV }); for (const s of [1, -1]) temp('be' + s, be, [s * (PX - 0.68), PB, 0], { label: '되메우기', fill: true, seq: 1, until: CV }); }
  begin('바닥판과 기단', '지하 볼트 위로 넓은 돌바닥을 깔고, 벽이 설 자리마다 기단 돌을 놓습니다.'); at.floor = now();
  take(e => e.k === 'isle' && e.t === 'foundation', e => 'fl' + e.side + e.i + '_' + e.n, { label: e => e.n === 4 ? '바닥 아랫돌' : '바닥 윗돌', seq: e => e.n === 4 ? 0 : 1 });
  take(e => e.t === 'foundation' && e.k !== 'gloPorch', e => 'pl' + (e.k === 'aisle' ? e.q.part.replace(/[01]$/, 'a').replace(/[23]$/, 'b') : /^(nave|arm)$/.test(e.k) ? e.q.part : e.k === 'chapel' ? 'c' + (e.i >> 1) : e.k), { label: '기단 돌', seq: 2 });
  auto(e => e.k === 'isle' && e.t === 'ground', at.floor);

  /* ---------- columns ---------- */
  const COL = []; for (const e of elements()) if (col(e) && e.cut[1] === 0) COL.push({ id: colId(e), pair: pairOf(e), x: e.c[0], z: e.c[2], r: (e.hi[0] - e.lo[0]) / 2 });
  begin('기둥 철근과 거푸집', '세로 철근을 띠철근으로 묶어 세우고 판으로 감쌉니다. 속이 보이도록 거푸집 한 면은 열어 두었습니다.');
  const rad = [...new Set(COL.map(c => c.r.toFixed(1)))], per = f => { const m = {}; for (const k of rad) m[k] = f(+k); return c => m[c.r.toFixed(1)]; };
  { const g = per(r => sculpt(() => cage(r * 0.62, 0, 0, 29.4, 8, 12, 0.11, true))); for (const c of COL) temp('cg' + c.id, g(c), [c.x, 6.5, c.z], { label: '기둥 철근', seq: 0, grp: c.pair, until: now() + 1 }); }
  { const g = per(r => sculpt(() => { const w = 2 * r + 0.7, H = 26.4; for (const [x, z, a] of [[0, -w / 2, 0], [-w / 2, 0, 1], [w / 2, 0, 1]]) box(a ? 0.2 : w, H, a ? w : 0.2, [x, H / 2, z], 'mply', a ? 0.94 : 1); for (let i = 0; i < 6; i++) { const y = 1.6 + i * 4.7; box(w + 0.7, 0.4, 0.3, [0, y, -w / 2 - 0.24], 'mply', 0.7); for (const s of [-1, 1]) box(0.3, 0.4, w + 0.4, [s * (w / 2 + 0.24), y, 0], 'mply', 0.7); } })); const by = {}; for (const c of COL) { const p = [c.x, 6.5, c.z, c.z > 0 ? 0 : Math.PI], a = by[c.pair]; if (a) a.mem.set({ src: g(c), ox: p[0], oy: p[1], oz: p[2], ry: p[3] }, g(c).b); else by[c.pair] = temp('cf' + c.pair, g(c), p, { label: '기둥 거푸집', seq: 1, grp: c.pair }); } }
  begin('기둥 콘크리트 타설', '한 번에 다 붓지 않고 세 켜로 나누어 아래부터 채우며 다집니다.', { kind: 'fill' });
  undercoat(col, e => 'pc' + pairOf(e) + e.cut[1], { all: 'mconc' }, { label: e => ['아랫켜 콘크리트', '가운데켜 콘크리트', '윗켜 콘크리트'][e.cut[1]], fill: true, seq: e => e.cut[1], grp: pairOf });
  begin('기둥 거푸집 떼기', '콘크리트가 제 힘으로 설 만큼 굳으면 거푸집을 떼어 냅니다.', { kind: 'remove', tool: '지렛대' });
  strike(a => a.label === '기둥 거푸집', null, { label: '기둥 거푸집' });
  begin('기둥 돌 마감과 가지', '콘크리트 기둥을 다듬은 돌로 감싸고, 위쪽에 나뭇가지처럼 갈라지는 기둥을 얹습니다.');
  take(col, pairOf, { label: '기둥 돌 마감', seq: 0, grp: pairOf }); take(e => /^(bent|crossFrame|armFrame)$/.test(e.k), pairOf, { label: '가지 기둥', seq: 1, grp: pairOf });

  /* ---------- walls ---------- */
  const course = e => (e.u === 'side' || e.t === 'frame' ? e.cut[1] : 9);
  const unit = e => e.k === 'aisle' ? 'a' + e.side.slice(0, 1) + (e.i >> 1) : e.k === 'chapel' ? 'c' + (e.i >> 1) : e.q.part + (e.k === 'arm' || e.k === 'choir' ? e.tag : '');
  const wallStage = (c0, c1) => { take(e => (/^(aisle|arm|choir|chapel)$/.test(e.k) && e.u === 'side' && e.b.lo[1] < 26 || /^(choir|chapel)$/.test(e.k) && e.t === 'frame' && e.role === R.main && e.b.lo[1] < 26 && !(e.k === 'chapel' && e.tag !== '.0')) && course(e) >= c0 && course(e) <= c1, e => 'w' + unit(e) + '_' + (e.k === 'chapel' ? c0 : course(e)), { label: e => ({ aisle: '측랑 벽돌단', arm: '익랑 벽돌단', choir: '제단부 벽돌단', chapel: '예배실 벽돌단' })[e.k], seq: e => e.k === 'chapel' ? 0 : course(e) - c0, grp: unit });
    take(e => e.k === 'aisle' && e.tag === '.p' && e.t === 'frame' && e.role === R.main && course(e) >= c0 && course(e) <= c1, e => 'b' + unit(e) + '_' + course(e), { label: '버팀기둥 돌', seq: e => course(e) - c0, grp: e => 'b' + unit(e) }); };
  begin('벽체 쌓기: 아랫단', '모르타르를 깔고 돌을 한 단씩 줄 맞춰 쌓습니다. 이음매가 위아래로 겹치지 않게 엇갈립니다.'); wallStage(0, 1);
  begin('비계 세우기', '높은 곳에서 안전하게 일할 수 있도록 기둥과 발판을 엮어 올립니다.');
  { const s = [0, 1].map(t => sculpt(() => platform(13.2, 2.4, 0, 1, 9, { over: t ? 2 : 0 }))); for (const z of [1, -1]) for (const i of [0, 1]) for (const t of [0, 1]) temp('sc' + z + i + t, s[t], [-13 - i * 14.4, 5, z * 23.6].map((v, j) => j === 1 ? v + t * 9 : v), { label: t ? '비계 윗단' : '비계 아랫단', seq: t, grp: z + '' + i, scaf: 'w' + z + i + t }); }
  begin('벽체 쌓기: 윗단', '발판에 올라 나머지 단을 쌓아 측랑과 예배실 벽을 끝까지 올립니다.'); wallStage(2, 3);

  /* ---------- windows: centering, stones, strike ---------- */
  const WIN = []; for (const e of elements()) if (e.t === 'glazing' && /^(cool|glow|pane)$/.test(['cool', 'glow', 'pane'].find(r => R[r] === e.role) || '') && /^(aisle|arm|chapel)$/.test(e.k) && e.lo[1] < 13 && e.hi[1] - e.lo[1] > 5) WIN.push(e);
  const frame = e => e.t === 'glazing' && e.role === R.base && e.lo[1] < 26;
  begin('창틀 아치 틀 세우기', '창 위 아치 돌은 다 끼워질 때까지 스스로 서지 못하므로 나무틀로 받칩니다.');
  { const seen = {}; WIN.filter(e => e.k !== 'chapel').forEach((e, i) => { const nz = e.k === 'aisle', w = (nz ? e.hi[0] - e.lo[0] : e.hi[2] - e.lo[2]) - 0.7, h = e.hi[1] - e.lo[1] - 0.6, key = w.toFixed(1) + h.toFixed(1), src = seen[key] = seen[key] || sculpt(() => { const pts = [[-w / 2, h - w * 0.8], [-w * 0.36, h - w * 0.3], [0, h], [w * 0.36, h - w * 0.3], [w / 2, h - w * 0.8]]; centering(pts, 0, 0.6, 1, { t: 0.45, bare: true }); }); const out = 0.62; temp('wc' + i, src, nz ? [e.c[0], e.lo[1], e.c[2] + Math.sign(e.c[2]) * out] : [e.c[0] + (e.c[0] > 6 ? 1 : -1) * out, e.lo[1], e.c[2], Math.PI / 2], { label: '창 아치 틀' }); }); }
  begin('창틀 돌 쌓기', '창턱을 놓고 양옆 돌을 올린 다음 쐐기 돌로 아치를 잠급니다.');
  const low3 = e => { const h = e.c[1]; return e.hi[1] - e.lo[1] < 1 ? 0 : 1; };
  take(e => /^(aisle|arm|chapel)$/.test(e.k) && frame(e), e => 'wf' + (e.k === 'chapel' ? unit(e) : e.q.part) + (e.k === 'arm' ? (e.c[0] > 6 ? 'e' : 'w') : '') + (e.k === 'chapel' ? '' : low3(e)), { label: e => e.k === 'chapel' ? '예배실 창틀' : low3(e) ? '창틀 아치 돌' : '창턱 돌' });
  begin('창틀 아치 틀 떼기', '아치 돌이 서로 밀어 버티기 시작하면 나무틀을 빼냅니다.', { kind: 'remove', tool: '나무망치' });
  strike(a => a.label === '창 아치 틀', null, { label: '창 아치 틀' });

  /* ---------- aisle roofs, clerestory, vaults ---------- */
  begin('측랑 천장과 지붕', '낮은 양옆 공간에 볼트를 덮고 경사 지붕을 얹습니다.');
  take(e => e.k === 'aisle' && e.u === 'top', null, { label: '측랑 볼트 웹', seq: 0, grp: e => e.q.part });
  take(e => e.k === 'aisle' && e.t === 'roof', null, { label: '측랑 지붕', seq: 1, grp: e => e.q.part });
  take(e => e.k === 'aisle' && e.t === 'wall' && e.role !== R.dark, null, { label: '측랑 박공과 돌림띠', seq: 2, grp: e => e.q.part }); take(e => e.k === 'chapel' && e.t === 'wall' && e.role !== R.dark, unit, { label: '예배실 볼트와 박공', seq: 1, grp: e => e.q.part });
  begin('고창층 벽 쌓기', '가운데 높은 공간의 벽을 다시 단을 나누어 올립니다. 여기에 큰 창이 들어갑니다.');
  const high = e => e.b.lo[1] > 25 && (e.u === 'side' || /^(nave|choir)$/.test(e.k) && (e.t === 'frame' || e.t === 'wall') && e.role === R.main && e.b.hi[0] - e.b.lo[0] < 4 && e.b.lo[1] > 31), hc = e => e.b.lo[1] < 32 ? 0 : 1 + e.cut[1] - (e.k === 'nave' && e.u === 'side' && e.b.lo[1] < 32 ? 1 : 0);
  take(e => /^(nave|arm|choir)$/.test(e.k) && high(e) && !(e.k !== 'nave' && e.b.lo[1] < 31), e => 'h' + e.q.part + (e.tag || '').slice(0, 9).replace(/^\.(\d)\.(\d)$/, (m, a, b) => e.k === 'nave' ? a : b) + '_' + (e.b.lo[1] < 32 ? 0 : e.b.lo[1] < 37.5 ? 1 : 2), { label: e => (e.k === 'nave' ? '중랑' : e.k === 'arm' ? '익랑' : '제단부') + ' 고창층 단', seq: e => e.b.lo[1] < 32 ? 0 : e.b.lo[1] < 37.5 ? 1 : 2, grp: e => e.q.part + (e.k === 'nave' ? e.tag.slice(0, 2) : e.tag.slice(-2)) });
  begin('볼트 리브와 웹', '나무틀 위로 갈비 모양 돌을 먼저 놓고, 그 사이를 얇은 돌판으로 메웁니다.');
  { const arc = Array.from({ length: 9 }, (_, i) => { const a = Math.PI - Math.PI * i / 8; return [7.1 * Math.cos(a), 38.6 + 5.6 * Math.sin(a)]; }), rib = sculpt(() => { for (let i = 0; i < 8; i++) { const [ax, ay] = arc[i], [bx, by] = arc[i + 1]; box(Math.hypot(bx - ax, by - ay) + 0.08, 0.7, 0.9, [(ax + bx) / 2, (ay + by) / 2 + 0.35, 0], 'base', 0.94 + 0.08 * (i % 2), [0, 0, Math.atan2(by - ay, bx - ax)]); } }), ctr = sculpt(() => centering(arc, 0, 1.4, 2, { legs: false, t: 0.45 }));
    const RB = [[-31.6, 0], [-22.9, 0], [-16.1, 0], [-9.4, 0], [-3, 0], [6, 17.4], [6, -17.4]]; RB.forEach(([x, z], i) => { const p = [x, 0, z, z ? 0 : Math.PI / 2]; temp('vc' + i, ctr, p, { label: '볼트 틀', seq: 0, grp: i, vc: true }); temp('vr' + i, rib, p, { label: '볼트 리브', seq: 1, grp: i, until: now() + 2 }); }); }
  take(e => /^(nave|arm|choir)$/.test(e.k) && e.u === 'top' && e.b.lo[1] > 40, e => 'vt' + e.q.part + (e.k === 'nave' ? e.tag.slice(0, 2) : e.tag.slice(-2)), { label: '볼트 웹', seq: 2 });
  auto(e => /^(nave|crossing|arm|choir)$/.test(e.k) && (e.u === 'side' && e.b.lo[1] < 6 || e.u === 'top'), now());
  begin('볼트 틀 떼기', '웹까지 굳은 다음 틀을 내려 다음 칸으로 옮깁니다.', { kind: 'remove', tool: '나무망치' });
  strike(a => a.vc, null, { label: '볼트 틀' });
  begin('지붕 얹기', '볼트 위로 지붕을 덮어 빗물을 막습니다.');
  take(e => /^(nave|arm|choir)$/.test(e.k) && e.t === 'wall' && e.role !== R.dark, e => 'gb' + e.q.part + (e.k === 'nave' ? e.tag.slice(0, 2) : e.tag.slice(-2)), { label: '박공과 돌림띠', seq: 0 });
  take(e => e.k === 'crossing' && e.t === 'roof', () => 'dk', { label: '교차부 바닥판', seq: 0 });
  take(e => /^roof/.test(e.k), e => e.q.part + (e.role === R.rock ? 'a' : e.role === R.white && e.k !== 'roofApse' || e.role === R.orange || e.role === R.accent || e.role === R.leaf ? 'c' : 'b'), { label: e => e.role === R.rock ? '지붕 바탕' : e.role === R.white && e.k !== 'roofApse' || e.role === R.orange || e.role === R.accent || e.role === R.leaf ? '지붕 꼭대기 장식' : '지붕 탑', seq: e => e.role === R.rock ? 1 : e.role === R.white && e.k !== 'roofApse' || e.role === R.orange || e.role === R.accent || e.role === R.leaf ? 3 : 2, grp: e => e.q.part });
  at.close = now();
  begin('벽체 비계 풀기', '벽과 지붕이 끝난 자리의 발판을 위에서부터 풀어 냅니다.', { kind: 'remove', tool: '손' });
  strike(a => a.scaf, a => a.scaf, { label: a => a.label });

  /* ---------- three façades ---------- */
  const zone3 = e => (e.tag || '').slice(1, 2), rough = e => e.t === 'facade' && e.role === R.nat;
  begin('동쪽 파사드 쌓기', '동쪽 정면의 두꺼운 돌벽을 단을 나누어 쌓고, 깊은 문틀을 그 앞에 세웁니다.');
  take(e => e.k === 'nativity' && rough(e) && e.n < 6, e => 'na' + e.n + e.cut[1], { label: '파사드 벽돌단', seq: e => e.n % 2 ? 2 : e.cut[1], grp: e => (e.n / 2 | 0) + '' });
  take(e => e.k === 'nativity' && e.t === 'facade', e => 'np' + zone3(e) + (e.role === R.cypress || e.role === R.dark ? 'd' : e.tag.endsWith('1') ? 'g' : e.n % 3 ? 'a' : 'b'), { label: e => e.role === R.cypress || e.role === R.dark ? '문짝' : e.tag.endsWith('1') ? '문 위 박공' : '문틀 돌', seq: 3 });
  begin('서쪽 파사드 쌓기', '서쪽 정면은 장식 없는 벽을 세우고, 비스듬한 기둥으로 지붕을 받칩니다.');
  take(e => e.k === 'passion' && e.t === 'facade' && e.n < 3, e => 'pa' + e.n + e.cut[1], { label: '파사드 벽돌단', seq: e => e.cut[1], grp: e => e.n });
  take(e => e.k === 'passion' && e.t === 'facade', e => 'pp' + zone3(e) + (e.role === R.pas ? 'a' : 'b'), { label: e => e.role === R.pas ? '문틀 돌' : '문짝', seq: 3 });
  take(e => e.k === 'pasPorch', e => 'po' + (e.n === 12 ? 'r' : e.n >> 1), { label: e => e.n === 12 ? '현관 지붕' : '기운 기둥', seq: e => e.n === 12 ? 4 : 3 });
  take(e => e.k === 'pasGal' && e.t === 'facade', e => 'pg' + (e.n > 15 ? e.n : e.n >> 1), { label: e => e.n > 15 ? '회랑 박공' : '뼈 모양 기둥', seq: 5 });
  begin('남쪽 정면 쌓기', '남쪽 큰 정면의 벽과 문을 올리고, 앞에 기둥 현관과 구름 모양 탑을 붙입니다.');
  take(e => e.k === 'glory' && e.t === 'facade' && e.n < 6, e => 'ga' + e.n + e.cut[1], { label: '파사드 벽돌단', seq: e => e.n % 2 ? 2 : e.cut[1], grp: e => e.n >> 1 });
  take(e => e.k === 'glory' && e.t === 'facade', e => 'gp' + zone3(e) + (e.role === R.base ? 'a' : 'b'), { label: e => e.role === R.base ? '문틀 돌' : '문짝', seq: 3 });
  take(e => e.k === 'gloPorch' && e.t === 'foundation', e => 'gf' + e.n, { label: '현관 기단', seq: 0 }); take(e => e.k === 'gloPorch' && /^\.c/.test(e.tag), e => 'gc' + e.n, { label: '현관 기둥', seq: 1 }); take(e => e.k === 'gloPorch' && e.tag === '.b', null, { label: '현관 보', seq: 2 });
  take(e => e.k === 'gloPorch' && e.t === 'facade' && /^\.l/.test(e.tag), e => 'gl' + e.tag + (Math.abs(e.c[2]) > 16.3 ? 'o' : Math.abs(e.c[2]) > 11 ? 'm' : e.c[2] > 4 ? 'r' : e.c[2] < -4 ? 'l' : 'c'), { label: '구름 모양 탑', seq: 3 });

  /* ---------- bell towers, lift by lift ---------- */
  const RT = [3.1, 2.9, 2.2, 1.6], Y0 = [5, 24, 42, 60], bells = K.pieces.filter(q => q.k === 'bell');
  const names = ['첫째 켜', '둘째 켜', '셋째 켜', '넷째 켜'];
  for (let l = 0; l < 4; l++) {
    begin('종탑 올리기: ' + names[l], ['네 개씩 세 무리, 열두 종탑의 철근을 엮고 첫 켜를 쌓습니다.', '아래 켜에서 뻗은 철근에 이어 엮으며 다음 켜를 올립니다.', '올라갈수록 탑을 조금씩 좁혀 쌓습니다. 긴 틈은 종소리가 퍼지는 길입니다.', '마지막 켜를 올려 둥글게 모이는 탑 끝을 만듭니다.'][l]);
    const g = sculpt(() => cage(RT[l], 0, 0, l === 3 ? 11 : 20.4, 8, l === 3 ? 4 : 6, 0.13, true)); const rb = {}; for (const q of bells) { const p = q.side + q.i; const id = q.side.slice(0, 3), m = { src: g, ox: q.ox, oy: Y0[l] + (l ? 0.4 : 1.6), oz: q.oz, ry: 0 }; if (rb[id]) rb[id].mem.set(m, g.b); else rb[id] = temp('tr' + id, g, [m.ox, m.oy, m.oz], { label: '보강 철근', seq: 0, grp: id, until: now() + 1 }); }
    take(e => e.k === 'bell' && e.tag === '.' + l, null, { label: names[l] + ' 돌', seq: 1, grp: e => { const p = e.side + e.i; return e.side.slice(0, 3); } });
  }
  /* ---------- the six central towers ---------- */
  const seg = e => +(e.tag || '.0').slice(1, 2), cen = e => e.t === 'central' && e.role !== R.dark, EV = K.pieces.filter(q => q.k === 'evan');
  const ER = [4.6, 3.6, 3, 2.3], EY = [40.5, 61.8, 77.5, 92], lift = (l, sq) => {
    const pair = {}; for (const q of EV) { const g = sculpt(() => cage(ER[l], 0, 0, l ? 16 : 22.4, 8, 5, 0.13, true)), id = 'e' + q.side[1], m = { src: g, ox: q.ox, oy: EY[l], oz: q.oz, ry: 0 }; if (pair[id]) pair[id].mem.set(m, g.b); else pair[id] = temp('er' + l + id, g, [m.ox, m.oy, m.oz], { label: names[l] + ' 철근', seq: sq, grp: id, until: now() + 1 }); }
    take(e => e.k === 'evan' && cen(e) && seg(e) === l, e => 'e' + l + e.side, { label: '네 귀 탑 ' + names[l], seq: sq + 1, grp: e => 'e' + e.side[1] });
    temp('mr' + l, sculpt(() => cage([4.6, 4, 3.2, 2.3][l], 0, 0, l ? 15.5 : 19.4, 8, 5, 0.13, true)), [26.2, [46, 65, 82.5, 97][l], 0], { label: names[l] + ' 철근', seq: sq, grp: 'm', until: now() + 1 }); take(e => e.k === 'mary' && cen(e) && seg(e) === l, () => 'm' + l, { label: '별 탑 ' + names[l], seq: sq + 1, grp: () => 'm' }); };
  begin('둘레 탑 올리기: 아래쪽', '교차부와 제단부 위에서 철근을 이어 엮으며 네 귀 탑과 별 탑을 두 켜까지 올립니다.'); lift(0, 0); lift(1, 2);
  begin('둘레 탑 올리기: 위쪽', '점점 가늘어지는 몸체를 끝까지 올리고 장식을 받을 자리를 만듭니다.'); lift(2, 0); lift(3, 2);
  begin('가장 높은 탑 올리기', '한가운데 가장 높은 탑을 네 켜로 나누어 올립니다.');
  const jz = e => (e.side === 'up' ? 2 : 0) + seg(e), JB = [[46.4, 66.4], [66.6, 87], [87, 107.5], [107.8, 140]];
  { const J = {}; for (const e of elements()) if (e.k === 'jesus' && cen(e)) { const z = jz(e), b = J[z] = J[z] || [1e9, 0]; b[0] = Math.min(b[0], e.lo[1]); b[1] = Math.max(b[1], e.hi[1]); } const Z = Object.keys(J).sort((a, b) => J[a][0] - J[b][0]); Z.forEach((z, n) => { const b = J[z], r = [6.4, 5.6, 4.6, 3][n], h = Math.min(b[1] - b[0] - 2, 24); temp('jr' + n, sculpt(() => cage(r, 0, 0, h, 10, 6, 0.14, true)), [6, b[0] + 0.6, 0], { label: '보강 철근', seq: n * 2, until: now() }); take(e => e.k === 'jesus' && cen(e) && jz(e) == z, e => 'j' + z, { label: '중앙 탑 ' + names[n], seq: n * 2 + 1 }); }); }

  /* ---------- finishes ---------- */
  const orn = e => e.t === 'ornament';
  begin('파사드 조각', '다듬어 온 조각돌과 표지를 세 정면에 물려 붙입니다. 아래에서 위로 올라가며 채웁니다.');
  take(e => e.k === 'nativity' && orn(e), e => 'nc' + e.tag + (e.c[1] / 7 | 0), { label: e => e.tag.startsWith('.1') ? '가운데 문 조각' : '옆문 조각' }); take(e => e.k === 'cypress', e => 'cy' + (e.role === R.white ? 'w' : e.role === R.roof ? 'r' : e.role === R.nat ? 't' : 'l') + (e.role === R.white || e.role === R.cypress ? Math.min(3, (e.c[1] - 52) / 8 | 0) : ''), { label: e => e.role === R.white ? '흰 비둘기' : '사이프러스 나무 장식' });
  take(e => /^(passion|pasGal)$/.test(e.k) && orn(e), e => 'pc' + e.k + (e.k === 'passion' ? e.tag + (e.n % 4) : e.n), { label: '서쪽 파사드 조각' }); take(e => /^(glory|gloPorch)$/.test(e.k) && orn(e), e => 'gc' + e.k + (e.k === 'glory' ? e.tag : e.tag + (e.c[2] > 4 && Math.abs(e.c[2]) < 11 ? 'r' : e.c[2] < -4 && Math.abs(e.c[2]) < 11 ? 'l' : Math.abs(e.c[2]) > 15.8 ? 'o' : 'c')), { label: '남쪽 정면 장식' });
  begin('벽 위 과일 장식', '벽 꼭대기에 색 타일을 입힌 과일과 잎 장식을 얹습니다.');
  take(e => orn(e) && /^(aisle|nave|arm|choir|chapel)$/.test(e.k), e => 'fr' + (e.k === 'chapel' ? unit(e) : e.q.part) + (e.k === 'aisle' ? '' : e.k === 'nave' ? e.tag.slice(0, 2) : e.k === 'chapel' ? '' : e.tag.slice(-2)), { label: '과일과 잎 장식' }); take(e => /^(aisle|chapel)$/.test(e.k) && e.t === 'frame' , e => 'pi' + (e.k === 'aisle' ? unit(e) : 'c' + (e.i >> 1)), { label: '작은 뾰족탑' }); take(e => e.k === 'choir' && e.t === 'frame', e => 'pi' + e.tag.slice(-2), { label: '작은 뾰족탑' });
  const glz = e => e.t === 'glazing' || e.role === R.dark, stone = e => e.role === R.base || e.role === R.white;
  begin('창살과 색유리', '돌로 깎은 창살을 먼저 넣고 유리를 끼웁니다. 한쪽은 차가운 색, 다른 쪽은 따뜻한 색으로 안을 물들입니다.');
  take(e => glz(e) && stone(e) && !/^(evan|mary|jesus)$/.test(e.k), e => 'tr' + e.q.part + (/^(nave|arm)$/.test(e.k) ? e.tag.slice(0, 2) + (e.c[2] > 0 ? 'a' : 'b') : e.k === 'choir' ? e.tag.slice(-2) : ''), { label: '창살', seq: 0 });
  take(e => glz(e) && !/^(evan|mary|jesus)$/.test(e.k), e => 'gz' + (e.k === 'chapel' ? unit(e) : e.q.part) + (/^(nave|arm)$/.test(e.k) ? e.tag.slice(0, 2) + (e.c[2] > 0 ? 'a' : 'b') : e.k === 'choir' ? e.tag.slice(-2) : /^(nativity|passion|glory)$/.test(e.k) ? zone3(e) : ''), { label: e => /^(nativity|passion|glory)$/.test(e.k) ? '파사드 창' : /^(aisle|nave|arm)$/.test(e.k) && e.c[2] > 0 ? '차가운 색유리' : '따뜻한 색유리', seq: 1 });
  begin('탑 창 달기', '높은 탑의 좁고 긴 창에 돌창살과 유리를 넣습니다.');
  take(e => glz(e), e => 'tg' + e.q.part + (e.k === 'jesus' ? seg(e) : seg(e) >> 1), { label: '탑 창' });
  begin('첨탑 모자이크와 십자가', '유리 조각을 붙인 장식을 종탑과 가운데 탑들에 올리고, 별과 십자가로 높이를 완성합니다.');
  const pin = {}; for (const e of elements()) if (e.k === 'pinn') pin[e.q.part] = Math.min(pin[e.q.part] || 1e9, e.lo[1]);
  take(e => e.k === 'pinn', e => 'pn' + e.side + e.i + (e.c[1] - pin[e.q.part] > 8 ? 1 : 0), { label: e => e.c[1] - pin[e.q.part] > 8 ? '종탑 꼭대기 장식' : '종탑 모자이크', seq: e => e.c[1] - pin[e.q.part] > 8 ? 1 : 0, grp: e => e.side + e.i });
  take(e => /^(evan|mary)$/.test(e.k) && orn(e), e => 'ct' + e.q.part, { label: '둘레 탑 꼭대기 장식' });
  take(e => e.k === 'star', e => 'st' + (e.n < 5 ? 0 : 1), { label: '별' }); take(e => e.k === 'cross', e => 'cr' + (e.role === R.white ? 'a' : 'b'), { label: e => e.role === R.white ? '십자가' : '십자가 금장식', seq: e => e.role === R.white ? 0 : 1, grp: () => 'cr' });
  begin('회랑과 제의실', '성당을 두르는 낮은 회랑과 모서리의 제의실을 쌓고 창과 지붕을 답니다.');
  const clu = e => 'cl' + e.side + (e.side === 'e' ? +e.tag[1] >> 1 : e.tag);
  const cw = e => e.role === R.main && e.hi[1] - e.lo[1] > 3 ? 0 : 1;
  take(e => e.k === 'cloister', e => clu(e) + cw(e), { label: e => ['회랑 벽돌단', '회랑 창과 지붕'][cw(e)], seq: cw, grp: clu });
  take(e => e.k === 'sacristy', e => 'sa' + e.side + (e.tag === '.0' ? (e.role === R.main ? 0 : 1) : e.tag === '.1' ? 2 : 3), { label: e => e.tag === '.0' ? (e.role === R.main ? '제의실 벽' : '제의실 창') : e.tag === '.1' ? '제의실 지붕' : '제의실 장식', seq: e => e.tag === '.0' ? (e.role === R.main ? 0 : 1) : e.tag === '.1' ? 2 : 3, grp: e => 's' + e.side });
  begin('포장과 조경', '둘레를 정리하고 나무를 심어 공사를 마칩니다.');
  take(e => e.k === 'isle' && (e.role === R.base), e => 'pv' + e.i, { label: '디딤돌', seq: 0 }); take(e => e.k === 'isle' && e.role === R.rock, e => 'rk' + e.side + e.i, { label: '가장자리 돌', seq: 0 });
  const TR = []; for (const e of elements()) if (e.k === 'isle' && e.t === 'site' && e.role === R.soil) TR.push(e); const tree = e => { let b = -1, d = 6; TR.forEach((t, i) => { const q = Math.hypot(t.c[0] - e.c[0], t.c[2] - e.c[2]); if (q < d) { d = q; b = i; } }); return b; };
  take(e => e.k === 'isle', e => 'tr' + (tree(e) < 0 ? 's' + e.i : tree(e)), { label: e => tree(e) < 0 ? '떨기나무' : '나무', seq: 1 });
};

/* 파리의 고딕 대성당, 장인: stone, lime mortar and timber only, no iron bars and no concrete. Plan for MASTER.compile(). */
const MASTER_PARIS = K => {
  const { R, begin, take, auto, temp, dig, scene, strike, sculpt, cut, box, bar, lump, platform, centering, elements } = K;
  const PX = 46, PZ = 21, G0 = 4.6, PB = 0.2, now = () => K.stages.length - 1, both = [1, -1], T = 'mply';

  /* ---------- cutting the finished parts to site size, on the joints the stone shader draws ---------- */
  const ground = b => b.n < 2; cut('quay', ground, 'x', [-PX, PX]); cut('quay', ground, 'z', [-PZ, PZ]); cut('quay', b => b.n === 0, 'y', [PB]);
  const M = 'mbed', n0 = b => b.n === 0;
  cut('chap chapA', n0, 'y', [9.5], M); cut('trib tribA', n0, 'y', [10.9, 15.2], M); cut('clere clereA', n0, 'y', [13.3, 17.1, 26.6], M); cut('clere clereA', b => b.cut[1] === 1 && b.n === 0, 'x', [-0.5, 0.5]);
  cut('armSide', n0, 'y', [11.4, 15.2, 26.6], M); cut('armRose', n0, 'y', [22.8], M); cut('armLow', n0, 'y', [11.4], M); cut('turret', n0, 'y', [13.3, 22.8, 30.4], M);
  cut('bent colA', b => b.n === 0, 'y', [7.6, 11.4], M); cut('xing', b => b.n % 4 === 0, 'y', [11.4, 19], M);
  cut('flank', b => b.n === 0 || b.n === 32 || b.n === 34 || b.n === 36, 'y', [13.3], M); cut('flank', b => b.n === 33 || b.n === 35 || b.n === 0 || b.n === 36, 'y', [24.7], M); cut('nend', n0, 'y', [15.2, 26.6], M);
  cut('portal', n0, 'y', [13.3], M); cut('storey', n0, 'y', [30.4], M); cut('tFace', b => b.n === 0 || b.n === 42, 'y', [56.4], M); cut('butL', n0, 'y', [11.4], M);

  const is = re => e => re.test(e.k), wall = e => e.t === 'wall', gl = e => e.t === 'glazing', un = e => (/A$/.test(e.k) ? 'A' + (e.i >> 1) : e.side + (e.i >> 1)), fu = e => 'f' + e.side + ((e.side === 'E' ? e.i - 7 : e.side === 'N' ? e.i - 13 : e.i) >> 1);

  /* ---------- 1–4 staking out, digging, footing ---------- */
  const FT = 4;
  begin('측량과 줄치기', '말뚝과 줄로 십자 모양 평면을 땅에 그립니다. 중세에는 철근이 없었습니다. 돌과 석회 모르타르, 나무 가설재로 지었습니다.');
  const post = sculpt(() => { bar([0, 0, 0], [0, 2.6, 0], 0.22, T, 5); bar([-1.6, 2.1, 0], [1.6, 2.1, 0], 0.14, T, 4, 0.9); bar([0, 1.6, -1.6], [0, 1.6, 1.6], 0.14, T, 4, 0.85); }), peg = sculpt(() => { bar([0, 0, 0], [0, 2, 0], 0.2, T, 5); box(0.7, 0.25, 0.7, [0, 2, 0], 'door'); });
  const ex = PX + 1.6, ez = PZ + 1.8, cordX = sculpt(() => bar([-ex, 0, 0], [ex, 0, 0], 0.13, 'mcord', 4)), cordZ = sculpt(() => bar([0, 0, -ez], [0, 0, ez], 0.13, 'mcord', 4));
  [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([a, b], i) => temp('post' + i, post, [a * ex, G0 - 0.3, b * ez], { label: '규준틀', until: FT, seq: 0 }));
  [[0, ez], [0, -ez], [ex, 0], [-ex, 0]].forEach(([x, z], i) => temp('peg' + i, peg, [x, G0 - 0.3, z], { label: '말뚝', until: FT, seq: 0 }));
  for (const s of both) { temp('cx' + s, cordX, [0, G0 + 1.4, s * ez], { label: '수평줄', until: FT, seq: 1 }); temp('cz' + s, cordZ, [s * ex, G0 + 1.4, 0], { label: '수평줄', until: FT, seq: 1 }); }
  temp('mx', cordX, [0, G0 + 1.55, 0], { label: '중심줄', until: 0, seq: 1 }); temp('mz', cordZ, [4, G0 + 1.55, 0], { label: '중심줄', until: 0, seq: 1 });
  const inner = e => e.k === 'quay' && ground(e.b) && e.cut[0] === 1 && e.cut[2] === 1 && e.c[1] > PB;
  auto(e => e.k === 'water' || e.k === 'quay' && !inner(e), 'before');
  begin('터파기', '삽과 괭이로 흙을 한 켜씩 걷어 내 단단한 자갈층까지 내려갑니다.', { kind: 'remove', tool: '삽과 괭이' });
  const W = PX / 2, LIFT = [G0, 3.1, 1.6, PB];
  for (let l = 0; l < 3; l++) { const h = LIFT[l] - LIFT[l + 1], src = sculpt(() => { box(W - 0.06, h - (l ? 0 : 0.25), PZ - 0.06, [0, (h - (l ? 0 : 0.25)) / 2, 0], 'soil', [1.35, 1.05, 0.8][l]); if (!l) box(W - 0.06, 0.25, PZ - 0.06, [0, h - 0.125, 0], 'pave', 0.98); }); for (let i = 0; i < 4; i++) for (const s of [0, 1]) dig('soil' + l + i + s, src, [-PX + W * (i + 0.5), LIFT[l + 1], (s - 0.5) * PZ], { label: (l + 1) + '켜 흙', grp: i + '' + s, seq: l }); }
  scene(sculpt(() => { const w = (x0, z0, x1, z1) => { for (const [a, b, r, k] of [[G0, 4.2, 'pave', 0.9], [4.2, 1.9, 'soil', 1.2], [1.9, PB, 'soil', 0.9]]) { K.tri(K.V(x0, a, z0), K.V(x0, b, z0), K.V(x1, b, z1), R[r], k); K.tri(K.V(x0, a, z0), K.V(x1, b, z1), K.V(x1, a, z1), R[r], k); } }; w(-PX, -PZ, PX, -PZ); w(PX, -PZ, PX, PZ); w(PX, PZ, -PX, PZ); w(-PX, PZ, -PX, -PZ); K.tri(K.V(-PX, PB, -PZ), K.V(-PX, PB, PZ), K.V(PX, PB, PZ), R.rock, 0.8); K.tri(K.V(-PX, PB, -PZ), K.V(PX, PB, PZ), K.V(PX, PB, -PZ), R.rock, 0.8); }), [0, 0, 0], -1, FT - 1);
  begin('잡석과 석회 기초 다짐', '잡석을 깔고 석회 모르타르를 부어 다지기를 되풀이해 두꺼운 기초를 만듭니다.', { kind: 'fill' });
  [['첫 잡석', 'rock', 1, 0.8], ['첫 석회 다짐', 'mbed', 0.94, 0.5], ['둘째 잡석', 'rock', 1.06, 0.8], ['둘째 석회 다짐', 'mbed', 1, 0.5]].reduce((y, [n, r, k, h], l) => { const src = sculpt(() => l % 2 ? box(W - 0.05, h, 2 * PZ - 0.05, [0, h / 2, 0], r, k) : lump(W - 0.05, h, 2 * PZ - 0.05, r, k, 11 + l)); for (let i = 0; i < 4; i++) temp('ram' + l + i, src, [-PX + W * (i + 0.5), y, 0], { label: n, fill: true, seq: l, grp: i, until: FT }); return y + h; }, PB);
  begin('기초 석재와 기단', '다진 기초 위에 큰 돌을 놓고, 건물 모양을 따라 두 단의 기단을 두릅니다.');
  { const src = sculpt(() => box(W - 0.12, 1.66, PZ - 0.12, [0, 0.83, 0], 'main', 0.92)); for (let i = 0; i < 4; i++) for (const s of [0, 1]) temp('ft' + i + s, src, [-PX + W * (i + 0.5), 2.8, (s - 0.5) * PZ], { label: '기초 장대석', seq: 0, until: FT }); }
  take(is(/^plinth$/), e => 'pl' + e.side + e.i + '_' + e.n, { label: e => e.n ? '기단 윗돌' : '기단 아랫돌', seq: e => e.n ? 2 : 1, grp: null });
  begin('기둥 드럼 쌓기', '둥근 돌 토막을 모르타르로 이어 가며 한 단씩 쌓고 꼭대기에 기둥머리를 얹습니다.'); auto(inner, FT);
  const shaft = e => /^(bent|colA)$/.test(e.k) && (e.n === 0 || e.n === 5), dr = e => e.n === 5 ? 0 : e.cut[1];
  take(shaft, e => 'd' + un(e) + dr(e), { label: e => ['아랫단 기둥 드럼', '가운데 기둥 드럼', '기둥머리'][dr(e)], seq: dr, grp: un }); take(e => e.k === 'xing' && e.n % 4 === 0, e => 'x' + e.n + e.cut[1], { label: '교차부 큰 기둥 돌', seq: e => e.cut[1], grp: e => 'x' + e.n });

  /* ---------- outer walls, scaffold, arcade arches ---------- */
  begin('벽체 돌 쌓기: 아랫단', '줄을 띄우고 석회 모르타르를 펴 가며 바깥벽과 버팀벽 밑동을 쌓습니다.');
  take(e => /^chapA?$/.test(e.k) && wall(e) && (e.n === 0 || e.n === 2), e => 'c' + un(e) + (e.n === 0 ? e.cut[1] : 0), { label: '바깥벽 돌단', seq: e => e.n === 0 ? e.cut[1] : 0, grp: un });
  take(e => e.k === 'fly' && e.n < 3, e => 'b' + fu(e), { label: '버팀벽 밑동', seq: 0, grp: fu }); take(e => e.k === 'turret' && e.n === 0 && e.cut[1] === 0 || e.k === 'armLow' && e.n === 0 && e.cut[1] === 0 || e.k === 'armSide' && e.n === 0 && e.cut[1] === 0, e => 'a' + e.k + e.side, { label: '익랑 벽 돌단', seq: 0 });
  begin('목재 비계와 작업대', '통나무 기둥에 가로대를 밧줄로 묶고 널을 깔아 석공이 설 자리를 만듭니다.');
  { const g = [0, 1].map(t => sculpt(() => platform(12.6, 2.2, 0, 1, 9, { pole: T, r: 0.22, over: t ? 1.8 : 0 }))); const X = [-20.5, -10, 19]; for (const z of both) X.forEach((x, i) => { for (const t of [0, 1]) temp('sc' + z + i + t, g[t], [i === 1 ? -7.4 : x, 4.7 + t * 9, z * 22.6], { label: t ? '비계 윗단' : '비계 아랫단', seq: t, grp: z + '' + i, scaf: z + '' + i + t }); }); }
  begin('아치 센터링 세우기', '아치는 다 맞춰질 때까지 스스로 서지 못합니다. 기둥 사이에 나무틀을 세워 돌을 받칩니다.');
  const arch = (w, ys, h) => Array.from({ length: 9 }, (_, i) => { const t = i / 8 * 2 - 1; return [w * t, ys + h * Math.pow(1 - Math.pow(Math.abs(t), 1.7), 0.72)]; });
  const cA = sculpt(() => centering(arch(2.3, 13.3, 3.35), 5.9, 0.9, 2, { t: 0.36 })), cT = sculpt(() => centering(arch(2.3, 10.9, 2.55), 5.9, 0.8, 2, { t: 0.34 }));
  for (const q of K.pieces) if (q.k === 'clere' || q.k === 'trib') { const o = q.src, b = o.b.find(x => x.n === 0), id = q.k + q.side + (q.i >> 1), z = (b.lo[2] + b.hi[2]) / 2, w = new THREE.Vector3(0, 0, z).applyMatrix4(K.xf(q)), src = q.k === 'clere' ? cA : cT, a = K.acts.find(x => x.aid === now() + '/ce' + id); if (a) a.mem.set({ src, ox: w.x, oy: 0, oz: w.z, ry: q.ry || 0 }, src.b); else temp('ce' + id, src, [w.x, 0, w.z, q.ry || 0], { label: q.k === 'clere' ? '큰 아치 틀' : '측랑 아치 틀', arch: true }); }
  begin('홍예석 쌓기', '틀 양옆에서 돌을 얹어 올라가고 맨 위 이맛돌로 아치를 잠급니다.');
  const cl = is(/^clereA?$/), tr = is(/^tribA?$/);
  take(e => cl(e) && e.n === 0 && e.cut[1] < 2, e => 'v' + un(e) + (e.cut[1] === 0 ? 0 : e.cut[0] === 1 ? 2 : 1), { label: e => e.cut[1] === 0 ? '아치 받침돌' : e.cut[0] === 1 ? '이맛돌' : '홍예석', seq: e => e.cut[1] === 0 ? 0 : e.cut[0] === 1 ? 2 : 1, grp: un });
  take(e => tr(e) && e.n === 0 && e.cut[1] < 2, e => 'tv' + un(e), { label: '측랑 홍예석', seq: 0, grp: e => 't' + un(e) });
  begin('센터링 해체', '모르타르가 굳어 돌끼리 서로 밀어 버티면 나무틀을 빼내 다음 칸에 다시 씁니다.', { kind: 'remove', tool: '나무망치' });
  strike(a => a.arch, null, { label: a => a.label });

  /* ---------- aisles, transept, clerestory ---------- */
  begin('측랑 벽과 작은 볼트', '낮은 양옆 공간에 갈비 돌을 걸고 이층 회랑 벽과 예배실 박공을 올립니다.');
  take(e => /^(bent|colA)$/.test(e.k) && e.n === 6, e => 'r' + un(e), { label: '측랑 리브', seq: 0 }); take(e => tr(e) && e.n === 0, e => 'tw' + un(e), { label: '회랑 벽 돌단', seq: 1, grp: un }); take(e => tr(e) && wall(e) && e.n > 1, e => 'ts' + un(e), { label: '회랑 돌림띠', seq: 2, grp: un });
  take(e => /^chapA?$/.test(e.k) && wall(e) && e.n > 2, e => 'cg' + un(e), { label: '예배실 박공', seq: 0, grp: null }); take(e => /^(bent|colA)$/.test(e.k) && e.n === 1, e => 's' + un(e), { label: '가는 붙임기둥', seq: null });
  begin('익랑 벽 쌓기', '십자 모양의 짧은 팔을 올립니다. 양 끝에는 큰 장미창이 들어갈 둥근 자리를 남깁니다.');
  take(e => e.k === 'armLow' && (wall(e)), e => 'al' + e.side + (e.n === 0 ? 0 : e.n < 7 ? 1 : 2), { label: e => e.n === 0 ? '익랑 정면 돌단' : e.n < 7 ? '익랑 문틀' : '익랑 문 박공', seq: e => e.n === 0 ? 0 : 1, grp: e => e.side });
  take(e => e.k === 'armSide' && e.n === 0, e => 'as' + e.side + e.i + e.cut[1], { label: '익랑 옆벽 돌단', seq: e => e.cut[1] - 1, grp: e => 's' + e.side + e.i }); take(e => e.k === 'turret' && e.n === 0, e => 'tu' + e.side + e.i + e.cut[1], { label: '계단탑 돌단', seq: e => e.cut[1] - 1, grp: e => 'u' + e.side + e.i });
  take(e => e.k === 'armRose' && wall(e), e => 'ar' + e.side + (e.n === 0 ? e.cut[1] : 2), { label: e => e.n === 0 ? '장미창 둘레 돌' : '장미창 테두리', seq: e => e.n === 0 ? 1 + e.cut[1] : 3, grp: e => e.side }); take(e => e.k === 'armGab' && wall(e), e => 'ag' + e.side + (e.n ? 1 : 0), { label: e => e.n ? '박공 돌림띠' : '박공 돌', seq: e => e.n ? 5 : 4, grp: e => e.side });
  take(e => e.k === 'armSide' && wall(e) && e.n > 42, e => 'ap' + e.side + e.i, { label: '익랑 난간', seq: 3, grp: e => 's' + e.side + e.i });
  begin('고창층 벽 쌓기', '가운데 높은 공간의 벽을 올립니다. 벽이 얇은 만큼 큰 창을 낼 수 있습니다.');
  take(e => cl(e) && e.n === 0, e => 'h' + un(e) + e.cut[1], { label: e => e.cut[1] === 2 ? '중간 띠벽 돌단' : '고창층 돌단', seq: e => e.cut[1] - 2, grp: un }); take(e => cl(e) && wall(e) && e.n > 1, e => 'hp' + un(e), { label: '난간과 돌림띠', seq: 2, grp: un });

  /* ---------- flying buttresses ---------- */
  begin('플라잉 버트레스 받침 쌓기', '볼트가 벽을 밖으로 미는 힘을 받아 낼 버팀벽을 높이 올리고 나무틀을 겁니다.');
  take(e => e.k === 'fly' && e.t === 'frame', e => 'bt' + fu(e) + (e.n < 5 || e.n === 7 ? 0 : 1), { label: e => e.n < 5 || e.n === 7 ? '버팀벽 가운뎃돌' : '버팀벽 윗돌', seq: e => e.n < 5 || e.n === 7 ? 0 : 1, grp: fu });
  { const fs = {}, SL = K.pieces.find(q => q.k === 'fly').src, F = n => SL.b.find(b => b.n === n), hi = F(11), lo = F(13); const g = sculpt(() => { for (const [b, z0, z1, y0, y1] of [[hi, hi.lo[2] + 0.4, hi.hi[2] - 1.6, 30.2, 21.8], [lo, lo.lo[2] + 0.4, lo.hi[2] - 1.6, 20.2, 17]]) { const x = (b.lo[0] + b.hi[0]) / 2, P = Array.from({ length: 6 }, (_, i) => { const t = i / 5; return [z0 + (z1 - z0) * t, y1 + (y0 - y1) * Math.pow(1 - t * t, 0.6)]; }); for (let i = 0; i < 5; i++) bar([x, P[i][1] - 0.5, P[i][0]], [x, P[i + 1][1] - 0.5, P[i + 1][0]], 0.24, T, 4, 0.9); bar([x, P[1][1] - 0.5, P[1][0]], [x, y1 - 0.4, z1], 0.16, T, 4, 0.76); bar([x, y1 - 0.4, z1], [x, y1 - 0.4, z1 + 1.2], 0.2, T, 4, 0.8); } });
    for (const q of K.pieces) if (q.k === 'fly') { const id = fu(q), m = { src: g, ox: q.ox, oy: q.oy, oz: q.oz, ry: q.ry }; if (fs[id]) fs[id].mem.set(m, g.b); else fs[id] = temp('fc' + id, g, [q.ox, q.oy, q.oz, q.ry], { label: '반아치 틀', seq: 2, grp: id, fc: true }); } }
  begin('플라잉 버트레스 홍예석', '틀 위에 돌을 맞춰 하늘로 건너지르는 반쪽 아치를 만들고, 꼭대기에 무거운 뾰족탑을 얹어 눌러 줍니다.');
  take(e => e.k === 'fly' && e.t === 'flyer', e => 'fl' + fu(e) + (e.n > 12 ? 0 : 1), { label: e => e.n > 12 ? '아래 반아치' : '위 반아치', seq: e => e.n > 12 ? 0 : 1, grp: fu }); take(e => e.k === 'fly', e => 'fp' + fu(e), { label: '누름 뾰족탑', seq: 2, grp: fu });
  begin('반아치 틀 떼기', '반아치가 벽을 받치기 시작하면 틀을 조심스럽게 내립니다.', { kind: 'remove', tool: '나무망치' });
  strike(a => a.fc, null, { label: '반아치 틀' });

  /* ---------- roof timber, vault under it, lead ---------- */
  begin('지붕 목구조', '볼트를 만들기 전에 지붕을 먼저 짭니다. 참나무 부재를 땅에서 맞춰 보고 위로 올려 세웁니다.');
  const LEAD = now() + 4;
  { const tr = sculpt(() => { const h = 9.6, w = 6.1; bar([-w, 0, 0], [w, 0, 0], 0.26, T, 4, 0.72); for (const s of both) { bar([s * w, 0, 0], [0, h, 0], 0.24, T, 4, 0.82); bar([s * 3.3, 0, 0], [s * 3.3, h * 0.45, 0], 0.18, T, 4, 0.7); bar([s * 3.3, h * 0.2, 0], [0, h * 0.62, 0], 0.15, T, 4, 0.7); } bar([-3.3, h * 0.45, 0], [3.3, h * 0.45, 0], 0.2, T, 4, 0.74); bar([0, 0, 0], [0, h, 0], 0.2, T, 4, 0.76); }), at = (id, x, z, ry, s) => temp(id, tr, [x, 35.1, z, ry], { label: '지붕틀', until: LEAD, seq: s });
    for (let i = 0; i < 20; i++) { const x = -32.4 + i * 3.18; if (x > -2.5 && x < 10.5) continue; at('tn' + i, x, 0, Math.PI / 2, 0); } for (const s of both) for (let i = 0; i < 4; i++) at('ta' + s + i, 4, s * (8.6 + i * 3.5), 0, 0);
    const pu = L => sculpt(() => { for (const s of both) for (const t of [0.3, 0.62]) bar([-L / 2, 9.6 * t + 0.25, s * 6.1 * (1 - t)], [L / 2, 9.6 * t + 0.25, s * 6.1 * (1 - t)], 0.16, T, 4, 0.92); bar([-L / 2, 9.85, 0], [L / 2, 9.85, 0], 0.18, T, 4, 0.92); }), pA = pu(31), pB = pu(20), pC = pu(14.6), pD = pu(12.6); temp('pu0', pA, [-17.8, 35.1, 0], { label: '중도리와 마룻대', until: LEAD, seq: 1 }); temp('pu1', pB, [19.6, 35.1, 0], { label: '중도리와 마룻대', until: LEAD, seq: 1 }); temp('pu3', pD, [4, 35.1, 0], { label: '중도리와 마룻대', until: LEAD, seq: 2 }); for (const s of both) temp('pu2' + s, pC, [4, 35.1, s * 13.8, Math.PI / 2], { label: '중도리와 마룻대', until: LEAD, seq: 1 }); }
  begin('볼트 리브', '지붕 아래 비를 피하며 나무틀을 걸고, 갈비 모양 돌을 네 귀퉁이에서 가운데로 이어 갑니다.');
  { const c = sculpt(() => centering(arch(4.9, 28, 5.2), 0, 1.2, 2, { legs: false, t: 0.4 })); for (const [i, x] of [-30.8, -24.5, -18.2, -11.8, -5.5, 13, 19.5, 26].entries()) temp('vc' + i, c, [x, 0, 0, Math.PI / 2], { label: '볼트 틀', seq: 0, vc: true }); }
  take(e => /^(bent|colA)$/.test(e.k), e => 'vr' + un(e) + (e.n === 4 ? 1 : 0), { label: e => e.n === 4 ? '리브 이맛돌' : '볼트 리브', seq: e => e.n === 4 ? 2 : 1, grp: null }); take(e => e.k === 'xing', e => 'xr' + (e.n >> 2), { label: '교차부 리브', seq: 1 });
  begin('볼트 웹', '리브 사이를 얇은 돌로 메워 천장을 닫습니다. 바깥에서는 지붕에 가려 보이지 않습니다.');
  { const web = sculpt(() => { const P = arch(5.1, 28.4, 6.2); for (let i = 0; i < 8; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1]; box(Math.hypot(bx - ax, by - ay), 0.28, 6.1, [(ax + bx) / 2, (ay + by) / 2, 0], 'base', 0.9 + 0.06 * (i % 2), [0, 0, Math.atan2(by - ay, bx - ax)]); } }); for (const [i, x] of [-30.8, -24.5, -18.2, -11.8, -5.5, 13, 19.5, 26].entries()) for (const h of [0]) temp('we' + i, web, [x, 0.1, 0, Math.PI / 2], { label: '볼트 웹', until: LEAD }); }
  begin('볼트 틀 떼기', '웹의 모르타르가 마르면 틀을 내립니다.', { kind: 'remove', tool: '나무망치' }); strike(a => a.vc, null, { label: '볼트 틀' });
  begin('납판 지붕', '지붕틀 위에 납판을 겹쳐 덮고 이음매를 말아 접어 빗물을 막습니다.');
  const seam = e => /^roof(A?|X)$/.test(e.k) ? (e.n === 0 ? 0 : e.k === 'roof' && e.n > 8 ? 2 : 1) : e.n === 0 ? 0 : 1, rid = e => /^(chap|trib)/.test(e.k) ? e.k.slice(0, 4) + un(e) : e.k + e.side + (e.k === 'roof' ? e.i >> 1 : '');
  take(e => /^(chap|trib)A?$/.test(e.k) && e.t === 'roof', rid, { label: e => /^chap/.test(e.k) ? '예배실 납지붕' : '회랑 납지붕', seq: 0 }); take(e => /^roof/.test(e.k), e => 'le' + rid(e) + seam(e), { label: e => ['납판', '납 이음매', '용마루 장식'][seam(e)], seq: seam, grp: rid });

  /* ---------- west front, towers, spire ---------- */
  const wn = e => e.i + '';
  begin('서쪽 정면: 아랫단', '두 종탑을 받칠 두꺼운 벽과 세 개의 문을 함께 올립니다. 문틀은 안쪽으로 갈수록 좁아집니다.');
  take(e => e.k === 'butL', e => 'bl' + e.i + (e.n === 0 ? e.cut[1] : 2), { label: e => e.n === 0 ? '정면 버팀벽 돌단' : '버팀벽 장식돌', seq: e => e.n === 0 ? e.cut[1] : 2, grp: e => 'b' + e.i });
  take(e => e.k === 'portal' && e.n === 0, e => 'po' + e.i + e.cut[1], { label: '정면 벽 돌단', seq: e => e.cut[1], grp: e => 'p' + e.i }); take(e => e.k === 'portal' && e.t === 'facade', e => 'pj' + e.i + (e.n > 40 ? 1 : 0), { label: e => e.n > 40 ? '문 위 박공' : '문틀 홍예석', seq: e => e.n > 40 ? 3 : 2, grp: e => 'p' + e.i });
  const fl = e => e.n === 0 || e.n === 32 || e.n === 34 || e.n === 36; take(e => /^(flank|nend)$/.test(e.k) && (fl(e) || e.k === 'nend' && e.n === 0) && e.hi[1] < 20 , e => 'fk' + e.k + e.side + (e.cut[1]), { label: '종탑 밑 옆벽 돌단', seq: e => e.cut[1], grp: e => 'k' + e.k + e.side });
  begin('서쪽 정면: 조각 띠와 장미창 단', '문 위에 조각상이 설 띠를 두르고, 그 위로 장미창이 들어갈 벽을 올립니다.');
  take(e => e.k === 'kings' && e.t === 'facade', e => 'ki' + e.i + (e.n === 0 ? 0 : 1), { label: e => e.n === 0 ? '조각 띠 바탕돌' : '조각 띠 난간', seq: e => e.n === 0 ? 0 : 1, grp: wn });
  take(e => /^(flank|nend)$/.test(e.k) && e.t === 'facade' && e.role === R.main, e => 'fu' + e.k + e.side + (e.c[1] < 24.6 ? 0 : 1), { label: '종탑 밑 옆벽 돌단', seq: e => e.c[1] < 24.6 ? 0 : 1, grp: e => 'k' + e.k + e.side }); take(e => /^(flank|nend)$/.test(e.k) && e.t === 'facade', e => 'fs' + e.k + e.side, { label: '옆벽 돌림띠', seq: 2, grp: e => 'k' + e.k + e.side });
  take(e => e.k === 'butU', e => 'bu' + e.i, { label: '정면 버팀벽 윗돌', seq: 2 }); take(e => e.k === 'storey' && e.t === 'facade', e => 'so' + e.i + (e.n === 0 ? e.cut[1] : e.role === R.lead ? 3 : 2), { label: e => e.n === 0 ? '장미창 단 돌' : e.role === R.lead ? '납 바닥' : '창 둘레 돌', seq: e => e.n === 0 ? 1 + e.cut[1] : 3, grp: wn });
  begin('종탑 쌓기', '정면 위에 가는 기둥 회랑을 두르고 네모난 종탑 둘을 같은 속도로 올립니다.');
  take(e => e.k === 'gal', e => 'ga' + e.i + (e.t === 'ornament' ? 2 : e.n === 0 || e.hi[1] > 44 ? 1 : 0), { label: e => e.t === 'ornament' ? '빗물받이 조각' : e.n === 0 || e.hi[1] > 44 ? '회랑 아치와 난간' : '회랑 기둥', seq: e => e.t === 'ornament' ? 2 : e.n === 0 || e.hi[1] > 44 ? 1 : 0, grp: e => 'g' + e.i });
  take(e => e.k === 'tBase', e => 'tb' + e.side + (e.role === R.main ? 0 : 1), { label: e => e.role === R.main ? '종탑 밑단' : '종탑 밑단 장식', seq: e => e.role === R.main ? 0 : 1, grp: e => 't' + e.side });
  take(e => e.k === 'tFace' && e.t === 'tower', e => 'tf' + e.side + e.i + (e.role === R.main ? e.cut[1] : 2), { label: e => e.role === R.main ? '종탑 벽 돌단' : '종탑 창 둘레', seq: e => e.role === R.main ? 2 + e.cut[1] : 4, grp: e => 't' + e.side }); take(e => e.k === 'tTop', e => 'tt' + e.side + (e.t === 'ornament' ? 2 : e.n < 3 ? 0 : 1), { label: e => e.t === 'ornament' ? '종탑 빗물받이 조각' : e.n < 3 ? '종탑 옥상' : '종탑 난간', seq: e => e.t === 'ornament' ? 7 : e.n < 3 ? 5 : 6, grp: e => 't' + e.side });
  begin('첨탑 목구조와 납 피복', '교차부 위에 나무로 뼈대를 세우고, 납판으로 감싸며 가늘고 높은 첨탑을 올립니다.');
  { const sp = [[46, 54.4, 3, 2.2], [54.4, 63, 2.1, 1.5], [63, 76, 1.2, 0.5]].map(([a, b, r0, r1]) => sculpt(() => { for (let i = 0; i < 8; i++) { const t = Math.PI / 4 * i, u = t + Math.PI / 4; bar([r0 * Math.cos(t), a, r0 * Math.sin(t)], [r1 * Math.cos(t), b, r1 * Math.sin(t)], 0.14, T, 4, 0.8); bar([r0 * Math.cos(t), a, r0 * Math.sin(t)], [r1 * Math.cos(u), b, r1 * Math.sin(u)], 0.09, T, 3, 0.7); } })); sp.forEach((g, i) => temp('sp' + i, g, [4, 0, 0], { label: '첨탑 뼈대', seq: 1 + 2 * i, until: now() })); }
  take(e => e.k === 'sBase', e => 'sb' + (e.n === 0 ? 0 : 1), { label: e => e.n === 0 ? '첨탑 납 받침' : '첨탑 아랫단 납 피복', seq: e => e.n === 0 ? 0 : 2 }); take(e => e.k === 'sMid', null, { label: '첨탑 가운데 납 피복', seq: 4 }); take(e => e.k === 'sNeedle', e => 'sn' + (e.c[1] > 74 ? 1 : 0), { label: '첨탑 끝 납 피복', seq: e => e.c[1] > 74 ? 7 : 6 }); take(e => e.k === 'sCross', null, { label: '꼭대기 십자가', seq: 8 });

  /* ---------- windows, doors, carving ---------- */
  const win = e => gl(e) && e.role !== R.door && e.role !== R.dark && e.role !== R.louvre || (e.t === 'wall' && (e.n === 1 || e.k === 'armSide')), W3 = e => /^(chap|trib|clere)/.test(e.k) ? e.k.replace('A', '') + un(e) : e.k + e.side + (/^(armSide|storey)$/.test(e.k) ? e.i : '');
  const kind = e => /^(armRose|storey|armGab)$/.test(e.k) ? '장미창' : /^clere/.test(e.k) ? '고창' : /^trib/.test(e.k) ? '회랑 창' : /^chap/.test(e.k) ? '예배실 창' : '큰 창', stoneW = e => e.role === R.base || e.t === 'wall';
  begin('창 트레이서리', '창 자리에 얇게 깎은 돌살을 끼워 꽃잎과 뾰족한 무늬를 만듭니다.');
  take(e => win(e) && stoneW(e), e => 'w' + W3(e), { label: e => kind(e) + ' 돌살' });
  begin('납선과 색유리', '납선으로 엮은 바탕 판을 먼저 대고, 푸른색과 붉은색 유리 조각을 끼웁니다.');
  take(e => win(e) && e.role === R.pane || gl(e) && e.role === R.dark && /^(armRose|armGab|storey)$/.test(e.k), e => 'pn' + W3(e).replace(/^(chap|trib|clere)([SNA]\d)$/, '$2'), { label: '납선 판', seq: 0 }); take(win, e => 'gz' + W3(e).replace(/^(chap|trib|clere)([SNA]\d)$/, '$2'), { label: '색유리', seq: 1, grp: null });
  begin('문짝과 철물', '참나무 문짝을 달고 쇠 장식을 박습니다. 종탑 창에는 소리가 퍼져 나갈 비늘판을 끼웁니다.');
  take(e => gl(e) && e.role === R.door, e => 'dr' + e.k + e.side + e.i, { label: '참나무 문짝', seq: 0, grp: e => e.k + e.side + e.i }); take(e => gl(e) && e.role === R.dark && !/^tFace$/.test(e.k), e => 'ir' + e.k + e.side + e.i, { label: '문 쇠장식', seq: 1, grp: e => e.k + e.side + e.i }); take(e => gl(e), e => 'lv' + e.side + e.i, { label: '종탑 비늘판', seq: 0, grp: null });
  begin('조각 장식', '땅에서 다듬은 조각상과 빗물받이를 올려 제자리에 붙입니다.');
  take(e => e.k === 'portal', e => 'st' + e.i + (e.role === R.white ? (e.c[2] > [-11.6, 0, 11.6][e.i] ? 'r' : 'l') : 1), { label: e => e.role === R.white ? '문 옆 조각상' : '조각상 받침과 덮개', seq: e => e.role === R.white ? 1 : 0, grp: e => 'p' + e.i }); take(e => e.k === 'kings', e => 'kg' + e.i + (e.n / 8 | 0), { label: '조각 띠 인물상' }); take(e => /^(armLow|armGab|turret)$/.test(e.k), e => 'or' + e.k + e.side + e.i, { label: '익랑 장식' }); take(e => e.k === 'figs', null, { label: '청동빛 조각상' });
  begin('비계 해체', '위에서부터 널과 통나무를 풀어 내려 건물을 드러냅니다.', { kind: 'remove', tool: '손' });
  strike(a => a.scaf, null, { label: a => a.label });
  begin('포장과 조경', '앞마당에 돌을 깔고 다리를 잇고 나무를 심어 마무리합니다.');
  take(e => e.k === 'court', e => 'co' + e.side + (e.n ? 1 : 0), { label: e => e.n ? '바닥 줄눈' : '앞마당 포장', seq: e => e.n ? 1 : 0, grp: e => e.side }); take(e => e.k === 'bridge', e => 'br' + e.side + (e.n === 0 ? 0 : 1), { label: e => e.n === 0 ? '돌다리' : '다리 난간', seq: e => e.n === 0 ? 0 : 1, grp: e => 'b' + e.side });
  take(e => /^(lawn|row)$/.test(e.k) && e.role === R.grass, null, { label: '잔디', seq: 0, grp: null }); const TR = []; for (const e of elements()) if (/^(lawn|row)$/.test(e.k) && e.role === R.soil) TR.push(e); const tree = e => { let b = 0, d = 99; TR.forEach((t, i) => { const q = Math.hypot(t.c[0] - e.c[0], t.c[2] - e.c[2]); if (q < d) { d = q; b = i; } }); return b; }; take(e => /^(lawn|row)$/.test(e.k), e => 'tree' + tree(e), { label: '나무', seq: 1, grp: null });
};

/* 천단 기년전, 장인: from staking out to planting, the way a round Chinese timber hall on a marble terrace is put up. Plan for MASTER.compile(). */
const MASTER_CN = K => {
  const { R, V, begin, take, auto, temp, dig, scene, strike, undercoat, sculpt, cut, part, box, bar, extr, tri, platform } = K;
  const PK = 1.16, YF = 14.5, yy = y => YF + (y - YF) * PK, SEC = Math.PI / 6, HP = Math.PI / 2, G0 = 4.6, PB = -1.1, RT = [51.5, 45, 38.5], TY = [4.6, 7.7, 10.8, 13.9], RC = [44.6, 38.1, 27.6];
  const now = () => K.stages.length - 1, wood = e => e.role === R.wood && e.t !== 'paint', at = (r, f, y) => [r * Math.sin(f), y, r * Math.cos(f)];
  const q4 = i => (i + 1) % 12 / 3 | 0, o4 = i => i / 3 | 0, h2 = i => i / 6 | 0, p6 = i => (i + 1) % 12 / 2 | 0, d6 = i => i >> 1, c8 = i => i % 3 ? 'd' + o4(i) : 'c' + o4(i);

  /* ---------- cutting the ground: the pit is stepped, because parts can only be cut along straight planes ---------- */
  const A = 30, B = 44, isle = b => b.n === 2 || b.n === 3;
  cut('isle', isle, 'x', [A, B]); cut('isle', isle, 'z', [A, B]); cut('isle', b => b.n === 2, 'y', [PB]);
  const inPit = e => isle(e.b) && e.cut[0] < 2 && e.cut[2] < 2 && !(e.cut[0] && e.cut[2]) && e.c[1] > PB;

  /* tile fields: the boards seen from below, the flat tiles, the round tiles over the joints, the eave ends */
  part('tl1 tl2 tl3 tu1 tu2 tu3', null, (o, i, b) => o.r[i] === R.brick ? 'under' : b.tag === 'rib' ? 'rib' : b.tag === 'cap' ? 'cap' : 'bed');

  /* ---------- 1 staking out ---------- */
  const DIG = 1, FOOT = 2;
  const stake = sculpt(() => { bar([0, 0, 0], [0, 2.6, 0], 0.22, 'wood', 5); box(0.7, 0.25, 0.7, [0, 2.6, 0], 'verm'); }), mast = sculpt(() => { bar([0, 0, 0], [0, 5, 0], 0.32, 'wood', 6); box(1, 0.4, 1, [0, 5, 0], 'verm'); });
  const arcCord = r => sculpt(() => { for (let i = 0; i < 9; i++) bar(at(r, HP * i / 9, 0), at(r, HP * (i + 1) / 9, 0), 0.15, 'mcord', 4); }), axis = sculpt(() => bar([0, 0, -54], [0, 0, 54], 0.13, 'mcord', 4));
  begin('측량과 줄치기', '한가운데에 말뚝을 박고 줄을 한 바퀴 돌려 둥근 터의 자리와 높이를 정합니다.');
  temp('mid', mast, [0, G0 - 0.4, 0], { label: '중심 말뚝', until: 0, seq: 0 });
  for (let i = 0; i < 8; i++) temp('pg' + i, stake, at(54, i * HP / 2, G0 - 0.4), { label: '둘레 말뚝', until: FOOT, seq: 0 });
  { const a = arcCord(54); for (let i = 0; i < 4; i++) temp('ar' + i, a, [0, G0 + 1.7, 0, i * HP], { label: '둥근 줄', until: FOOT, seq: 1 }); }
  for (const i of [0, 1]) temp('ax' + i, axis, [0, G0 + 1.85 + i * 0.15, 0, i * HP], { label: '축선 줄', until: 0, seq: 1 });
  auto(e => e.k === 'isle' && !inPit(e), 'before');

  /* ---------- 2 digging ---------- */
  begin('터파기', '줄 안쪽 흙을 위에서부터 한 켜씩 걷어 내 단단한 땅까지 내려갑니다.', { kind: 'remove', tool: '삽과 괭이' });
  const CELL = [[A / 2, A / 2, A, A], [(A + B) / 2, A / 2, B - A, A], [A / 2, (A + B) / 2, A, B - A]], LIFT = [G0, 2.7, 0.8, PB];
  for (let l = 0; l < 3; l++) { const h = LIFT[l] - LIFT[l + 1]; CELL.forEach(([x, z, w, d], c) => { const g = l ? 0 : 0.3, src = sculpt(() => { box(w - 0.06, h - g, d - 0.06, [0, (h - g) / 2, 0], 'soil', [1.24, 1.0, 0.8][l]); if (!l) box(w - 0.06, g, d - 0.06, [0, h - g / 2, 0], 'grass', 0.98); });
    for (let i = 0; i < 4; i++) dig('so' + l + c + i, src, [[x, z], [z, -x], [-x, -z], [-z, x]][i].flatMap((v, j) => j ? [LIFT[l + 1], v] : [v]).concat(i * HP), { label: (l + 1) + '켜 흙', grp: c + '' + i, seq: l }); }); }
  scene(sculpt(() => { const P = [[A, B], [A, A], [B, A]], ring = []; for (let i = 0; i < 4; i++) for (const [x, z] of P.slice().reverse()) ring.push([[x, z], [z, -x], [-x, -z], [-z, x]][i]);
    const n = ring.length; ring.forEach(([ax, az], i) => { const [bx, bz] = ring[(i + 1) % n]; for (const [t, b, r, k] of [[G0, 4.2, 'grass', 0.9], [4.2, 1.6, 'soil', 1.1], [1.6, PB, 'soil', 0.86]]) for (const s of [0, 1]) { const q = [V(ax, t, az), V(ax, b, az), V(bx, b, bz), V(bx, t, bz)]; if (s) q.reverse(); tri(q[0], q[1], q[2], R[r], k); tri(q[0], q[2], q[3], R[r], k); } tri(V(0, PB, 0), V(ax, PB, az), V(bx, PB, bz), R.soil, 0.78); tri(V(0, PB, 0), V(bx, PB, bz), V(ax, PB, az), R.soil, 0.78); }); }), [0, 0, 0], -1, FOOT);

  /* ---------- 3 rammed footing ---------- */
  begin('지정: 흙 다지기', '잔돌과 흙을 얇게 펴 다지기를 되풀이합니다. 겹겹이 단단해진 흙이 건물을 받칩니다.', { kind: 'fill' });
  [['잔돌 다짐', 'rock', 1.05, 1.2], ['다진 흙 첫 켜', 'soil', 1.2, 1.45], ['다진 흙 둘째 켜', 'pave', 0.84, 1.45], ['다진 흙 셋째 켜', 'soil', 1.3, 1.45]].reduce((y, [n, r, k, h], l) => {
    const mid = sculpt(() => box(A - 0.05, h, A - 0.05, [0, h / 2, 0], r, k)), arm = sculpt(() => box(2 * A - 0.05, h, B - A - 0.05, [0, h / 2, 0], r, k));
    for (let i = 0; i < 4; i++) { const m = [[1, 1], [1, -1], [-1, -1], [-1, 1]][i]; temp('rm' + l + i, mid, [m[0] * A / 2, y, m[1] * A / 2], { label: n, fill: true, seq: l, grp: 'm' + i, until: FOOT }); const p = at((A + B) / 2, i * HP, y); temp('ra' + l + i, arm, [...p, i * HP], { label: n, fill: true, seq: l, grp: 'a' + i, until: FOOT }); }
    return y + h; }, PB);
  auto(e => e.k === 'isle', FOOT);

  /* ---------- 4–9 the terrace: each step gets its stone ring first and then the earth behind it ---------- */
  const lift = (n, l, until) => { const r = RC[n] - 0.05, h = 0.96, src = sculpt(() => { const pts = [[0, 0]]; for (let i = 0; i <= 9; i++) pts.push([r * Math.cos(HP * i / 9), r * Math.sin(HP * i / 9)]); extr(pts, null, h, new THREE.Matrix4().makeRotationX(-HP), l ? 'pave' : 'soil', l ? 0.8 : 1.16); }); for (let i = 0; i < 4; i++) temp('lf' + n + l + i, src, [0, TY[n] + 0.26 + l * h, 0, i * HP], { label: l ? '둘째 켜 흙 다짐' : '첫 켜 흙 다짐', fill: true, seq: 2 * l + 1, until }); };
  const wall = (n, tag, seq, label, g) => take(e => e.k === 'tw' + (n + 1) && e.tag === tag, e => tag + g(e.i), { label, seq });
  const deck = (n, g) => take(e => e.k === 'tf' + (n + 1), e => 'f' + g(e.i), { label: '바닥돌 깔기' }), mortar = n => { const r0 = n < 2 ? RT[n + 1] - 0.9 : 27, r1 = RT[n] - 1.15, src = sculpt(() => { for (let i = 0; i < 9; i++) { const a = HP * i / 9, b = HP * (i + 1) / 9, P = (r, f) => V(...at(r, f, 0)); tri(P(r0, a), P(r1, a), P(r1, b), R.white, 0.86); tri(P(r0, a), P(r1, b), P(r0, b), R.white, 0.86); } }); for (let i = 0; i < 4; i++) temp('mo' + n + i, src, [0, TY[n + 1] - 0.06, 0, i * HP], { label: '석회 반죽 펴기', fill: true, seq: 0, until: now() }); };
  const NAME = ['첫째', '둘째', '셋째'], CAP = [
    ['맨 아랫단의 받침돌을 둥글게 놓고, 허리돌 뒤를 흙으로 다져 채웁니다.', '갑석을 덮고 빗물이 빠질 돌 홈통을 끼운 뒤 석회 반죽 위에 바닥돌을 깝니다.'],
    ['안으로 들여서 둘째 둘레를 두르고 다시 흙을 다져 채웁니다.', '갑석과 홈통을 맞추고 바닥돌을 한 바퀴 이어 깝니다.'],
    ['전각이 설 맨 윗단을 두르고 속을 단단히 다집니다.', '윗단의 갑석을 덮고 전각 둘레에 바닥돌을 깝니다.']];
  for (let n = 0; n < 3; n++) {
    const g = n < 2 ? c8 : q4;
    begin(NAME[n] + ' 단: 받침돌과 허리돌', CAP[n][0]); if (!n) take(e => e.k === 'pad', null, { label: '바탕 고르기', fill: true, seq: null });
    wall(n, 'foot', 0, '받침돌', g); lift(n, 0, now() + 1); wall(n, 'waist', 2, '허리돌', g); lift(n, 1, now() + 1);
    begin(NAME[n] + ' 단: 갑석과 바닥돌', CAP[n][1]); take(e => e.k === 'core' + (n + 1), null, { label: '윗면 흙 다짐', fill: true, seq: 0 }); wall(n, 'lip', 0, '갑석', g); wall(n, 'spout', 1, '돌 홈통', c8); mortar(n); deck(n, g).forEach(a => { a.seq = 1; });
  }

  /* ---------- 10–13 stairs and balustrades ---------- */
  const fl = e => e.k + e.side + (e.i ? 's' : 'm'), isSt = e => /^st/.test(e.k);
  begin('계단 놓기', '동서남북에 디딤돌을 놓습니다. 남쪽과 북쪽은 계단이 세 줄입니다.');
  take(e => isSt(e) && e.tag === 'step', fl, { label: e => e.i ? '옆 계단 디딤돌' : '가운데 디딤돌' });
  begin('계단 옆돌과 가운데 경사돌', '계단 양옆을 비스듬한 돌로 막고, 가운데에는 밟지 않는 넓은 경사돌을 놓습니다.');
  take(e => isSt(e) && e.tag === 'cheek', fl, { label: '계단 옆돌' }); take(e => isSt(e) && e.tag === 'ramp', fl, { label: '경사돌' });
  begin('난간 기둥 세우기', '갑석을 따라 짧은 돌기둥을 고르게 세웁니다.');
  take(e => /^rl/.test(e.k) && e.tag === 'post', e => 'po' + e.k + c8(e.i), { label: '난간 기둥' });
  begin('난간판 끼우기', '돌기둥 사이의 홈에 난간판을 끼우고 계단에도 난간을 답니다.');
  take(e => /^rl/.test(e.k), e => 'pn' + e.k + c8(e.i), { label: '난간판' }); take(isSt, e => e.k + e.side + (e.i ? 's' : 'm'), { label: '계단 난간' });

  /* ---------- 14–15 hall floor and bases ---------- */
  begin('전각 바닥', '윗단 한가운데에 낮은 단을 한 겹 더 두르고 바닥돌을 둥글게 깝니다.');
  take(e => e.k === 'pl' && e.tag === 'kerb', e => 'kb' + c8(e.i), { label: '둘레돌', seq: 0 }); take(e => e.k === 'pl', e => 'sl' + p6(e.i), { label: '전각 바닥돌', seq: 1 }); take(e => e.k === 'plc', null, { label: '한가운데 둥근 돌', seq: 1 }); take(e => e.k === 'hs', null, { label: '앞뒤 디딤돌', seq: 1 });
  begin('초석 놓기', '기둥 스물여덟 개가 설 자리마다 초석을 놓고 높이를 맞춥니다.');
  take(e => /^b[omi]$/.test(e.k), null, { label: e => ({ bo: '바깥 초석', bm: '가운데 초석', bi: '안쪽 큰 초석' })[e.k] });

  /* ---------- 16–21 the frame ---------- */
  const prop = (r, h, out, w) => sculpt(() => { for (const s of [-1, 1]) { bar([s * w, YF + 0.05, r + out], [s * 0.45, YF + h, r + 0.75], 0.2, 'mply', 5, 0.9 + 0.08 * s); } bar([-w * 0.72, YF + h * 0.32, r + out * 0.74 + 0.2], [w * 0.72, YF + h * 0.32, r + out * 0.74 + 0.2], 0.14, 'mply', 4, 0.8); });
  begin('안쪽 높은 기둥 네 개', '가장 굵고 높은 기둥 네 개를 먼저 세우고, 넘어지지 않게 버팀목을 받칩니다.');
  take(e => e.k === 'ci' && wood(e), null, { label: '안쪽 높은 기둥', seq: 0 });
  { const p = prop(11.95, 12, -5.4, 1.8); for (const i of [1, 4, 7, 10]) temp('pi' + i, p, [0, 0, 0, (i + 0.5) * SEC], { label: '긴 버팀목', seq: 1 }); }
  begin('가운데와 바깥 기둥', '안에서 밖으로 열두 개씩 두 겹을 세우고 하나하나 버팀목으로 바로잡습니다.');
  take(e => /^c[mo]$/.test(e.k) && wood(e), null, { label: e => e.k === 'cm' ? '가운데 기둥' : '바깥 기둥', seq: 0 });
  { const p = prop(23.66, 6.5, 2.6, 1.3); for (let i = 0; i < 12; i++) temp('pp' + i, p, [0, 0, 0, (i + 0.5) * SEC], { label: '짧은 버팀목', seq: 1 }); }
  begin('바깥 창방과 보', '바깥 기둥머리를 휜 창방으로 엮고 안쪽 기둥과 보로 이어 틀을 굳힙니다.');
  take(e => e.k === 'be1' && wood(e) && (e.tag === 'low' || e.tag === 'pad'), e => 'lo' + c8(e.i), { label: '아래 창방', seq: 0 }); take(e => e.k === 'be1' && wood(e) && e.tag === 'lin', e => 'li' + c8(e.i), { label: '큰 창방', seq: 1 }); take(e => e.k === 'be1' && wood(e), e => 'pt' + d6(e.i), { label: '평방', seq: 2 }); take(e => e.k === 'tr1' && wood(e), e => 'tr' + p6(e.i), { label: '이음보', seq: null });
  begin('안쪽 둥근 보와 위층 틀', '높은 기둥 네 개를 둥근 보로 묶고, 그 위에 짧은 기둥 여덟 개를 더 세웁니다.');
  take(e => e.k === 'bq' && wood(e), null, { label: '둥근 보' }); take(e => e.k === 'tr2' && wood(e), e => 'tr' + d6(e.i), { label: '안쪽 이음보' }); take(e => e.k === 'cs' && wood(e), null, { label: '짧은 기둥' });
  take(e => /^be[23]$/.test(e.k) && wood(e), e => e.k + d6(e.i), { label: e => e.k === 'be2' ? '가운데 창방과 평방' : '위 창방과 평방' });
  begin('버팀목 걷기', '보가 기둥을 서로 붙들어 주면 버팀목을 걷어 냅니다.', { kind: 'remove', tool: '나무망치' });
  strike(a => /버팀목/.test(a.label), a => a.aid, { label: a => a.label });
  begin('비계 매기', '처마 밑에서 일할 수 있게 전각 둘레에 장대를 엮어 발판을 만듭니다.');
  { const w = 2 * 35.4 * Math.sin(SEC / 2) - 1.2, lo = sculpt(() => platform(w, 2, 0, 1, 7, { pole: 'wood', r: 0.2, over: 0 })), hi = sculpt(() => platform(w, 2, 0, 1, 7, { pole: 'wood', r: 0.2, over: 1.6 }));
    for (let i = 0; i < 12; i++) for (const t of [0, 1]) temp('sc' + i + '_' + t, t ? hi : lo, [...at(35, i * SEC, TY[3] + 0.02 + 7 * t), i * SEC], { label: t ? '비계 윗단' : '비계 아랫단', grp: i, seq: t, scaf: i }); }

  /* ---------- 22–24 brackets ---------- */
  const BK = /^b[kc]/, low = e => e.tag === 'b0' , BB = n => take(e => e.k === 'bb' + n && wood(e), e => 'bb' + n + o4(e.i), { label: '공포 사이 널' });
  begin('아래 공포: 첫 단', '기둥 위와 사이에 받침 나무를 놓고 짧은 팔을 엇갈려 끼웁니다.');
  take(e => BK.test(e.k) && e.k.endsWith('1') && wood(e) && low(e), null, { label: e => e.k[1] === 'c' ? '기둥 위 첫 단' : '사이 첫 단' }); BB(1);
  begin('아래 공포: 윗단', '한 단씩 바깥으로 내밀어 넓은 처마를 받칠 팔을 만듭니다. 나무끼리 홈을 파서 서로 물립니다.');
  take(e => BK.test(e.k) && e.k.endsWith('1') && wood(e), e => e.k + (e.k === 'bk1' ? c8(e.i) : e.i), { label: e => e.k[1] === 'c' ? '기둥 위 윗단' : '사이 윗단' });
  begin('위 두 겹의 공포', '가운데와 위 처마도 같은 방법으로 짜 올립니다.');
  take(e => BK.test(e.k) && e.k.endsWith('2') && wood(e), e => 'b2' + c8(e.i) + (low(e) ? 'l' : 'u'), { label: e => low(e) ? '가운데 첫 단' : '가운데 윗단', seq: e => low(e) ? 0 : 1, grp: e => c8(e.i) });
  take(e => BK.test(e.k) && e.k.endsWith('3') && wood(e), e => 'b3' + d6(e.i), { label: '위 공포' }); BB(2); BB(3);

  /* ---------- 25–33 roof ---------- */
  begin('도리와 꼭대기 기둥', '공포 위에 둥근 도리를 얹고, 맨 위 한가운데에는 엇갈린 보로 지붕 기둥을 받칩니다.');
  take(e => /^pu/.test(e.k) && wood(e), e => e.k + (e.k === 'pu1' ? d6(e.i) : o4(e.i)), { label: '둥근 도리' }); take(e => e.k === 'kp' && e.tag === 'cross', e => 'kc' + e.n, { label: '엇갈린 보' }); take(e => e.k === 'kp', e => 'kk', { label: '꼭대기 기둥' });
  const nr = e => +e.k.slice(-1), g12 = e => nr(e) === 1 ? c8(e.i) : d6(e.i);
  begin('서까래 걸기', '둥근 지붕이라 서까래를 부챗살처럼 한가운데로 모아 겁니다.');
  take(e => /^ra/.test(e.k) && wood(e) && (e.tag === 'round' || e.tag === 'up'), e => e.k + (e.tag === 'up' ? 'u' + o4(e.i) : 'r' + g12(e)), { label: e => (e.tag === 'up' ? '윗서까래 ' : '서까래 ') + nr(e) + '층' });
  begin('부연과 평고대', '서까래 끝에 네모난 부연을 덧걸고 가는 평고대로 둥근 처마 선을 잡습니다.');
  take(e => /^ra/.test(e.k) && wood(e), e => e.k + (e.tag === 'batten' ? 'b' + h2(e.i) : 'f' + (nr(e) === 3 ? o4(e.i) : d6(e.i))), { label: e => e.tag === 'batten' ? '평고대' : '부연', seq: e => e.tag === 'batten' ? 1 : 0, grp: e => e.k });
  const TL = /^t[lu]/, TILES = K.pieces.filter(q => TL.test(q.k)), up = e => e.k[1] === 'u';
  const skinSrc = (dy, role, k) => new Map([...new Set(TILES.map(q => q.src))].map(o => [o, sculpt(() => { for (const b of o.b) if (b.u === 'bed') for (let i = b.s; i < b.e; i += 3) { if (Math.abs(o.n[i * 3 + 1]) < 0.3) continue; const p = [0, 1, 2].map(j => V(o.p[(i + j) * 3], o.p[(i + j) * 3 + 1] - dy, o.p[(i + j) * 3 + 2])); if (p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).y > 0) tri(p[0], p[1], p[2], R[role], k * (0.97 + 0.06 * ((i / 6 | 0) % 2))); } })]));
  const board = e => e.k + (nr(e) === 1 ? q4(e.i) : up(e) ? h2(e.i) : q4(e.i));
  begin('지붕널 깔기', '서까래 위를 널로 덮어 지붕 바탕을 만듭니다. 완성되면 처마 밑에서만 보입니다.');
  { const m = skinSrc(0.4, 'wood', 1.06), s = now(); take(e => TL.test(e.k) && e.u === 'under', board, { label: e => up(e) ? '위쪽 지붕널' : '처마 지붕널', seq: e => up(e) ? 1 : 0, grp: nr }).forEach(a => { a.cover = [...a.mem.keys()].map(q => [{ src: m.get(q.src), ox: 0, oy: 0, oz: 0, ry: q.ry }, m.get(q.src).b]); a.coverUntil = s + 1; }); }
  begin('진흙과 석회 펴기', '널 위에 진흙을 두껍게 펴고 석회 섞은 흙을 덧발라 물을 막고 곡선을 고릅니다.', { kind: 'fill' });
  for (const [n, dy, role, k, label, seq] of [['mu', 0.26, 'soil', 1.2, '진흙 펴기', 0], ['li', 0.1, 'white', 0.8, '석회흙 바르기', 1]]) { const m = skinSrc(dy, role, k), by = new Map(); for (const q of TILES) { const r = +q.k.slice(-1), g = r + (r === 1 ? 'q' + q4(q.i) : 'h' + h2(q.i)), a = by.get(g); if (!a) by.set(g, temp(n + g, m.get(q.src), [0, 0, 0, q.ry], { label, fill: true, seq, grp: g, until: now() + 1, td: q.td })); else a.mem.set({ src: m.get(q.src), ox: 0, oy: 0, oz: 0, ry: q.ry }, m.get(q.src).b); } }
  begin('바닥기와 깔기', '처마 끝에서 꼭대기 쪽으로 푸른 바닥기와를 겹쳐 가며 깝니다. 위로 갈수록 기와가 좁아집니다.');
  take(e => TL.test(e.k) && e.u === 'bed', e => e.k + (nr(e) === 1 && !up(e) ? c8(e.i) : q4(e.i)), { label: e => (up(e) ? '윗단 바닥기와 ' : '처마 바닥기와 ') + nr(e) + '층', seq: e => up(e) ? 1 : 0, grp: nr });
  begin('둥근기와와 막새', '바닥기와의 이음매를 둥근기와로 덮고 처마 끝을 막새로 마감합니다.');
  take(e => TL.test(e.k), e => e.k + (e.u === 'cap' ? 'c' + h2(e.i) : q4(e.i)), { label: e => e.u === 'cap' ? '막새' : (up(e) ? '윗단 둥근기와 ' : '처마 둥근기와 ') + nr(e) + '층', seq: e => e.u === 'cap' ? 0 : up(e) ? 2 : 1, grp: nr });
  begin('지붕마루와 금빛 보주', '지붕과 벽이 만나는 선을 마루로 막고, 맨 꼭대기에 금을 입힌 보주를 끼웁니다.');
  take(e => /^rg/.test(e.k), e => e.k + q4(e.i), { label: '둥근 지붕마루' }); take(e => e.k === 'fn', null, { label: e => ['보주 받침', '보주 몸통', '보주 끝'][e.i] });

  /* ---------- 34–35 doors and lattice ---------- */
  begin('문틀 짜기', '바깥 기둥 사이에 문틀을 맞추고, 창이 들어갈 칸에는 푸른 유약 벽돌로 낮은 벽을 쌓습니다.');
  take(e => e.k === 'dr' && wood(e) && e.tag === 'frame', e => 'fr' + c8(e.i), { label: '문틀', seq: 0, grp: e => c8(e.i) }); take(e => e.k === 'dr' && e.tag === 'dado', e => 'da' + c8(e.i), { label: '유약 벽돌 벽', seq: 1, grp: e => c8(e.i) });
  begin('살창과 문짝', '가는 살을 엮은 창과 문짝을 달고, 지붕 사이의 틈에는 널과 작은 창을 끼웁니다.');
  take(e => e.k === 'dr' && e.t !== 'paint', e => { const w = e.b.c[0]; return 'lf' + e.i + (w < 0 ? 'a' : 'b'); }, { label: e => e.i % 3 === 0 || e.i === 1 || e.i === 11 ? '문짝' : '살창' });
  take(e => /^bt/.test(e.k) && e.t !== 'paint', e => e.k + o4(e.i), { label: e => e.k === 'bt2' ? '가운데 띠창' : '위 띠창' });

  /* ---------- 36–38 paint ---------- */
  const paint = e => e.t === 'paint' && e.k !== 'fn' && e.k !== 'pq', fine = e => paint(e) && (e.role === R.accent || e.role === R.white || e.role === R.verm);
  const zone = e => /^(co|cm|ci|cs)$/.test(e.k) ? 'c기둥' : /^(be|tr|bq)/.test(e.k) ? 'g창방과 보' : /^b[kcb]\d/.test(e.k) ? 'b공포' : /^(ra|pu)/.test(e.k) ? 'r서까래' : 'w창호', zid = e => { const z = zone(e), s = o4(e.i); return z + (z[0] === 'b' || z[0] === 'r' ? nr(e) + 'h' + h2(e.i) : s); };
  begin('단청: 바탕칠', '삼베와 벽돌 가루, 기름을 섞은 바탕을 나무에 입혀 갈라짐과 습기를 막습니다.');
  undercoat(e => paint(e) && !fine(e), zid, { red: 'brick', all: 'rock' }, { label: e => zone(e).slice(1) + ' 바탕칠' });
  begin('단청: 붉은색과 청록색', '기둥과 문은 붉게, 창방과 공포는 푸른색과 녹색을 번갈아 칠합니다.');
  take(e => paint(e) && !fine(e), zid, { label: e => zone(e).slice(1) + ' 색' });
  begin('단청: 금 입히기와 빈 현판', '색의 경계를 금빛과 흰 줄로 마무리하고, 위 처마 아래에 글자 없는 현판을 겁니다.');
  take(paint, zid, { label: e => zone(e).slice(1) + ' 금빛 줄' }); take(e => e.k === 'pq', e => 'pq' + (e.tag === 'field' ? 'f' : 'r'), { label: e => e.tag === 'field' ? '현판' : '현판 테두리' });

  /* ---------- 39–40 clearing up ---------- */
  begin('비계 풀기', '칠이 마르면 위에서부터 발판을 풀어 내립니다.', { kind: 'remove', tool: '손' });
  strike(a => a.scaf != null, a => a.scaf, { label: '비계 한 칸' });
  begin('둘레 포장과 나무 심기', '단 둘레에 넓은 돌을 깔고 바깥쪽에 측백나무를 심어 마무리합니다.');
  take(e => e.k === 'pave' && e.tag === 'slab', e => 'ps' + d6(e.i), { label: '둘레 바닥돌', seq: 0 }); take(e => e.k === 'pave' && e.tag === 'kerb', e => 'pk' + o4(e.i), { label: '경계석', seq: 1 }); take(e => e.k === 'pave', e => 'pl' + o4(e.i), { label: '줄눈', seq: 1 }); take(e => e.k === 'path', null, { label: '앞뒤 길', seq: 1 });
  take(e => e.k === 'cy', e => 'cy' + (e.i >> 1), { label: '측백나무', seq: 2 }); take(e => e.k === 'sh', e => 'sh' + (e.i >> 1), { label: '떨기나무', seq: 2 });
};

/* 런던의 쌍둥이 탑 도개교, 장인: from staking out the river to the last tree, the way a riveted steel bridge clad in stone was put up in the 1880s and 90s.
   Plan for MASTER.compile(). River water is left out until the foundations are finished, otherwise nobody could see them; the captions say so. */
const MASTER_UK = K => {
  const { R, V, begin, take, auto, temp, dig, strike, undercoat, sculpt, cut, box, bar, extr, platform, centering } = K;
  const TX = 26.5, HP = Math.PI / 2, BED = -2.2, PIT = -5.2, CAP = 0.9, now = () => K.stages.length - 1, paint = e => e.t === 'paint', raw = e => e.t !== 'paint';
  const S = [['e', 1], ['w', -1]], fb = e => e.c[2] > 0 ? 'f' : 'b', U = e => +e.tag.slice(-1), ax = e => Math.abs(e.c[0]), cover = (list, at) => { for (const a of list) a.until = at; };
  const XA = 33.3, XM = 56.4, lowY = x => { const t = (x - XA) / (XM - XA); return 10.95 + 23.65 * Math.pow(1 - t, 1.45) - 1.35 * Math.pow(Math.sin(Math.PI * t), 0.75) - 0.3; };

  /* ---------- saw cuts: courses, rings and bays ---------- */
  cut('cq ct', b => b.tag === 'shell', 'y', [-0.6]);
  cut('pn0 ps0', null, 'x', [0], 'mbed'); cut('ab', b => b.tag === 'low' || b.tag === 'cap', 'z', [0]);
  cut('w0', b => b.tag === 'wall', 'y', [15], 'mbed'); cut('w1', b => b.tag === 'wall', 'y', [24.4], 'mbed'); 
  cut('gx gz gt', b => b.tag === 'wall', 'y', [15], 'mbed');
  cut('lg', b => b.tag === 'web', 'x', [6, 12]); cut('lf', null, "x", [5.92, 11.83]);
  cut('rf', b => b.tag === 'slate', 'y', [48.6]);
  cut('wt', b => b.tag === 'water', 'x', [31]);

  /* ---------- 1 survey ---------- */
  const mast = sculpt(() => { bar([0, 0, 0], [0, 6, 0], 0.3, 'bark', 6); box(1.3, 0.8, 0.2, [0, 5.4, 0], 'white'); }), pile = sculpt(() => { bar([0, 0, 0], [0, 4.6, 0], 0.26, 'bark', 6); box(0.8, 0.4, 0.8, [0, 4.5, 0], 'accent'); }), line = sculpt(() => bar([-65, 0, 0], [65, 0, 0], 0.13, 'mcord', 4));
  begin('강 측량', '양쪽 강가에 기준 막대를 세우고 줄을 건너질러 두 교각의 자리를 정합니다. 강물은 기초가 끝날 때까지 비워 둡니다.');
  auto(e => e.k === 'isle' || e.k === 'bank' && /soil|grass/.test(e.tag), 'before');
  const sv = []; for (const [s, m] of S) { for (const z of [-7, 7]) sv.push(temp('ma' + s + z, mast, [m * 65, 4.2, z], { label: '기준 막대', seq: 0 })); for (const [i, x, z] of [[0, 0, 24], [1, 0, -24], [2, 11, 0], [3, -11, 0]]) sv.push(temp('pi' + s + i, pile, [m * TX + x, BED - 0.2, z], { label: '자리 표시 말뚝', seq: 0 })); }
  for (const z of [-7, 7]) sv.push(temp('ln' + z, line, [0, 9.4, z], { label: '기준 줄', seq: 1 })); cover(sv, 0);

  /* ---------- 2 staging ---------- */
  begin('작업 잔교', '교각 자리 둘레에 나무 말뚝을 박고 발판을 깔아 사람과 자재가 오갈 자리를 만듭니다.');
  { const p = sculpt(() => platform(3.4, 9.2, BED - 0.2, 1, 5.4, { over: 1.1, r: 0.24 })); for (const [s, m] of S) for (const x of [-11.4, 11.4]) for (const z of [-10.4, 0, 10.4]) temp('jt' + s + x + z, p, [m * TX + x, 0, z], { label: '나무 잔교', jet: s + (x > 0 ? 1 : 0) + z }); }

  /* ---------- 3–7 caissons: twelve a pier, handled in rows ---------- */
  const row = e => e.side + (e.k === 'ct' ? 'n' + fb(e) : 'r' + (e.i >> 1)), isC = e => /^c[qt]$/.test(e.k);
  const rowS = (h, role, k) => sculpt(() => { for (const x of [-4.45, 4.45]) box(8.3, h, 5.8, [x, h / 2, 0], role, k); }), noseS = (h, role, k) => sculpt(() => { for (const s of [1, -1]) extr([[s * 0.3, -13.0], [s * 8.2, -13.0], [s * 0.3, -21.2]], null, h, K.M4([0, 0, 0], [-HP, 0, 0]), role, k); });
  const twelve = fn => { for (const [s, m] of S) { for (let r = 0; r < 4; r++) fn(s + 'r' + r, 0, m * TX, (3 - 2 * r) * 3.15, 0); fn(s + 'nf', 1, m * TX, 0, 0); fn(s + 'nb', 1, m * TX, 0, Math.PI); } };
  begin('케이슨 아랫단', '바닥이 뚫린 철제 상자를 강바닥에 내려놓습니다. 교각 하나에 네모난 상자 여덟 개와 세모난 상자 네 개가 들어갑니다.');
  take(e => isC(e) && e.tag === 'shell' && e.c[1] < -0.6, row, { label: e => e.k === 'ct' ? '세모 케이슨' : '네모 케이슨' });
  const mid = -3.7;
  begin('강바닥 파기: 첫 켜', '상자 안의 흙을 파내면 상자가 제 무게로 조금씩 내려앉습니다.', { kind: 'remove', tool: '삽과 두레박' });
  { const a = rowS(mid * -1 + BED, 'soil', 1.1), b = noseS(-mid + BED, 'soil', 1.1); twelve((id, n, x, z, ry) => dig('d1' + id, n ? b : a, [x, mid, z, ry], { label: '첫 켜 흙' })); }
  begin('케이슨 윗단', '상자 위에 철판을 이어 물 위까지 올라오는 벽을 만들고 안쪽 물을 퍼냅니다.');
  take(e => isC(e) && e.tag === 'shell', row, { label: '윗단 철판' });
  begin('강바닥 파기: 둘째 켜', '단단한 점토가 나올 때까지 더 파 내려갑니다.', { kind: 'remove', tool: '삽과 두레박' });
  { const a = rowS(mid - PIT, 'soil', 0.84), b = noseS(mid - PIT, 'soil', 0.84); twelve((id, n, x, z, ry) => dig('d2' + id, n ? b : a, [x, PIT, z, ry], { label: '둘째 켜 흙' })); }
  begin('콘크리트 채우기', '상자 속을 보강 철근이 없는 통짜 콘크리트로 채우고, 마지막 켜로 윗면을 고릅니다.', { kind: 'fill' });
  { const h = CAP - PIT; for (const l of [0]) { const a = rowS(h - 0.02, 'mconc', 0.9 + 0.08 * l), b = noseS(h - 0.02, 'mconc', 0.9 + 0.08 * l); twelve((id, n, x, z, ry) => temp('co' + l + id, n ? b : a, [x, PIT + l * h, z, ry], { label: '콘크리트 채움', fill: true, seq: l, grp: id, until: now() })); } }
  take(e => isC(e), row, { label: '마지막 켜', fill: true, seq: 1, grp: row }); auto(e => e.k === 'plug', now());

  /* ---------- 8–12 piers, banks, river ---------- */
  const half = e => e.cut[0] ? 1 : 0;
  begin('교각 첫 켜', '콘크리트 위에 모르타르를 펴고 화강석을 두른 두꺼운 돌켜를 놓습니다. 물살을 받는 양 끝은 뾰족합니다.');
  { const m = sculpt(() => box(16.2, 0.07, 24.4, [0, 0, 0], 'mbed')); for (const [s, x] of S) temp('mo' + s, m, [x * TX, 1.36, 0], { label: '모르타르 펴기', fill: true, seq: 0, until: now() }); }
  take(e => /^p[nsc]0$/.test(e.k), e => e.k + e.side + e.i + half(e), { label: e => ({ n: '뾰족한 끝돌', s: '옆면 돌', c: '가운데 돌' })[e.k[1]], seq: 1 });
  begin('교각 둘째와 셋째 켜', '강 쪽에 빈방을 남기며 쌓습니다. 이 도개실로 들린 날개의 꼬리가 내려옵니다.');
  take(e => /^p[nsc][12]$/.test(e.k), e => e.k + e.side + e.i + half(e), { label: e => ({ n: '뾰족한 끝돌', s: '옆면 돌', c: '도개실 뒷벽' })[e.k[1]] });
  begin('교각 갓돌과 흉벽', '교각 윗면을 넓은 갓돌로 덮고 가장자리에 낮은 돌벽을 두릅니다.');
  take(e => /^p[nsc]3$/.test(e.k), e => e.k + e.side + e.i + (e.tag === 'par' ? 'p' : 'c'), { label: e => e.tag === 'par' ? '낮은 돌벽' : '갓돌' });
  begin('강가 옹벽과 교대', '양쪽 강가에 옹벽을 세우고, 다리 끝을 받칠 두꺼운 교대를 쌓습니다.');
  take(e => e.k === 'bank' && e.tag === 'quay', e => e.side, { label: '옹벽' }); take(e => e.k === 'bank' && e.tag === 'cop', e => 'c' + e.side, { label: '옹벽 갓돌' }); take(e => e.k === 'ab' && e.tag === 'low', e => 'l' + e.side + fb(e), { label: '교대 밑단' }); take(e => e.k === 'ab' && e.tag === 'up', e => 'u' + e.side, { label: '교대 윗단' }); take(e => e.k === 'ab', e => 't' + e.side + fb(e), { label: '교대 갓돌' }); take(e => e.k === 'ap' && e.tag === 'fill', null, { label: '길 바탕' });
  begin('작업 잔교 걷기', '물 위로 교각이 올라왔으니 둘레의 나무 발판을 걷어 냅니다.', { kind: 'remove', tool: '쇠지레' });
  strike(a => a.jet, a => a.jet, { label: '나무 잔교' });
  begin('다시 그리는 강물', '비워 두었던 강물을 채웁니다. 이제 케이슨은 물 밑으로 숨습니다.', { kind: 'fill' });
  take(e => e.k === 'wt' && e.tag === 'water', e => 'w' + e.side + e.i + half(e), { label: '강물', fill: true, seq: 0 }); take(e => e.k === 'wt', e => 'f' + e.side + e.i, { label: '물결', fill: true, seq: 1 });

  /* ---------- 13–15 the steel frames ---------- */
  const F = n => e => (/^f[cgx]$/.test(e.k) || e.k === 'fl') && U(e) === n, fd2 = e => (/^f[gl]$/.test(e.k) ? 'fg' + e.side : e.k + e.side + (e.k === 'fx' ? e.i % 2 : e.i)) + U(e), fl = e => ({ fc: '기둥', fg: '층 둘레보', fl: '바닥보', fx: '가새' })[e.k];
  begin('탑 철골: 첫 층', '교각마다 강철 기둥 네 개를 세우고 리벳으로 보와 가새를 이어 붙입니다.'); take(F(0), fd2, { label: fl });
  begin('탑 철골: 둘째 층', '기둥 위에 기둥을 이어 세우고 층마다 단단히 묶습니다. 탑의 무게는 이 뼈대가 받습니다.'); take(F(1), fd2, { label: fl });
  begin('탑 철골: 셋째와 넷째 층', '보행교와 체인이 걸릴 높이까지 뼈대를 마저 올립니다.'); take(e => F(2)(e) || F(3)(e), fd2, { label: fl });

  /* ---------- 16–17 high-level footways ---------- */
  const arm = e => e.side + e.i, bay = e => Math.min(7, ax(e) / 2.55 | 0), W = e => e.k === 'wk' && raw(e), links = [];
  begin('보행교 내밀기', '탑에 받침을 달고 격자 보를 한 칸씩 강 쪽으로 내밀어 짓습니다. 밑에 발판이 없어 뱃길이 막히지 않습니다.');
  { const b = sculpt(() => box(1.7, 4.3, 2.8, [0, 0, 0], 'steel', 0.9)); for (const [s, m] of S) for (const i of [0, 1]) links.push(temp('br' + s + i, b, [m * 21.25, 38.8, m * (i ? -3.6 : 3.6)], { label: '탑 받침쇠', seq: 0, grp: s + i })); }
  take(e => W(e) && e.tag === 'cknee', arm, { label: '휜 받침팔', seq: 1, grp: arm }); take(e => W(e) && /^c(chord|web)$/.test(e.tag), e => arm(e) + bay(e), { label: '내민 격자 보', seq: e => 9 - bay(e), grp: arm });
  begin('보행교 맞잇기', '양쪽에서 뻗어 온 보를 가운데에서 잇고, 두 체인을 서로 당겨 줄 긴 띠쇠를 겁니다.');
  take(e => W(e) && /^m(chord|web)$/.test(e.tag), e => arm(e) + bay(e), { label: '가운데 격자 보', seq: e => 2 - Math.min(2, bay(e)), grp: arm }); take(e => W(e) && /floor/.test(e.tag), e => 'f' + arm(e), { label: '보행교 바닥', seq: null }); take(e => W(e) && e.tag === 'tie', e => 't' + arm(e), { label: '긴 띠쇠' }); take(W, e => 'r' + arm(e), { label: '보행교 지붕' });

  /* ---------- 18–19 the small towers on the banks ---------- */
  const gg = e => e.k + e.side + (e.k === 'gt' ? fb(e) : e.i), G = e => /^g[xzt]$/.test(e.k), gl = e => ({ gx: '길 쪽 벽', gz: '강 쪽 벽', gt: '모서리 탑' })[e.k];
  begin('강가 작은 탑: 아랫단', '강가 양쪽에 체인 끝을 받칠 작은 탑을 세우고, 길 위 아치는 나무틀에 얹어 쌓습니다.');
  take(e => G(e) && e.tag === 'base', gg, { label: '화강석 밑단' }); take(e => G(e) && e.tag === 'wall' && e.c[1] < 15, e => 'w' + gg(e), { label: gl });
  { const p = []; for (let i = -5; i <= 5; i++) { const u = i / 5; p.push([3.7 * u, 12.4 + 3.9 * (1 - Math.pow(Math.abs(u), 1.7))]); } const c = sculpt(() => centering(p, 9.0, 4.2, 2)); for (const [s, m] of S) temp('ce' + s, c, [m * 66.6, 0, 0, HP], { label: '아치 나무틀', fw: 'c' + s }); }
  begin('강가 작은 탑: 윗단', '아치 머리를 맞물려 닫고 총안과 띠돌을 둘러 작은 탑을 마칩니다.');
  take(e => G(e) && e.tag === 'wall', gg, { label: gl }); take(e => G(e) && e.t !== 'glass', e => 'b' + gg(e), { label: '띠돌과 장식돌' }); take(e => e.k === 'gz', null, { label: '좁은 창' });

  /* ---------- 20–24 chains, falsework, hangers ---------- */
  begin('체인 받침틀', '체인이 지나갈 길을 따라 나무 받침틀을 세우고 탑에 걸이쇠를 답니다.');
  for (const x of [38.6, 44.4, 50.2, 55.6]) { const y = lowY(x) - 0.2, t = sculpt(() => { const w = 1.5; for (const a of [-1, 1]) for (const c of [-1, 1]) bar([a * w, BED - 0.2, c * 1.1], [a * w * 0.5, y, c * 0.7], 0.2, 'mply', 5, 0.86); box(1.9, 0.34, 2, [0, y, 0], 'mply'); const n = Math.max(2, Math.round(y / 5)); for (let i = 1; i < n; i++) { const h = y * i / n; for (const c of [-1, 1]) { bar([-w, h, c * 0.95], [w, h, c * 0.95], 0.13, 'mply', 4, 0.76); bar([-w, h, c * 0.95], [w, h + y / n * 0.9, c * 0.85], 0.1, 'mply', 4, 0.72); } } });
    for (const [s, m] of S) for (const z of [-1, 1]) temp('tr' + s + z + x, t, [m * x, 0, z * 6.35], { label: '체인 받침틀', fw: s + z + x }); }
  const hooks = []; { const h = sculpt(() => box(2.3, 1.3, 2.1, [0, 0, 0], 'steel', 0.9)); for (const [s, m] of S) for (const z of [-1, 1]) hooks.push(temp('hk' + s + z, h, [m * (TX + 5.9), 34.4, z * 5.9], { label: '체인 걸이쇠' })); }
  const C = e => /^c[ab]$/.test(e.k) && raw(e), seg = e => e.k + e.side + e.i + (e.k === 'ca' ? U(e) : '');
  begin('체인 아래 살', '받침틀 위에서 체인의 아래쪽 강철 살을 토막토막 이어 굵은 핀으로 탑에 겁니다.');
  take(e => C(e) && e.tag === 'pin', e => 'p' + e.k + e.side + e.i + (ax(e) < 40 ? 0 : 1), { label: '연결 핀' }); take(e => C(e) && /^lo/.test(e.tag), seg, { label: '아래 살' });
  begin('체인 윗살과 격자', '위쪽 살을 얹고 사이를 비스듬한 격자로 채워 휘어지지 않는 체인을 만듭니다.');
  take(e => C(e) && /^we/.test(e.tag), e => 'w' + seg(e), { label: '격자' }); take(C, e => 'u' + seg(e), { label: '윗살' });
  begin('받침틀 떼기', '체인이 이어져 스스로 매달리면 받침틀과 아치 나무틀을 걷어 냅니다.', { kind: 'remove', tool: '나무망치' });
  strike(a => a.fw, a => a.fw, { label: a => a.label });
  begin('행어 달기', '체인의 마디마다 곧은 쇠막대를 늘어뜨립니다. 길바닥은 이 막대에 매달립니다.');
  take(e => e.k === 'hg' && raw(e), e => e.side + e.i + (ax(e) < 43.5 ? 0 : ax(e) < 54 ? 1 : 2), { label: '행어' });

  /* ---------- 25–26 side spans ---------- */
  const pr = e => e.side + (e.i >> 1); begin('측경간 보', '행어 끝에 긴 보를 매달고 그 사이를 가로보로 촘촘히 잇습니다.');
  take(e => e.k === 'br', e => e.side, { label: '받침쇠' }); take(e => e.k === 'sd' && raw(e) && e.tag === 'edge', e => 'e' + e.side + (e.i >> 1) + fb(e), { label: '바깥 긴 보' }); take(e => e.k === 'sd' && raw(e) && e.tag === 'beam', e => 'b' + pr(e), { label: '가로보' });
  begin('측경간 길바닥', '보 위에 바닥판을 깔고 찻길과 양쪽 보도를 얹습니다.');
  take(e => e.k === 'sd' && e.tag === 'slab', pr, { label: '바닥판' }); take(e => e.k === 'sd' && e.tag === 'road', e => 'r' + pr(e), { label: '찻길 포장' }); take(e => e.k === 'sd' && raw(e), e => 'f' + pr(e), { label: '보도' });

  /* ---------- 27–29 the opening spans ---------- */
  begin('도개실 장치', '도개실에 굵은 회전축과 톱니판을 놓고 무거운 평형추를 넣습니다. 추가 날개와 무게를 맞춰 작은 힘으로도 열립니다.');
  take(e => e.k === 'pv' && e.tag === 'bear', e => e.side + (e.c[2] > 1 ? 2 : e.c[2] < -1 ? 0 : 1), { label: '축받이' }); take(e => e.k === 'pv', e => 'sh' + e.side, { label: '회전축' }); take(e => e.k === 'qr', null, { label: '톱니판' }); take(e => e.k === 'cw', null, { label: '평형추' });
  const third = e => Math.min(2, ax(e) / 5.92 | 0);
  begin('날개의 주보', '회전축에 꼬리를 물린 강철 보를 가운데로 뻗습니다. 날개 하나에 네 줄씩입니다.');
  take(e => e.k === 'lg' && e.tag === 'tail', null, { label: '주보 꼬리' }); take(e => e.k === 'lg' && raw(e), e => 'g' + e.side + e.i + third(e), { label: '주보', seq: null });
  begin('날개 바닥', '주보를 가로보로 묶고 옆판과 길바닥을 얹습니다. 두 날개는 강 한가운데에서 맞닿습니다.');
  take(e => e.k === 'lb' && raw(e), e => e.side + third(e), { label: '날개 가로보' }); take(e => e.k === 'lf' && raw(e), e => 'f' + e.side + e.i + third(e), { label: '날개 옆판' }); take(e => e.k === 'ld', null, { label: '날개 바닥판과 길' }); take(e => e.k === 'ls' && raw(e), null, { label: '가운데 맞춤쇠' }); take(e => e.k === 'pd', e => e.side + (e.tag === 'fill' ? 0 : 1), { label: e => e.tag === 'fill' ? '탑 길 바탕' : '탑 길 포장' });

  /* ---------- 30–34 stone round the steel ---------- */
  const w = n => e => e.k === 'w' + n, isW = (e, t) => e.tag === t && e.t === 'clad';
  begin('탑 외장: 밑단', '철골 둘레에 화강석 밑단과 벽돌로 뒤를 받친 돌벽을 쌓습니다. 돌은 뼈대를 감싸는 옷입니다.');
  take(e => /^[wt]0$/.test(e.k) && isW(e, 'base'), null, { label: e => e.k === 't0' ? '모서리 탑 밑단' : '화강석 밑단' }); take(e => w(0)(e) && isW(e, 'wall'), e => 'c' + e.side + e.i + e.cut[1], { label: e => e.cut[1] ? '아치 윗벽' : '벽돌', seq: null }).forEach(a => { a.label = a.label === '벽돌' ? '아래 돌벽' : a.label; });
  begin('탑 외장: 아치와 모서리 탑', '길 위의 뾰족한 아치를 다듬고 네 모서리에 여덟모 탑을 올립니다.');
  take(e => e.k === 't0', null, { label: '모서리 탑' }); take(e => w(0)(e) && e.t === 'clad', null, { label: '아치 테와 띠돌' }); take(w(0), e => 'g' + e.side + e.i, { label: '뾰족창' });
  const storey = (n, name, cap) => { begin(name, cap); take(e => w(n)(e) && isW(e, 'wall'), e => 'c' + e.side + e.i + e.cut[1], { label: e => n > 1 ? '돌벽' : e.cut[1] ? '윗켜 돌벽' : '아래켜 돌벽' }); take(e => e.k === 't' + n, null, { label: '모서리 탑' }); take(e => (w(n)(e) || n === 1 && e.k === 'or') && e.t === 'clad', e => 'b' + e.side + e.i, { label: n === 1 ? '창테와 돌출창' : '창테와 띠돌' }); take(e => w(n)(e) || n === 1 && e.k === 'or', e => 'g' + e.side + e.i % 2, { label: '창' }); };
  storey(1, '탑 외장: 둘째 층', '밝은 돌벽에 세 짝 창을 내고 길 쪽에는 앞으로 나온 창을 붙입니다.');
  storey(2, '탑 외장: 셋째 층', '체인이 걸린 자리를 돌로 감싸며 네 짝 창을 두릅니다.'); cover(hooks, now());
  storey(3, '탑 외장: 넷째 층', '보행교가 이어지는 층을 마감하고 꼭대기에 총안 모양 돌벽을 두릅니다.'); cover(links, now());

  /* ---------- 35–37 roofs ---------- */
  begin('지붕틀과 박공', '지붕틀을 세우고 네 면 가운데에 돌 박공을 쌓은 뒤 널을 덮습니다.');
  take(e => e.k === 'rt', null, { label: '지붕틀' }); take(e => e.k === 'gb' && e.tag === 'gable', null, { label: '돌 박공' }); take(e => /^(rf|gr)$/.test(e.k) && e.tag === 'board', null, { label: '지붕널' });
  begin('슬레이트 잇기', '얇은 돌판인 슬레이트를 처마 쪽부터 겹쳐 가며 잇습니다.');
  take(e => e.k === 'rf', e => e.side + e.i + e.cut[1], { label: '큰 지붕 슬레이트' }); take(e => e.k === 'gr', e => 'g' + e.side + e.i + e.cut[1], { label: '작은 탑 슬레이트' }); take(e => e.k === 'gb' && e.tag === 'saddle', e => 's' + e.side + e.i % 2, { label: '박공 지붕' }); take(e => e.k === 'rh', e => 'rh' + e.side + fb(e), { label: '모서리 마루' });
  begin('첨탑과 꼭대기 장식', '모서리마다 돌 첨탑을 세우고 한가운데에 작은 탑과 금빛 장식을 올립니다.');
  take(e => e.k === 'gb', e => 'w' + e.side + e.i, { label: '박공 창' }); take(e => e.k === 'tp', null, { label: '돌 첨탑' }); take(e => e.k === 'ln', e => 'ln' + e.side + e.tag, { label: e => ({ crest: '지붕마루 장식', drum: '꼭대기 작은 탑', tip: '금빛 꼭지' })[e.tag] }); take(e => e.k === 'gp', null, { label: '작은 탑 첨탑' }); take(e => /^g[qe]$/.test(e.k), e => 'gq' + e.side, { label: '작은 탑 지붕마루' });

  /* ---------- 38–41 rails, paint, tidy ---------- */
  begin('난간과 가로등', '길 양쪽에 난간을 두르고 가로등을 세웁니다.');
  take(e => e.k === 'rs' && raw(e), e => e.k + e.side + (e.i % 2) + (e.i >> 2), { label: '측경간 난간' }); take(e => e.k === 'rl' && raw(e), e => e.k + e.side + e.i, { label: '날개 난간' }); take(e => e.k === 'ra', null, { label: '돌난간' }); take(e => e.k === 'lp' && raw(e), e => 'lp' + e.side + (e.i >> 1), { label: '가로등' });
  const zn = e => ({ wk: '보행교', ca: '체인', cb: '체인', hg: '행어', sd: '측경간', lf: '날개 옆면', lg: '날개 밑면', lb: '날개 밑면', ls: '날개 밑면', rs: '난간', rl: '난간', lp: '난간' })[e.k];
  const zi = e => { const s = e.side; switch (e.k) { case 'wk': return 'wk' + s + e.i; case 'ca': return 'ca' + s + e.i + (e.tag === 'pin' ? (ax(e) < 40 ? 0 : 1) : U(e) >> 1); case 'cb': return 'ca' + s + e.i + 1; case 'hg': return 'hg' + s + e.i; case 'sd': return 'sd' + s; case 'lf': return 'lf' + s + e.i; case 'rs': case 'rl': return e.k + s + e.i % 2; case 'lp': return e.k + s; } return 'lg' + s; };
  begin('도장: 방청 밑칠', '드러난 강철에 붉은 밑칠을 먼저 입혀 강바람과 물기에 녹스는 것을 막습니다.');
  undercoat(paint, e => zi(e).replace(/^(ca|hg)(.).*/, '$1$2' + fb(e)), { all: 'mrebar' }, { label: e => zn(e) + ' 밑칠' });
  begin('도장: 푸른색과 흰색', '굵은 살은 푸르게, 가는 격자와 막대는 희게 칠합니다.');
  take(e => paint(e) && !(e.role === R.white && /^(wk|c[ab]|hg)$/.test(e.k)), zi, { label: e => zn(e) + ' 푸른 칠' }); take(paint, e => 'v' + zi(e), { label: e => zn(e) + ' 흰 칠' });
  begin('길 포장과 나무 심기', '강가 진입로와 산책길을 포장하고 나무를 심어 마무리합니다.');
  take(e => e.k === 'ap', e => 'ap' + e.side + (e.tag === 'road' ? 0 : fb(e)), { label: e => e.tag === 'road' ? '진입로 포장' : '진입로 보도', seq: null }); take(e => e.k === 'bank', e => 'wk' + e.side + fb(e), { label: '강가 산책길' }); take(e => e.k === 'tr', e => 'tr' + e.side + fb(e), { label: '나무' }); take(e => e.k === 'sh', null, { label: '떨기나무' });
};

/* support graph worked out by master_check.js --write: [stage][part] → parts of the same stage that must be done first */
const MASTER_NEEDS = {"seoul_gate":[[[],[],[],[],[],[],[],[],[],[],[0,1],[3,2],[],[]],[[],[],[],[],[],[],[],[],[0],[1],[2],[3],[4],[5],[6],[7],[8],[9],[10],[11],[12],[13],[14],[15]],[[],[],[],[],[0,1],[1,2,0],[2,3,1],[3,2],[4,0],[5,1],[6,2],[7,3],[8,4],[9,5],[10,6],[11,7]],[[],[],[],[],[],[],[],[],[5,4],[4,6,5,7],[6,7],[2,3],[3,1,2,0],[1,0]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[10,14],[10,15],[11,16],[11,17],[11,0,4],[10,1,6],[2,10,7],[3,11,9],[0,4],[5,12],[1,6],[7,2],[8,13],[9,3],[11,10,2,1],[10,11,0,3],[5,12],[13,8]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[5,4],[7,6],[],[]],[[],[],[],[],[],[],[],[1,0],[4,3,2],[6,5]],[[],[],[],[],[],[],[0],[1],[2],[3],[6,4],[4,7],[5,8],[5,9],[5,4],[4,5],[14,10,4,6],[14,11,4,7],[5,12,15,8],[15,13,5,9],[14,16],[14,17],[15,18],[15,19],[14,20],[14,21],[15,22],[15,23],[15,14],[14,15],[28,24,25],[26,29,27]],[[],[],[],[0],[0,1],[1,2],[2]],[[],[],[],[],[],[],[0],[1],[2],[3],[4],[5]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[4,8],[5,10],[6,11],[13,7],[8,4],[9,14],[10,5],[11,6],[12,15],[13,7],[14],[15]],[[],[],[],[],[],[],[],[],[],[],[],[],[0,4],[1],[2,7],[3],[4,0],[5,10],[6,1],[7,2],[8,11],[9,3],[],[],[10],[11],[0],[2],[4],[7]],[[],[],[],[],[],[],[],[],[],[],[9],[8],[7],[4,5],[5,6],[6],[6],[5],[4,7],[7,8],[8,9],[9],[6],[6],[9],[9],[4],[5],[6],[7],[8],[9]],[[4],[0],[5],[2],[],[],[4,0,1],[4,0,1],[5,2,3],[5,2,3]],[[],[],[],[],[],[],[0],[1],[2],[3],[4],[5]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[10,4],[5,11],[12,9],[13,0],[1,13,0],[2,0,1],[2,3,1],[3,4,2],[4,10,3],[6,5,11],[7,5,6],[8,7,6],[9,8,7],[9,12,8]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[0],[1],[2],[3],[4],[5],[6],[7],[8],[9],[10],[11],[12],[13],[14],[14],[14],[14],[15],[15],[15],[15],[16],[17],[16],[15],[17],[14]],[[],[],[],[],[0],[0],[0],[0],[0],[1],[1],[1],[1],[1],[2],[2],[3],[3],[0,3],[1,2],[2,0],[3,1]],[[],[],[0],[0],[0],[1],[1],[1],[7,1],[7,6,1],[5,1],[2,0],[3,4,0],[4,0],[4,0],[3,4,0],[2,0],[5,1],[7,6,1],[7,1],[4,0],[2,0],[7,1],[5,1],[9,8],[10,9],[11,10],[12,11],[13,12],[15,14],[16,15],[17,16],[18,17],[19,18],[20,13],[14,20],[22,19],[8,22]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[0,1,2,3,4],[5,6,7,8,9],[15,14,10,11],[17,16,12,13],[0,18],[1,18],[2,18],[3,18],[4,18],[5,19],[6,19],[7,19],[8,19],[9,19],[10,20],[11,20],[12,21],[13,21],[14,18,20],[15,19,20],[16,19,21],[17,18,21]],[[],[],[],[],[],[],[],[],[4],[5],[6],[7],[],[],[],[],[8],[9],[10],[11],[16],[17],[18],[19],[30],[27],[9,17,10,18],[11,19],[9,17,10,18],[11,19],[8,16],[8,16],[21,22],[23],[20]],[[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[10],[11]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[17],[],[19],[],[17],[19],[],[],[],[],[],[],[],[],[27,28],[26,29]],[[],[],[],[],[],[],[],[],[2],[3],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[12,9,8],[12,11,10]],[[],[],[],[],[0],[1],[2],[3],[],[],[],[],[],[],[],[],[],[],[],[],[16],[17],[18],[19],[],[],[],[],[24],[25],[26],[27],[],[],[],[],[],[],[],[],[],[40,25,24],[40,27,26],[40],[40,41,25,24],[42,40,27,26],[44,41,25,29,24,28],[27,42,31,45,26,30]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[3,5,1,10,2,4,0,6],[],[],[15],[16]],[[13,4],[10,6],[7,11],[12,9],[],[],[],[],[],[],[],[],[],[],[4,5,6],[7,8,9],[11,10,1],[12,13,3],[],[],[]],[[],[],[],[],[0],[1],[2],[3],[4,0],[5,1],[6,2,4,5],[7,3,5,4],[8],[9],[10,8],[11,9],[12],[13],[14],[15],[4],[5],[6],[7]],[[],[],[],[],[0],[1],[2],[3],[4,0],[5,1],[6,2,4,5],[7,3,5,4],[8],[9],[10,8],[11,9],[12],[13],[14],[15],[4],[5],[6],[7]],[[],[],[],[],[],[],[],[],[6],[7],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[18],[19],[21],[20],[],[],[],[],[18],[19],[20],[21]]],"sagrada":[[[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[0],[1],[2],[3],[4],[5],[6],[7],[8],[9],[10],[11],[12],[13],[14],[15]],[[],[],[],[],[],[],[],[],[0],[1],[2],[3],[4],[5],[6],[7],[8,0],[9,1],[10,2],[11,3],[12,4],[13,5],[14,6],[15,7],[8,0],[9,1],[10,2],[11,3],[12,4],[13,5],[14,6],[15,7]],[[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[0],[1],[2,4],[3,5],[4,2],[5,3],[6],[7]],[[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[11,5],[5,10],[13],[12],[15],[14],[17,4],[4,16]],[[],[],[],[],[0],[1],[2],[3],[5,1,15,4,0],[5,1],[5,1],[6,2],[6,2],[6,5,2,1],[6,5,2,1],[5,1,4,0],[6,2,7,3],[7,3,4,0],[7,3],[7,3,4,0],[4,0],[4,0],[6,2,7,3],[6,2,5,1]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[0],[1],[2],[3],[4],[5],[6],[7],[8],[9],[10],[11],[12],[13],[14],[15],[16],[17],[18],[19]],[[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[4],[5],[6],[7],[8],[9],[0],[1],[2],[3]],[[],[],[],[],[],[],[],[],[],[],[8],[],[],[9],[],[],[],[],[0,1],[1,0,4],[2,3],[3,2,6],[1,4,5],[5,4],[6,3,7],[7,6],[8,10,11],[9,12],[14,0],[1,15],[2,16],[3,17]],[[],[],[],[],[0],[1],[2],[3]],[[],[],[],[],[],[],[],[],[],[],[8],[],[9],[9],[],[],[],[],[0,1],[0,1,4],[2,3],[3,2,6],[4,19,5],[5,4],[6,21,7],[7,6],[8,10],[9,12],[0,18,14,19],[1,19,15],[16,20,2],[17,21,20,3]],[[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[4],[5],[6],[7],[8],[9],[10],[11],[12],[13],[14],[15]],[[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[12],[],[14],[15],[16],[],[18],[19]],[[],[],[],[],[],[],[0,1],[1,2,0],[1,2,3],[3,2],[],[],[],[],[6,7],[7,8,6],[7,8,9],[9,8],[10,11],[11,10],[12,13],[13,12],[4],[5]],[[],[],[],[],[],[],[],[0],[1],[2],[3],[4],[5],[6],[7,0],[8,1],[9,2],[10,3],[12],[12],[13],[13]],[[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[0],[1],[2],[3],[4,5],[7,6],[],[],[],[13],[14],[9,10],[10],[11,10],[12,11],[17,15,16],[20,9],[21,10],[22,11],[23,12],[18],[19],[24]],[[],[],[],[],[0],[1],[2],[3]],[[],[6,7],[8,9],[],[],[],[3,7],[3],[5,9],[5],[4,6,8,0],[4],[3],[4,14,12],[5],[12,13],[13,14],[6,15],[8,16],[15,13,16],[10]],[[],[],[],[],[],[],[10],[11],[9],[],[],[],[8,9],[6,10],[7,11],[9,10],[10],[11],[15],[16],[17],[],[21],[21],[21],[21],[21],[21],[21],[21],[21],[21],[31,29,27,23],[22,26,28,30]],[[],[3],[],[],[],[0,3],[2],[0,2,3],[4],[0,4,3],[0],[10,0],[10,0],[10,0],[10,0],[10,0],[10,0],[10,0],[10,0],[0,10],[2],[3,22,20],[4],[],[23,11],[23,12],[23,13],[23,14],[23,17],[23,18],[20,21],[22,21],[23],[30,31,21]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[0,4],[1,5],[2,4],[3,5],[],[],[6],[]],[[],[],[],[],[],[],[],[],[0,4],[1,5],[2,4],[3,5],[],[],[6,7],[]],[[],[],[0],[],[2],[],[4],[]],[[],[],[],[],[],[],[0],[1],[5,4],[6,2],[],[],[10],[11],[12,10],[11,13],[9],[7],[6,9],[6,18,16],[7,17,16],[16,20],[20],[19,21],[],[],[16,21],[],[],[26],[22],[23],[],[],[],[],[29],[],[36],[36],[],[38,39],[41],[41],[],[41],[44],[42],[42],[42,47,48],[42,49],[50]],[[],[],[],[],[],[],[],[],[4],[4],[5],[5],[6],[6],[7],[7],[],[],[],[],[],[],[],[],[],[],[],[],[],[28],[],[30]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[23],[24],[25],[26],[27],[28],[29],[30],[31],[32],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[0],[1],[],[],[2],[3],[],[],[4],[5],[],[],[8],[9],[12],[13],[16],[17],[],[],[],[],[],[28],[29],[],[]],[[],[],[12,0,10],[11],[12,0],[13,1,15],[14],[1,15],[16],[17],[],[],[],[],[],[],[],[],[],[],[18],[19],[2,4,10,0,12],[7,5,1,15,13],[18],[19],[24],[25]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]]],"paris_gothic":[[[],[],[],[],[],[],[],[],[],[],[],[],[],[8]],[[],[],[],[],[],[],[],[],[0],[1],[2],[3],[4],[5],[6],[7],[0,8],[1,9],[2,10],[3,11],[4,12],[5,13],[6,14],[7,15]],[[],[],[],[],[0],[1],[2],[3],[4,0],[5,1],[6,2],[7,3],[8,4,0],[9,5,1],[10,6,2],[11,7,3]],[[],[],[],[],[],[],[],[],[1],[1,3],[3,5],[5,7],[7],[0],[0,2],[2,4],[4,6],[6],[8,1],[9,1,3,10],[10,3,5],[10,11,5,7],[12,7],[13,0],[14,0,2,15],[15,2,4],[15,16,4,6],[17,6]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[0],[1],[2],[3],[4],[5],[6],[7],[8],[9],[10],[15],[16],[17],[18],[19],[20],[21],[22],[23],[24],[25],[11],[12],[13],[14],[37],[38],[39],[40]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[25,26],[28,27],[],[],[],[],[11,0],[0,12,1],[1,13,26,2],[2,14,3],[15,28,8],[8,16,9],[9,17,10],[7,18,8],[3,19,4],[20,4,5],[21,5,6],[6,21,22,18,7]],[[],[],[],[],[],[],[0],[1],[2],[3],[4],[5]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[0],[1],[2],[3,8],[4],[5],[6],[7,11],[3,8,9],[8,9,10],[9,10,11],[10,11,7],[32,33],[33],[34],[35],[24],[25],[26],[27],[28],[29],[30],[31]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[13],[],[],[],[17],[],[],[20],[21],[22],[],[],[],[],[],[],[],[],[],[],[],[],[34],[35],[36],[37,42],[38],[39],[40],[41,45],[42,37,43],[43,42],[44,45],[41,45,44]],[[],[],[],[],[7,6],[8,9],[],[],[],[],[4,2,6],[4,7,2],[5,8,3],[5,9,3],[10,6],[7,11],[8,12,5],[13,9],[11,4,2,10],[3,5,12,13],[2,4,14,18],[3,5,19,16],[10,14,18,20],[15,18,11,20],[12,16,19,21],[17,19,13,21],[15,18,14],[19,16,17],[14,22,26],[15,23,26],[16,24,27],[17,25,27],[14,28,26],[15,26,29],[16,27,30],[17,31,27],[22,32,20,26,28],[26,29,23,20,33],[24,34,21,27,30],[27,31,25,21,35],[37,20,26,32,36],[21,27,34,38,39],[37,20,26,36],[38,21,27,39]],[[],[],[],[],[],[],[],[],[],[],[],[],[0],[1],[2],[3],[4],[5],[6],[7],[8],[9],[10],[10,11,7],[0,12],[1,13],[2,14],[3,15,20],[4,16],[5,17],[6,18],[7,19,23],[8,20,15,21],[9,21,20],[10,22,21,23],[19,11,23,22]],[[],[],[],[],[],[],[],[],[],[],[],[0],[1],[2],[3],[4],[5],[6],[7],[8],[9],[10],[0],[1],[2],[3],[4],[5],[6],[7],[8],[9],[10]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[11],[12],[13],[14],[15],[16],[17],[18],[19],[20],[21]],[[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[9,8,5,2,1],[15,14,13,12,11,10],[],[16,17,19],[23,21,20]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[0],[1],[2],[3],[4],[5],[6],[7],[8],[9],[10]],[[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[28,24],[],[],[],[],[29,31,30],[30,29],[29,31],[25,33],[26,34],[27,35,29],[28,36,32]],[[5],[2],[],[],[],[],[1,2],[3],[4],[5,0],[14],[13],[15],[1,2,3],[3,4],[0,4,5],[13],[14],[15],[0,1],[2,1,13],[3,13,14],[4,14,15],[5,15,0],[1,13,28,20,21],[14,21,22],[15,27,0,22,23],[0,23],[1,20]],[[],[],[],[],[2,3],[3],[],[2],[5,3],[6],[7,2],[5,3,8],[5,6,9,7],[7,10,2],[3,5,8,11],[8,11,5,6,9,12],[9,12,6,7,10,13],[2,10,13,7],[2,13],[3,11],[16,12,15,6,9],[11,5,8,14,15,19],[13,7,10,17,16,18],[4,18,19],[11,19,14,15],[12,15,16],[13,18,16,17],[23,18,19],[24,19],[25],[18,26]],[[],[],[],[],[7],[8,4,6],[9],[],[],[],[],[],[],[0,2],[0,2],[0,2],[0,2],[1,3],[1,3],[1,3],[1,3],[13],[14,13],[15,14],[16],[17],[18],[19,18],[20,19],[13],[14],[15],[16],[17],[18],[19],[20],[31,32,29,30],[35,36,33,34],[],[],[37],[38]],[[],[0],[1,0],[2,1],[3,2],[4,3],[3,4],[4,3],[5]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[28],[29],[],[],[],[],[34],[35],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[0],[0],[1],[1],[2],[2],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[0],[1],[2],[3],[4],[5]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]]]};

/* support graph worked out by master_check.js --write: [stage][part] → parts of the same stage that must be done first */
const CN_NEEDS = {"beijing_temple":[[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[0],[1],[2],[3],[4],[5],[6],[7],[8],[9],[10],[11],[12],[13],[14],[15],[16],[17],[18],[19],[20],[21],[22],[23]],[[],[],[],[],[],[],[],[],[0],[1],[2],[3],[4],[5],[6],[7],[8],[9],[10],[11],[12],[13],[14],[15],[16,8],[17,9],[18,10],[19,11],[20,12],[21,13],[22,14],[23,15]],[[],[],[],[],[],[],[],[],[],[],[],[],[1],[2],[3],[0],[4],[5],[6],[7],[8],[9],[10],[11],[12,1],[13,2],[14,3],[15,0]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[0],[1],[1],[0],[0],[0],[0,1],[1],[1],[1],[1,0],[0]],[[],[],[],[],[],[],[],[],[],[],[],[],[0],[1],[2],[3],[4],[5],[6],[7],[8],[9],[10],[11]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[0],[1],[1],[0],[0],[0],[0,1],[1],[1],[1],[1,0],[0]],[[],[],[],[],[],[],[],[],[0],[1],[2],[3],[5,4,7],[5,6,4],[5,6,7],[6,4,7]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[0],[1],[1],[0],[0],[],[1],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[30],[],[],[],[33],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[0],[1],[2],[3],[4],[5],[6],[7],[0],[1],[3],[4],[5],[7],[8,16,9],[9,17,10],[11,18],[12,19,13],[13,20,14],[15,21]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[0,10],[1,11],[1,11],[2,12],[2,13],[3,14],[3,14],[0,15],[23,16],[17,18],[18,19],[19,20],[21,22],[22,23]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[0],[1],[2],[3],[4],[5],[6],[7],[8],[9],[10],[11]],[[4,5,6],[7,8,9],[10,11,12],[13,14,15],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[4,5],[6,7],[8,9],[10,11],[],[],[],[],[],[],[],[],[4],[5],[6],[7],[8],[9],[10],[11],[],[],[],[],[],[],[25,20,21],[21,22],[22,23,24],[24,25]],[[],[],[],[],[],[],[],[],[],[],[],[],[10,11],[],[],[],[]],[[],[],[],[],[],[],[],[],[0,1],[2,3],[4,5],[6,7],[],[],[],[],[],[],[12,13],[14],[15,16],[17],[],[],[],[],[],[],[22],[24],[25],[27]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[12],[13],[14],[15],[],[],[],[],[],[],[],[]],[[],[],[],[0],[],[1],[],[],[],[],[],[],[10],[10],[11],[11],[],[],[],[],[],[],[],[20],[],[21],[22],[23],[24],[25]],[[],[],[],[],[],[],[],[],[],[8],[9]],[[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[0],[1],[2],[3],[7,0,4],[1,4,5],[2,5,6],[6,3,7],[],[],[12],[13],[8,9],[10,11],[16],[17],[8,9],[10,11],[],[]],[[],[],[],[],[0],[1],[2],[3],[7,0,4],[1,4,5],[2,5,6],[6,3,7],[],[],[12],[13],[8,9],[10,11],[16],[17],[8,9],[10,11],[],[]],[[],[],[],[],[],[],[],[],[0],[1],[2],[3],[],[],[],[],[8,9],[10,11],[],[],[8],[],[],[],[8,9],[10,11]],[[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[12,13],[13,14],[15,16],[16,17]]]};

/* support graph worked out by master_check.js --write: [stage][part] → parts of the same stage that must be done first */
const UK_NEEDS = {"london_bridge":[[[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[4],[8],[5,6],[9,10],[6,5],[10,9],[7],[11],[0],[1],[2],[3]],[[],[],[],[0],[0],[],[1],[],[],[1],[0],[1],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[0,6,4],[1,4,7],[5,2,8],[3,9,5],[1,4,0],[2,5,3],[0,6],[1,7],[2,8],[3,9]],[[],[],[],[],[],[],[],[],[],[],[6],[7,1],[8],[9,3],[0,6],[1,7],[2,8],[3,9]],[[],[],[0],[1],[0,2],[2,0],[1,3],[3,1],[4,5],[6,7],[8],[8],[9],[9],[11,8,10],[13,9,12]],[[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[0,1],[2,3],[4,5],[6,7]],[[],[],[],[],[],[],[],[],[],[],[1,0,3,2],[5,4,7,6],[10,8],[11,9]],[[],[],[],[],[],[],[],[],[],[],[],[],[8,9],[10,11]],[[],[],[],[],[],[],[],[],[],[],[],[],[9],[11],[0,12],[1,12],[2,12],[3,12],[4,13],[5,13],[6,13],[7,13],[12],[12,0],[13],[13,4],[22,23],[24,25]],[[],[],[],[],[],[],[],[],[],[],[0],[0],[0],[],[],[1],[1],[1],[],[],[2],[2],[2],[],[],[3],[3],[3]],[[],[],[],[],[0],[0],[0],[1],[1],[1],[2],[2],[2],[3],[3],[3],[0],[1],[2],[3],[],[],[],[],[4,5,6],[8,7,9],[10,11,12],[14,13,15]],[[],[],[],[],[],[],[],[],[],[],[],[],[8,4,0,2],[9,5,1,3],[10,6,2,0],[11,7,3,1],[],[],[12,0,8,10,14],[1,13,9,11,15],[2,14,10,8,12],[15,3,11,9,13],[8,12,4],[9,13,5],[10,14,6],[11,15,7]],[[],[],[],[],[],[],[],[],[],[],[],[],[8],[9],[10],[11],[0],[1],[2],[3],[12,8,4],[9,13,5],[10,14,6],[15,11,7],[12],[13],[14],[15]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[0],[1],[2],[3],[0],[1],[2],[3],[4],[5],[6],[7],[12],[13],[14],[15],[8],[9],[10],[11],[16],[17],[18],[19],[24],[25],[26],[27]],[[],[],[],[],[],[],[],[],[],[],[],[],[4],[5],[6],[7],[0],[1],[2],[3],[16,0,8],[17,9,1],[18,2,10],[19,11,3],[16],[17],[18],[19],[24,16],[25,17],[26,18],[27,19],[24],[25],[26],[27],[32,24,28],[33,25,29],[34,26,30],[35,27,31]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[2,0],[2,0],[3,1],[3,1],[4],[4],[5],[5],[6,0],[6,0],[7,1],[7,1]],[[],[],[],[],[],[],[0],[1],[2],[3],[4],[5],[0],[1],[2],[3],[4],[5]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[2,6,5,4,0],[9,3,8,7,1]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[0],[1],[2],[3],[4],[5],[6],[7],[16],[17],[18],[19],[20],[21],[22],[23]],[[],[],[],[],[22],[18],[22],[18],[4],[5],[6],[7],[],[],[],[4,6],[0,2],[],[],[1,3],[14],[17],[20,14],[9,11,17,21],[4,6,15],[5,7,18],[0,12,2,16],[13,1,3,19],[12],[13]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[8,4,9],[0,10],[5,10,11],[11,1],[6,12,13],[13,2],[14,7,15],[3],[16],[17],[18],[19],[20],[21],[22],[23]],[[],[],[],[],[],[],[],[],[5],[4],[4],[5],[7],[6],[6],[7],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[7,4,0],[0,4,5],[5,6,1],[6,1,7],[11,8,2],[2,8,9],[9,10,3],[10,3,11],[5],[7],[9],[11],[5,7],[9,11],[4,6],[8,10],[12,26,0,4,13],[5,24,20,13,14],[14,26,6,15,1],[24,7,21,15,12],[2,16,27,8,17],[25,9,22,17,18],[18,27,10,19,3],[11,25,19,23,16]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[],[],[],[],[],[],[3,0],[0,1],[1,2],[2,3],[7,4],[4,5],[5,6],[6,7],[0,8,9],[1,9,10],[2,10,11],[3,11,8],[4,12,13],[5,13,14],[6,14,15],[7,15,12],[],[],[],[]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[12,13,4],[13,14],[14,15],[12,15,7],[16,17,8],[17,18,9],[18,19],[16,19]],[[],[],[],[],[11,8,10],[8,9,10],[12,15,14],[12,13,14],[],[],[],[],[],[],[],[],[8,10],[9,11],[12,14],[13,15],[5,8,16,4],[5,9,17],[10,4,16,5],[11,4,17],[7,12,18,6],[13,7,19],[6,14,18,7],[6,15,19]],[[],[],[0],[1],[0],[1],[0],[1],[0],[1],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[26],[27],[28],[29]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]],[[],[],[0],[1],[0],[1],[],[],[6],[7],[6],[7],[6,0],[7,1],[6],[7],[6],[7],[2,0],[3,1],[4,0],[5,1],[8],[9],[10],[11],[],[],[],[]],[[],[],[0],[1],[0],[1],[],[],[6],[7],[6],[7],[6,0],[7,1],[6],[7],[6],[7],[6],[7],[6],[7],[2,0],[3,1],[4,0],[5,1],[18],[19],[20],[21],[18],[19],[20],[21],[8,14,26,30],[9,15,27,31],[10,16,28,32],[11,17,29,33],[8,14,26,30],[9,15,27,31],[10,16,28,32],[11,17,29,33],[],[],[],[],[42],[43],[44],[45]],[[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[],[]]]};

Object.assign(MASTER_NEEDS, CN_NEEDS, UK_NEEDS);
const MASTER_PLANS = { seoul_gate: MASTER_GATE, sagrada: MASTER_SAGRADA, paris_gothic: MASTER_PARIS, beijing_temple: MASTER_CN, london_bridge: MASTER_UK };
/* the landmark's own 어려움 build hands over its finished elements; the plan cuts them into site-sized work */
function masterLevel(id) { const lm = LANDMARKS.find(l => l.id === id); let L; lm.build(2, 1, m => { L = MASTER.compile(id, Object.assign(m, { ROLE_KEYS: lm.ROLE_KEYS, PALETTES: lm.PALETTES }), MASTER_PLANS[id]); return []; }); return MASTER.applyNeeds(L, MASTER_NEEDS[id]); }
let MG = null;                        // the running 장인 level (master_engine.js), or null on the other three

/* =========================================================
   2. Three.js stage
   ========================================================= */
const canvas = $('scene');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
catch (e) { $('fail').hidden = false; return; }
/* ---------- the living background ----------
   Clouds, birds, a wind that comes and goes, and a sun that follows the hour.
   The sky is a second, transparent canvas BEHIND the scene canvas with a tiny renderer of its own (at most five draw
   calls, a few hundred triangles). So it can keep moving while the building, which costs hundreds of times more, rests;
   it can never cover a slot, take a tap or show up in the outline picture; and it cannot be in front of the building.
   What happens on the ground (trees leaning, cloud shadows) is a few lines added to the shaders that are there anyway:
   no draw call, no palette slot, and only while the game is drawing pictures or has been touched lately.
   ctx: { canvas, cam, camera, free, reduce, lastTouch(), rest, sky(), hold, blend, hues } — see ambient_notes.md */
const AMBIENT = (() => {
  const KEY = 'landmark.ambient.v1', TAU = Math.PI * 2;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, k) => a + (b - a) * k, ss = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  /* dpr of the sky canvas, clouds, birds, leaves, wind streaks, ms between two pictures, ground: trees and cloud shadows, 1 = on, 0 = off */
  const TIER = [
    { dpr: 2, clouds: 10, birds: 7, bits: 44, streaks: 3, ms: 30, ground: 2 },
    { dpr: 1.5, clouds: 10, birds: 7, bits: 44, streaks: 3, ms: 30, ground: 2 },
    { dpr: 1.25, clouds: 8, birds: 5, bits: 28, streaks: 2, ms: 30, ground: 0 },
    { dpr: 1, clouds: 7, birds: 5, bits: 16, streaks: 1, ms: 30, ground: 0 },
    { dpr: 1, clouds: 6, birds: 3, bits: 0, streaks: 0, ms: 40, ground: 0 },
    { dpr: 1, clouds: 5, birds: 0, bits: 0, streaks: 0, ms: 48, ground: 0 }];
  const MAXC = 10, MAXB = 7, MAXP = 44, MAXS = 3, SEG = 34;
  let C = null, R = null, el = null, scene = null, eye = null, on = false, dead = false, tier = 0, T = TIER[0], mode = 'intro', land = null, want = true, lastPic = 0, pics = 0;
  let seed = 20261;      // its own dice: the game's Math.random is left alone
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd();
  /* shared with the ground shaders. wind: lean x, lean z, wind clock, depth of the cloud shadows. leaf: which colour roles are leaves */
  const wind = { value: new THREE.Vector4() }, leaf = { value: new THREE.Vector4(-9, -9, -9, 26) }, still = { value: new THREE.Vector4() };
  const st = { w: 0, h: 0, px: 0, py: 0, th: null, drift: 0, ph: 0, gust: 0, gustT: 0, gustNext: 5, gustLen: 5, clock: 0, env: 0, soft: 0, since: 0, seen: -1, hud: 0, top: 0, l: 0, t: 0, r: 1, b: 1, snap: true, sunAz: 0, roles: null };
  const sun = { x: 0, y: 0, a: 1, moon: 0 };
  const store = v => { try { if (v === undefined) return localStorage.getItem(KEY); localStorage.setItem(KEY, v); } catch (e) { /* private mode */ } return null; };
  let wish = store() !== 'off';

  /* everything here writes finished screen colours, already multiplied by their alpha */
  const mat = (uniforms, vertexShader, fragmentShader) => new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  const hsz = { value: new THREE.Vector2(1, 1) }, V3 = (a, b, c) => new THREE.Vector3(a, b, c), bare = (geo, m, order) => { const q = new THREE.Mesh(geo, m); q.frustumCulled = false; q.renderOrder = order; q.raycast = () => {}; return q; };
  const geoOf = (attrs, index) => { const g = new THREE.BufferGeometry(); for (const k in attrs) g.setAttribute(k, new THREE.Float32BufferAttribute(attrs[k][0], attrs[k][1])); if (index) g.setIndex(index); return g; };

  /* ---------- sun and moon: one square ---------- */
  let sunMesh, cloudMesh, birdMesh, bitMesh, windMesh;
  function makeSun() {
    const g = geoOf({ position: [[-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3] }, [0, 1, 2, 0, 2, 3]);
    sunMesh = bare(g, mat({ hsz, at: { value: new THREE.Vector4(0, 0, 20, 1) }, moon: { value: 0 }, turn: { value: 0 }, disc: { value: V3(1, 0.9, 0.5) }, rim: { value: V3(1, 0.8, 0.3) }, glow: { value: V3(1, 0.95, 0.7) }, amt: { value: 1 } },
      'uniform vec2 hsz; uniform vec4 at; varying vec2 p; void main() { p = position.xy * 9.0; gl_Position = vec4((at.xy + p * at.z) / hsz, 0.0, 1.0); }',
      `uniform vec4 at; uniform float moon, turn, amt; uniform vec3 disc, rim, glow; varying vec2 p;
      void main() {
        float r = length(p), aa = 1.2 / at.z, a = atan(p.y, p.x), fade = clamp(1.0 - r / 9.0, 0.0, 1.0);
        /* glow: two soft steps inside a wide haze */
        float g = amt * (0.34 * fade * fade + 0.13 * (1.0 - smoothstep(1.62, 1.72, r)) + 0.09 * (1.0 - smoothstep(2.5, 2.64, r)));
        /* broad beams, wide and narrow by turns, turning very slowly */
        float b = cos(a * 9.0 + turn) + 0.45 * cos(a * 4.0 - turn * 0.6);
        g += (1.0 - moon) * amt * 0.15 * smoothstep(0.35, 0.75, b) * smoothstep(1.7, 2.6, r) * fade;
        g += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160.0 * step(0.004, g);      // hides the steps between two shades
        vec3 c = mix(rim, disc, 1.0 - smoothstep(0.80 - aa, 0.80 + aa, r));
        if (moon > 0.5) { float k = min(min(length(p - vec2(-0.32, 0.26)) - 0.2, length(p - vec2(0.3, -0.18)) - 0.27), min(length(p - vec2(-0.2, -0.46)) - 0.13, length(p - vec2(0.34, 0.46)) - 0.11)); c = mix(rim, disc, smoothstep(-aa, aa, k)); }
        float d = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, r); g = clamp(g, 0.0, 1.0);
        gl_FragColor = vec4(mix(glow * g, c, d), mix(g, 1.0, d)) * at.w;
      }`), 0);
  }
  /* ---------- clouds: the game's own two-tone cloud and three cousins, all on one picture ---------- */
  const CLOUD = [
    ['M9 46C1 44 1 33 10 32C9 21 22 16 30 21C34 6 58 3 64 18C74 11 90 17 89 29C101 26 114 31 111 40C110 45 105 47 99 47Z', 'M9 46C3 44 2 38 5 35C10 41 22 40 27 36C36 43 52 42 60 35C68 42 84 41 90 36C98 40 106 39 112 37C112 44 106 47 99 47Z'],
    ['M10 46C2 45 2 35 11 34C12 25 24 22 31 27C37 17 52 16 58 24C63 9 87 8 92 23C103 21 115 29 112 39C111 45 106 47 100 47Z', 'M10 46C4 45 2 40 5 37C12 42 24 41 30 37C38 43 52 42 58 36C68 43 84 42 92 36C99 40 106 40 112.500 36C113 44 107 47 100 47Z'],
    ['M12 46C4 45 4 37 13 36C15 29 27 27 34 32C42 24 57 24 63 32C71 26 85 28 88 35C98 32 110 35 109 41C108 45 104 47 98 47Z', 'M12 46C6 45 5 41 7 39C15 43 28 42 35 38.500C44 43.500 57 42.500 64 38.500C73 43 84 42 90 39C97 42 104 41.500 109 40C109 45 104 47 98 47Z'],
    ['M24 46C16 45 16 35 25 34C24 23 38 18 45 24C50 9 74 9 78 24C89 21 99 28 96 38C95 45 91 47 85 47Z', 'M24 46C18 45 16 40 19 37C25 42 38 41 44 37C53 43 68 42 77 36C84 41 91 40 97 35.500C97 44 91 47 85 47Z']];
  function makeClouds() {
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const c = cv.getContext('2d');
    CLOUD.forEach((p, i) => { c.setTransform(2, 0, 0, 2, (i % 2) * 256 + 8, (i >> 1) * 128 + 10); c.fillStyle = '#fff6ea'; c.fill(new Path2D(p[0])); c.fillStyle = '#dcebf0'; c.fill(new Path2D(p[1])); });
    const tex = new THREE.CanvasTexture(cv); tex.premultiplyAlpha = true;
    const P = [], U = [], I = []; for (let i = 0; i < MAXC; i++) { const k = i % 4, flip = i % 3 === 1, u0 = (k % 2) / 2, v0 = k > 1 ? 0 : 0.5; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x, y, i); U.push(u0 + (flip ? 1 - x : 1 + x) / 4, v0 + (1 + y) / 4); } const o = i * 4; I.push(o, o + 1, o + 2, o, o + 2, o + 3); }
    cloudMesh = bare(geoOf({ position: [P, 3], uv: [U, 2] }, I), mat({ hsz, map: { value: tex }, at: { value: Array.from({ length: MAXC }, () => new THREE.Vector4()) }, tint: { value: V3(1, 1, 1) }, haze: { value: V3(0.7, 0.88, 1) }, amt: { value: 1 } },
      'uniform vec2 hsz; uniform vec4 at[10]; varying vec2 u; varying float far; void main() { u = uv; vec4 a = at[int(position.z + 0.5)]; far = a.w; gl_Position = vec4((a.xy + position.xy * vec2(a.z, a.z * 0.5)) / hsz, 0.0, 1.0); }',
      'uniform sampler2D map; uniform vec3 tint, haze; uniform float amt; varying vec2 u; varying float far; void main() { vec4 t = texture2D(map, u); gl_FragColor = vec4(mix(t.rgb * tint, haze * t.a, far), t.a) * amt; }'), 1);
    /* the far ones are small, slow and pale and come first; the near ones are large and quick */
    for (let i = 0; i < MAXC; i++) { const z = (i * 0.45 + 0.3) % 1; clouds.push({ x: (i * 0.7549 + 0.62) % 1, z, y: 0, w: 0, v: 0, p: 0, far: 0 }); }
    clouds.forEach((c, i) => { c.lane = (i * 0.5698 + 0.15) % 1; });
  }
  const clouds = [];
  function layClouds() {      // sizes follow the free part of the sky, so a phone held upright gets smaller ones
    const s = clamp(Math.min(st.w * 0.42, st.h * 0.42), 120, 210);
    clouds.forEach(c => { c.w = s * mix(0.24, 0.62, c.z * c.z); c.v = mix(2.2, 8, c.z); c.p = mix(10, 60, c.z); c.far = 0.42 * (1 - c.z); });
  }
  /* ---------- birds: a body, a tail and two jointed wings each, 14 triangles ---------- */
  const flock = { n: 0, t: 0, len: 1, next: 6, kind: 0, dir: 1, y0: 0, y1: 0, bow: 0, size: 10, th: 0, ph: 0, a: V3(0, 0, 0), b: V3(0, 0, 0), birds: Array.from({ length: MAXB }, () => ({ x: 0, y: 0, k: 1, f: 0, s: 1 })) };
  function makeBirds() {
    /* x forward, y up, z to the side; aW: 0 body, 1 inner wing, 2 outer wing; aK: shade; aI: which bird */
    const P = [], W = [], K = [], N = [], tri = (i, w, k, ...v) => { for (const q of v) { P.push(...q); W.push(w); K.push(k); N.push(i); } };
    for (let i = 0; i < MAXB; i++) {
      const nose = [1.15, 0.1, 0], top = [0.35, 0.3, 0], back = [-0.75, 0.1, 0], low = [0.2, -0.26, 0];
      tri(i, 0, 0.94, nose, top, low); tri(i, 0, 0.94, top, back, low); tri(i, 0, 2, [1.12, 0.17, 0], [1.5, 0.03, 0], [1.08, -0.02, 0]); tri(i, 0, 0.78, back, [-1.45, 0.2, 0.3], [-1.38, 0.0, -0.3]);
      for (const s of [-1, 1]) { const k = s > 0 ? 1.0 : 0.8, a = [0.5, 0.12, 0], b = [-0.35, 0.12, 0], c = [0.42, 0.12, s * 1.05], d = [-0.4, 0.12, s * 0.95];
        tri(i, s, k, a, b, d); tri(i, s, k, a, d, c); tri(i, s * 2, k * 0.62, c, d, [-0.5, 0.12, s * 2.15]); }
    }
    const u = { hsz, world: { value: 0 }, at: { value: Array.from({ length: MAXB }, () => new THREE.Vector4()) }, how: { value: Array.from({ length: MAXB }, () => new THREE.Vector4()) }, tint: { value: V3(1, 1, 1) } };
    const m = mat(u, `uniform vec2 hsz; uniform float world; uniform vec4 at[7], how[7]; attribute float aW, aK, aI; varying float k; varying float a;
      void main() {
        int i = int(aI + 0.5); vec4 A = at[i], H = how[i]; vec3 p = position; float s = sign(aW), w = abs(aW);      // how: flap, facing, climb, alpha
        k = aK; a = H.w;
        if (w > 0.5) { float f = H.x, z = abs(p.z); if (w > 1.5 || z > 0.9) { float o = max(0.0, z - 1.0); p.z = s * (min(z, 1.0) * cos(f) + o * cos(f * 1.7 - 0.25)); p.y += min(z, 1.0) * sin(f) + o * sin(f * 1.7 - 0.25); } }
        vec2 q = vec2(p.x * H.y + p.z * 0.42, p.y + p.z * 0.34);                          // seen from the side and a little from below
        q = vec2(q.x * cos(H.z) - q.y * sin(H.z), q.x * sin(H.z) + q.y * cos(H.z)) * A.w;
        if (world > 0.5) { vec4 v = viewMatrix * vec4(A.xyz, 1.0); v.xy += q; gl_Position = projectionMatrix * v; } else gl_Position = vec4((A.xy + q) / hsz, 0.0, 1.0);
      }`, 'uniform vec3 tint; varying float k, a; void main() { vec3 c = k > 1.5 ? vec3(1.0, 0.62, 0.2) : mix(vec3(0.29, 0.37, 0.49), vec3(1.0, 0.98, 0.94), smoothstep(0.55, 0.92, k)); gl_FragColor = vec4(c * tint, 1.0) * a; }');
    birdMesh = bare(geoOf({ position: [P, 3], aW: [W, 1], aK: [K, 1], aI: [N, 1] }), m, 4); birdMesh.visible = false;
  }
  /* ---------- small things: leaves and petals by day, twinkling stars and fireflies at night, one cloud of points ---------- */
  function makeBits() {
    const P = [], K = []; for (let i = 0; i < MAXP; i++) { P.push(rnd(), rnd(), rnd()); K.push(i % 4 === 3 ? 1 : 0); }      // 3 of 4 blow about; the fourth is a star
    const m = mat({ hsz, vp: { value: new THREE.Matrix4() }, foot: { value: V3(0, 0, 0) }, clock: { value: 0 }, time: { value: 0 }, day: { value: 1 }, night: { value: 0 }, gust: { value: 0 }, near: { value: 100 }, dotPx: { value: 2 }, sky: { value: new THREE.Vector4() }, moon: { value: V3(0, 0, 0) } },
      `uniform vec2 hsz; uniform mat4 vp; uniform vec3 foot, moon; uniform vec4 sky; uniform float clock, time, day, night, gust, near, dotPx; attribute float aK; varying vec4 c; varying vec2 r; varying float kind;
      void main() {
        vec3 s = position; float b = fract(s.x * 7.0 + s.z * 3.0); kind = aK; r = vec2(1.0, 0.0); c = vec4(0.0); vec4 q = vec4(0.0, 0.0, 0.0, 1.0); float size = 0.0;
        if (aK > 0.5) {                                                                     // star
          if (night > 0.01) { q = vec4(mix(sky.x, sky.z, s.x) / hsz.x, mix(sky.y, sky.w, s.y * s.y) / hsz.y, 0.0, 1.0); float tw = 0.5 + 0.5 * sin(time * (0.7 + b) + s.z * 40.0); size = dotPx * (5.0 + 5.0 * b) * (0.6 + 0.4 * tw); c = vec4(1.0, 0.95, 0.8, night * (0.25 + 0.75 * tw) * step(moon.z, distance(q.xy * hsz, moon.xy))); }
        } else if (night > 0.5) {                                                         // firefly over the edge of the grass
          float a = s.x * 6.2832 + 0.25 * sin(time * 0.23 + s.y * 20.0), d = 58.0 + 26.0 * s.z + 4.0 * sin(time * 0.31 + s.x * 30.0); kind = 2.0;
          q = vp * vec4(foot + vec3(d * cos(a), 5.0 + 15.0 * s.y + 3.0 * sin(time * 0.5 + s.z * 30.0), d * sin(a)), 1.0); float bl = smoothstep(0.1, 0.9, sin(time * (0.8 + 0.6 * b) + s.y * 40.0)); size = dotPx * 13.0; c = vec4(1.0, 0.87, 0.42, bl * (night * 2.0 - 1.0));
        } else {                                                                          // leaf or petal, blown past behind the building
          float u = fract(s.x + clock * (0.055 + 0.03 * b)), fl = clock * (2.2 + 2.0 * b) + s.z * 30.0;
          vec3 w = foot + vec3((u - 0.5) * 300.0, mix(88.0, 4.0, fract(s.y + 0.45 * u)) + 5.0 * sin(fl * 0.7), (s.z - 0.5) * 300.0 + 6.0 * cos(fl * 0.5)); q = vp * vec4(w, 1.0);
          float seen = smoothstep(0.0, 0.12, u) * smoothstep(1.0, 0.88, u) * smoothstep(0.0, 0.15, fract(s.y + 0.45 * u)) * smoothstep(near - 8.0, near + 14.0, q.w) * smoothstep(b * 0.7, b * 0.7 + 0.3, 0.25 + gust);
          size = dotPx * (7.0 + 5.0 * s.y); r = vec2(cos(fl), sin(fl)); float sq = 0.55 + 0.45 * sin(fl * 1.7); r *= 1.0 / max(0.35, sq);
          c = vec4(b < 0.4 ? vec3(1.0, 0.74, 0.82) : b < 0.75 ? vec3(0.55, 0.76, 0.27) : vec3(0.97, 0.72, 0.25), seen * (1.0 - 2.0 * night)); c.rgb *= mix(vec3(0.95, 0.72, 0.6), vec3(1.0), day);
        }
        if (c.a < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; } else { gl_Position = q; gl_PointSize = size; }
      }`,
      `varying vec4 c; varying vec2 r; varying float kind; void main() { vec2 p = gl_PointCoord * 2.0 - 1.0; float a;
        if (kind > 1.5) { float d = length(p); a = 0.42 * pow(clamp(1.0 - d, 0.0, 1.0), 2.0) + 1.0 - smoothstep(0.2, 0.3, d); }
        else if (kind > 0.5) { vec2 q = abs(p); a = 1.0 - smoothstep(0.62, 0.78, pow(q.x, 0.55) + pow(q.y, 0.55)); }                       // a four-pointed twinkle
        else { p = vec2(p.x * r.x - p.y * r.y, p.x * r.y + p.y * r.x); float y = p.y * 2.1; a = 1.0 - smoothstep(0.8, 0.95, p.x * p.x + y * y * (1.0 + 0.5 * p.x)); }
        a = clamp(a, 0.0, 1.0) * c.a; if (a < 0.01) discard; gl_FragColor = vec4(c.rgb, 1.0) * a; }`);
    bitMesh = new THREE.Points(geoOf({ position: [P, 3], aK: [K, 1] }), m); bitMesh.frustumCulled = false; bitMesh.renderOrder = 3; bitMesh.raycast = () => {};
  }
  /* ---------- wind streaks: a long stroke that ends in a curl, drawn from its tail to its tip ---------- */
  const strokes = Array.from({ length: MAXS }, () => ({ t: 9, wait: 0, x: 0, y: 0, k: 1, len: 1.6 }));
  function makeStreaks() {
    const P = [], N = [], I = [], line = s => { if (s < 0.6) { const u = s / 0.6; return [u * 0.74, 0.03 * Math.sin(u * 7)]; } const u = (s - 0.6) / 0.4, a = -Math.PI / 2 + u * TAU * 0.86, r = 0.105 * (1 - 0.45 * u); return [0.74 + Math.cos(a) * r, 0.03 * Math.sin(7) + 0.105 + Math.sin(a) * r]; };
    for (let i = 0; i < MAXS; i++) for (let j = 0; j <= SEG; j++) { const s = j / SEG, a = line(Math.max(0, s - 0.01)), b = line(Math.min(1, s + 0.01)), c = line(s), l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; for (const e of [-1, 1]) { P.push(c[0], c[1], i); N.push(n[0] * e, n[1] * e, s); } if (j) { const o = (i * (SEG + 1) + j) * 2; I.push(o - 2, o - 1, o, o - 1, o + 1, o); } }
    windMesh = bare(geoOf({ position: [P, 3], aN: [N, 3] }, I), mat({ hsz, at: { value: Array.from({ length: MAXS }, () => new THREE.Vector4(0, 0, 0, 2)) }, tint: { value: V3(1, 1, 1) }, amt: { value: 0.6 } },
      'uniform vec2 hsz; uniform vec4 at[3]; attribute vec3 aN; varying float a; void main() { vec4 A = at[int(position.z + 0.5)]; float h = A.w * 1.55, s = aN.z, w = smoothstep(h - 0.55, h - 0.25, s) * (1.0 - smoothstep(h - 0.05, h, s)); a = smoothstep(0.0, 0.3, w); gl_Position = vec4((A.xy + position.xy * A.z + aN.xy * 1.5 * w) / hsz, 0.0, 1.0); }',
      'uniform vec3 tint; uniform float amt; varying float a; void main() { gl_FragColor = vec4(tint, 1.0) * a * amt; }'), 2); windMesh.visible = false;
  }

  /* ---------- on the ground: added to the shaders the game already has ---------- */
  const SWAY = (role, h) => `
  { float lf = ${role}; if (lf > 0.5) { float hh = clamp(${h}, 0.0, 1.15), ph = dot(amW.xz, vec2(0.06, 0.045)), t = uAmb.z;
    float k = pow(hh, 1.4) * (0.5 + 0.5 * sin(t * 1.7 + ph) + 0.13 * sin(t * 5.3 + ph * 3.0 + amW.y * 0.7));
    mvPosition.xyz += (viewMatrix * vec4(uAmb.x * k, 0.0, uAmb.y * k, 0.0)).xyz; gl_Position = projectionMatrix * mvPosition; } }`;      // after everything else, so the shadow on the leaves stays where it was
  const SHADE = (xz, k, size) => `
  if (uAmb.w > 0.001) { vec2 q = (${xz} - vec2(0.86, 0.5) * uAmb.z * 4.6) * ${size}; float n = sin(q.x + 1.4 * sin(q.y * 0.86)) * sin(q.y * 1.12 + 1.2 * sin(q.x * 0.74)); diffuseColor.rgb *= 1.0 - uAmb.w * smoothstep(0.30, 0.52, n) * (${k}); }`;
  /* the building stone (roles in color.x): trees on the island and the grass under them */
  function stone(sh, alone) {
    sh.uniforms.uAmb = alone ? still : wind; sh.uniforms.uLeaf = leaf;
    sh.vertexShader = 'uniform vec4 uAmb, uLeaf;\nvarying vec3 vAmb;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
  vec4 amW = vec4(transformed, 1.0); vec3 amN = normal;
  #ifdef USE_INSTANCING
  amW = instanceMatrix * amW;
  #endif
  amW = modelMatrix * amW; vAmb = vec3(amW.xz, (1.0 - smoothstep(6.0, 14.0, amW.y)) * smoothstep(0.35, 0.75, amN.y));` + SWAY('step(min(abs(color.x - uLeaf.x), min(abs(color.x - uLeaf.y), abs(color.x - uLeaf.z))), 0.1) * step(amW.y, uLeaf.w)', '(amW.y - 2.6) / 12.0'));
    sh.fragmentShader = 'uniform vec4 uAmb;\nvarying vec3 vAmb;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>' + SHADE('vAmb.xy', 'vAmb.z', '0.05'));
  }
  /* the land: its props (instances, roles in aC.x; 0–5 are crowns, 21 is reed) and its ground */
  function prop(sh) { sh.uniforms.uAmb = wind; sh.vertexShader = 'uniform vec4 uAmb;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vec3 amW = vW;' + SWAY('aC.x < 5.5 || aC.x > 20.5 ? 1.0 : 0.0', '(position.y - 1.0) / 12.0')); }
  function ground(sh) { sh.uniforms.uAmb = wind; sh.fragmentShader = 'uniform vec4 uAmb;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', SHADE('vW.xz', '1.0', '0.0105') + '\n#include <emissivemap_fragment>'); }

  /* ---------- the hour ---------- */
  const steep = u => ss(ss(u));      // the sun lingers beside the building and is quick behind it
  function heaven() {      // where the sun or the moon stands, in parts of the free sky; and how strong it is
    const s = C.sky(), u = clamp(s.t / C.hold, 0, 1), k = clamp((s.t - C.hold) / C.blend, 0, 1), q = sun; q.moon = 0; q.a = 1;
    if (s.i === 0) { q.x = mix(0.15, 0.84, steep(u)); q.y = mix(0.16 - 0.1 * Math.sin(Math.PI * u), 0.3, k); }
    else if (s.i === 1) { if (k < 0.5) { q.x = 0.84; q.y = mix(0.3, 0.46, u) + 0.4 * k; q.a = 1 - ss(k * 2.2); } else { q.moon = 1; q.x = 0.15; q.y = 0.34 - 0.2 * (k - 0.5); q.a = ss(k * 2 - 1); } }
    else if (k < 0.5) { q.moon = 1; q.x = mix(0.15, 0.84, steep(u)); q.y = 0.24 - 0.14 * Math.sin(Math.PI * u) + 0.2 * k; q.a = 1 - ss(k * 2.2); }
    else { q.x = 0.15; q.y = mix(0.46, 0.16, k * 2 - 1); q.a = ss(k * 2 - 1); }
    /* the light on the building swings a little with it: from the left in the morning to the right at sunset, back again by night */
    st.az = s.i === 0 ? mix(-13, 11, u) + 4 * ss(k) : s.i === 1 ? mix(15 + 3 * u, -9, ss(k)) : mix(-9, 6, u) + mix(0, -19, ss(k)); st.el = s.i === 0 ? 3 * Math.sin(Math.PI * u) - 3 * ss(k) : -3 - (s.i === 1 ? 2 * u * (1 - k) : 0) + (s.i === 2 ? 3 * ss(k) : 0);
  }
  /* turn the game's key light. Only in steps of one degree, so the shadow map is redrawn once in a while and never crawls. True: redraw the shadows */
  let base = null, tmp = null;
  function sunlight(light, awake) {
    if (!C) return false; if (!base) { base = light.position.clone().sub(light.target.position); tmp = V3(0, 0, 0); st.la = st.le = 0; }
    const a = on && !C.reduce ? st.az : 0, e = on && !C.reduce ? st.el : 0; if (a !== 0 && !awake || Math.abs(a - st.la) < 1 && Math.abs(e - st.le) < 1 && (a !== 0 || st.la === 0)) return false; if (a === undefined) return false;
    st.la = a; st.le = e; const r = base.length(), el0 = Math.asin(base.y / r) + e * Math.PI / 180, az = Math.atan2(base.z, base.x) - a * Math.PI / 180;
    light.position.copy(tmp.set(Math.cos(el0) * Math.cos(az), Math.sin(el0), Math.cos(el0) * Math.sin(az)).multiplyScalar(r).add(light.target.position)); return true;
  }
  const v3 = (v, a, b, c, w) => v.set(a[0] * w[0] + b[0] * w[1] + c[0] * w[2], a[1] * w[0] + b[1] * w[1] + c[1] * w[2], a[2] * w[0] + b[2] * w[1] + c[2] * w[2]), n3 = (w, a, b, c) => w[0] * a + w[1] * b + w[2] * c;
  const HUE = { tint: [[1, 1, 1], [1, 0.87, 0.74], [0.21, 0.27, 0.44]], haze: [[0.66, 0.87, 1], [1, 0.76, 0.5], [0.13, 0.21, 0.4]], disc: [[1, 0.9, 0.42], [1, 0.72, 0.3], [1, 0.95, 0.8]], rim: [[1, 0.79, 0.22], [1, 0.55, 0.2], [0.9, 0.83, 0.68]], glow: [[1, 0.98, 0.8], [1, 0.86, 0.5], [0.75, 0.82, 1]], bird: [[1, 1, 1], [0.86, 0.62, 0.55], [0.3, 0.34, 0.5]], streak: [[1, 1, 1], [1, 0.93, 0.8], [0.6, 0.7, 0.9]] };
  function paint(w) {
    const u = cloudMesh.material.uniforms, s = sunMesh.material.uniforms, b = birdMesh.material.uniforms, H = HUE;
    v3(u.tint.value, ...H.tint, w); v3(u.haze.value, ...H.haze, w); u.amt.value = n3(w, 0.97, 0.95, 0.88);
    if (sun.moon) { s.disc.value.set(...H.disc[2]); s.rim.value.set(...H.rim[2]); s.glow.value.set(...H.glow[2]); } else { const k = clamp(w[1] + w[2], 0, 1); for (const n of ['disc', 'rim', 'glow']) { const a = H[n][0], c = H[n][1]; s[n].value.set(mix(a[0], c[0], k), mix(a[1], c[1], k), mix(a[2], c[2], k)); } }
    s.moon.value = sun.moon; s.amt.value = sun.moon ? 0.55 : 1; v3(b.tint.value, ...H.bird, w); v3(windMesh.material.uniforms.tint.value, ...H.streak, w); windMesh.material.uniforms.amt.value = n3(w, 0.62, 0.55, 0.22);
    bitMesh.material.uniforms.day.value = w[0]; bitMesh.material.uniforms.night.value = w[2];
  }

  /* ---------- wind ---------- */
  function blow(dt) {
    st.gustNext -= dt; if (st.gustNext <= 0) { st.gustLen = rr(4, 6.5); st.gustT = 0; st.gustNext = st.gustLen + rr(9, 17); for (let i = 0; i < MAXS; i++) { const q = strokes[i]; q.wait = 0.3 + i * rr(0.7, 1.1); q.t = 9; q.x = rr(0.02, 0.5); q.y = (i + rr(0.1, 0.9)) / MAXS; q.k = rr(0.8, 1.15); q.len = rr(1.5, 2.1); } }
    st.gustT += dt; const k = st.gustT / st.gustLen; st.gust = k < 1 ? ss(Math.min(1, k * 3.2)) * ss(Math.min(1, (1 - k) * 2)) : 0;
    st.clock += dt * (1 + 0.7 * st.gust);
  }
  /* ---------- birds ---------- */
  function launch() {
    const f = flock, w = st.r - st.l, single = mode !== 'land' && rnd() < 0.34; f.kind = single ? 1 : 0; f.n = single ? 1 : Math.min(T.birds, 3 + Math.floor(rnd() * 5)); f.dir = rnd() < 0.5 ? 1 : -1; f.t = 0; f.ph0 = rnd() * TAU; f.th = st.px;
    f.size = clamp(Math.min(st.w, st.h) / 390, 0.85, 1.35) * (single ? 6.2 : rr(4.2, 5.6)); f.len = single ? rr(20, 26) : clamp(w / 34, 9, 17); f.y0 = rr(0.08, 0.34); f.y1 = rr(0.02, 0.26); f.bow = rr(-0.1, 0.12);
    f.birds.forEach((b, i) => { const r = Math.ceil(i / 2), s = i % 2 ? 1 : -1; b.x = -r * rr(3.3, 4.2); b.y = s * r * rr(1.3, 1.9) + rr(-0.5, 0.5); b.k = rr(0.88, 1.1); b.f = rnd() * TAU; b.s = rr(8.5, 10.5); });
    if (mode === 'land') {      // over the hills, from one side of the view to the other
      if (!st.look) st.hud = C.hud ? C.hud(mode) : 0; const free = clamp(0.44 - (st.hud + 26) / st.h, 0.06, 0.4);      // the band between the buttons and the upper middle of the picture
      const e = land.camera.matrixWorld.elements, d = rr(420, 760), c = land.camera, fw = d * Math.tan(c.fov * Math.PI / 360) * c.aspect + 60, fx = -e[8], fz = -e[10], l = Math.hypot(fx, fz) || 1, X = c.position.x + fx / l * d, Z = c.position.z + fz / l * d, up = c.position.y + d * (e[9] < 0 ? 0 : -e[9]) + d * Math.tan(c.fov * Math.PI / 360) * 2 * rr(0.08, 0.06 + free);
      f.a.set(X - e[0] * fw * f.dir, Math.max(60, up), Z - e[2] * fw * f.dir); f.b.set(X + e[0] * fw * f.dir, Math.max(60, up + d * rr(-0.03, 0.02)), Z + e[2] * fw * f.dir); f.size = d * 0.0066; f.len = clamp(fw / 26, 10, 18);
    }
  }
  function fly(dt, w) {
    const f = flock, U = birdMesh.material.uniforms; if (!f.n) { f.next -= dt; if (f.next > 0 || w[2] > 0.25 || !T.birds ) return; launch(); }
    f.t += dt; const u = f.t / f.len; if (u >= 1 || f.n > T.birds && T.birds === 0) { f.n = 0; f.next = rr(5, 13); birdMesh.visible = false; return; }
    const W = st.r - st.l, top = st.top = Math.max(st.t, st.hud ? st.hud + f.size * (f.kind ? 3 : 6) : 0), H = Math.max(60, st.b - top), wide = mode === 'land', dusk = 1 - ss((w[2] - 0.2) * 3); U.world.value = wide ? 1 : 0; birdMesh.visible = dusk > 0;
    const path = (u, o) => { if (f.kind) { const a = f.ph0 + u * TAU * 1.5 * f.dir; o.x = st.l + W * (0.5 + 0.52 * Math.cos(a) * mix(1.25, 1, ss(Math.min(u, 1 - u) * 5))); o.y = top + H * (0.15 + 0.07 * Math.sin(a) + 0.03 * Math.sin(a * 2.3)); o.d = -Math.sin(a) * f.dir; } else { const m = 60; o.x = f.dir > 0 ? mix(-m, st.w + m + 40, u) : mix(st.w + m, -m - 40, u); o.y = top + H * (mix(f.y0, f.y1, u) + f.bow * Math.sin(Math.PI * u) * 1.4 + 0.012 * Math.sin(u * 17)); o.d = f.dir; } return o; };
    if (!wide) { path(u, pA); path(u + 0.01, pB); }
    for (let i = 0; i < MAXB; i++) {
      const b = f.birds[i], A = U.at.value[i], h = U.how.value[i]; if (i >= f.n) { h.w = 0; A.w = 0; continue; }
      const cyc = Math.sin(f.t * 0.9 + b.f * 0.7), glide = ss((cyc - 0.35) * 3), flap = mix(0.12 + 0.72 * Math.sin(f.t * b.s + b.f), 0.2, f.kind ? Math.max(glide, 0.55 + 0.45 * Math.sign(cyc)) : glide), bob = 0.35 * Math.sin(f.t * 1.3 + b.f), s = f.size * b.k;
      if (wide) { const k = u + b.x * f.size / f.a.distanceTo(f.b); A.set(mix(f.a.x, f.b.x, k), mix(f.a.y, f.b.y, k) + (b.y + bob) * f.size + 14 * Math.sin(Math.PI * k), mix(f.a.z, f.b.z, k), s); h.set(flap, f.dir, 0, ss(Math.min(u, 1 - u) * 14)); }
      else { const dx = pB.x - pA.x, dy = pB.y - pA.y, d = f.kind ? clamp(pA.d * 2.2, -1, 1) : f.dir, near = f.kind ? 1 + 0.16 * Math.sin(f.ph0 + u * TAU * 1.5 * f.dir) : 1, x = pA.x + b.x * f.size * f.dir + (st.px - f.th) * 34, y = pA.y + (b.y + bob) * f.size + st.py * 20; A.set(x - st.w / 2, st.h / 2 - y, 0, s * near * Math.min(1, dusk * 1.5)); h.set(flap, Math.abs(d) < 0.3 ? 0.3 * (d < 0 ? -1 : 1) : d, clamp(-dy / Math.max(6, Math.abs(dx)), -0.5, 0.5) * (d < 0 ? -1 : 1), 1); }
    }
  }
  const pA = { x: 0, y: 0, d: 1 }, pB = { x: 0, y: 0, d: 1 };

  /* ---------- one step ---------- */
  function resize() {
    const w = window.innerWidth, h = window.innerHeight; if (!w || !h) return false; const pr = Math.min(window.devicePixelRatio || 1, T.dpr); if (w === st.w && h === st.h && pr === st.pr) return true;
    st.w = w; st.h = h; st.pr = pr; st.snap = true; st.look = 0; R.setPixelRatio(pr); R.setSize(w, h, false); hsz.value.set(w / 2, h / 2); bitMesh.material.uniforms.dotPx.value = pr; layClouds(); want = true; return true;
  }
  function step(dt, t) {
    const s = C.sky(), w = s.w, calm = C.reduce, f = C.free, k = st.snap ? 1 : Math.min(1, dt * 3);
    /* the free part of the sky, between the panels; it glides when a panel comes or goes */
    st.l += (f.l - st.l) * k; st.t += (f.t - st.t) * k; st.r += (Math.max(f.r, f.l + 120) - st.r) * k; st.b += (Math.max(f.b, f.t + 120) - st.b) * k; st.snap = false;
    st.look -= dt; if (!(st.look > 0)) { st.look = 1; st.hud = C.hud ? C.hud(mode) : 0; }      // lying down, the panels at the top are not part of the free rectangle
    blow(calm ? dt * 0.12 : dt); const W = st.r - st.l, H = st.b - st.t;
    heaven();
    if (mode === 'land') { if (land) land.clouds.rotation.y = (land.clouds.rotation.y - dt * (calm ? 0.0004 : 0.0032) * (1 + 0.8 * st.gust)) % TAU; }
    else {
      const R0 = clamp(Math.min(st.w, st.h) * 0.068, 22, 34) * (sun.moon ? 0.86 : 1 + 0.3 * w[1]); const top = Math.max(st.t, st.hud && mode === 'play' ? st.hud + R0 * 0.7 : 0); sunMesh.material.uniforms.at.value.set(st.l + W * sun.x - st.w / 2 + 14 * Math.sin(st.px), st.h / 2 - (top + (st.b - top) * sun.y) - st.py * 14, R0, sun.a); sunMesh.material.uniforms.turn.value = st.clock * 0.05; sunMesh.visible = sun.a > 0.003;
      st.drift += dt * (calm ? 0.12 : 1) * (1 + 0.8 * st.gust); const A = cloudMesh.material.uniforms.at.value, base = st.t * 0.45, span = Math.max(150, (st.t + H * 0.56) - base);
      const n = Math.min(T.clouds, 4 + Math.round(st.w / 170)); for (let i = 0; i < MAXC; i++) { const c = clouds[i], a = A[i]; if (i >= n) { a.z = 0; continue; } const L = st.w + c.w * 2 + 30; let x = (c.x * L + st.drift * c.v + st.px * c.p) % L; if (x < 0) x += L; a.set(x - c.w - 15 - st.w / 2, st.h / 2 - (base + span * (c.lane * 0.72 + 0.28 * (1 - c.z))) - st.py * c.p * 0.6, c.w, c.far); }
      cloudMesh.geometry.setDrawRange(0, n * 6);
    }
    paint(w);
    const lively = !calm && T.birds; if (lively) fly(dt, w); else if (flock.n) { flock.n = 0; birdMesh.visible = false; }
    const U = windMesh.material.uniforms.at.value; let any = false; for (let i = 0; i < MAXS; i++) { const q = strokes[i]; if (q.wait > 0) { q.wait -= dt; if (q.wait <= 0) q.t = 0; } if (q.t < 1 && !calm && i < T.streaks) { q.t += dt / q.len; any = true; U[i].set(st.l + W * q.x + q.t * 26 - st.w / 2, st.h / 2 - (st.t + H * (0.04 + 0.44 * q.y)), clamp(st.w * 0.36, 130, 210) * q.k, q.t); } else U[i].w = 2; } windMesh.visible = any && mode !== 'land';
    const b = bitMesh.material.uniforms; bitMesh.visible = !calm && T.bits > 0 && mode !== 'land'; if (bitMesh.visible) { bitMesh.geometry.setDrawRange(0, T.bits); b.clock.value = st.clock; b.time.value = t / 1000 % 6000; b.gust.value = st.gust; b.near.value = C.cam.dist; { const m = sunMesh.material.uniforms.at.value; b.moon.value.set(m.x, m.y, m.z * 1.8); } b.sky.value.set(st.l - st.w / 2, st.h / 2 - st.t - H * 0.6, st.r - st.w / 2, st.h / 2 - st.t * 0.6); }
    /* the ground: the trees come to rest before the game stops drawing, and start again softly */
    /* it moves on only with a picture of the ground: between two of them it waits, so nothing jumps after a rest */
    const n = C.pictures(); st.since = Math.min(0.12, st.since + dt); const gd = n === st.seen ? 0 : st.since; if (gd) { st.seen = n; st.since = 0; }
    const left = C.rest - (t - C.lastTouch()), go = !calm && T.ground > 0 ? (mode === 'land' ? 1 : ss(left / 3000)) : 0; st.env = calm || !T.ground ? 0 : st.env + clamp(go - st.env, -gd * 0.6, gd * 0.6); st.soft += clamp(st.gust - st.soft, -gd * 0.8, gd * 0.8);
    const lean = st.env * (0.32 + 0.95 * st.soft); wind.value.set(lean * 0.86, lean * 0.5, (wind.value.z + gd * (1 + 0.45 * st.soft)) % 5000, calm || !T.ground ? 0 : n3(w, 0.2, 0.13, 0.03));
  }
  /* the picture itself; the game's camera is only read */
  function draw() {
    if (!on || dead || !resize()) return; if (st.fresh) step(0, performance.now());
    if (mode === 'land') { if (!land) return; R.render(land.scene, land.camera); flat(); }
    else { if (bitMesh.visible) bitMesh.material.uniforms.vp.value.multiplyMatrices(C.camera.projectionMatrix, C.camera.matrixWorldInverse); R.render(scene, eye); }
    want = st.fresh = false; pics++;
  }
  /* once per screen refresh, after the scene has been drawn: together with every picture of a turning view, otherwise about 30 a second */
  let acc = 0;
  function update(dt, t) {
    if (!on || dead || document.hidden) return;
    const cam = C.cam; let turned = false;
    if (mode !== 'land') { if (st.th == null) { st.th = cam.theta; st.ph = cam.phi; } let d = (cam.theta - st.th) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; turned = Math.abs(d) + Math.abs(cam.phi - st.ph) > 2e-4; st.px += d; st.th = cam.theta; st.ph = cam.phi; st.py = 1.26 - cam.phi; }
    acc += Math.min(0.1, dt); const quiet = t - C.lastTouch(), due = C.reduce ? 500 : quiet > 180000 ? 1e9 : quiet > 60000 ? T.ms * 1.7 : T.ms;      // after three minutes without a touch the sky rests too
    if (!turned && !want && t - lastPic < due) return; lastPic = t; const d = Math.min(0.1, acc); acc = 0; step(d, t); draw();
  }
  /* the birds over the land fly in front of the hills, so they cannot be on the canvas behind the scene; and the land is far too
     dear to be drawn for them. They get a sheet of paper of their own, there only while a flock is in the air: the same triangles, filled in 2D */
  let paper = null, pen = null, inked = false; const spot = V3(0, 0, 0);
  function flat() {
    const show = mode === 'land' && on && land && birdMesh.visible && flock.n > 0; if (!show && !inked) return;
    if (!paper) { paper = document.createElement('canvas'); paper.id = 'flock'; paper.setAttribute('aria-hidden', 'true'); paper.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;display:block'; pen = paper.getContext('2d'); C.canvas.parentNode.insertBefore(paper, C.canvas.nextSibling); }
    const pr = Math.min(1.5, st.pr), w = Math.round(st.w * pr), h = Math.round(st.h * pr); if (paper.width !== w || paper.height !== h) { paper.width = w; paper.height = h; } else { pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, w, h); }
    inked = show; paper.style.display = show ? '' : 'none'; if (!show) return;
    const c = land.camera, U = birdMesh.material.uniforms, t = U.tint.value, G = birdMesh.geometry.attributes, P = G.position.array, W = G.aW.array, K = G.aK.array, per = P.length / 3 / MAXB, px = h / 2 / Math.tan(c.fov * Math.PI / 360);
    const rgb = k => { const b = k > 1.5, m = ss((k - 0.55) / 0.37); return 'rgb(' + [[1, 0.29, 1], [0.62, 0.37, 0.98], [0.2, 0.49, 0.94]].map((q, j) => Math.round(255 * clamp((b ? q[0] : mix(q[1], q[2], m)) * [t.x, t.y, t.z][j], 0, 1))).join() + ')'; }, q = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < flock.n; i++) {
      const A = U.at.value[i], H = U.how.value[i]; if (H.w <= 0) continue; spot.set(A.x, A.y, A.z).applyMatrix4(c.matrixWorldInverse); const z = -spot.z; if (z < 5) continue;
      const s = A.w * px / z, X = w / 2 + spot.x * px / z, Y = h / 2 - spot.y * px / z, f = H.x; pen.globalAlpha = clamp(H.w, 0, 1);
      for (let v = i * per; v < (i + 1) * per; v += 3) {
        for (let j = 0; j < 3; j++) { const n = v + j; let x = P[n * 3], y = P[n * 3 + 1], a = P[n * 3 + 2]; const g = Math.sign(W[n]), d = Math.abs(a); if (g && (Math.abs(W[n]) > 1.5 || d > 0.9)) { const o = Math.max(0, d - 1), e = Math.min(d, 1); a = g * (e * Math.cos(f) + o * Math.cos(f * 1.7 - 0.25)); y += e * Math.sin(f) + o * Math.sin(f * 1.7 - 0.25); } q[j * 2] = X + (x * H.y + a * 0.42) * s; q[j * 2 + 1] = Y - (y + a * 0.34) * s; }
        pen.fillStyle = rgb(K[v]); pen.beginPath(); pen.moveTo(q[0], q[1]); pen.lineTo(q[2], q[3]); pen.lineTo(q[4], q[5]); pen.fill();
      }
    }
  }
  /* does the ground want a picture of its own? Only the island does (never the land, never a 장인 site), only on the two best tiers, and the game grants ten a second at most */
  const stirs = busySite => on && !dead && !C.reduce && !document.hidden && mode !== 'land' && !busySite && T.ground > 0 && performance.now() - C.lastTouch() < C.rest;
  const cost = () => on && R && !dead ? R.info.render : null;      // for the 성능 표시

  /* ---------- on, off, where ---------- */
  function show(v) {
    v = v && !dead; if (v && !R && !build()) v = false; on = v; document.documentElement.classList.toggle('amb', on); if (el) el.style.display = on ? '' : 'none';
    if (land) seat(on); if (!on) { wind.value.set(0, 0, wind.value.z, 0); st.env = 0; if (birdMesh) { birdMesh.visible = false; if (R) flat(); } flock.n = 0; flock.next = 4; } st.snap = want = true; st.fresh = on; heaven2();
  }
  const heaven2 = () => { if (C) heaven(); };
  function build() {
    el = document.createElement('canvas'); el.id = 'ambient'; el.setAttribute('aria-hidden', 'true'); el.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;display:block';
    try { R = new THREE.WebGLRenderer({ canvas: el, alpha: true, antialias: true, depth: false, stencil: false, premultipliedAlpha: true }); } catch (e) { R = null; el = null; dead = true; return false; }      // the still clouds of the page stay
    R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.NoToneMapping; R.setClearColor(0, 0); C.canvas.parentNode.insertBefore(el, C.canvas);
    el.addEventListener('webglcontextlost', () => { document.documentElement.classList.remove('amb'); if (land) seat(false); }); el.addEventListener('webglcontextrestored', () => { if (on) show(true); });
    makeSun(); makeClouds(); makeBirds(); makeBits(); makeStreaks(); scene = new THREE.Scene(); scene.autoUpdate = false; eye = new THREE.Camera(); scene.add(sunMesh, cloudMesh, windMesh, bitMesh, birdMesh); return true;
  }
  /* on the land the painted sky and its clouds move over to this canvas, so they too can drift while the land rests; the birds go to a sheet in front, see flat() */
  function seat(v) {
    const L = land; if (v && !L.moved) { L.moved = true; L.scene.add(L.sky, L.clouds); scene.remove(birdMesh); }
    else if (!v && L.moved) { L.moved = false; L.clouds.rotation.y = 0; L.home.add(L.sky, L.clouds); flat(); scene.add(birdMesh); } if (C.redraw) C.redraw();
  }
  let parts = null;
  function setMode(m) {
    if (!C) return; if (m === mode) return; flock.n = 0; flock.next = 3; if (birdMesh) { birdMesh.visible = false; if (R) flat(); } st.env = 0; wind.value.x = wind.value.y = 0;
    if (m !== 'land' && land) { seat(false); land = null; } mode = m; want = true; st.th = null; st.look = 0;
  }
  /* World hands over its sky once it is built */
  function setLand(p) { if (!C || mode !== 'land' || !p) return; parts = parts && parts.home === p.home ? parts : Object.assign({ scene: new THREE.Scene(), moved: false }, p); land = parts; land.camera = p.camera; if (on) seat(true); st.fresh = want = true; }
  return {
    init(ctx) { C = ctx; tier = clamp(ctx.tier || 0, 0, 5); T = TIER[tier]; show(wish); }, update, draw,
    setQuality(n) { n = clamp(n, 0, TIER.length - 1); if (n === tier) return; tier = n; T = TIER[n]; want = true; }, setMode, setLand,
    dispose() { if (C) show(false); if (R) { for (const m of [sunMesh, cloudMesh, birdMesh, bitMesh, windMesh]) { m.geometry.dispose(); m.material.dispose(); } cloudMesh.material.uniforms.map.value.dispose(); R.dispose(); el.remove(); } if (paper) paper.remove(); paper = pen = null; inked = false; R = el = scene = land = parts = null; clouds.length = 0; C = null; },
    /* the switch in the pause sheet */
    get on() { return wish; }, set(v) { wish = !!v; store(wish ? 'on' : 'off'); show(wish); if (C && C.redraw) C.redraw(); },
    /* which roles of the present palette are leaves */
    roles(keys) { if (keys === st.roles) return; st.roles = keys; const i = n => { const k = keys.indexOf(n); return k < 0 ? -9 : k; }; leaf.value.set(i('leaf'), -9, -9, 26); },
    still, stone, prop, ground, stirs, sunlight, cost,
    debug: { st, flock, strokes, clouds, wind, sun, TIER, get R() { return R; }, get T() { return T; }, get pics() { return pics; }, get mode() { return mode; }, get alive() { return on; }, launch(kind) { flock.n = 0; launch(); if (kind != null && !!flock.kind !== !!kind) { let g = 0; while (!!flock.kind !== !!kind && g++ < 60) launch(); } }, gust() { st.gustNext = 0; }, birdAt(i) { const v = birdMesh.material.uniforms.at.value[i]; return { x: v.x + st.w / 2, y: st.h / 2 - v.y }; } }
  };
})();
/* ---------- picture quality ----------
   Nothing here changes what the game is, only how finely it is drawn. A phone that cannot keep up steps down one tier at
   a time, and climbs back only after a long easy stretch. The time between two screen refreshes is only counted while
   pictures are really being drawn one after another (turning the view, a piece landing), never while the screen rests. */
const TIERS = [
  /* dpr: most canvas pixels per CSS pixel. shadow: map size, 0 = none. every: while something moves the shadows are redrawn on every n-th picture, 0 = once it has come to rest.
     ids: size of the outline picture. skip: while the view turns it is redrawn on every other picture. spin: ms between two pictures of the turning piece. */
  { dpr: 2, shadow: 2048, every: 1, ids: 1, skip: false, spin: 45, halo: 1, coarse: false, low: false },
  { dpr: 1.5, shadow: 2048, every: 1, ids: 1, skip: false, spin: 45, halo: 1, coarse: false, low: false },
  { dpr: 1.25, shadow: 1024, every: 3, ids: 1, skip: false, spin: 45, halo: 1, coarse: false, low: false },
  { dpr: 1.25, shadow: 1024, every: 3, ids: 0.5, skip: true, spin: 60, halo: 1, coarse: true, low: false },
  { dpr: 1, shadow: 1024, every: 0, ids: 0.5, skip: true, spin: 100, halo: 0.5, coarse: true, low: false },
  { dpr: 1, shadow: 0, every: 0, ids: 0.5, skip: true, spin: 100, halo: 0.5, coarse: true, low: true }];
const Q_KEY = 'landmark.quality.v1', LOW_TIER = 4, REST = 20000;
const Q = { mode: 'auto', tier: 0, perf: false, known: false, at: 0, drew: false, run: 0, skip: 30, d: [], sum: 0, idle: [], base: 1000 / 60, med: 0, bad: 0, good: 0, need: 10000, top: 0, upAt: -1, clock: 0, bench: null, tris: 0, calls: 0, tagAt: 0, steps: [] };
const tierNow = () => TIERS[Q.tier], capPR = () => Math.min(window.devicePixelRatio || 1, tierNow().dpr);
const middle = a => { const b = a.slice().sort((x, y) => x - y); return b[b.length >> 1] || 0; };
/* what can be told before anything is drawn: few cores, little memory, a great many pixels */
function guessTier() {
  const c = navigator.hardwareConcurrency || 0, m = navigator.deviceMemory || 0, r = Math.min(window.devicePixelRatio || 1, 2), px = window.innerWidth * window.innerHeight * r * r;
  return Math.min(3, (c && c <= 2 ? 2 : c && c <= 4 ? 1 : 0) + (m && m <= 2 ? 2 : m && m <= 3 ? 1 : 0) + (px > 3.2e6 ? 1 : 0));
}
{
  let q = null; try { q = JSON.parse(localStorage.getItem(Q_KEY) || 'null'); } catch (e) { /* private mode, or not ours */ }
  if (q && ['auto', 'high', 'low'].includes(q.mode)) Q.mode = q.mode;
  if (q) Q.perf = !!q.perf;
  if (q && TIERS[q.tier]) { Q.auto = q.tier; Q.known = true; } else Q.auto = guessTier();
  Q.tier = Q.mode === 'high' ? 0 : Q.mode === 'low' ? LOW_TIER : Q.auto;
}
const saveQ = () => { try { localStorage.setItem(Q_KEY, JSON.stringify({ mode: Q.mode, tier: Q.auto, perf: Q.perf })); } catch (e) { /* private mode */ } };
let PR = capPR();
/* a picture is owed */
let wantDraw = true, lastDraw = 0, lastTouch = performance.now(), picture = 0;
const redraw = () => { wantDraw = true; };
for (const n of ['pointerdown', 'pointermove', 'wheel', 'keydown']) window.addEventListener(n, () => { lastTouch = performance.now(); }, { capture: true, passive: true });
const awake = now => now - lastTouch < REST;                   // small idle movements stop once nobody has touched the screen for a while
/* the first pictures after a change of scene, or after coming back to the page, say nothing about the phone */
function settleQ(n) { Q.skip = Math.max(Q.skip, n || 15); Q.d.length = 0; Q.sum = 0; Q.run = 0; }
document.addEventListener('visibilitychange', () => { settleQ(30); redraw(); });
function setTier(n) {
  n = Math.max(0, Math.min(TIERS.length - 1, n)); if (n === Q.tier) return;
  const old = tierNow(); Q.tier = n; const t = tierNow(); PR = capPR(); Q.steps.push(n); AMBIENT.setQuality(n); if (Q.steps.length > 40) Q.steps.shift();
  const sun = LIGHTS[0].sun; if (t.shadow !== old.shadow) { if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } if (t.shadow) sun.shadow.mapSize.set(t.shadow, t.shadow); sun.castShadow = !!t.shadow; shadowDirty = true; }
  if (S.phase === 'land') { if (World.isOpen) World.setQuality(); }
  else { renderer.setPixelRatio(PR); fit(); if (MG && t.coarse !== old.coarse) MG.restand(); }
  outline.dirty = ins.dirty = true; settleQ(15); redraw();
}
const stepTier = d => { Q.auto = Math.max(0, Math.min(TIERS.length - 1, Q.tier + d)); Q.known = true; saveQ(); Q.bad = Q.good = 0; setTier(Q.auto); };
function setQuality(mode) { Q.mode = mode; saveQ(); Q.bad = Q.good = 0; setTier(mode === 'high' ? 0 : mode === 'low' ? LOW_TIER : Q.auto); }
/* smaller glows cover fewer pixels */
function sizeHalos() { const k = Math.sqrt(tierNow().halo); for (const h of HALOS) { const s = h.userData.s = h.userData.s || h.scale.x; if (h.scale.x !== s * k) h.scale.set(s * k, s * k, 1); } }
/* called once per screen refresh, before anything is drawn */
function sampleQ(now) {
  const d = now - Q.at, drew = Q.drew; Q.at = now; Q.drew = false;
  if (document.hidden || d > 1000 || d <= 0) { settleQ(15); return; }
  if (!drew) {      // a refresh with nothing drawn shows how often this browser refreshes at all: 120, 60, or 30 a second when it saves power
    if (Q.run < 0) { Q.idle.push(d); if (Q.idle.length > 40) Q.idle.shift(); if (Q.idle.length >= 12) Q.base = Math.max(6, Math.min(42, middle(Q.idle))); }
    Q.run = Math.min(-1, Q.run < 0 ? Q.run - 1 : -1); return;
  }
  Q.run = Math.max(1, Q.run + 1); if (Q.run < 3) return;      // the first of a row still holds some of the rest before it
  if (Q.skip > 0) { Q.skip -= Math.max(1, Math.min(5, d / 16.7)); return; }
  Q.d.push(d); Q.sum += d; Q.clock += d; while (Q.sum > 1500 && Q.d.length > 8) Q.sum -= Q.d.shift();
  if (Q.sum < 700 || Q.d.length < 8) return;
  const m = Q.med = middle(Q.d); if (Q.mode !== 'auto') return;
  Q.bad = m > Math.max(28, Q.base * 1.5) ? Q.bad + d : 0; Q.good = m < Math.max(14, Q.base * 1.15) ? Q.good + d : 0;
  if (Q.bad > 2000 && Q.tier < TIERS.length - 1) {
    if (Q.upAt >= 0 && Q.clock - Q.upAt < 20000) { Q.need = Math.min(120000, Q.need * 3); if (Q.need > 80000) Q.top = Q.tier + 1; }      // the last climb was one too many: wait longer, and in the end stay
    Q.upAt = -1; stepTier(1);
  } else if (Q.good > Q.need && Q.tier > Q.top) { Q.upAt = Q.clock; stepTier(-1); }
}
/* the very first visit: about a dozen pictures of the finished model, each waited for */
function benchQ() {
  if (Q.known || Q.mode !== 'auto' || S.phase !== 'intro' || picture < 3) return;
  const b = Q.bench = Q.bench || { t: [], from: performance.now() }, gl = renderer.getContext(), t0 = performance.now();
  renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); b.t.push(performance.now() - t0);
  if (b.t.length < 14 && performance.now() - b.from < 500) { redraw(); return; }
  if (b.t.length < 3) { redraw(); return; }
  const m = Q.benchMs = middle(b.t.slice(Math.min(4, b.t.length - 2))); Q.known = true; Q.auto = Math.min(4, Q.tier + (m > 45 ? 3 : m > 28 ? 2 : m > 16 ? 1 : 0)); saveQ(); setTier(Q.auto);
}
/* the small tag that shows the numbers, for looking at on a real phone */
function perfTag(now) {
  if (!Q.perf || now - Q.tagAt < 300) return; Q.tagAt = now;
  const sky = AMBIENT.cost();
  const rest = now - lastDraw > 700, k = n => n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : Math.round(n / 1000) + 'k', n = Q.d.length;
  $('perfTxt').textContent = (rest ? '쉬는 중' : n > 3 ? Math.round(1000 / (Q.sum / n)) + ' fps' : '– fps') + ' · Q' + Q.tier + ' · △' + k(Q.tris + (sky ? sky.triangles : 0)) + ' · ' + (Q.calls + (sky ? sky.calls : 0));
}
const showPerf = () => { $('perf').hidden = !Q.perf; if (Q.perf) { Q.tagAt = 0; perfTag(performance.now()); dress($('perf')); } };
renderer.setPixelRatio(PR);
renderer.outputEncoding = THREE.sRGBEncoding;
/* ACES lifts and greys bright paint; this curve leaves colours alone and only rounds off the top, keeping the hue */
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\([^}]*}/, 'vec3 CustomToneMapping( vec3 color ) { color *= toneMappingExposure; float m = max( color.r, max( color.g, color.b ) ); if ( m > 0.7 ) color *= ( 0.7 + 0.3 * ( 1.0 - exp( ( 0.7 - m ) / 0.3 ) ) ) / m; return color; }');
renderer.toneMapping = THREE.CustomToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.setClearColor(0x000000, 0);

function lin(hex) { return new THREE.Color(hex).convertSRGBToLinear(); }
const LIGHTS = [];
function addLights(sc, shadows) {
  const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 0.8);          // cool fill from the sky
  const sun = new THREE.DirectionalLight(0xffffff, 1);                        // key
  sun.position.set(-85, 195, 115); sun.target.position.set(0, 58, 0); sun.target.updateMatrixWorld();
  if (shadows) {
    sun.castShadow = !!tierNow().shadow;
    sun.shadow.mapSize.set(tierNow().shadow || 1024, tierNow().shadow || 1024);
    const c = sun.shadow.camera;
    c.left = -92; c.right = 92; c.top = 92; c.bottom = -92; c.near = 90; c.far = 350;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.35; sun.shadow.radius = 2.5;
  }
  const rim = new THREE.DirectionalLight(0xffffff, 0.3);                      // warm back light
  rim.position.set(100, 70, -130);
  sc.add(hemi, sun, rim);
  LIGHTS.push({ hemi, sun, rim });
}
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 10, 2600);
addLights(scene, true);
const thumbScene = new THREE.Scene();
addLights(thumbScene, false);

const world = new THREE.Group();                      // voxel space, recentred on the origin

scene.add(world);
/* soft blob shadow under the island */
const pad = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 6, 64, 64, 64);
  gr.addColorStop(0, 'rgba(24,32,70,.46)'); gr.addColorStop(0.72, 'rgba(24,32,70,.24)'); gr.addColorStop(1, 'rgba(24,32,70,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(196, 180), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = -7.5;
  return m;
})();
scene.add(pad);

/* stone courses: thin joints plus a slight tint per block, fading out before they could shimmer */
const COURSES = `
  if (vGlow < -0.5 && abs(vON.y) < 0.75) {
    float cv = vOP.y / 1.9, cw = fwidth(cv), cr = floor(cv), cf = fract(cv);
    float joint = 1.0 - smoothstep(0.05, 0.07 + cw, min(cf, 1.0 - cf)), id = cr;
    if (vGlow > -1.5) {
      float cu = (abs(vON.x) > abs(vON.z) ? vOP.z : vOP.x) / 3.1 + 0.5 * mod(cr, 2.0), uw = fwidth(cu), uf = fract(cu);
      joint = max(joint, 1.0 - smoothstep(0.03, 0.045 + uw, min(uf, 1.0 - uf)));
      id += floor(cu) * 17.0;
    }
    float tone = fract(sin(id * 12.9898) * 43758.5453) - 0.5;
    diffuseColor.rgb *= (1.0 + 0.14 * tone) * (1.0 - 0.32 * joint * clamp(1.3 - 1.6 * cw, 0.0, 1.0));
  }`;
/* matte painted stone; the baked 'glow' weight turns windows and portals into emitters */
const glowU = { value: 1 }, palU = { value: new Float32Array(84) };       // up to 28 roles
const studio = { glow: { value: 0.2 }, pal: { value: new Float32Array(84) }, exposure: 1 };
/* the colour attribute holds (role, shade); the palette itself is a uniform */
const roleColour = (sh, pal) => { sh.uniforms.uPal = pal; sh.vertexShader = 'uniform vec3 uPal[28];\n' + sh.vertexShader.replace('#include <color_vertex>', 'vColor = uPal[int(color.x + 0.5)] * color.y;'); };
const ghostColour = sh => roleColour(sh, palU);
const solidMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0 });
/* the window through the stones: at = middle on the picture, radius (heights), depth; k = strength, -, picture size */
const CUT = { at: { value: new THREE.Vector4(0.5, 0.5, 0.2, 0) }, k: { value: new THREE.Vector4(0, 0, 1, 1) }, s: 0, last: null }, NO_CUT = { value: new THREE.Vector4(0, 0, 1, 1) };
const CUT_HEAD = 'uniform vec4 uCutAt, uCutK;\nfloat cutAway() { if (uCutK.x < 0.001 || gl_FragCoord.z > uCutAt.w) return 0.0; vec2 q = gl_FragCoord.xy / uCutK.zw - uCutAt.xy; q.x *= uCutK.z / uCutK.w; return uCutK.x * (1.0 - smoothstep(0.78, 1.0, length(q) / uCutAt.z)); }\n';
solidMat.extensions = { derivatives: true };                       // fwidth() on WebGL 1
solidMat.onBeforeCompile = sh => {
  sh.uniforms.uGlow = glowU; roleColour(sh, palU); sh.uniforms.uCutAt = CUT.at; sh.uniforms.uCutK = CUT.k;
  sh.vertexShader = 'attribute float glow;\nvarying float vGlow;\nvarying vec3 vOP, vON;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vGlow = glow; vOP = position; vON = normal;');
  sh.fragmentShader = 'uniform float uGlow;\nvarying float vGlow;\nvarying vec3 vOP, vON;\n' + CUT_HEAD + sh.fragmentShader.replace('void main() {', 'void main() {\n  { float ca = cutAway(); if (ca > 0.0 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) < ca) discard; }').replace('#include <color_fragment>', '#include <color_fragment>\n' + COURSES).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * max(vGlow, 0.0) * uGlow;');
  AMBIENT.stone(sh);
};
const haloTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.42)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
})();
const HALOS = [], LAMPS = [];
const solidGroup = new THREE.Group(), ghostGroup = new THREE.Group();
world.add(solidGroup, ghostGroup);

/* pieces cut from several blocks at once keep each block's own coordinates for the joints */
const variant = (baked, alone) => {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0 });
  m.extensions = { derivatives: true };
  m.onBeforeCompile = baked ? sh => { solidMat.onBeforeCompile(sh); sh.vertexShader = 'attribute vec3 op, on;\n' + sh.vertexShader.replace('vOP = position; vON = normal;', 'vOP = op; vON = on;'); } : sh => solidMat.onBeforeCompile(sh);
  if (alone) { const f = m.onBeforeCompile; m.onBeforeCompile = sh => { f(sh); sh.uniforms.uPal = studio.pal; sh.uniforms.uGlow = studio.glow; sh.uniforms.uAmb = AMBIENT.still; sh.uniforms.uCutK = NO_CUT; }; }      // same program, daylight colours at any hour
  m.customProgramCacheKey = () => baked ? 'stone-baked' : 'stone';
  return m;
};
const bakedMat = variant(true), instMat = [variant(false), variant(true)];
const instGroup = new THREE.Group(); world.add(instGroup);
let loaded = '', STAGE_TOP = [];
const loadKey = (level, order) => LM.id + '.' + level + '.' + order;
/* cut the model for a difficulty and an order; repeats of one shape are drawn as instances once they have landed */
function loadModel(level, order) {
  if (loaded === loadKey(level, order)) return;
  loaded = loadKey(level, order);
  anims.length = 0;
  for (const g of [solidGroup, ghostGroup, instGroup]) while (g.children.length) g.remove(g.children[0]);
  const gone = new Set();
  if (MG) unloadMaster();
  ghosts = [];
  for (const p of PIECES) { gone.add(p.geo); p.ghost.material.dispose(); if (p.im) { p.im.dispose(); p.im = null; } }
  thumbs = {}; soloInfo.clear(); ins.p = null;
  gone.forEach(g => g.dispose());
  for (const h of HALOS) h.material.dispose();
  for (const l of LAMPS) scene.remove(l.light);
  HALOS.length = LAMPS.length = 0;
  if (level === MASTER_LVL) { loadMaster(); clearOcc(); return; }
  STAGES = LM.ORDERS[order].stages;
  PIECES = LM.build(level, order);
  BY_STAGE = STAGES.map((s, i) => PIECES.filter(p => p.stage === i));
  let top = 0; STAGE_TOP = BY_STAGE.map(ps => { for (const p of ps) if (p.top > top) top = p.top; return top; });
  makeMeshes(order === 1, level); sizeOcc();
}
function makeMeshes(trades, level) {
  const uses = new Map();
  for (const p of PIECES) uses.set(p.geo, (uses.get(p.geo) || 0) + 1);
  const ims = new Map();
  for (const [geo, n] of uses) if (n > 1) {
    const im = new THREE.InstancedMesh(geo, instMat[geo.attributes.op ? 1 : 0], n);
    im.count = 0; im.visible = false; im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
    instGroup.add(im); ims.set(geo, im);
  }
  for (const p of PIECES) {
    p.im = ims.get(p.geo) || null;
    const mesh = new THREE.Mesh(p.geo, p.baked ? bakedMat : solidMat);
    mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
    mesh.position.set(p.ox, p.oy, p.oz); mesh.rotation.y = p.ry; mesh.updateMatrix();
    p.c = p.geo.boundingSphere.center.clone().applyMatrix4(mesh.matrix);
    p.r = p.geo.boundingSphere.radius;
    for (const h of p.halos) {                          // fake bloom: additive glow quads
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      sp.position.set(h.x, h.y, h.z); sp.scale.set(h.s, h.s, 1); sp.userData.o = h.o; sp.layers.set(1);
      mesh.add(sp); HALOS.push(sp);
    }
    if (p.lamp) {                                       // warm light spilling out of a portal
      const light = new THREE.PointLight(0xffffff, 0, 42, 1.6);
      light.position.set(p.lamp.x, p.lamp.y, p.lamp.z);
      scene.add(light); LAMPS.push({ light, piece: p });
    }
    p.mesh = mesh;
    const ghost = new THREE.Mesh(p.geo, level === 2 ? new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.34 }) : new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.34 }));
    if (level !== 2) ghost.material.onBeforeCompile = ghostColour;
    ghost.material.polygonOffset = true; ghost.material.polygonOffsetFactor = -1; ghost.material.polygonOffsetUnits = -2;      // where a slot touches stone, the slot wins
    ghost.position.copy(mesh.position); ghost.rotation.y = p.ry;
    ghost.frustumCulled = false;
    ghost.userData.piece = p;
    p.ghost = ghost;
  }
}

/* confetti: loose voxels thrown up when the basilica is finished */
const CONF_N = 140;
const confMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, 2.6, 2.6), new THREE.MeshStandardMaterial({ roughness: 0.5 }), CONF_N);
confMesh.visible = false; confMesh.frustumCulled = false;
for (let i = 0; i < CONF_N; i++) confMesh.setColorAt(i, new THREE.Color(0xffffff));
scene.add(confMesh);
const conf = [];
let confLife = 0;

/* =========================================================
   3. Game state
   ========================================================= */
const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const S = { phase: 'intro', pal: 0, placed: [], miss: 0, combo: 0, maxCombo: 0, score: 0, hints: 3, elapsed: 0, muted: false, lvl: 0, ord: 1 };      // ord 1 = 시공 순서, the only order in play
const bestKey = () => LM !== SAGRADA ? LM.id + '.best.l' + S.lvl + '.o' + S.ord : 'sagradafamilia.best.l' + S.lvl + '.o' + S.ord;
let placedSet = new Set();
let stage = 0;
let sel = null;                       // selected piece key
let ghosts = [];                      // ghost meshes of the open slots in this stage
const anims = [];
let lastInput = 0;
let thumbs = {};

function fmt(t) { const s = Math.floor(t); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

function applyPalette() { redraw();
  const seen = new Set(), day = look().PALETTES[0];
  for (const piece of MG ? [] : PIECES) {
    if (seen.has(piece.geo)) continue;
    seen.add(piece.geo);
    const col = piece.geo.attributes.color, a = col.array, r = piece.role, s = piece.shade;
    for (let i = 0, j = 0; i < r.length; i++, j += 3) { a[j] = r[i]; a[j + 1] = s[i] < 1 ? Math.pow(s[i], 1.35) : s[i]; }      // creases a step deeper than modelled
    col.needsUpdate = true;
  }
  /* single pieces are always seen in the same studio daylight, whatever the hour */
  look().ROLE_KEYS.forEach((k, i) => lin(day[k]).toArray(studio.pal.value, i * 3));
  const L = LIGHTS[1];
  L.hemi.color.copy(lin(day.sky)); L.hemi.groundColor.copy(lin(day.ground)); L.sun.color.copy(lin(day.sun)); L.rim.color.copy(lin(day.rim));
  L.hemi.intensity = 0.62; L.sun.intensity = 1.2; L.rim.intensity = 0.45;
  thumbs = {};
  applySky(0, true);
}

const DROP = 28;
let shadowDirty = true;                 // the shadow map is redrawn only when something moved
function addSolid(p, animate) {
  if (MG) { MG.act(p, animate); return; }
  p.mesh.position.set(p.ox, p.oy, p.oz);
  p.mesh.updateMatrix(); occlude(p); shadowDirty = true;
  if (animate && !reduceMotion || !p.im) solidGroup.add(p.mesh); else settle(p);
  if (animate && !reduceMotion) { p.mesh.position.y = p.oy + DROP; anims.push({ m: p.mesh, y: p.oy, t: 0, p }); }
}
/* a landed repeat joins its instanced mesh */
function settle(p) {
  if (!p.im) return;
  solidGroup.remove(p.mesh); p.mesh.updateMatrix(); p.mesh.matrixWorld.copy(p.mesh.matrix);
  p.im.setMatrixAt(p.im.count++, p.mesh.matrix); p.im.instanceMatrix.needsUpdate = true; p.im.visible = true;
}
function clearSolids() {
  for (const im of instGroup.children) { im.count = 0; im.visible = false; }
  shadowDirty = true; clearOcc();
  anims.length = 0;
  while (solidGroup.children.length) solidGroup.remove(solidGroup.children[0]);
}
function clearGhosts() {
  if (MG) for (const g of ghosts) g.material.dispose();
  while (ghostGroup.children.length) ghostGroup.remove(ghostGroup.children[0]);
  ghosts = []; buildOutline();
}
function showWhole() {
  if (MG) { loadModel(0, S.ord); applyPalette(); }      // the intro shows the plain model
  clearSolids(); clearGhosts();
  for (const p of PIECES) addSolid(p, false);
}
function buildGhosts() { redraw(); settleQ(15);
  clearGhosts();
  if (MG) { masterGhosts(); buildOutline(); return; }
  for (const p of BY_STAGE[stage]) {
    if (placedSet.has(p.id)) continue;
    p.ghost.position.y = p.oy;
    p.ghost.material.color.setRGB(1, 1, 1);
    ghostGroup.add(p.ghost);
    ghosts.push(p.ghost);
  }
  buildOutline();
}

/* ---------- cut-paper kit: every panel, plaque, button and glyph is drawn here as flat layered paths ----------
   An element asks for a shape with data-k (shape), data-c (hue) and data-s (seed). It is drawn at the element's
   real size, so corners never stretch, and the same seed always gives the same cut. */
const TONE = {            /* rim, lower lip, fill, top band */
  terra:  ['#8a3417', '#a84322', '#c8562e', '#df7a4c'],
  rust:   ['#6f2a12', '#943a1b', '#b24a24', '#d8754a'],
  red:    ['#86231a', '#a33126', '#c23d2f', '#e0654f'],
  teal:   ['#0e4f58', '#13616b', '#197681', '#38b3bd'],
  sky:    ['#14616f', '#1f8794', '#2fb5c0', '#7ad6d8'],
  olive:  ['#3f5009', '#4e620c', '#5e7410', '#94ae30'],
  orange: ['#8a4506', '#b05a08', '#d67410', '#ffae45'],
  yellow: ['#a96c0d', '#d3951c', '#f6c33b', '#ffe384'],
  cream:  ['#c99468', '#e8c3a0', '#f7dcc0', '#fff0df'],
  paper:  ['#c08a5c', '#dcb08a', '#fbe6cf', '#fff6ea'],
  brown:  ['#2f1715', '#40221f', '#55312f', '#7a4b43'],
  indigo: ['#20264f', '#2c3569', '#3f4b8c', '#6877bd'],
  slate:  ['#4d565e', '#66717a', '#8c98a1', '#bcc7cd']
};
let kitId = 0;
const n1 = v => Math.round(v * 10) / 10;
const rng = s => { s = (s * 48271 + 1882) % 2147483647; const f = () => (s = (s * 16807) % 2147483647) / 2147483647; f(); f(); return f; };
/* scissors: closed path through [x, y, radius] corners, long edges broken into slightly off-true facets */
function cut(pts, j, seed) {
  const r = rng(seed), n = pts.length, w = a => (r() - 0.5) * 2 * a;
  const P = pts.map(p => [p[0] + w(j), p[1] + w(j), p[2] || 0]);
  let d = '';
  for (let i = 0; i < n; i++) {
    const o = P[(i + n - 1) % n], a = P[i], b = P[(i + 1) % n];
    const la = Math.hypot(o[0] - a[0], o[1] - a[1]) || 1, lb = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const ta = Math.min(a[2], la / 2), tb = Math.min(a[2], lb / 2), te = Math.min(b[2], lb / 2);
    const p = [a[0] + (o[0] - a[0]) / la * ta, a[1] + (o[1] - a[1]) / la * ta], q = [a[0] + (b[0] - a[0]) / lb * tb, a[1] + (b[1] - a[1]) / lb * tb];
    d += (i ? 'L' : 'M') + n1(p[0]) + ' ' + n1(p[1]);
    if (a[2]) d += 'C' + [p[0] + (a[0] - p[0]) * 0.56, p[1] + (a[1] - p[1]) * 0.56, q[0] + (a[0] - q[0]) * 0.56, q[1] + (a[1] - q[1]) * 0.56, q[0], q[1]].map(n1).join(' ');
    const ux = (b[0] - a[0]) / lb, uy = (b[1] - a[1]) / lb, run = lb - tb - te, m = Math.min(7, Math.floor(run / 48));
    for (let k = 1; k <= m; k++) { const t = run * (k + w(0.25)) / (m + 1), h = w(j); d += 'L' + n1(q[0] + ux * t - uy * h) + ' ' + n1(q[1] + uy * t + ux * h); }
  }
  return d + 'Z';
}
function inset(pts, d) {
  const n = pts.length, nor = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  return pts.map((p, i) => {
    const o = pts[(i + n - 1) % n], q = pts[(i + 1) % n], a = nor(o, p), b = nor(p, q), k = d / Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1]);
    const convex = a[0] * b[1] - a[1] * b[0] > 0;
    return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k, p[2] ? Math.max(1, p[2] + (convex ? -d : d) * 0.8) : 0];
  });
}
/* a bite out of edge e at t (0..1) */
function nick(pts, list) {
  const out = [];
  pts.forEach((p, i) => {
    out.push(p);
    const q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    list.filter(k => k[0] === i).sort((a, b) => a[1] - b[1]).forEach(k => {
      const c = l * k[1], s = k[2], at = (t, h) => [p[0] + u[0] * t - u[1] * h, p[1] + u[1] * t + u[0] * h, 1.5];
      out.push(at(c - s, 0), at(c - s * 0.2, s * 0.62), at(c + s * 0.5, s * 0.5), at(c + s * 1.1, 0));
    });
  });
  return out;
}
const box = (x, y, w, h, r) => { const R = [].concat(r); return [[x, y, R[0]], [x + w, y, R[1 % R.length]], [x + w, y + h, R[2 % R.length]], [x, y + h, R[3 % R.length]]]; };
const path = (d, f, x) => '<path d="' + d + '" fill="' + f + '"' + (x || '') + '/>';
const shift = (x, y) => ' transform="translate(' + x + ' ' + y + ')"';
/* one solid: dropped lip, rim, fill, light band along the top (with a scissor gap), darker band along the bottom */
function solid(pts, c, o) {
  o = Object.assign({ s: 1, j: 0.9, rim: 2.5, hi: 3.5, lo: 3.5, dep: 0 }, o);
  const T = TONE[c], out = cut(o.nicks ? nick(pts, o.nicks) : pts, o.j, o.s), ip = inset(pts, o.rim), inn = cut(ip, o.j * 0.6, o.s + 5), a = 'k' + (++kitId), b = a + 'b';
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), w = x1 - x0;
  let s = '';
  if (o.dep) s += '<g class="dep">' + path(out, T[0], shift(0, o.dep)) + '</g>';
  s += path(out, o.rimC || T[o.dep ? 1 : 0]);
  s += '<clipPath id="' + a + '"><path d="' + inn + '"/></clipPath><clipPath id="' + b + '"><path d="' + inn + '"' + shift(0, -o.lo) + '/></clipPath>';
  s += '<g clip-path="url(#' + a + ')">' + path(inn, o.loC || T[1]) + '<g clip-path="url(#' + b + ')">' + path(inn, T[3]) + path(inn, T[2], shift(0, o.hi));
  if (o.gap !== 0) { const g = x0 + w * (o.gap || 0.8), q = Math.min(9, w * 0.05), y = y0 + o.rim; s += path('M' + [g, y - 2] + 'l' + q + ' 0l-4 ' + (o.hi + 6) + 'l-' + q + ' 0Z', T[2]) + path('M' + [g + q * 2, y - 2] + 'l3 0l-4 ' + (o.hi + 6) + 'l-3 0Z', T[2]); }
  s += '</g></g>';
  if (o.line) s += path(cut(inset(pts, o.line), 0.5, o.s + 9), 'none', ' stroke="' + T[3] + '" stroke-width="1.6" stroke-linejoin="round" opacity=".85"');
  if (o.specks) { const X = x1 - o.specks - 2, Y = y0 + o.rim + 6.5; s += '<g fill="#fff4e4"><ellipse cx="' + n1(X) + '" cy="' + n1(Y + 1) + '" rx="4.200" ry="2.500" transform="rotate(38 ' + n1(X) + ' ' + n1(Y + 1) + ')"/><ellipse cx="' + n1(X - 8.5) + '" cy="' + n1(Y - 1.6) + '" rx="2.300" ry="1.600"/><ellipse cx="' + n1(X + 3.4) + '" cy="' + n1(Y + 8) + '" rx="1.500" ry="2"/></g>'; }
  return s;
}
const disc = (cx, cy, r) => Array.from({ length: 9 }, (_, i) => { const a = i / 9 * Math.PI * 2 - 1.4; return [cx + Math.cos(a) * r * 1.05, cy + Math.sin(a) * r * 1.05, r * 0.5]; });
/* swallow-tailed strip hanging or sticking out: from (x,y) along +x or +y */
const tail = (x, y, len, th, c, s, down) => {
  const v = down ? [[x, y], [x + th, y], [x + th, y + len, 1], [x + th / 2, y + len - th * 0.42, 1], [x, y + len, 1]] : [[x, y], [x + len, y, 1], [x + len - th * 0.42, y + th / 2, 1], [x + len, y + th, 1], [x, y + th]];
  return solid(v, c, { s, j: 0.6, rim: 1.8, hi: down ? 0 : 2.5, lo: down ? 0 : 2.5, gap: 0 }) + (down ? path('M' + (x + 3) + ' ' + y + 'h3l-.6 ' + (len - th * 0.5) + 'l-2-1Z', TONE[c][3]) : '');
};
const dent = (x, y, k, c) => '<g transform="translate(' + n1(x) + ' ' + n1(y) + ') scale(' + k + ')">' + path('M0 1L7 0L9 3L5 5.500L1 4.500Z', TONE[c][1]) + path('M1 4.500L5 5.500L9 3L9.500 5L5.500 7.500L1 6.500Z', TONE[c][3]) + '</g>';
const SHAPE = {
  slab: (w, h, c, s) => solid(box(0, 0, w, h, [16, 11, 19, 13]), c || 'terra', { s, j: 1.6, rim: 5.5, hi: 5, lo: 6, dep: 5, gap: 0.88, nicks: [[1, 0.36, 6], [3, 0.3, 5], [2, 0.7, 5]] }) +
    dent(w - 15, h * 0.62, 0.8, 'terra') + dent(9, h * 0.44, 0.7, 'terra') + dent(w * 0.72, h - 14, 0.85, 'terra'),
  /* sheet with its lower right corner curling up */
  paper: (w, h, c, s) => {
    const q = 34, p = [[0, 2, 5], [w, 0, 9], [w - 1, h - q, 3], [w - q, h, 3], [2, h - 2, 7]], T = TONE.cream;
    const curl = 'M' + [w - 0.5, h - q - 1] + 'C' + [w - q * 0.3, h - q * 0.92, w - q * 0.62, h - q * 1.02, w - q * 1.08, h - q * 1.12] + 'C' + [w - q * 0.86, h - q * 0.74, w - q * 0.98, h - q * 0.36, w - q - 1, h + 0.5] + 'Z';
    return path(cut(p, 1, s), '#97391a', shift(3, 5)) + solid(p, 'cream', { s, j: 1, rim: 1.8, hi: 5, lo: 3, gap: 0.6, nicks: [[4, 0.7, 4]] }) +
      path(curl, T[1], shift(-5, -3)) + path(curl, '#fff3e4') + path('M' + [w - 0.5, h - q - 1] + 'L' + [w - q - 1, h + 0.5] + 'C' + [w - q * 0.86, h - q * 0.2, w - q * 0.5, h - q * 0.62, w - 0.5, h - q - 1] + 'Z', T[1]);
  },
  /* open book: marker tabs out of the side, ribbon out of the bottom */
  book: (w, h, c, s) => {
    const m = w / 2, T = TONE.cream, L = k => [[9 - k, 11 + k, 7], [m, 16 + k, 1], [m, h - 9 + k, 1], [9 - k, h - 15 + k, 9]], R = k => [[m, 16 + k, 1], [w - 9 + k, 10 + k, 9], [w - 9 + k, h - 16 + k, 6], [m, h - 9 + k, 1]];
    return tail(w - 8, 30, 25, 21, 'sky', 3) + tail(w - 8, 59, 20, 21, 'orange', 4) + tail(w - 8, 88, 24, 21, 'olive', 6) + tail(m + 12, h - 6, 34, 17, 'red', 8, true) +
      solid(box(0, 0, w, h, [13, 16, 12, 15]), 'terra', { s, j: 1.4, rim: 4, hi: 3, lo: 4, dep: 4, gap: 0, nicks: [[2, 0.76, 5], [0, 0.12, 4]] }) +
      path(cut(L(4), 0.6, s), T[0]) + path(cut(R(4), 0.6, s + 1), T[0]) + path(cut(L(2), 0.6, s), T[1]) + path(cut(R(2), 0.6, s + 1), T[1]) +
      path(cut(L(0), 0.9, s + 2), T[2]) + path(cut(R(0), 0.9, s + 3), '#fae3cb') +
      path('M' + [m, 16] + 'L' + [m - 17, 15] + 'C' + [m - 9, h * 0.3, m - 10, h * 0.7, m - 15, h - 11] + 'L' + [m, h - 9] + 'Z', T[1]) + path('M' + [m, 16] + 'L' + [m + 7, 15.5] + 'C' + [m + 4, h * 0.3, m + 5, h * 0.7, m + 8, h - 9.5] + 'L' + [m, h - 9] + 'Z', '#efcfae') +
      path('M' + [m - 1, 16] + 'h2V' + (h - 9) + 'h-2Z', T[0]);
  },
  /* title plaque with stepped bracket ends */
  title: (w, h, c, s) => { const e = 13; return solid([[e, 0, 5], [w - e, 1, 4], [w - e + 1, h * 0.2, 3], [w, h * 0.29, 5], [w - 5, h * 0.5, 3], [w, h * 0.71, 5], [w - e, h * 0.8, 3], [w - e, h, 6], [e + 1, h - 1, 4], [e, h * 0.8, 3], [0, h * 0.71, 5], [5, h * 0.5, 3], [0, h * 0.29, 5], [e, h * 0.2, 3]], c, { s, j: 0.9, rim: 3, hi: 4, lo: 4, dep: 5, line: 7.5, gap: 0.86 }); },
  /* HUD plaque: left end tucks under the round token, right end is notched */
  stage: (w, h, c, s) => solid([[0, 3, 4], [w - 3, 1, 6], [w - 11, h * 0.5, 3], [w - 1, h - 2, 6], [0, h - 3, 4]], c, { s, rim: 2.2, hi: 3, lo: 3, dep: 3, gap: 0.7 }),
  tag: (w, h, c, s) => solid([[7, 0, 4], [w, 1, 3], [w - 7, h, 5], [0, h - 1, 3]], c, { s, j: 0.8, rim: 2, hi: 2.6, lo: 2.6, gap: 0.78 }),
  flag: (w, h, c, s) => solid([[8, 0, 4], [w, 0, 2], [w - 13, h * 0.5, 2], [w - 3, h, 2], [0, h - 1, 4]], c, { s, rim: 2.4, hi: 3, lo: 3, dep: 3, gap: 0.7 }),
  pill: (w, h, c, s) => solid(box(0, 0, w, h, [h * 0.5, h * 0.44, h * 0.5, h * 0.46]), c, { s, j: 0.9, rim: 3, hi: 4, lo: 4.5, dep: 5, gap: 0.76 }),
  capsule: (w, h, c, s) => solid(box(0, 0, w, h, h * 0.5), c, { s, j: 0.6, rim: 3, hi: 0, lo: 0, gap: 0, rimC: '#e5850f' }),
  bar: (w, h, c, s) => path(cut(box(0, 0, w, h, h / 2), 0.7, s), TONE.cream[0], shift(0, 2)) + path(cut(box(0, 0, w, h, h / 2), 0.7, s), TONE.cream[3]) + path(cut(box(3.5, 3.5, w - 7, h - 7, h / 2 - 3.5), 0.4, s + 1), TONE.brown[0]) + path(cut(box(3.5, 5.5, w - 7, h - 9, h / 2 - 4), 0.4, s + 1), TONE.brown[2]),
  jelly: (w, h, c, s) => solid(box(0, 0, w, h, [15, 12, 16, 13]), c, { s, j: 1.1, rim: 2.6, hi: 3.5, lo: 4.5, dep: 4.5, specks: 11, gap: 0 }),
  chip: (w, h, c, s) => solid(box(0, 0, w, h, [13, 11, 14, 12]), c, { s, j: 1, rim: 2.4, hi: 3, lo: 4, dep: 4.5, gap: 0 }),
  token: (w, h, c, s) => solid(disc(w / 2, h / 2, w / 2), c, { s, j: 0.7, rim: Math.max(1.8, w * 0.07), hi: w * 0.06, lo: w * 0.07, dep: w > 34 ? 3 : 0, gap: 0 }),
  /* note: a small skewed scrap with a taped tab */
  note: (w, h, c, s) => path(cut([[3, 0, 4], [w, 3, 7], [w - 4, h, 4], [0, h - 2, 6]], 1, s), '#a8714a', shift(2, 4)) + solid([[3, 0, 4], [w, 3, 7], [w - 4, h, 4], [0, h - 2, 6]], 'cream', { s, j: 1, rim: 1.8, hi: 3, lo: 3, gap: 0.6 }),
  /* ring-bound pad with ruled bars */
  pad: (w, h, c, s) => {
    let o = path(cut(box(0, 0, w, h, [4, 5, 6, 4]), 0.8, s), '#97391a', shift(1.5, 3.5)) + solid(box(0, 0, w, h, [4, 5, 6, 4]), 'cream', { s, j: 0.8, rim: 1.6, hi: 0, lo: 2.5, gap: 0 });
    const n = Math.max(3, Math.round(w / 19));
    for (let i = 0; i < n; i++) { const x = (i + 0.5) * w / n; o += '<ellipse cx="' + n1(x) + '" cy="6.500" rx="2.800" ry="2.600" fill="#8d5f45"/>' + path(cut(box(x - 2.1, -6, 4.2, 12.5, 2.1), 0.3, s + i), TONE.slate[1]) + path('M' + [n1(x - 0.9), -4.5] + 'h1.6v8h-1.600Z', TONE.slate[3]); }
    return o;
  },
  slot: (w, h, c, s) => {
    const p = box(0, 0, w, h, [[7, 11, 6, 9], [10, 6, 9, 5], [6, 8, 11, 7]][s % 3]);
    return path(cut(p, 1.2, s), '#8a3417', shift(0, 4)) + '<g class="sel">' + solid([[-15, h * 0.5 - 11, 1], [6, h * 0.5 - 12, 0], [6, h * 0.5 + 12, 0], [-15, h * 0.5 + 11, 1], [-8, h * 0.5, 1]], 'sky', { s: 5, j: 0.6, rim: 1.8, hi: 2.5, lo: 2.5, gap: 0 }) + path(cut(inset(p, -4.5), 1.2, s + 2), TONE.sky[0], shift(0, 3)) + path(cut(inset(p, -4.5), 1.2, s + 2), TONE.sky[2]) + '</g>' +
      solid(p, 'cream', { s, j: 1.2, rim: 1.8, hi: 3.5, lo: 4, gap: 0.3 });
  },
  /* dark inset that pale stone stands out against */
  well: (w, h, c, s) => { const p = box(0, 0, w, h, [8, 6, 9, 7]); return path(cut(p, 0.8, s), '#0a3a42') + path(cut(box(2, 4.5, w - 4, h - 6.5, [7, 5, 8, 6]), 0.7, s + 3), '#1a6470') + path(cut([[2, h * 0.64, 0], [w - 2, h * 0.61, 0], [w - 2, h - 2, 6], [2, h - 2, 7]], 0.7, s + 4), '#145560'); },
  /* a rack card: the paper slot with the inset let into it */
  card: (w, h, c, s) => SHAPE.slot(w, h, c, s) + '<g transform="translate(6 6)">' + SHAPE.well(w - 12, h - 13, c, s) + '</g>',
  /* the rack itself runs off the screen, so only its inner edge shows */
  rack: (w, h, c, s) => {
    const side = h > w, p = side ? [[0, -14, 0], [w + 14, -14, 0], [w + 14, h + 14, 0], [2, h + 14, 0]] : [[-14, 1, 0], [w + 14, 0, 0], [w + 14, h + 14, 0], [-14, h + 14, 0]];
    const band = q => path(cut(inset(p, q[0]), q[2], s), q[1]), N = side ? [[3, 0.3, 8], [3, 0.72, 7]] : [[0, 0.2, 8], [0, 0.66, 7]];
    return path(cut(nick(p, N), 1.6, s), TONE.terra[0]) + band([6, TONE.terra[3], 1.2]) + band([10, TONE.terra[2], 1]) + (side ? dent(w - 14, h * 0.82, 0.8, 'terra') + dent(15, h * 0.52, 0.7, 'terra') + dent(20, h - 22, 0.9, 'terra') : dent(w * 0.8, h - 16, 0.9, 'terra') + dent(w * 0.45, 17, 0.7, 'terra'));
  },
  /* banner ribbon with folded swallow tails */
  ribbon: (w, h, c, s) => {
    const T = TONE[c], y = 9, side = f => { const X = v => f > 0 ? w - v : v, v = [[X(26), y, 0], [X(-30), y + 1, 1], [X(-17), y + h / 2, 1], [X(-30), y + h - 1, 1], [X(26), y + h, 0]]; if (f < 0) v.reverse(); return solid(v, c, { s: s + f + 2, j: 0.8, rim: 2.4, hi: 0, lo: 3, gap: 0, loC: T[0] }) + path('M' + X(2) + ' ' + (h - 1) + 'L' + X(26) + ' ' + (h - 1) + 'L' + X(26) + ' ' + (h + y) + 'Z', T[0]); };
    return '<g style="filter:brightness(.86)">' + side(-1) + side(1) + '</g>' + solid(box(0, 0, w, h, 3), c, { s, j: 1, rim: 2.6, hi: 4, lo: 4, line: 8, gap: 0.84 });
  }
};
function dress(el) {
  const w = el.offsetWidth, h = el.offsetHeight, k = el.dataset.k, c = el.dataset.c || 'cream', key = [w, h, k, c].join();
  if (!w || !h) return;
  const old = el.querySelector(':scope > .k');
  if (old) { if (el.kitKey === key) return; old.remove(); }
  el.kitKey = key;
  el.style.setProperty('--sh', c === 'paper' ? 'transparent' : TONE[c][0]);
  el.insertAdjacentHTML('afterbegin', '<svg class="k" width="' + w + '" height="' + h + '" aria-hidden="true">' + SHAPE[k](w, h, c, +el.dataset.s || 1) + '</svg>');
}
const kitRO = window.ResizeObserver ? new ResizeObserver(es => es.forEach(e => dress(e.target))) : null;
function dressIn(root) { root.querySelectorAll('[data-k]').forEach(el => { dress(el); if (kitRO) kitRO.observe(el, { box: 'border-box' }); }); }

/* ---------- glyphs: 28px grid, chunky and a little wobbly, cream over a darker offset copy ---------- */
const st = (d, w) => '<path d="' + d + '" fill="none" stroke="currentColor" stroke-width="' + (w || 4.6) + '" stroke-linecap="round" stroke-linejoin="round"/>';
const fl = d => '<path d="' + d + '" fill="currentColor" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/>';
const GLYPH = {
  play: fl('M8.500 5.200C8.400 4 9.500 3.700 10.400 4.300L22.500 12.400C23.600 13.200 23.500 14.700 22.400 15.400L10.700 23.300C9.600 24 8.400 23.500 8.400 22.200Z'),
  again: st('M21.800 10.200A8.700 8.700 0 1 0 22.600 16.200') + fl('M23.600 3.900L23.200 12L15.800 10.300Z'),
  x: st('M7.300 7.800L20.900 20.500M20.400 7.200L7.800 20.900', 5.4),
  check: st('M5.800 14.900L11.500 20.600L22.500 7.900', 5.4),
  ask: st('M9 10.300C9.200 6.600 11.700 5 14.300 5.100C17.300 5.200 19.300 7.100 19.100 9.700C18.900 12.700 14.600 12.900 14.300 16.500', 4.8) + '<circle cx="14.200" cy="22.900" r="2.800" fill="currentColor"/>',
  glass: fl('M6.800 4.400L21.400 4.100L21.100 7.100C20.900 10.400 18.300 12.100 16.300 14C18.400 15.900 20.900 17.500 21.200 20.800L21.500 24L6.600 24.200L6.900 21C7.200 17.600 9.700 16 11.700 14.100C9.600 12.100 7.200 10.500 7 7.200Z') + '<path d="M10.200 8.600H18L14.100 12.300ZM14.100 16.600L18.200 21.200H10Z" fill="var(--sh)"/>',
  bulb: fl('M14.100 3.400C18.900 3.300 21.700 6.700 21.500 10.500C21.300 13.800 18.700 15 18.200 18.200L10.200 18.300C9.700 15.200 6.800 13.900 6.700 10.400C6.600 6.500 9.500 3.500 14.100 3.400Z') + st('M11 22.200L17.300 22', 2.6) + st('M12.600 25.400L15.800 25.300', 2.4) + '<path d="M10.300 10.700C10.300 8.500 11.600 7.200 13.700 7" fill="none" stroke="var(--sh)" stroke-width="1.900" stroke-linecap="round"/>',
  sound: fl('M4.300 10.800L8.400 10.600L14.200 5.400L14.400 22.700L8.300 17.700L4.200 17.600Z') + st('M18.400 10.600C20 12.500 20.100 15.500 18.500 17.600', 2.8) + st('M21.900 7.200C25.200 10.900 25.300 17 22 21', 2.8),
  mute: fl('M4.300 10.800L8.400 10.600L14.200 5.400L14.400 22.700L8.300 17.700L4.200 17.600Z') + st('M18.900 11L25 17.300M24.800 10.900L18.800 17.400', 3.2),
  coin: '<path fill="currentColor" fill-rule="evenodd" d="M14.200 2.400C21 2.200 25.700 7.300 25.600 14C25.500 20.800 20.700 25.700 13.900 25.600C7.200 25.500 2.400 20.600 2.500 13.900C2.600 7.300 7.500 2.600 14.200 2.400ZM14.100 7.200L12.200 11.500L7.600 12L11.100 15.100L10 19.800L14.200 17.300L18.300 19.700L17.200 15L20.600 11.900L16 11.500Z"/>',
  bolt: fl('M16.600 2.900L6.500 15.300L12.600 15.600L10.500 25L21.700 11.900L15.300 11.700Z'),
  cup: fl('M8.300 4.300L19.900 4.100C20.200 9.900 18.500 14.700 14.200 15C9.800 14.800 8.100 10 8.300 4.300Z') + st('M7.800 6.700C2.900 6.200 4.300 12.200 9.300 12.300M20.400 6.600C25.300 6.200 23.700 12.300 18.900 12.200', 2.4) + st('M14.100 15V20.500', 3.6) + fl('M9.300 21.700L19 21.500L19.700 24.200L8.700 24.300Z'),
  helmet: fl('M4.700 19.600C4.300 11.800 8 6.900 11.300 6L11.200 4.300L16.900 4.200L17 5.900C20.600 7 23.900 11.700 23.500 19.500Z') + st('M3.200 21.600L25 21.400', 3.4) + '<path d="M11.300 6.500L11.600 13.400M16.900 6.400L16.600 13.300" fill="none" stroke="var(--sh)" stroke-width="1.700" stroke-linecap="round"/>',
  pause: st('M9.700 6.800L9.500 21.300M18.400 6.700L18.600 21.200', 5.8),
  hammer: fl('M5 6.600L17.500 3.900L22.800 8.600L21.600 11L17 9.800L17.300 12.600L7 14.500Z') + st('M12.600 13.500L15.300 24', 4),
  piece: fl('M4.700 11.300L9.700 11.100V7.500L15.200 7.300L15.300 11L18.600 10.900V7.300L23.300 7.200L23.500 22.500L4.900 22.800Z'),
  home: fl('M14 3.800L25 13.200L22.300 13.700L22 24.100L6.100 24.300L5.900 13.800L3.100 13.500Z') + '<path d="M11.400 24V17.300C11.500 14.300 16.600 14.200 16.700 17.200V24Z" fill="var(--sh)"/>',
  turn: fl('M4.500 10.700L14 10.500V4.600L24.500 14L14.200 23.300L14 17.600L4.600 17.500Z'),
  down: st('M7 10.500L14 17.800L21 10.500', 4.200),
  book: fl('M13.1 8.300C10.700 6.200 7.300 5.500 3.500 5.800V20.700C7.300 20.400 10.700 21.100 13.100 23.200Z') + fl('M15 8.300C17.400 6.200 20.800 5.500 24.600 5.800V20.700C20.800 20.400 17.400 21.100 15 23.200Z') + '<path d="M6.300 10.200C8 10.200 9.600 10.600 11 11.400M6.300 14.700C8 14.700 9.600 15.100 11 15.900M21.800 10.200C20.100 10.200 18.500 10.600 17.100 11.400M21.800 14.700C20.100 14.700 18.500 15.100 17.100 15.900" fill="none" stroke="var(--sh)" stroke-width="1.700" stroke-linecap="round"/>',
  lock: fl('M6.500 12.500H21.500V23.500H6.500Z') + st('M9.700 12V9A4.300 4.300 0 0 1 18.300 9V12', 3),
  spot: st('M14 3.300V8M14 20V24.700M3.300 14H8M20 14H24.700', 3.6) + '<circle cx="14" cy="14" r="6.700" fill="none" stroke="currentColor" stroke-width="3.400"/><circle cx="14" cy="14" r="2" fill="currentColor"/>',
  grow: st('M16.500 5.500H23V12M23 5.500L16.300 12.200M11.500 23H5V16.500M5 23L11.700 16.300', 3.6),
  sky: '<circle cx="10.700" cy="11.200" r="5" fill="currentColor"/>' + st('M10.600 2.300V2.900M2.200 11.300H2.700M4.500 5L4.900 5.400M16.800 4.900L16.500 5.200M4.900 17.200L4.600 17.600', 2.6) + fl('M20.200 11.600C16.700 14 17.200 19.700 23.600 20.200C20.800 24.600 12.900 24 12.700 18.200C12.700 14.500 15.800 11.700 20.200 11.600Z')
};
const ico = (n, c) => '<svg class="i ' + (c || '') + '" viewBox="0 0 28 28" aria-hidden="true"><g class="i-sh" transform="translate(.5 2.200)">' + GLYPH[n] + '</g><g>' + GLYPH[n] + '</g></svg>';
document.querySelectorAll('[data-i]').forEach(el => { el.outerHTML = ico(el.dataset.i); });

/* a fat five-point star: lit facets, or the empty socket it would sit in */
function starSvg(on) {
  const P = (R, r, cy) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; return [30 + Math.cos(a) * q, cy + Math.sin(a) * q, i % 2 ? 3 : 7]; });
  const T = TONE.yellow, B = TONE.brown;
  if (!on) return '<svg class="star off" viewBox="0 0 60 60" aria-hidden="true">' + path(cut(P(28, 17, 31), 0.7, 4), TONE.cream[0]) + path(cut(P(24.5, 14.5, 31), 0.5, 5), B[1]) + '<g>' + path(cut(P(22, 13, 33.5), 0.5, 5), '#7a4b43') + '</g></svg>';
  return '<svg class="star" viewBox="0 0 60 60" aria-hidden="true">' + path(cut(P(28, 17, 34), 0.7, 4), T[0]) + path(cut(P(28, 17, 31), 0.7, 4), T[1]) + path(cut(P(24, 14.5, 31), 0.5, 5), T[2]) +
    path('M29.500 10.500L23.200 21.300L10.600 24.200C9.200 24.700 9 25.800 10 26.900L18.800 35.200L30 31.500Z', T[3]) + path('M38.500 42.200L43.500 47L42.300 39.500L48 28.600L38 35Z', T[1]) + '<ellipse cx="22.500" cy="26.500" rx="3.600" ry="2.100" fill="#fff6dc" transform="rotate(-24 22.500 26.500)"/></svg>';
}
const digits = s => String(s).replace(/\d/g, '<i class="dg">$&</i>');       /* the display face has no tabular figures */
dressIn(document);
/* the display face comes in one weight; only stand-in faces are emboldened */
if (document.fonts && document.fonts.load) document.fonts.load('20px Jua', '조립').then(f => { if (f.length) document.documentElement.classList.add('jua'); fit(); }).catch(() => {});

/* ---------- a single piece on its own: the rack pictures and the inspector share this ----------
   There is only one WebGL context. A piece is drawn into a corner of the main canvas, copied to a 2D canvas,
   and the main view is drawn over it later in the same frame, so the corner is never seen. */
const soloCam = new THREE.PerspectiveCamera(22, 1, 1, 6000), soloMesh = [false, true].map(b => { const m = new THREE.Mesh(undefined, variant(b, true)); m.frustumCulled = false; return m; });
const soloV = new THREE.Vector3(), soloM = new THREE.Matrix4(), scrap = document.createElement('canvas'), inkCv = document.createElement('canvas');
const soloInfo = new Map();
function measureSolo(p) {
  const id = MG ? p : p.key; let q = soloInfo.get(id);
  if (q) return q;
  const bb = p.geo.boundingBox, c = bb.getCenter(new THREE.Vector3()), pos = p.geo.attributes.position, H = bb.max.y - bb.min.y;
  let R = 0;
  for (let i = 0; i < pos.count; i++) R = Math.max(R, Math.hypot(pos.getX(i) - c.x, pos.getZ(i) - c.z));
  soloInfo.set(id, q = { c, R, H });
  return q;
}
/* o: yaw, pitch, zoom, tight (fill the frame exactly; for still pictures), rim (outline width in device px) */
function drawSolo(p, out, o) {
  const w = Math.min(out.width, canvas.width), h = Math.min(out.height, canvas.height), q = measureSolo(p), asp = w / h, tf = Math.tan(soloCam.fov * Math.PI / 360);
  if (!w || !h) return;
  const sp = Math.sin(o.pitch), cp = Math.cos(o.pitch), a = Math.abs(sp);
  const D = (Math.max((q.H / 2 * cp + q.R * a) / tf, q.R / (tf * asp)) * 1.0 + (q.R * cp + q.H / 2 * a) * 0.6) / (o.zoom || 1);
  soloCam.aspect = asp; soloCam.near = Math.max(0.5, D - q.R - q.H); soloCam.far = D + q.R + q.H; soloCam.updateProjectionMatrix();
  soloCam.position.set(Math.cos(o.yaw) * cp * D, sp * D, Math.sin(o.yaw) * cp * D); soloCam.lookAt(0, 0, 0); soloCam.updateMatrixWorld();
  const m = soloMesh[p.baked ? 1 : 0];
  m.geometry = p.geo; m.rotation.y = p.ry;
  m.position.copy(q.c).applyAxisAngle(THREE.Object3D.DefaultUp, p.ry).negate(); m.updateMatrixWorld();
  if (o.tight) {
    const pos = p.geo.attributes.position, step = Math.max(1, Math.floor(pos.count / 1500));
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (let i = 0; i < pos.count; i += step) { soloV.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld).project(soloCam); x0 = Math.min(x0, soloV.x); x1 = Math.max(x1, soloV.x); y0 = Math.min(y0, soloV.y); y1 = Math.max(y1, soloV.y); }
    const s = 1.68 / Math.max(x1 - x0, y1 - y0);
    soloM.set(s, 0, 0, -s * (x0 + x1) / 2, 0, s, 0, -s * (y0 + y1) / 2, 0, 0, 1, 0, 0, 0, 0, 1);
    soloCam.projectionMatrix.premultiply(soloM); soloCam.projectionMatrixInverse.copy(soloCam.projectionMatrix).invert();
  }
  /* the lamp hangs over the viewer's left shoulder, whichever way the piece is turned */
  const L = LIGHTS[1];
  L.sun.target.position.set(0, 0, 0); L.sun.target.updateMatrixWorld();
  L.sun.position.set(-0.75, 0.95, 0.62).applyQuaternion(soloCam.quaternion); L.sun.position.y = Math.max(L.sun.position.y, 0.35);
  L.rim.position.set(1, 0.25, -0.35).applyQuaternion(soloCam.quaternion);
  thumbScene.add(m);
  renderer.setScissorTest(true); renderer.setScissor(0, 0, w / PR, h / PR); renderer.setViewport(0, 0, w / PR, h / PR);
  const expo = renderer.toneMappingExposure; renderer.toneMappingExposure = studio.exposure;
  renderer.render(thumbScene, soloCam);
  renderer.toneMappingExposure = expo;
  renderer.setScissorTest(false); renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
  thumbScene.remove(m);
  for (const c of [scrap, inkCv]) if (c.width !== out.width || c.height !== out.height) { c.width = out.width; c.height = out.height; }
  const s = scrap.getContext('2d'), k = inkCv.getContext('2d'), g = out.getContext('2d'), W = out.width, Hh = out.height;
  s.clearRect(0, 0, W, Hh); s.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, W, Hh);
  k.globalCompositeOperation = 'copy'; k.drawImage(scrap, 0, 0); k.globalCompositeOperation = 'source-in'; 
  g.clearRect(0, 0, W, Hh);
  /* contact shadow: the footprint, seen at the same slant */
  if (sp > 0.05) {
    soloV.set(0, -q.H / 2, 0).project(soloCam);
    const cx = (soloV.x + 1) / 2 * W, cy = (1 - soloV.y) / 2 * Hh, r = q.R * soloCam.projectionMatrix.elements[5] / D * Hh / 2 * 1.12;
    g.save(); g.translate(cx, cy); g.scale(1, sp * 1.05);
    const gr = g.createRadialGradient(0, 0, r * 0.3, 0, 0, r); gr.addColorStop(0, 'rgba(4,26,32,.62)'); gr.addColorStop(0.75, 'rgba(4,26,32,.4)'); gr.addColorStop(1, 'rgba(4,26,32,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore();
  }
  /* outline: a dark line round the silhouette, and a thin paper edge outside it, as if cut out */
  const ring = r => { for (let i = 0; i < 8; i++) g.drawImage(inkCv, Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r); };
  k.fillStyle = '#cfe3dc'; k.fillRect(0, 0, W, Hh); ring(o.rim * 1.8);
  k.fillStyle = '#2a1512'; k.fillRect(0, 0, W, Hh); ring(o.rim);
  g.drawImage(scrap, 0, 0);
}
/* rack pictures are made the first time a stage needs them */
const THUMB = 144, thumbCv = document.createElement('canvas'); thumbCv.width = thumbCv.height = THUMB;
function thumbOf(key) {
  if (thumbs[key] == null && MG) { if (!MG.queue.includes(key)) MG.queue.push(key); return NO_PIC; }
  if (thumbs[key] == null) {
    const p = PIECES.find(q => q.key === key);
    { const s = bestSide(p); drawSolo(p, thumbCv, { yaw: s.yaw, pitch: s.pitch, tight: true, rim: 2.2 }); }
    try { thumbs[key] = thumbCv.toDataURL('image/png'); } catch (e) { thumbs[key] = ''; }
  }
  return thumbs[key];
}

/* ---------- inspector: the chosen piece, large and turnable ---------- */
const ins = { p: null, yaw: 0, pitch: 0.42, zoom: 1, dirty: false, drawn: 0, touched: 0, open: false, openedAt: 0 };
const pieceName = g => { if (g.label) return g.label; const a = LM.PANEL_NAME[g.panel], t = g.trade && LM.TRADE_NAME[g.trade]; return t && g.trade !== 'ground' && !a.endsWith(t) ? a + ' ' + t : a; };
function sizeView(cv) {
  const w = Math.round(cv.clientWidth * PR), h = Math.round(cv.clientHeight * PR);
  if (w && h && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; ins.dirty = true; }
}
function renderInspector() {
  const n = sel ? ghosts.filter(g => g.userData.piece.key === sel).length : 0, p = n ? repOf(sel) : null;
  if (p !== ins.p && MG && p && ins.p && p.key === ins.p.key) { ins.p = p; ins.dirty = true; }      // the next one of the same kind keeps the angle
  if (p !== ins.p) { ins.p = p; ins.zoom = 1; if (p) { const s = bestSide(p); ins.yaw = s.yaw; ins.pitch = s.pitch; ins.sway = 0; } ins.touched = performance.now() - 900; }
  masterWords(p);
  if (!p) { closeBig(); return; }
  ins.dirty = true;
  for (const id of ['insName', 'bigName']) { const t = pieceName(p); $(id).textContent = t; $(id).classList.toggle('long', t.length > 8); }
  for (const id of ['insN', 'bigN']) { $(id).lastElementChild.textContent = '×' + n; dress($(id)); }
  dress($('insWell'));      // a name on two lines makes the well lower: its shape follows at once, not only when the next frame finds a new size
}
function openBig() {
  if (!ins.p || ins.open) return;
  ins.open = true; ins.openedAt = performance.now(); ins.zoom = 1; { const s = bestSide(ins.p); ins.yaw = s.yaw; ins.pitch = s.pitch; ins.sway = 0; ins.touched = performance.now(); }
  $('big').hidden = false; dressIn($('big')); sizeView($('bigView')); ins.dirty = true;
  $('bigClose').focus({ preventScroll: true });
  wake(); tone(620, 0.06, 'triangle', 0.08);
}
function closeBig() {
  if (!ins.open) return;
  ins.open = false; ins.zoom = 1; $('big').hidden = true; ins.dirty = true;
  $('insBig').focus({ preventScroll: true });
}
function tickInspector(now, dt) {
  if (S.phase !== 'play' || !ins.p) return false;
  if (!reduceMotion && !insPts.size && now - ins.touched > 1600 && awake(now)) { if (bestSide(ins.p).thin) { const a = ins.sway || 0; ins.sway = a + dt * 0.7; ins.yaw += 0.5 * (Math.sin(ins.sway) - Math.sin(a)); } else ins.yaw += dt * 0.55; if (now - ins.drawn > tierNow().spin) ins.dirty = true; }     // at most about 20 pictures a second, and none once the player has looked away
  if (!ins.dirty) return false;
  const cv = $(ins.open ? 'bigView' : 'insView');
  sizeView(cv);
  if (!cv.width || !cv.clientWidth) return false;
  drawSolo(ins.p, cv, { yaw: ins.yaw, pitch: ins.pitch, zoom: ins.zoom, rim: 1.1 * PR });
  ins.dirty = false; ins.drawn = now; return true;      // it was drawn on the main canvas, which must now be drawn again
}
/* its own pointers: turning the piece never turns the building */
const insPts = new Map();
let insPinch = 0;
for (const [id, big] of [['insWell', false], ['bigWell', true]]) {
  const el = $(id);
  el.addEventListener('pointerdown', e => {
    if (!ins.p) return;
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
    insPts.set(e.pointerId, { x: e.clientX, y: e.clientY, d: 0 });
    if (insPts.size === 2) { const [a, b] = [...insPts.values()]; insPinch = Math.hypot(a.x - b.x, a.y - b.y); a.d = b.d = 99; }
  });
  el.addEventListener('pointermove', e => {
    const p = insPts.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY; p.d += Math.hypot(dx, dy);
    if (insPts.size === 1 && p.d > 6) { ins.yaw += dx * 0.013; ins.pitch = Math.max(-0.5, Math.min(1.35, ins.pitch + dy * 0.01)); }
    else if (insPts.size === 2 && big) { const [a, b] = [...insPts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (insPinch > 0 && d > 0) ins.zoom = Math.max(0.7, Math.min(3.5, ins.zoom * d / insPinch)); insPinch = d; }
    ins.touched = performance.now(); ins.dirty = true;
  });
  const up = (e, ok) => { const p = insPts.get(e.pointerId); insPts.delete(e.pointerId); if (insPts.size < 2) insPinch = 0; if (p && ok && !big && p.d <= 6) openBig(); };
  el.addEventListener('pointerup', e => up(e, true));
  el.addEventListener('pointercancel', e => up(e, false));
  el.addEventListener('wheel', e => { e.preventDefault(); if (big) { ins.zoom = Math.max(0.7, Math.min(3.5, ins.zoom * (e.deltaY > 0 ? 0.92 : 1.09))); ins.touched = performance.now(); ins.dirty = true; } }, { passive: false });
}
$('insBig').addEventListener('click', openBig);
const backToWork = () => { closeBig(); focusSlots(); };      // the player has seen the piece: now show where such pieces go
$('bigClose').addEventListener('click', backToWork);
$('bigBack').addEventListener('click', backToWork);
$('insGo').addEventListener('click', focusSlots);
$('big').addEventListener('click', e => { if (e.target === $('big') && performance.now() - ins.openedAt > 400) backToWork(); });
document.addEventListener('keydown', e => { if (!ins.open) return; if (e.key === 'Escape') backToWork(); else if (e.key === 'Tab') { e.preventDefault(); $(document.activeElement === $('bigClose') ? 'bigBack' : 'bigClose').focus(); } });

/* ---------- which piece is in hand ---------- */
/* the rack runs from what carries to what is carried: lower pieces first, and the larger one first on the same footing */
let rackOrder = [];
function orderRack() {
  if (MG) { rackOrder = MG.racks[stage].slice(); return; }
  const by = new Map();
  for (const p of BY_STAGE[stage]) {
    const y = p.geo.boundingBox.min.y + p.oy, b = p.geo.boundingBox, v = (b.max.x - b.min.x) * (b.max.y - b.min.y) * (b.max.z - b.min.z), q = by.get(p.key);
    if (!q) by.set(p.key, { key: p.key, y, v, i: by.size }); else q.y = Math.min(q.y, y);
  }
  rackOrder = [...by.values()].sort((a, b) => Math.round(a.y / 3) - Math.round(b.y / 3) || b.v - a.v || a.i - b.i).map(q => q.key);
}
const openKeys = () => { const s = new Set(ghosts.map(g => g.userData.piece.key)); return rackOrder.filter(k => s.has(k)); };
/* the next unfinished type after `from` in rack order, wrapping round to any that were skipped */
function nextKey(from) {
  let open = openKeys(); const at = rackOrder.indexOf(from);
  if (MG && open.some(canPlace)) open = open.filter(canPlace);      // never a kind that still waits for its support
  return open.find(k => rackOrder.indexOf(k) > at) || open[0] || null;
}
function showCard(smooth) {
  const box = $('parts'), card = box.querySelector('[aria-pressed="true"]');
  if (!card) return;
  const a = card.getBoundingClientRect(), b = box.getBoundingClientRect(), o = { left: box.scrollLeft + a.left - b.left - (b.width - a.width) / 2, top: box.scrollTop + a.top - b.top - (b.height - a.height) / 2, behavior: smooth && !reduceMotion ? 'smooth' : 'auto' };
  box.scrollTo(o);
}
/* ---------- the hint: the only thing that ever shows where a piece goes ----------
   One open slot for the piece in hand hops and glows. If none can be seen from here, the view turns to one.
   The places to look from are tried a few per frame, so a press never stalls the picture. */
const hint = { g: null, until: 0, job: null, key: '' };
function eyeAt(theta, phi, dist, v) { const s = Math.sin(phi); return v.set(TARGET.x + dist * s * Math.cos(theta), TARGET.y + dist * Math.cos(phi), TARGET.z + dist * s * Math.sin(theta)); }
/* the open slot of the wanted kind that shows most in a probe (see outline.js) */
function mostSeen(seen) { let g = null, n = 0; for (const [q, c] of seen) if (q.userData.piece.key === hint.key && isReady(q) && c > n) { g = q; n = c; } return { g, n }; }
function* hintJob() {
  if (cam.zoom > 0.8 && cam.zoom < 1.25) { const { g, n } = mostSeen(probe(cam.theta, cam.phi, true)); if (n >= (underEaves() ? 48 : 5)) return { g }; yield; }
  else { const h = seenNow(); if (h) return { g: h }; yield; }
  let best = { g: null, n: 0 };
  const lk = lookOf();
  for (const phi of lk ? [lk[2], 1.45, 0.95, 0.5, maxPhi() - 0.03] : underEaves() ? [1.62, 1.4, 0.75] : [cam.phi, 0.75, 1.35, 0.35]) for (const d of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.7, -1.7, 2.2, -2.2, 2.7, -2.7, Math.PI]) {
    const r = mostSeen(probe(cam.theta + d, phi, true));
    if (r.n > best.n) best = { g: r.g, n: r.n, d, phi };
    if (best.n >= (underEaves() ? 48 : 8)) return best;
    yield;
  }
  if (best.g) return best;
  const g = ghosts.find(q => q.userData.piece.key === hint.key && isReady(q)), c = g.userData.piece.c;      // nothing of it shows from anywhere: at least face it
  return { g, d: Math.atan2(c.z - TARGET.z, c.x - TARGET.x) - cam.theta, phi: 0.75 };
}
/* zoomed in or out: ask the picture on screen instead, a few places across the free part of it */
function seenNow() {
  for (let y = FREE.t + 22; y < FREE.b; y += 40) for (let x = FREE.l + 22; x < FREE.r; x += 40) { const h = pickSlot(x, y, hint.key).hit; if (h) return h; }
  return null;
}
const hinting = now => !!hint.job || hint.until > now;
function clearHint() { hint.job = null; hint.g = null; hint.until = 0; }
function tickHint(now) {
  if (hint.key !== sel || S.phase !== 'play') clearHint();
  if (hint.g && hint.until <= now) clearHint();
  if (!hint.job) return;
  let r; const t0 = performance.now();
  do r = hint.job.next(); while (!r.done && performance.now() - t0 < 6);
  if (!r.done) return;
  const v = r.value;
  hint.job = null; hint.g = v.g; hint.until = now + (v.d == null ? 2800 : 3800);      // a little longer when the view has to turn first
  if (v.d != null) { dropFocus(); aim(cam.theta + v.d, v.phi); cam.zoom = Math.max(1, cam.zoom); }
}
/* ---------- slot outlines: every open slot of the stage is a clearly bounded region ----------
   The open slots are drawn once more off screen, each in its own flat number, with the landed pieces as zero in front
   of and behind them. A line then goes wherever that number changes: slot against sky, against stone, or against the
   next slot. Its width is in CSS pixels, it knows nothing of the piece in hand, and hidden slots draw nothing.
   The off-screen picture is redrawn only when the view or the building has changed, and it costs two draw calls:
   one merged buffer of the open slots, one of everything that has landed. A tap and the hint read the same picture,
   so what counts as "in front" is exactly what the player sees. */
const outline = { rt: null, slots: [], n: 0, dirty: true, seen: new Float32Array(25), passes: 0 };
const idScene = new THREE.Scene(), idBack = new THREE.MeshBasicMaterial({ color: 0x000000 });
/* the round window of 자리 보기: what stands before the wanted places is left out, here with a hard rim, on the stones themselves with a soft one */
idBack.onBeforeCompile = sh => { sh.uniforms.uCutAt = CUT.at; sh.uniforms.uCutK = CUT.k; sh.fragmentShader = CUT_HEAD + sh.fragmentShader.replace('void main() {', 'void main() {\n  if (cutAway() > 0.5) discard;'); };
const idMat = new THREE.ShaderMaterial({
  polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2, uniforms: { hop: { value: new THREE.Vector2(-1, 0) }, want: { value: -1 } },      // a slot number of 256 and up: this act can be done now (장인); want picks which of the two are drawn
  vertexShader: 'attribute float slot; uniform vec2 hop; uniform float want; varying float v, k; void main() { k = step(255.5, slot); v = slot - 256.0 * k; if (want < -0.5) k = 1.0; vec3 p = position; if (abs(v - hop.x) < 0.5) p.y += hop.y; gl_Position = want > -0.5 && abs(k - want) > 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(p, 1.0); }',
  fragmentShader: 'varying float v, k; void main() { gl_FragColor = vec4((floor(v + 0.5) + 1.0) / 255.0, k, 0.0, 1.0); }'
});
const idMesh = new THREE.Mesh(new THREE.BufferGeometry(), idMat); idMesh.frustumCulled = false; idMesh.renderOrder = 1; idScene.add(idMesh);
/* the landed pieces: one buffer as large as the whole building, filled in the order of building */
const occ = new THREE.Mesh(new THREE.BufferGeometry(), idBack); occ.frustumCulled = false; idScene.add(occ);
const cornersOf = g => g.index ? g.index.count : g.attributes.position.count;
let occN = 0; const occV = new THREE.Vector3();
function sizeOcc() {
  let n = 0; for (const p of PIECES) n += cornersOf(p.geo);
  occ.geometry.dispose(); const g = occ.geometry = new THREE.BufferGeometry(), a = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', a); g.setDrawRange(0, occN = 0);
}
function occlude(p) {
  const at = occ.geometry.attributes.position, a = at.array, pos = p.geo.attributes.position, ix = p.geo.index, m = cornersOf(p.geo), from = occN * 3, u = at.updateRange;
  for (let i = 0, o = from; i < m; i++, o += 3) { occV.fromBufferAttribute(pos, ix ? ix.getX(i) : i).applyMatrix4(p.mesh.matrix); a[o] = occV.x; a[o + 1] = occV.y; a[o + 2] = occV.z; }
  occN += m; const end = u.count < 0 ? occN * 3 : Math.max(u.offset + u.count, occN * 3); u.offset = u.count < 0 ? from : Math.min(u.offset, from); u.count = end - u.offset;
  at.needsUpdate = true; occ.geometry.setDrawRange(0, occN); outline.dirty = true;
}
function clearOcc() { occ.visible = !MG; occN = 0; occ.geometry.setDrawRange(0, 0); outline.dirty = true; }
const lineMat = new THREE.ShaderMaterial({
  transparent: true, depthTest: false, depthWrite: false, uniforms: { ids: { value: null }, px: { value: new THREE.Vector2() }, dusk: { value: new THREE.Vector2() }, away: { value: 0 }, comb: { value: 0 } },
  vertexShader: 'varying vec2 u; void main() { u = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: `
    uniform sampler2D ids; uniform vec2 px, dusk; uniform float away, comb; varying vec2 u;
    vec2 at(vec2 d) { return texture2D(ids, u + d * px).rg; }
    /* a slit narrower than about five pixels with the same slot on both sides: a gap between two rafters of one piece, not the edge of the piece */
    float slit(vec2 d, float c, float o) {
      if (comb < 0.5 || (c > 0.002 && o > 0.002)) return 1.0;
      float id = max(c, o), s = c > 0.002 ? 1.0 : -1.0;
      for (int k = 1; k < 6; k++) if (abs(at(d * s * (c > 0.002 ? float(k) + 1.0 : float(k))).r - id) < 0.002) return 0.16;
      return 1.0;
    }
    void main() {
      vec2 m = at(vec2(0.0)); float s = m.g, c = m.r, r = c < 0.002 ? 1.15 : 0.75, n = 0.0, core = 0.0;          // px is one CSS pixel; a little wider outside a slot than inside it
      for (int i = 0; i < 8; i++) {
        float a = float(i) * 0.7853982; vec2 d = vec2(cos(a), sin(a)) * r;
        vec2 p = at(d), q = at(d * 0.5); s = max(s, max(p.g, q.g));
        vec2 e = d / r; if (abs(p.r - c) > 0.002) n += slit(e, c, p.r); if (abs(q.r - c) > 0.002) core += slit(e, c, q.r);
      }
      if (n + core < 0.1) {
        /* a place inside or behind: dashes of teal on a pale line, and a breath of teal over it */
        if (c > 0.002) discard; float b = texture2D(ids, u).b, ring = 0.0;
        /* a pale rim round the dark line, so that it also stands out on dark stone and in deep shade (a dark one round the pale line of the night) */
        for (int i = 0; i < 4; i++) { vec2 z = at(i == 0 ? vec2(2.3, 0.0) : i == 1 ? vec2(-2.3, 0.0) : i == 2 ? vec2(0.0, 2.3) : vec2(0.0, -2.3)); if (z.r > 0.002) { ring = 1.0; s = max(s, z.g); } }
        if (ring > 0.5) { gl_FragColor = vec4(mix(vec3(1.0, 0.95, 0.84), vec3(0.13, 0.07, 0.12), dusk.x), s * 0.85); return; }
        float l = texture2D(ids, u - vec2(px.x, 0.0)).b, q = texture2D(ids, u + vec2(px.x, 0.0)).b, d = texture2D(ids, u - vec2(0.0, px.y)).b, t = texture2D(ids, u + vec2(0.0, px.y)).b;
        float gx = step(0.002, abs(l - b)) + step(0.002, abs(q - b)), gy = step(0.002, abs(d - b)) + step(0.002, abs(t - b));
        if (gx + gy < 0.5) { if (b < 0.002) discard; gl_FragColor = vec4(mix(vec3(0.10, 0.62, 0.66), vec3(0.45, 0.95, 0.95), dusk.x), 0.17); return; }
        float s2 = gx > gy ? u.y / px.y : u.x / px.x, on = step(mod(s2, 9.0), 5.4);
        gl_FragColor = vec4(mix(vec3(0.90, 1.0, 0.97), mix(vec3(0.0, 0.40, 0.46), vec3(0.10, 0.72, 0.76), dusk.x), on), mix(0.62, 1.0, on)); return;
      }
      /* deep brown by day and at sunset, pale at night; on the way there the rim of the line turns first, so it always stands out */
      float dark = mix(dusk.x, dusk.y, min(1.0, core / 2.0)); vec3 ink = mix(vec3(0.21, 0.09, 0.07), vec3(1.0, 0.93, 0.76), dark);
      if (away * s > 0.5) ink = mod(u.x / px.x + u.y / px.y, 11.0) < 7.0 ? mix(vec3(0.78, 0.13, 0.06), vec3(1.0, 0.45, 0.12), dark) : vec3(1.0, 0.95, 0.8);      // to be taken away: striped like site tape
      gl_FragColor = vec4(ink, min(1.0, (n + core) / 4.0) * mix(0.42, 1.0, s));      // faint while the support is missing
    }`
});
const lineMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lineMat); lineMesh.frustumCulled = false; lineMesh.renderOrder = 9; lineMesh.visible = false; scene.add(lineMesh);
const paintStage = () => !!(LM.SHEER && STAGES[stage] && LM.SHEER.test(STAGES[stage].name));
function buildOutline() {
  idMesh.geometry.dispose(); outline.slots = []; outline.n = 0; outline.dirty = true;
  lineMesh.visible = ghosts.length > 0;
  if (!ghosts.length) return;
  /* coats of paint under a roof: pulled forward by their slope they would show as specks through the tiles */
  const pull = paintStage() ? 0 : -1; for (const m of [idMat, ...ghosts.map(g => g.material)]) m.polygonOffsetFactor = pull;
  const shape = g => MG ? slotShape(g.userData.piece) : g.geometry, size = g => cornersOf(shape(g)), v = new THREE.Vector3();
  let n = 0; for (const g of ghosts) n += size(g);
  const a = new Float32Array(n * 3), b = new Float32Array(n);
  let o = 0;
  ghosts.forEach((g, slot) => {
    const pos = shape(g).attributes.position, ix = shape(g).index, m = size(g);
    g.updateMatrix(); outline.slots.push({ g, slot, from: o, n: m });
    for (let i = 0; i < m; i++, o++) { v.fromBufferAttribute(pos, ix ? ix.getX(i) : i).applyMatrix4(g.matrix); a[o * 3] = v.x; a[o * 3 + 1] = v.y; a[o * 3 + 2] = v.z; b[o] = slot + (MG && g.userData.ready ? 256 : 0); }
  });
  const geo = idMesh.geometry = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(a, 3)); geo.setAttribute('slot', new THREE.BufferAttribute(b, 1));
  geo.setDrawRange(0, outline.n = n);
}
/* a filled slot: close the gap in the buffers */
function dropOutline(g) {
  const i = outline.slots.findIndex(s => s.g === g); if (i < 0) return;
  const q = outline.slots.splice(i, 1)[0], at = idMesh.geometry.attributes;
  for (const k of [at.position, at.slot]) { k.array.copyWithin(q.from * k.itemSize, (q.from + q.n) * k.itemSize, outline.n * k.itemSize); k.needsUpdate = true; }
  for (const s of outline.slots) if (s.from > q.from) s.from -= q.n;
  idMesh.geometry.setDrawRange(0, outline.n -= q.n); outline.dirty = true;
}
/* force: a finger is about to read it, so it must match the view exactly */
function tickOutline(force) {
  if (!lineMesh.visible) return;
  const cut = Math.max(Math.min(1, 1 / PR), tierNow().ids), w = Math.floor(canvas.width * cut), h = Math.floor(canvas.height * cut),      // never less than one dot per CSS pixel, or thin slots would vanish
    hs = hint.g && outline.slots.find(s => s.g === hint.g), hop = idMat.uniforms.hop.value;
  hop.set(hs ? hs.slot : -1, hs ? hint.g.position.y - hint.g.userData.piece.oy : 0);
  { const s = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }; lineMat.uniforms.dusk.value.set(s((sky.night - 0.3) / 0.14), s((sky.night - 0.46) / 0.14)); } lineMat.uniforms.px.value.set(1 / window.innerWidth, 1 / window.innerHeight);
  if (!outline.rt || outline.rt.width !== w || outline.rt.height !== h) {
    if (outline.rt) outline.rt.dispose();
    outline.rt = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false, stencilBuffer: true });
    lineMat.uniforms.ids.value = outline.rt.texture; outline.dirty = true;
  }
  const now = [...camera.projectionMatrix.elements, ...camera.position.toArray(), ...camera.quaternion.toArray(), hop.x, hop.y], old = outline.seen;
  let moved = outline.dirty;
  for (let i = 0; i < now.length && !moved; i++) moved = Math.abs(now[i] - old[i]) > 1e-4;
  lineMat.uniforms.away.value = MG && MG.removing ? 1 : 0; lineMat.uniforms.comb.value = LM.COMB && STAGES[stage] && LM.COMB.test(STAGES[stage].name) ? 1 : 0;
  if (!moved) return;
  if (tierNow().skip && !force && !outline.dirty && !outline.held) { outline.held = true; redraw(); return; }      // every other picture while the view turns; the one after always catches up
  outline.held = false;
  old.set(now); outline.dirty = false; outline.passes++; CUT.k.value.z = w; CUT.k.value.w = h;
  drawIds(outline.rt, camera);
}
function drawIds(rt, c, bare) { renderer.setRenderTarget(rt); if (MG) drawMasterIds(c); else renderer.render(idScene, c); renderer.setRenderTarget(null); if (!bare) drawDeep(rt, c); }
/* the slot in front under a finger, and the nearest one of the wanted kind that can be seen: anywhere on it, just beside it,
   or, when another slot lies under the finger, within a hair of its edge */
const EDGE = 6, REACH = 22; let pickBuf = new Uint8Array(4);
function pickSlot(cx, cy, key) {
  tickOutline(true);
  const rt = outline.rt, out = { front: null, hit: null, wait: null }; if (!rt || !outline.slots.length) return out;
  const k = rt.width / window.innerWidth, px = cx * k, py = rt.height - cy * k, R = Math.ceil(REACH * k), x0 = Math.max(0, Math.floor(px) - R), y0 = Math.max(0, Math.floor(py) - R), w = Math.min(rt.width, Math.floor(px) + R + 1) - x0, h = Math.min(rt.height, Math.floor(py) + R + 1) - y0;
  if (w < 1 || h < 1) return out;
  if (pickBuf.length < w * h * 4) pickBuf = new Uint8Array(w * h * 4);
  renderer.readRenderTargetPixels(rt, x0, y0, w, h, pickBuf);
  const by = new Map(outline.slots.map(s => [s.slot + 1, s.g])), at = by.get(pickBuf[((Math.floor(py) - y0) * w + Math.floor(px) - x0) * 4]);
  out.front = at || null;
  let best = (at ? EDGE : REACH) * k, near = best;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const g = by.get(pickBuf[(y * w + x) * 4]); if (!g || g.userData.piece.key !== key) continue;
    const d = g === at ? 0 : Math.hypot(x0 + x + 0.5 - px, y0 + y + 0.5 - py);
    if (!isReady(g)) { if (d < near) { near = d; out.wait = g; } } else if (d < best) { best = d; out.hit = g; }
  }
  if (MG && !out.hit && !out.wait) { const g = insideThin(cx, cy, key, at); if (g) out[isReady(g) ? 'hit' : 'wait'] = g; }
  if (!out.hit && !out.wait && !(out.front && isReady(out.front))) { const g = pickDeep(cx, cy, key); if (g) out.hit = g; else if (key && pickDeep(cx, cy, null)) out.deep = true; }
  return out;
}
/* how much of each open slot is in sight from another place on the orbit: a small picture, and a count of its pixels */
const probeCam = new THREE.PerspectiveCamera(), PROBE = 320; let probeRT = null, probeBuf = null;
function probe(theta, phi, free) {
  const h = Math.round(PROBE * window.innerHeight / window.innerWidth), n = new Map();
  if (!probeRT || probeRT.height !== h) { if (probeRT) probeRT.dispose(); probeRT = new THREE.WebGLRenderTarget(PROBE, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false, stencilBuffer: true }); probeBuf = new Uint8Array(PROBE * h * 4); }
  const cutWas = CUT.k.value.x; CUT.k.value.x = 0; probeCam.copy(camera, false); eyeAt(theta, phi, cam.base, probeCam.position); probeCam.lookAt(TARGET); probeCam.updateMatrixWorld();
  idMat.uniforms.hop.value.set(-1, 0); drawIds(probeRT, probeCam, true); CUT.k.value.x = cutWas; renderer.readRenderTargetPixels(probeRT, 0, 0, PROBE, h, probeBuf);
  const k = PROBE / window.innerWidth, x0 = free ? FREE.l * k : 0, x1 = free ? FREE.r * k : PROBE, y0 = free ? h - FREE.b * k : 0, y1 = free ? h - FREE.t * k : h;
  for (let y = Math.ceil(y0); y < y1; y++) for (let x = Math.ceil(x0); x < x1; x++) { const v = probeBuf[(y * PROBE + x) * 4]; if (v) n.set(v - 1, (n.get(v - 1) || 0) + 1); }
  return new Map(outline.slots.filter(s => n.has(s.slot)).map(s => [s.g, n.get(s.slot)]));
}

/* ---------- 장인: real site work, about 900 actions ----------
   The plan (master_core.js and the three master_*.js files) says what is placed, filled or taken away, stage by stage,
   and each act's `needs` says what must be done first. Here that plan is put on the page's own stage: finished work is
   folded into a few large meshes, only the acts of the current stage are meshes of their own, and every open act gets a
   "ghost" like the slots of the other levels, so the rack, the inspector, the hint, the outlines and the tap rule are shared. */
const MASTER_LVL = 3, MASTER_COUNT = { seoul_gate: [903, 40], sagrada: [907, 41], paris_gothic: [900, 31], beijing_temple: [944, 39], london_bridge: [968, 42] };      // actions, stages
const THIN = ['mrebar', 'mply', 'mcord'];
const look = () => MG ? MG.L : LM;                            // whose colours are on: the site adds five of its own
const NO_PIC = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
let masterPlan = null;                                        // the last plan cut, kept so that leaving and coming back is quick
class MasterRunner {
  constructor(L) {
    this.L = L; this.stage = -1; this.stale = true; this.fx = []; this.queue = []; this.root = new THREE.Group();
    for (const k of ['work', 'lids', 'temps', 'live', 'glow', 'air']) this.root.add(this[k] = new THREE.Group());
    world.add(this.root);
    const v = new THREE.Vector3(); let top = 0;
    for (const a of L.acts) {
      if (!a.c.isVector3) a.c = new THREE.Vector3(a.c[0], a.c[1], a.c[2]);
      if (a.td == null) a.td = 0.9;
      const st = L.stages[a.stage];
      a.verb = a.kind === 'remove' ? /떼기|센터링/.test(st.name) ? '떼어 내기' : '걷어 내기' : a.fill ? '채우기' : /^(단청|도장)/.test(st.name) && !/현판/.test(a.label) ? '칠하기' : '놓기';
      a.rise = !!(a.fill || a.rec || a.under || a.verb === '칠하기');
      if (!a.halos.length && !a.lamp) continue;
      const f = a.mem.keys().next().value, m = L.xf(f), out = h => v.set(h.x, h.y, h.z).applyMatrix4(m);
      for (const h of a.halos) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); sp.position.copy(out(h)); sp.scale.set(h.s, h.s, 1); sp.userData.o = h.o; sp.userData.act = a; sp.layers.set(1); sp.visible = false; this.glow.add(sp); HALOS.push(sp); }
      if (a.lamp) { const light = new THREE.PointLight(0xffffff, 0, 42, 1.6); light.position.copy(out(a.lamp)); scene.add(light); LAMPS.push({ light, act: a }); }
    }
    this.tops = L.by.map(l => { for (const a of l) if (a.top > top) top = a.top; return top; });
    /* what the camera frames in a stage: its own parts, with some of what they stand on */
    this.span = L.by.map(l => { let lo = 1e9, hi = -1e9, r = 0; for (const a of l) { lo = Math.min(lo, a.lo[1]); hi = Math.max(hi, a.hi[1]); r = Math.max(r, Math.abs(a.lo[0]), Math.abs(a.hi[0]), Math.abs(a.lo[2]), Math.abs(a.hi[2])); } return { lo, hi, r }; });
    /* rack order = working order: the kinds in the order in which they first become possible */
    this.racks = L.by.map(l => { const seen = new Set(), keys = [], left = l.slice(); while (left.length) { const i = Math.max(0, left.findIndex(a => a.needs.every(n => seen.has(n)))), a = left.splice(i, 1)[0]; seen.add(a.id); if (!keys.includes(a.key)) keys.push(a.key); } return keys; });
  }
  get removing() { const l = this.L.by[this.stage]; return !!l && l[0].kind === 'remove'; }
  ready(a) { return a.needs.every(n => placedSet.has(n)); }
  mesh(g) { const m = new THREE.Mesh(g, bakedMat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.home = m.matrix.clone(); return m; }
  own(a) { this.L.bake(a); const m = this.mesh(a.geo); m.position.set(a.ox, a.oy, a.oz); m.rotation.y = a.ry; m.userData.act = a; m.updateMatrix(); m.userData.home.copy(m.matrix); this.live.add(m); return m; }
  drop(gr) { for (const m of gr.children.slice()) { gr.remove(m); if (m.userData.act) this.L.free(m.userData.act); else m.geometry.dispose(); } }
  one(gr, g) { this.drop(gr); if (g) gr.add(this.mesh(g)); }
  /* temporary works still standing; reinforcement apart, because its bars must not cut up the outlines round and inside it */
  stand(st) { this.stood = st; const bar = st.filter(isBar), c = tierNow().coarse; this.one(this.temps, st.length > bar.length ? this.L.merge(st.filter(a => !isBar(a)), c) : null); if (bar.length) { const m = this.mesh(this.L.merge(bar, c)); m.userData.bars = true; this.temps.add(m); } }
  restand() { if (this.stood) this.stand(this.stood); shadowDirty = outline.dirty = true; }
  /* the acts of the current stage, placed or not, give their geometries back */
  leave() { this.endFx(); this.drop(this.live); for (const a of this.L.by[this.stage] || []) this.L.free(a); }
  /* fold finished work in; neighbours of like size are joined, so there are never more than a handful */
  fold(list) {
    const g = list.length && this.L.merge(list); if (!g) return;
    let m = this.mesh(g); const w = this.work;
    while (w.children.length) {
      const p = w.children[w.children.length - 1], a = p.geometry, b = m.geometry;
      if (a.attributes.position.count > b.attributes.position.count * 1.5) break;
      const n = new THREE.BufferGeometry();
      for (const k in a.attributes) { const x = a.attributes[k], y = b.attributes[k], z = new Float32Array(x.array.length + y.array.length); z.set(x.array); z.set(y.array, x.array.length); n.setAttribute(k, new THREE.BufferAttribute(z, x.itemSize)); }
      w.remove(p); a.dispose(); b.dispose(); m = this.mesh(n);
    }
    w.add(m);
  }
  open(s) {
    const L = this.L; this.leave(); this.stage = s;
    if (s >= L.stages.length) { this.stand(MASTER.standing(L, s - 1)); this.one(this.lids, L.lidGeo(s - 1)); return; }
    const now = L.by[s], rem = this.removing, st = MASTER.standing(L, s - 1).filter(a => !(rem && a.stage === s)), under = st.filter(a => a.rec && a.painted === s);
    this.stand(st.filter(a => !under.includes(a))); this.one(this.lids, L.lidGeo(s - 1));
    for (const u of under) this.own(u);
    for (const a of now) { const d = placedSet.has(a.id); if (rem ? !d : d) this.own(a); else if (!rem) L.bake(a); if (d) this.unders(a); }
  }
  /* a base coat goes once every finishing coat over it is on */
  unders(a) { for (const u of a.under || []) if (!this.L.acts.some(b => b !== a && b.under && b.under.has(u) && !placedSet.has(b.id))) { const m = this.live.children.find(x => x.userData.act === u); if (m) { this.live.remove(m); this.L.free(u); } } }
  next() { const s = this.stage; this.leave(); this.fold(this.L.by[s].filter(a => a.perm).concat(this.L.autosAt(s))); this.open(s + 1); }
  resume(s) {
    this.leave(); this.drop(this.work); this.fold(this.L.autosAt('before'));
    this.fold([].concat(...this.L.by.slice(0, s).map((l, i) => l.filter(a => a.perm).concat(this.L.autosAt(i)))));
    this.open(s);
  }
  dispose() {
    this.leave(); for (const k of ['work', 'lids', 'temps']) this.drop(this[k]);
    world.remove(this.root);
  }
  /* ---- the small movements ---- */
  act(a, show) {
    show = show && !reduceMotion;
    if (a.kind === 'remove') {
      const m = this.live.children.find(x => x.userData.act === a); this.live.remove(m);
      if (!show) this.L.free(a);
      else { m.material = variant(true); m.material.transparent = true; m.castShadow = false; this.air.add(m); this.fx.push({ kind: 'lift', m, a, t: 0 }); }
    } else {
      const m = this.own(a);
      if (a.rise) { if (show) { this.fx.push({ kind: 'rise', m, a, t: 0, y: a.geo.boundingBox.min.y, covers: a }); this.tickFx(0); } else this.unders(a); }
      else { this.unders(a); if (show) { m.position.y = a.oy + DROP; anims.push({ m, y: a.oy, t: 0, p: a }); } }
    }
    shadowDirty = true; outline.dirty = true;
  }
  tickFx(dt) {
    for (let i = this.fx.length - 1; i >= 0; i--) {
      const f = this.fx[i], T = f.kind === 'lift' ? 0.45 : f.a.fill ? 0.5 : 0.32, k = Math.min(1, (f.t += dt) / T), e = 1 - (1 - k) * (1 - k);
      if (f.kind === 'lift') { f.m.position.y = f.a.oy + 13 * e; f.m.material.opacity = 1 - k * k; }
      else { const s = Math.max(0.02, e); f.m.scale.y = s; f.m.position.y = f.a.oy + f.y * (1 - s); shadowDirty = true; }
      if (k >= 1) { this.fx.splice(i, 1); this.finishFx(f); }
    }
  }
  finishFx(f) { if (f.kind === 'lift') { this.air.remove(f.m); f.m.material.dispose(); this.L.free(f.a); } else { f.m.scale.y = 1; f.m.position.y = f.a.oy; this.unders(f.a); } }
  endFx() { for (const f of this.fx.splice(0)) this.finishFx(f); }
  /* true when a picture was made: it was drawn on the main canvas, which must then be drawn again */
  /* rack pictures come one per frame, the card in hand first, so opening a stage never waits for them */
  tickPics() {
    if (!this.queue.length) return false;
    const i = Math.max(0, this.queue.indexOf(sel)), key = this.queue.splice(i, 1)[0], p = repOf(key);
    if (!p || !p.geo) return false;
    { const s = bestSide(p); drawSolo(p, thumbCv, { yaw: s.yaw, pitch: s.pitch, tight: true, rim: 2.2 }); }
    try { thumbs[key] = thumbCv.toDataURL('image/png'); } catch (e) { thumbs[key] = NO_PIC; }
    for (const b of $('parts').children) if (b.dataset.key === key) b.querySelector('img').src = thumbs[key];
    return true;
  }
}
function loadMaster() {
  if (!masterPlan || masterPlan.id !== LM.id) { masterPlan = null; masterPlan = masterLevel(LM.id); }
  MG = new MasterRunner(masterPlan);
  STAGES = MG.L.stages; PIECES = MG.L.acts; BY_STAGE = MG.L.by; STAGE_TOP = MG.tops;
}
/* the land wants the memory for itself */
function dropMaster() { masterPlan = null; if (!MG) return; clearGhosts(); clearSolids(); unloadMaster(); loaded = ''; }
function unloadMaster() { for (const g of ghosts) g.material.dispose(); MG.dispose(); MG = null; PIECES = []; BY_STAGE = []; }
/* the open acts of the stage, as ghosts */
function masterGhosts() {
  if (MG.stale || MG.stage !== stage) {
    if (!MG.stale && MG.stage === stage - 1) MG.next(); else MG.resume(stage);
    MG.stale = false; thumbs = {}; soloInfo.clear(); MG.queue.length = 0; ins.p = null; anims.length = 0;
  }
  for (const a of BY_STAGE[stage]) {
    if (placedSet.has(a.id)) continue;
    const g = new THREE.Mesh(a.geo, new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
    g.position.set(a.ox, a.oy, a.oz); g.rotation.y = a.ry; g.frustumCulled = false; g.visible = false;
    g.userData = { piece: a, ready: MG.ready(a), bad: 0 };
    ghostGroup.add(g); ghosts.push(g);
  }
  shadowDirty = true; masterLights();
}
const masterLights = () => { for (const h of HALOS) h.visible = placedSet.has(h.userData.act.id); };
/* one more act is done: which of the others have become possible? */
function refreshReady() {
  const at = idMesh.geometry.attributes.slot; let hit = false;
  for (const s of outline.slots) { const r = MG.ready(s.g.userData.piece); if (r === s.g.userData.ready) continue; s.g.userData.ready = r; at.array.fill(s.slot + (r ? 256 : 0), s.from, s.from + s.n); hit = true; }
  if (hit) { at.needsUpdate = true; outline.dirty = true; }
}
const isReady = g => !MG || g.userData.ready;
const canPlace = key => ghosts.some(g => g.userData.piece.key === key && isReady(g));
/* the piece that stands for a kind: on this level the parts of one kind may differ, so it is one that is still to be done */
function repOf(key) {
  if (!MG) return PIECES.find(q => q.key === key);
  const same = ghosts.filter(g => g.userData.piece.key === key), can = same.filter(isReady), l = can.length ? can : same;
  const g = l.find(q => q.userData.piece === ins.p) || l[0]; return g ? g.userData.piece : null;
}
/* a slot for reinforcement is outlined as the plain box round the cage or mat; a line round every bar would look like the bars themselves */
function slotShape(a) {
  if (a.slotGeo && a.slotGeo.of === a.geo) return a.slotGeo;
  if (a.kind === 'remove' || !isBar(a)) return a.geo;
  const p = a.geo.attributes.position.array, C = 3, cells = new Map(), id = (x, z) => x * 4096 + z;
  for (let i = 0; i < p.length; i += 9) {
    const xs = [p[i], p[i + 3], p[i + 6]], ys = [p[i + 1], p[i + 4], p[i + 7]], zs = [p[i + 2], p[i + 5], p[i + 8]], b = [Math.min(...xs), Math.min(...ys), Math.min(...zs), Math.max(...xs), Math.max(...ys), Math.max(...zs)];
    for (let x = Math.floor(b[0] / C); x <= Math.floor(b[3] / C); x++) for (let z = Math.floor(b[2] / C); z <= Math.floor(b[5] / C); z++) { const q = cells.get(id(x, z)); if (!q) cells.set(id(x, z), { x, z, b: b.slice() }); else for (let k = 0; k < 3; k++) { q.b[k] = Math.min(q.b[k], b[k]); q.b[k + 3] = Math.max(q.b[k + 3], b[k + 3]); } }
  }
  const out = [], F = [[0, 2, 3, 0, 3, 1], [4, 5, 7, 4, 7, 6], [0, 1, 5, 0, 5, 4], [2, 6, 7, 2, 7, 3], [0, 4, 6, 0, 6, 2], [1, 3, 7, 1, 7, 5]];
  for (const c of cells.values()) {                            // one box per cage: cells that touch belong together
    if (c.seen) continue; const st = [c], b = c.b.slice(); c.seen = true;
    while (st.length) { const q = st.pop(); for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], q.b[k]); b[k + 3] = Math.max(b[k + 3], q.b[k + 3]); } for (let dx = -1; dx < 2; dx++) for (let dz = -1; dz < 2; dz++) { const n = cells.get(id(q.x + dx, q.z + dz)); if (n && !n.seen) { n.seen = true; st.push(n); } } }
    for (const f of F) for (const i of f) out.push(b[i & 1 ? 3 : 0], b[i & 2 ? 4 : 1], b[i & 4 ? 5 : 2]);
  }
  a.slotGeo = new THREE.BufferGeometry(); a.slotGeo.of = a.geo; a.slotGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(out), 3)); return a.slotGeo;
}
const mainRole = a => { if (a.main == null) { const n = {}; for (const r of a.role) n[r] = (n[r] || 0) + 1; a.main = masterPlan.ROLE_KEYS[+Object.keys(n).sort((x, y) => n[y] - n[x])[0]]; } return a.main; };
const isBar = a => { if (a.bar == null) { let n = 0, k = 0; const R = masterPlan.ROLE_KEYS; if (a.mem) for (const [q, l] of a.mem) for (const b of l) { n += b.e - b.s; if (R[b.role] === 'mrebar') k += b.e - b.s; } a.bar = k > n / 2; } return a.bar; };
const stageLabel = s => s.split(/(?<=:) /).map(t => '<span class="half">' + t + '</span>').join(' ');
const isThin = a => THIN.includes(mainRole(a));
/* bars, cords and frames are mostly gaps: a tap between their visible parts counts as a tap on them */
function insideThin(cx, cy, key, at) {
  if (at && !isThin(at.userData.piece)) return null;
  const want = outline.slots.filter(s => s.g.userData.piece.key === key && isThin(s.g.userData.piece)); if (!want.length) return null;
  const rt = outline.rt, k = rt.width / window.innerWidth, px = Math.floor(cx * k), py = Math.floor(rt.height - cy * k), R = Math.ceil(110 * k);
  const x0 = Math.max(0, px - R), y0 = Math.max(0, py - R), w = Math.min(rt.width, px + R + 1) - x0, h = Math.min(rt.height, py + R + 1) - y0; if (w < 1 || h < 1) return null;
  if (pickBuf.length < w * h * 4) pickBuf = new Uint8Array(w * h * 4);
  renderer.readRenderTargetPixels(rt, x0, y0, w, h, pickBuf);
  const by = new Map(want.map(s => [s.slot + 1, { g: s.g, q: [0, 0, 0, 0], d: 1e9 }]));
  for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const o = by.get(pickBuf[(y * w + x) * 4]); if (!o) continue; const dx = x0 + x - px, dy = y0 + y - py; o.q[(dx > 0 ? 1 : 0) + (dy > 0 ? 2 : 0)]++; o.d = Math.min(o.d, Math.hypot(dx, dy)); }
  const l = [...by.values()].filter(o => o.q.filter(n => n > 1).length >= 3).sort((a, b) => (isReady(b.g) - isReady(a.g)) || a.d - b.d);
  return l.length ? l[0].g : null;
}
/* the right kind, but its turn has not come: a word about why, and no slip */
function early(g) {
  const a = g.userData.piece;
  toast(a.kind === 'remove' ? '아직 뺄 수 없어요' : a.fill ? '아래부터 채워야 해요' : '받침이 먼저예요', 1300, 'wait');
  tone(330, 0.09, 'sine', 0.08); tone(294, 0.12, 'sine', 0.07, 0.08);
}
function sfxMaster(a) {
  const c = Math.min(S.combo, 16);
  if (a.kind === 'remove') { tone(240, 0.07, 'triangle', 0.12); tone(420 + c * 14, 0.12, 'triangle', 0.1, 0.06); }
  else if (a.rise) { [150, 172, 198, 230].forEach((f, i) => tone(f + c * 3, 0.14, 'sine', 0.13, i * 0.08)); }
  else sfxSnap(S.combo);
}
/* ---- an hour's work is kept as it goes: one building site per landmark ---- */
const MASTER_KEY = 'landmark.master.v1.', masters = {};
const goodSave = s => s && s.v === 1 && Number.isInteger(s.stage) && Array.isArray(s.acts);
function readMasters(more) {
  for (const l of LANDMARKS) {
    let s = null; try { s = JSON.parse(store(MASTER_KEY + l.id) || 'null'); } catch (e) { /* not ours */ }
    const t = more && more[l.id];
    if (goodSave(t) && !(goodSave(s) && +s.at >= +t.at)) { s = t; store(MASTER_KEY + l.id, JSON.stringify(t)); }
    if (goodSave(s)) masters[l.id] = s;
  }
}
function saveMaster() {
  if (!MG || S.phase !== 'play' || !S.placed.length) return;
  const l = BY_STAGE[stage], acts = []; l.forEach((a, i) => { if (placedSet.has(a.id)) acts.push(i); });
  const s = masters[LM.id] = { v: 1, at: Date.now(), n: STAGES.length, c: PIECES.length, stage, acts, sel, elapsed: Math.round(S.elapsed) };
  for (const k of ['miss', 'combo', 'maxCombo', 'score', 'hints']) s[k] = S[k]; putPurse(s);
  store(MASTER_KEY + LM.id, JSON.stringify(s));
}
function clearMaster(id) { delete masters[id]; try { localStorage.removeItem(MASTER_KEY + id); } catch (e) { /* private mode */ } }
const recentMaster = () => LANDMARKS.filter(l => masters[l.id]).sort((a, b) => masters[b.id].at - masters[a.id].at)[0] || null;
document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
window.addEventListener('pagehide', () => saveGame());
/* open the site: a fresh one, or the one that was left */
function startMaster(save) {
  wake(); $('coach').hidden = true;
  behindSheet(save ? '공사 현장으로 돌아가는 중' : '공사 현장을 준비하는 중', () => {
    S.lvl = MASTER_LVL;
    if (loaded !== loadKey(S.lvl, S.ord)) { loadModel(S.lvl, S.ord); applyPalette(); }
    MG.stale = true;
    if (save) {
      const fits = save.n === STAGES.length && save.c === PIECES.length, s = Math.max(0, Math.min(STAGES.length - 1, save.stage));
      S.placed = [].concat(...BY_STAGE.slice(0, s).map(l => l.map(a => a.id)), fits ? save.acts.filter(i => BY_STAGE[s][i]).map(i => BY_STAGE[s][i].id) : []);
      for (const k of ['miss', 'combo', 'maxCombo', 'score', 'hints', 'elapsed']) S[k] = +save[k] || 0; readPurse(save);
      resume(typeof save.sel === 'string' ? save.sel : null);
      if (S.phase === 'play') toast(STAGES[stage].name, 4500, 'stage');
      cam.theta = LM.view; aim(LM.view, 1.15);
    } else { clearMaster(LM.id); startGame(true); }
    fit(); TARGET.y = tgtY; cam.dist = cam.base; last = performance.now(); endSheet();
  });
}
/* put the tools down: everything is already saved */
function pauseMaster() { wake(); saveGame(); behindSheet(MG || S.placed.length ? '여기까지 저장했어요' : '처음 화면으로 가는 중', () => { toIntro(); fit(); TARGET.y = tgtY; cam.dist = cam.base; endSheet(); }); }
/* the pause sheet: the clock stands still; how the picture is drawn is chosen here too */
const Q_NOTE = { auto: '기기가 버거워하면 알아서 가볍게 그립니다.', high: '늘 가장 선명하게 그립니다.', low: '늘 가볍게 그립니다. 열과 배터리를 아낍니다.' };
function renderPause() {
  for (const b of $('qual').children) { const on = b.dataset.v === Q.mode; b.setAttribute('aria-checked', on); b.dataset.c = on ? 'teal' : 'cream'; b.tabIndex = on ? 0 : -1; }
  $('qualNote').textContent = Q_NOTE[Q.mode]; const s = $('perfSw'); s.setAttribute('aria-checked', Q.perf); s.dataset.c = Q.perf ? 'olive' : 'cream'; s.textContent = Q.perf ? '켜짐' : '꺼짐';
  const t = $('tellSw'); t.setAttribute('aria-checked', story.tell); t.dataset.c = story.tell ? 'olive' : 'cream'; t.textContent = story.tell ? '켜짐' : '꺼짐';
  const am = $('ambSw'); am.setAttribute('aria-checked', AMBIENT.on); am.dataset.c = AMBIENT.on ? 'olive' : 'cream'; am.textContent = AMBIENT.on ? '켜짐' : '꺼짐';
  dressIn($('pause'));
}
function openPause() { wake(); hideStoryCard(); saveGame(); $('pauseExit').lastChild.textContent = MG || S.placed.length ? '저장하고 나가기' : '나가기'; $('pause').hidden = false; renderPause(); $('pauseGo').focus({ preventScroll: true }); }
function closePause() { if ($('pause').hidden) return; $('pause').hidden = true; $('pauseBtn').focus({ preventScroll: true }); }
$('pauseBtn').addEventListener('click', () => { if (S.phase === 'play') openPause(); });
$('pauseGo').addEventListener('click', closePause);
$('pauseExit').addEventListener('click', () => { if (S.phase !== 'play') return; $('pause').hidden = true; pauseMaster(); });
$('pause').addEventListener('click', e => { if (e.target === $('pause')) closePause(); });
$('qual').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) { setQuality(b.dataset.v); renderPause(); } });
$('qual').addEventListener('keydown', e => { const l = [...$('qual').children], i = l.findIndex(b => b.dataset.v === Q.mode), d = /Right|Down/.test(e.key) ? 1 : /Left|Up/.test(e.key) ? 2 : 0; if (d) { e.preventDefault(); const b = l[(i + d) % 3]; b.click(); b.focus(); } });
$('ambSw').addEventListener('click', () => { AMBIENT.set(!AMBIENT.on); renderPause(); });
$('perfSw').addEventListener('click', () => { Q.perf = !Q.perf; saveQ(); showPerf(); renderPause(); });
document.addEventListener('keydown', e => { if ($('pause').hidden) return; if (e.key === 'Escape') closePause(); else if (e.key === 'Tab') { const l = [...$('pause').querySelectorAll('button')].filter(b => !b.hidden && b.tabIndex >= 0), i = l.indexOf(document.activeElement), n = i + (e.shiftKey ? -1 : 1); if (i < 0 || n < 0 || n >= l.length) { e.preventDefault(); l[n < 0 ? l.length - 1 : 0].focus(); } } });
/* starting over throws work away, so it asks first. fresh: another level is about to take this landmark's one 쉬움~어려움 slot */
let askBack = null;
function askOver(fresh) {
  const m = S.lvl === MASTER_LVL, s = m ? masters[LM.id] : plays[LM.id]; if (!s) return;
  $('askTitle').textContent = fresh ? LEVELS[S.lvl].name + '으로 새로 시작할까요?' : '처음부터 다시 지을까요?'; $('askYes').lastChild.textContent = fresh ? '새로 시작' : '처음부터';
  $('askText').textContent = m ? LM.displayName + '의 공사 기록이 지워집니다. 지금은 ' + s.n + '단계 중 ' + (s.stage + 1) + '단계까지 왔어요.' : LM.displayName + '의 ' + LEVELS[s.lvl].name + ' 진행 기록이 지워집니다. 지금은 ' + s.c + '개 중 ' + s.placed.length + '개를 놓았어요.' + (masters[LM.id] ? ' 장인 공사는 그대로 남습니다.' : '');
  askBack = document.activeElement; $('ask').hidden = false; dressIn($('ask')); $('askNo').focus({ preventScroll: true });
}
function closeAsk() { if ($('ask').hidden) return; $('ask').hidden = true; if (askBack) askBack.focus({ preventScroll: true }); }
$('overBtn').addEventListener('click', () => { wake(); askOver(); });
$('askNo').addEventListener('click', closeAsk);
$('askYes').addEventListener('click', () => { $('ask').hidden = true; startGame(); });
$('ask').addEventListener('click', e => { if (e.target === $('ask')) closeAsk(); });
document.addEventListener('keydown', e => { if ($('ask').hidden) return; if (e.key === 'Escape') closeAsk(); else if (e.key === 'Tab') { e.preventDefault(); $(document.activeElement === $('askNo') ? 'askYes' : 'askNo').focus(); } });
/* words that follow the kind of work in hand */
function masterWords(p) {
  const v = MG && p ? p.verb : '놓기', cap = { '놓기': '지금 놓을 조각', '채우기': '지금 채울 것', '칠하기': '지금 칠할 곳', '걷어 내기': '지금 걷어 낼 것', '떼어 내기': '지금 떼어 낼 것' }[v], go = { '놓기': '끼우러 가기', '채우기': '채우러 가기', '칠하기': '칠하러 가기', '걷어 내기': '걷어 내러 가기', '떼어 내기': '떼러 가기' }[v];
  $('insCap').textContent = $('bigCap').textContent = cap; $('bigBack').lastChild.textContent = go; $('inspect').setAttribute('aria-label', cap); dress($('bigBack'));
}
const VERB_C = { '놓기': 'teal', '채우기': 'orange', '칠하기': 'indigo', '걷어 내기': 'rust', '떼어 내기': 'rust' };
/* the intro's lower rows: what the chosen level is, and whether a site is waiting */
function renderSaved() {
  const v = savesOf(LM.id), s = v.find(q => q.lvl === S.lvl), more = v.filter(q => q !== s);
  $('overBtn').hidden = !s;
  $('startTxt').innerHTML = s ? '이어하기<small>' + (s.lvl === MASTER_LVL ? '' : LEVELS[s.lvl].name + ' · ') + s.text + '</small>' : '조립 시작';
  $('others').hidden = !more.length; $('intro').classList.toggle('kept', !!more.length); $('intro').classList.toggle('kept2', more.length > 1); $('storyBtn').setAttribute('aria-label', '이야기'); $('others').classList.toggle('tight', more.length > 1);
  $('others').innerHTML = more.map(q => '<button class="tag press" type="button" data-v="' + q.lvl + '" data-k="jelly" data-c="' + ['olive', 'teal', 'red', 'indigo'][q.lvl] + '" data-s="' + (q.lvl + 3) + '" aria-label="' + LEVELS[q.lvl].name + ' ' + q.text + ' 이어하기">' + ico('play') + '<span>' + LEVELS[q.lvl].name + ' · ' + q.text + '<b> 이어하기</b></span></button>').join(''); $('startBtn').classList.toggle('two', !!s);
  $('lede').classList.toggle('site', S.lvl === MASTER_LVL);
  $('lede').innerHTML = S.lvl === MASTER_LVL ? '실제 공사처럼 터파기부터 칠까지.<br>한 시간쯤 걸리고, 언제든 이어서 할 수 있어요.' : LM.lede.split('<br>')[0] + '<br>시공 순서대로 지어 내 땅에 놓으세요.';
  dressIn($('intro'));
}
/* ---- the id pass on this level: a waiting act never hides a possible one, so an earlier course is never lost behind a later one.
   The possible ones go first and mark their pixels; the waiting ones only fill what is left. The building is drawn once. ---- */
const occM = [], occG = new THREE.Group(); idScene.add(occG);
Object.assign(idMat, { stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp, stencilFunc: THREE.AlwaysStencilFunc });
function drawMasterIds(c) {
  const rem = MG.removing, all = []; let n = 0;
  for (const k of ['work', 'lids', 'temps', 'live']) for (const m of MG[k].children) if (!m.userData.bars && !(k === 'live' && mainRole(m.userData.act) === 'mrebar') && !(rem && m.userData.act && m.userData.act.stage === MG.stage)) all.push(m);
  for (const m of all) { let q = occM[n]; if (!q) { q = occM[n] = new THREE.Mesh(m.geometry, idBack); q.frustumCulled = false; q.matrixAutoUpdate = false; occG.add(q); } q.geometry = m.geometry; q.matrix.copy(m.userData.home); q.matrixWorldNeedsUpdate = true; q.visible = true; n++; }
  for (let i = n; i < occM.length; i++) { occM[i].visible = false; occM[i].geometry = idNone; }
  const want = idMat.uniforms.want;
  idBack.colorWrite = false; idMat.stencilWrite = true;
  occG.visible = !rem;                                        // what is to be taken away shows through the building: centering hangs under a closed vault
  want.value = 1; renderer.render(idScene, c);
  if (ghosts.some(g => !g.userData.ready)) {
    renderer.autoClear = false; idMat.stencilFunc = THREE.NotEqualStencilFunc; idMat.stencilZPass = THREE.KeepStencilOp;
    if (rem) { renderer.clearDepth(); occG.visible = true; } else occG.visible = false;
    want.value = 0; renderer.render(idScene, c);
    renderer.autoClear = true; idMat.stencilFunc = THREE.AlwaysStencilFunc; idMat.stencilZPass = THREE.ReplaceStencilOp;
  }
  want.value = -1; idBack.colorWrite = true; idMat.stencilWrite = false; occG.visible = false;
}
const idNone = new THREE.BufferGeometry();

/* ---- 쉬움~어려움 is kept as it goes too: one game per landmark, whatever its level. Another landmark never touches it ---- */
const PLAY_KEY = 'landmark.play.v1.', PLAY_AT = 'landmark.play.at', plays = {};
let playAt = 0;                       // when any slot was last written or cleared here: an older snapshot of the page never brings a finished game back
function goodPlay(s, l) {
  if (!s || s.v !== 1 || !(+s.at > 0) || !Number.isInteger(s.lvl) || s.lvl < 0 || s.lvl >= MASTER_LVL || s.ord !== S.ord || s.c !== l.COUNTS[S.ord][s.lvl] || !Number.isInteger(s.n)) return false;
  return Array.isArray(s.placed) && s.placed.length > 0 && s.placed.length < s.c && new Set(s.placed).size === s.placed.length && s.placed.every(i => Number.isInteger(i) && i >= 0 && i < s.c);
}
function stampPlay(at) { playAt = at; store(PLAY_AT, String(at)); }
function readPlays(more, at) {
  playAt = +store(PLAY_AT) || 0;
  for (const l of LANDMARKS) {
    let s = null; try { s = JSON.parse(store(PLAY_KEY + l.id) || 'null'); } catch (e) { /* not ours */ }
    if (!goodPlay(s, l)) s = null;
    const t = at >= playAt && more ? more[l.id] : null;
    if (goodPlay(t, l) && !(s && +s.at >= +t.at)) { s = t; store(PLAY_KEY + l.id, JSON.stringify(t)); }
    if (s) plays[l.id] = s;
  }
}
function savePlay() {
  if (MG || S.phase !== 'play' || !S.placed.length || S.placed.length >= PIECES.length) return;
  const s = plays[LM.id] = { v: 1, at: Date.now(), lvl: S.lvl, ord: S.ord, n: STAGES.length, c: PIECES.length, placed: [...S.placed], sel, elapsed: Math.round(S.elapsed * 10) / 10 };
  for (const k of ['miss', 'combo', 'maxCombo', 'score', 'hints']) s[k] = S[k]; putPurse(s);
  store(PLAY_KEY + LM.id, JSON.stringify(s)); stampPlay(s.at);
}
function clearPlay(id) { delete plays[id]; try { localStorage.removeItem(PLAY_KEY + id); } catch (e) { /* private mode */ } stampPlay(Date.now()); }
const saveGame = () => { saveMaster(); savePlay(); };
const recentPlay = () => LANDMARKS.filter(l => plays[l.id]).sort((a, b) => plays[b.id].at - plays[a.id].at)[0] || null;
/* what is waiting on a landmark, the latest first: { lvl, at, text } */
const savesOf = id => [plays[id] && { lvl: plays[id].lvl, at: plays[id].at, text: plays[id].placed.length + '/' + plays[id].c }, masters[id] && { lvl: MASTER_LVL, at: +masters[id].at || 0, text: (masters[id].stage + 1) + '/' + masters[id].n + ' 단계' }].filter(Boolean).sort((a, b) => b.at - a.at);
const recentSave = () => LANDMARKS.filter(l => savesOf(l.id).length).sort((a, b) => savesOf(b.id)[0].at - savesOf(a.id)[0].at)[0] || null;
function savedLvl(l) { const v = savesOf(l.id); if (v.length && !v.some(s => s.lvl === S.lvl)) S.lvl = v[0].lvl; }
/* put a kept game back on the table; false if it does not fit this build */
function loadPlay(s) {
  S.lvl = s.lvl;
  if (loaded !== loadKey(S.lvl, S.ord)) { loadModel(S.lvl, S.ord); applyPalette(); }
  if (s.n !== STAGES.length || s.c !== PIECES.length) { clearPlay(LM.id); return false; }
  S.placed = s.placed.slice();
  for (const k of ['miss', 'combo', 'maxCombo', 'score', 'hints', 'elapsed']) S[k] = +s[k] || 0; readPurse(s);
  resume(typeof s.sel === 'string' ? s.sel : null);
  return true;
}
function startPlay() {
  wake(); hideStoryCard();
  if (!loadPlay(plays[LM.id])) { toIntro(); fit(); return; }
  aim(LM.view, 1.15); fit(); toast(STAGES[stage].name, 3e3, 'stage');
  tone(440, 0.1, 'triangle', 0.12); tone(660, 0.14, 'triangle', 0.12, 0.09);
}
/* the big button: go on, begin, or ask first when beginning would throw another level's game away */
function goStart() {
  const p = plays[LM.id];
  if (S.lvl === MASTER_LVL) { if (masters[LM.id]) startMaster(masters[LM.id]); else startGame(); }
  else if (p && p.lvl === S.lvl) startPlay();
  else if (p) { wake(); askOver(true); }
  else startGame();
}
$('others').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; S.lvl = +b.dataset.v; renderPicks(); goStart(); });
/* ---------- places that lie inside, and a camera that goes to look at them ----------
   Three things share this part:
   1. which open places are hidden behind what is built, as seen from here (sortSlots): asked of a small picture, at rest or a few times a second;
   2. those get a second, dashed teal line through the building, and a finger can reach the ones of the kind in hand;
   3. 자리 보기: the camera glides to the places of the kind in hand. If they cannot be seen from anywhere, a round window opens in what stands before them.
   Nothing here depends on which place is right for which piece: every hidden place of the stage is drawn alike. */
const slotFlags = new THREE.DataTexture(new Uint8Array(256 * 4), 256, 1, THREE.RGBAFormat); slotFlags.minFilter = slotFlags.magFilter = THREE.NearestFilter;
const deepMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { flags: { value: slotFlags }, pick: { value: 0 } },
  vertexShader: 'attribute float slot; uniform sampler2D flags; uniform float pick; varying float v; void main() { v = slot - 256.0 * step(255.5, slot); vec4 f = texture2D(flags, vec2((v + 0.5) / 256.0, 0.5)); gl_Position = (pick > 0.5 ? f.g : f.r) < 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'varying float v; void main() { gl_FragColor = vec4(0.0, 0.0, (floor(v + 0.5) + 1.0) / 255.0, 0.0); }' });
const deepScene = new THREE.Scene(), deepMesh = new THREE.Mesh(idMesh.geometry, deepMat); deepMesh.frustumCulled = false; deepScene.add(deepMesh);
const inner = { set: new Set(), at: 0, seen: '', n: 0, ms: 0 };
/* the second drawing, on top of the finished slot picture: one draw call, and only while something is hidden */
function drawDeep(rt, c) { if (!inner.set.size) return; const a = renderer.autoClear; renderer.autoClear = false; deepMesh.geometry = idMesh.geometry; renderer.setRenderTarget(rt); renderer.render(deepScene, c); renderer.setRenderTarget(null); renderer.autoClear = a; }

/* how large a shape would look from a direction if nothing stood before it: its faces summed over 13 directions once, then a handful of products */
const DIRS13 = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, -1, 0], [1, 0, 1], [1, 0, -1], [0, 1, 1], [0, 1, -1], [1, 1, 1], [1, 1, -1], [1, -1, 1], [-1, 1, 1]].map(d => new THREE.Vector3(...d).normalize()), bulk = new WeakMap();
function bulkOf(geo) {
  let b = bulk.get(geo); if (b) return b;
  const p = geo.attributes.position, ix = geo.index, n = cornersOf(geo), A = new Float32Array(13), a = new THREE.Vector3(), q = new THREE.Vector3(), r = new THREE.Vector3(), at = (v, i) => v.fromBufferAttribute(p, ix ? ix.getX(i) : i);
  for (let i = 0; i + 2 < n; i += 3) { at(a, i); at(q, i + 1).sub(a); at(r, i + 2).sub(a); q.cross(r); const l = q.length(); if (l < 1e-9) continue; q.divideScalar(l); let m = 0, k = 0; for (let j = 0; j < 13; j++) { const d = Math.abs(q.dot(DIRS13[j])); if (d > m) { m = d; k = j; } } A[k] += l / 2; }
  if (!geo.boundingSphere) geo.computeBoundingSphere(); if (!geo.boundingBox) geo.computeBoundingBox();
  bulk.set(geo, b = { A, c: geo.boundingBox.getCenter(new THREE.Vector3()), r: geo.boundingBox.getSize(new THREE.Vector3()).length() / 2 }); return b;
}
const fv = new THREE.Vector3(), fw3 = new THREE.Vector3();
function faceArea(geo, ry, v) { const b = bulkOf(geo), c = Math.cos(-ry), s = Math.sin(-ry); fw3.set(v.x * c + v.z * s, v.y, -v.x * s + v.z * c); let t = 0; for (let j = 0; j < 13; j++) if (b.A[j]) t += b.A[j] * Math.abs(fw3.dot(DIRS13[j])); return t / 2; }
const slotGeo = g => MG ? slotShape(g.userData.piece) : g.geometry;
function slotSpot(g) { const b = bulkOf(slotGeo(g)); return { c: b.c.clone().applyAxisAngle(THREE.Object3D.DefaultUp, g.rotation.y).add(fv.set(g.position.x, g.userData.piece.oy, g.position.z)), r: b.r }; }

/* count what can be seen of every open place in a picture taken with c */
let countRT = null, countBuf = null;
function countSlots(c) {
  const h = Math.max(1, Math.round(PROBE * window.innerHeight / window.innerWidth)), n = new Uint32Array(257);
  if (!countRT || countRT.height !== h) { if (countRT) countRT.dispose(); countRT = new THREE.WebGLRenderTarget(PROBE, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false, stencilBuffer: true }); countBuf = new Uint8Array(PROBE * h * 4); }
  idMat.uniforms.hop.value.set(-1, 0); CUT.k.value.z = PROBE; CUT.k.value.w = h; drawIds(countRT, c, true); renderer.readRenderTargetPixels(countRT, 0, 0, PROBE, h, countBuf);
  for (let i = 0; i < countBuf.length; i += 4) n[countBuf[i]]++;
  return { n, h };
}
/* px² of the small picture that one unit² covers at distance d */
const perUnit = (h, d) => { const k = h / 2 / Math.tan(camera.fov * Math.PI / 360) / d; return k * k; };
/* hidden: less than a twelfth of it shows, and no more than a fingertip of it. It counts as seen again only above a sixth, so a line never flickers between the two */
function sortSlots(now, force) {
  if (!outline.slots.length || S.phase !== 'play') { if (inner.set.size) { inner.set.clear(); inner.seen = ''; } return; }
  const e = camera.matrixWorld.elements, key = [e[8], e[9], e[10]].map(v => v.toFixed(3)).join() + [e[12], e[13], e[14]].map(v => v.toFixed(1)).join() + '|' + outline.slots.length + '|' + occN + '|' + stage + '|' + S.placed.length + '|' + (CUT.k.value.x > 0.5), t = tierNow();
  if (key === inner.seen && !force) return;
  const still = key === inner.last; inner.last = key;
  if (!force && !(still || now - inner.at > (t.skip ? 1e9 : 260))) { redraw(); return; }      // weaker phones sort only once the view has come to rest
  const t0 = performance.now(), { n, h } = countSlots(camera), css = window.innerWidth / PROBE, d = slotFlags.image.data; let changed = false;
  for (const s of outline.slots) {
    const g = s.g, was = inner.set.has(g); let hid = false;
    if (isReady(g)) { const q = slotSpot(g); fv.copy(camera.position).sub(q.c); const dist = fv.length(), a = faceArea(slotGeo(g), g.rotation.y, fv.divideScalar(dist)) * perUnit(h, dist), see = n[s.slot + 1]; hid = see < a * (was ? 0.17 : 0.085) && see * css * css < (was ? 1100 : 700); }
    if (hid !== was) { changed = true; if (hid) inner.set.add(g); else inner.set.delete(g); }
  }
  for (const g of [...inner.set]) if (!outline.slots.some(s => s.g === g)) { inner.set.delete(g); changed = true; }
  d.fill(0); for (const s of outline.slots) if (inner.set.has(s.g)) d[s.slot * 4] = 255;
  slotFlags.needsUpdate = true; inner.seen = key; inner.at = now; inner.n++; inner.ms = performance.now() - t0; if (changed) { outline.dirty = true; redraw(); }
}
/* a finger on the building with nothing open in front of it: a hidden place of the kind in hand under it, or else any hidden place */
const PICKR = 12; let deepRT = null; const deepCam = new THREE.PerspectiveCamera(), deepBuf = new Uint8Array(PICKR * PICKR * 16);
function pickDeep(cx, cy, key) {
  if (!inner.set.size) return null;
  if (!deepRT) deepRT = new THREE.WebGLRenderTarget(PICKR * 2, PICKR * 2, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false });
  const d = slotFlags.image.data, v = camera.view; for (const s of outline.slots) d[s.slot * 4 + 1] = inner.set.has(s.g) && (key == null || s.g.userData.piece.key === key) ? 255 : 0; slotFlags.needsUpdate = true;
  deepCam.copy(camera, false); deepCam.setViewOffset(v.fullWidth, v.fullHeight, v.offsetX + cx - PICKR, v.offsetY + cy - PICKR, PICKR * 2, PICKR * 2);
  deepCam.position.copy(camera.position); deepCam.quaternion.copy(camera.quaternion); deepCam.updateMatrixWorld();
  deepMat.uniforms.pick.value = 1; deepMesh.geometry = idMesh.geometry; const a = renderer.getClearAlpha(), col = renderer.getClearColor(new THREE.Color()).clone(); renderer.setClearColor(0, 0); renderer.setRenderTarget(deepRT); renderer.clear(); renderer.render(deepScene, deepCam); renderer.readRenderTargetPixels(deepRT, 0, 0, PICKR * 2, PICKR * 2, deepBuf); renderer.setRenderTarget(null); renderer.setClearColor(col, a); deepMat.uniforms.pick.value = 0;
  let best = PICKR, id = 0; for (let y = 0; y < PICKR * 2; y++) for (let x = 0; x < PICKR * 2; x++) { const q = deepBuf[(y * PICKR * 2 + x) * 4 + 2]; if (!q) continue; const r = Math.hypot(x + 0.5 - PICKR, y + 0.5 - PICKR); if (r < best) { best = r; id = q; } }
  const s = id && outline.slots.find(s => s.slot === id - 1); return s ? s.g : null;
}

/* ---------- the glide ---------- */
const FOC = { off: new THREE.Vector3(), to: new THREE.Vector3(), on: false, key: '', stage: -1, tw: null, job: null, group: [], done: new Set(), zoom: 1, theta: 0, phi: 0, cut: null };
const focMin = () => FOC.on ? Math.min(0.3, FOC.zoom * 0.7) : 0.3;
function freeFocus() { FOC.on = false; FOC.key = ''; FOC.job = FOC.tw = null; FOC.to.set(0, 0, 0); FOC.cut = null; FOC.done.clear(); redraw(); }
function dropFocus() { if (!FOC.on && !FOC.job) return; freeFocus(); cam.zoom = 1; }
function resetFocus() { if (FOC.on) cam.zoom = 1; freeFocus(); FOC.off.set(0, 0, 0); CUT.k.value.x = 0; CUT.s = 0; }
/* the way a place faces: across its broad side, away from the middle of the building; a place without a broad side faces away from the middle */
function facing(g, c) {
  const b = bulkOf(slotGeo(g)), ry = g.rotation.y, h = new Float32Array(4), dirs = [0, 6, 2, 5].map(j => DIRS13[j]); [0, 6, 2, 5].forEach((j, i) => h[i] = b.A[j]);
  let k = 0, sum = 1e-6; h.forEach((v, i) => { sum += v; if (v > h[k]) k = i; }); const out = Math.hypot(c.x, c.z) > 3 ? Math.atan2(c.z, c.x) : cam.theta;
  if (h[k] / sum < 0.5) return out;
  fv.copy(dirs[k]).applyAxisAngle(THREE.Object3D.DefaultUp, ry); const a = Math.atan2(fv.z, fv.x); return Math.cos(a - out) >= 0 ? a : a + Math.PI;
}
const turn = a => { a %= Math.PI * 2; return a > Math.PI ? a - Math.PI * 2 : a < -Math.PI ? a + Math.PI * 2 : a; };
/* the camera must stay outside the building: how far out from c along v the model ends */
function wayOut(c, v) {
  let t = 1e9; const R = MG ? 74 : (LM.fitW || FIT_W) / 2, H = STAGE_TOP[Math.min(stage, STAGE_TOP.length - 1)] + 6 || LM.MODEL_H, a = v.x * v.x + v.z * v.z, b = c.x * v.x + c.z * v.z, q = c.x * c.x + c.z * c.z - R * R;
  if (a > 1e-6) t = (-b + Math.sqrt(Math.max(0, b * b - a * q))) / a; if (v.y > 1e-4) t = Math.min(t, Math.max(0, (H - c.y) / v.y)); return Math.max(20, t);
}
function* focusJob(key) {
  let mine = ghosts.filter(g => g.userData.piece.key === key); if (mine.some(isReady)) mine = mine.filter(isReady);      // none can be done yet: show where they will go
  const all = mine.map(g => { const q = slotSpot(g); return { g, c: q.c, r: q.r, a: facing(g, q.c) }; }); if (!all.length) return null;
  let left = all.filter(q => !FOC.done.has(q.g)); if (!left.length) { FOC.done.clear(); left = all; }
  /* start from the one that already faces this way most, and take in the neighbours that face the same way */
  const near = q => Math.abs(turn(q.a - cam.theta)); left.sort((a, b) => near(a) - near(b) || a.c.y - b.c.y); const seed = left[0], w = window.innerWidth, h = window.innerHeight, side = Math.min(FREE.r - FREE.l, FREE.b - FREE.t), T = Math.tan(camera.fov * Math.PI / 360);
  /* no more neighbours than still leaves one place about 44 points wide */
  const span = Math.min(Math.max(26, seed.r * 2.2), Math.max(1, seed.r * 2 * 0.42 * side / 44 - seed.r));
  const group = all.filter(q => q === seed || Math.abs(turn(q.a - seed.a)) < 0.6 && q.c.distanceTo(seed.c) < span), box = new THREE.Box3(); for (const q of group) box.union(new THREE.Box3().setFromCenterAndSize(q.c, new THREE.Vector3(q.r, q.r, q.r).multiplyScalar(1.5)));
  const wide = box.getCenter(new THREE.Vector3()), R = Math.max(4, ...group.map(q => q.c.distanceTo(wide) + q.r * 0.75));
  const want = R / 0.42 * h / Math.max(80, side) / T, v = new THREE.Vector3(), top = maxPhi() - 0.02, ask = (theta, phi, back) => {
    const s = Math.sin(phi); v.set(s * Math.cos(theta), Math.cos(phi), s * Math.sin(theta)); const d = Math.min(cam.base * 0.94, Math.max(want, wayOut(wide, v) + 16));
    if (wide.y + d * Math.cos(phi) < 2) return null;
    probeCam.copy(camera, false); probeCam.position.copy(wide).addScaledVector(v, d); probeCam.lookAt(wide); probeCam.updateMatrixWorld(); const keep = CUT.k.value.x, was = CUT.at.value.clone(); CUT.k.value.x = 0; if (back != null) { CUT.k.value.x = 1; setCut(probeCam, { c: wide, r: cutR, back }); } const m = countSlots(probeCam); CUT.k.value.x = keep; CUT.at.value.copy(was);
    const css = w / PROBE; let part = 0, px = 0, face = 0, got = 0; for (const q of group) { const s2 = outline.slots.find(o => o.g === q.g); if (!s2) continue; fv.copy(probeCam.position).sub(q.c); const dd = fv.length(), a = faceArea(slotGeo(q.g), q.g.rotation.y, fv.divideScalar(dd)) * perUnit(m.h, dd), n = m.n[s2.slot + 1]; face += a; if (n > a * 0.3) got++; const f = Math.min(1, n / Math.max(1, a)); if (f * Math.min(1, n * css * css / 400) > part) { part = f * Math.min(1, n * css * css / 400); px = n * css * css; } }
    return { theta, phi, d, part, px, face, got };
  };
  const cutR = R * 1.25 + 3, tried = []; let best = null; const rate = o => o.part + 0.5 * o.got / group.length;
  const ways = []; for (const phi of [Math.min(1.2, top), 0.8, top]) for (const k of [0, 0.35, -0.35, 0.7, -0.7]) ways.push([k, phi]); ways.push([0, 0.45]); for (const phi of [Math.min(1.2, top), 0.8]) for (const k of [1.1, -1.1, 1.6, -1.6, 2.2, -2.2, Math.PI]) ways.push([k, phi]);
  for (const [i, [k, phi]] of ways.entries()) {
    const o = ask(seed.a + k, phi); if (!o) continue;
    if (!best || rate(o) > rate(best)) best = o; o.k = k; tried.push(o);
    if (o.part > 0.55 && o.got >= group.length * 0.6) return { ...o, c: wide, R, group };
    if (i === 9 && best.part > 0.4) break; yield;
  }
  if (best && best.part >= 0.3) return { ...best, c: wide, R, group };
  /* nowhere to be seen from: open the window, from the sides where the places are largest, a little before them or right at them, and take what shows most */
  { const o = ask(seed.a, 0.3); if (o) { o.k = 0; tried.push(o); } }
  const deep = v => { let m = 0; for (const q of group) { const b = slotGeo(q.g).boundingBox, h = b.getSize(new THREE.Vector3()).multiplyScalar(0.5), l = v.clone().applyAxisAngle(THREE.Object3D.DefaultUp, -q.g.rotation.y); m = Math.max(m, q.c.clone().sub(wide).dot(v) + Math.abs(l.x) * h.x + Math.abs(l.y) * h.y + Math.abs(l.z) * h.z); } return m; };
  tried.sort((a, b) => b.face * (1 - Math.abs(b.k) * 0.12) - a.face * (1 - Math.abs(a.k) * 0.12)); let win = null, n = 0;
  for (const t of [...tried.slice(0, 6), ...tried.filter(q => Math.abs(q.k) > 1).slice(0, 3)]) { const e = deep(new THREE.Vector3(Math.sin(t.phi) * Math.cos(t.theta), Math.cos(t.phi), Math.sin(t.phi) * Math.sin(t.theta)));
    for (const back of [e + 0.8, e * 0.5, 0]) { const o = ask(t.theta, t.phi, back); if (o && (!win || rate(o) > rate(win) * 1.1)) win = { ...o, back }; if (win && win.part > 0.5) break; if (++n % 2 === 0) yield; }
    if (win && win.part > 0.5) break; }
  if (!win || best && best.part >= win.part) return { ...best, c: wide, R, group };
  return { ...win, c: wide, R, group, cut: true, cutR };
}
/* asked for with the button on the card, or by closing the enlarged piece. Free, and it marks nothing: it only goes and looks */
function focusSlots() {
  if (S.phase !== 'play' || !sel || !ghosts.length) return; wake();
  if (MG && !canPlace(sel)) toast('아직 차례가 아닌 자리예요', 1300, 'wait');
  clearHint(); $('coach').hidden = true; if (FOC.key !== sel || FOC.stage !== stage) FOC.done.clear(); FOC.job = focusJob(sel); FOC.key = sel; FOC.stage = stage; cam.tTheta = cam.tPhi = null; tone(520, 0.07, 'sine', 0.08); redraw();
}
function goFocus(r) {
  for (const q of r.group) FOC.done.add(q.g);
  FOC.on = true; FOC.group = r.group.map(q => q.g); FOC.zoom = r.d / cam.base; FOC.theta = r.theta; FOC.phi = r.phi; FOC.to.copy(r.c); FOC.to.y -= tgtY; FOC.n = S.placed.length;
  FOC.cut = r.cut ? { c: r.c.clone(), r: r.cutR, back: r.back } : null; last = performance.now();
  FOC.tw = { t: 0, len: reduceMotion ? 0 : 0.7, th: cam.theta, dt: turn(r.theta - cam.theta), ph: cam.phi, d: cam.dist, o: FOC.off.clone(), ty: TARGET.y }; cam.zoom = FOC.zoom;
}
function tickFocus(dt, now) {
  if (FOC.job) { const t0 = performance.now(); let r; do r = FOC.job.next(); while (!r.done && performance.now() - t0 < 12); redraw(); if (r.done) { FOC.job = null; if (r.value) goFocus(r.value); } }
  if ((FOC.on || FOC.key) && !FOC.job && (S.phase !== 'play' || stage !== FOC.stage || sel !== FOC.key)) dropFocus();
  else if (FOC.on && !FOC.tw && cam.zoom >= 1) { freeFocus(); }
  const w = FOC.tw;
  if (w) {
    if (pts.size) { FOC.tw = null; cam.zoom = cam.dist / cam.base; FOC.to.copy(FOC.off); }      // a finger takes over where the view stands
    else { w.t += dt; const u = w.len ? Math.min(1, w.t / w.len) : 1, k = u * u * (3 - 2 * u); cam.theta = w.th + w.dt * k; cam.phi = w.ph + (FOC.phi - w.ph) * k; cam.dist = w.d + (cam.base * cam.zoom - w.d) * k; FOC.off.lerpVectors(w.o, FOC.to, k); redraw(); if (u >= 1) FOC.tw = null; }
  } else if (FOC.off.distanceToSquared(FOC.to) > 1e-4) { FOC.off.lerp(FOC.to, reduceMotion ? 1 : Math.min(1, dt * 5)); redraw(); }
  /* the window: it stays while the view turns a little, and closes when it turns away, when something is placed, or with the focus */
  if (FOC.cut && !FOC.tw && (Math.abs(turn(cam.theta - FOC.theta)) > 0.75 || Math.abs(cam.phi - FOC.phi) > 0.55 || cam.zoom > FOC.zoom * 1.9 || S.placed.length !== FOC.n)) FOC.cut = null;
  const goal = FOC.cut && !FOC.tw ? 1 : 0; if (FOC.cut) CUT.last = FOC.cut; if (CUT.s !== goal) { CUT.s = reduceMotion ? goal : goal ? Math.min(1, CUT.s + dt * 3.5) : Math.max(0, CUT.s - dt * 4); outline.dirty = true; redraw(); }
}
/* after the camera has been set for this picture */
function setCut(cm, c) {
  const e = cm.matrixWorld.elements; fv.copy(c.c).project(cm); const x = fv.x * 0.5 + 0.5, y = fv.y * 0.5 + 0.5, far = fw3.copy(c.c).sub(cm.position).length(), d = Math.max(cm.near + 1, far - c.back), px = c.r / Math.tan(cm.fov * Math.PI / 360) / far / 2;
  fv.set(-e[8], -e[9], -e[10]).multiplyScalar(d).add(cm.position).project(cm); CUT.at.value.set(x, y, Math.min(0.48, Math.max(0.09, px)), fv.z * 0.5 + 0.5);
}
function aimCut() { CUT.k.value.x = CUT.s; if (CUT.s && CUT.last) setCut(camera, CUT.last); }
/* ---------- the side of a piece that says most: the largest face, as the rack shows it ---------- */
const sideOf = new WeakMap();
function bestSide(p) {
  let s = sideOf.get(p.geo); if (s && s.ry === p.ry) return s;
  const area = (yaw, pitch) => faceArea(p.geo, p.ry, fv.set(Math.cos(pitch) * Math.cos(yaw), Math.sin(pitch), Math.cos(pitch) * Math.sin(yaw))); let most = 0, least = 1e9; const l = [];
  for (let i = 0; i < 24; i++) { const yaw = p.td + i * Math.PI / 12, a = area(yaw, 0.42); l.push([yaw, a]); most = Math.max(most, a); least = Math.min(least, a); }
  l.sort((a, b) => Math.abs(turn(a[0] - p.td)) - Math.abs(turn(b[0] - p.td))); const yaw = area(p.td, 0.42) > most * 0.8 ? p.td : l.find(q => q[1] > most * 0.94)[0];
  const lies = area(yaw, 1) > area(yaw, 0.42) * 1.45; sideOf.set(p.geo, s = { ry: p.ry, yaw, pitch: lies ? 0.95 : 0.42, thin: least < most * 0.5 }); return s;
}
$('insGo').addEventListener('pointerdown', e => e.stopPropagation());      // the well around it turns the piece
/* stages of windows and carvings open with the view that shows most of their places (measured over 80 views each); a fourth value: this side, not the opposite one */
SAGRADA.LOOK = [[/^파사드 구조/, 1.96, 0.5, true], [/^창틀 아치 틀 세/, 2.36, 0.4], [/^창틀 돌/, 1.18, 0.62], [/^서쪽 파사드/, 3.93, 0.62, true], [/^파사드 조각/, 3.14, 1.4, true], [/과일/, 0, 0.5, true], [/^창살과/, 1.96, 0.62]];
PARIS_GOTHIC.LOOK = [[/^창 트레이서리/, 4.71, 1.4, true], [/^납선과/, 5.11, 1.4, true]];
SEOUL_GATE.LOOK = [[/^창호·/, 1.96, 1.4], [/^단청과 현판/, 1.96, 1.4]];
/* ---------- points: every right place earns, a hint costs. One purse per game, saved with it. All the numbers are here ---------- */
const POINTS = { place: 10, streak: 2, streakMax: 10, stage: 30, clean: 30, hint: [150, 200, 250, 300], more: 1.5, round: 5 };
const PURSE = ['pts', 'earned', 'used', 'sMiss', 'sHint'];      // in the purse, earned in all, hints used, and this stage's slips and hints
const basePrice = () => POINTS.hint[S.lvl], hintPrice = () => Math.round(basePrice() * Math.pow(POINTS.more, S.sHint) / POINTS.round) * POINTS.round;
const newPurse = () => { S.pts = basePrice(); S.earned = S.used = S.sMiss = S.sHint = 0; };
/* a kept game; one from before the points brings its hints along at the plain price */
function readPurse(s) { for (const k of PURSE) S[k] = Math.max(0, Math.round(+s[k]) || 0); if (typeof s.pts !== 'number') S.pts = Math.max(0, +s.hints || 0) * basePrice(); }
const putPurse = s => { for (const k of PURSE) s[k] = S[k]; };
const placePoints = n => POINTS.place + Math.min(POINTS.streakMax, POINTS.streak * (n - 1));      // n: how many right ones in a row, this one included
function earn(n) { S.pts += n; S.earned += n; return n; }
/* a stage is done: more for one without a slip. The price of a hint starts afresh */
function stagePoints() { const n = earn(POINTS.stage + (S.sMiss ? 0 : POINTS.clean)); S.sMiss = S.sHint = 0; return n; }
function renderPurse() {
  const c = hintPrice(), ok = S.pts >= c, b = $('hintBtn'), was = $('pts').dataset.n; $('pts').innerHTML = digits(S.pts); $('pts').dataset.n = S.pts; if (String(S.pts).length !== String(was || '').length) dress($('ptsTag')); $('ptsTag').setAttribute('aria-label', '포인트 ' + S.pts);
  if ($('hintN').textContent !== String(c)) { $('hintN').textContent = c; dress($('hintN').parentNode); }
  b.setAttribute('aria-disabled', !ok); b.classList.toggle('short', !ok); if (b.dataset.c !== (ok ? 'orange' : 'slate')) { b.dataset.c = ok ? 'orange' : 'slate'; dress(b); }
  b.setAttribute('aria-label', '힌트, ' + c + '포인트' + (ok ? '' : ', ' + (c - S.pts) + '포인트 모자람'));
}
function payHint() {
  const c = hintPrice(); if (S.pts < c) { toast((c - S.pts) + '포인트 모자라요. 맞추면 쌓여요', 2200, 'wait'); tone(294, 0.12, 'sine', 0.07); return false; }
  S.pts -= c; S.sHint++; S.used++; return true;
}
/* "+12" rises beside the piece and is gone */
function gainPop(p, n, at) {
  if (reduceMotion) return; const e = $('gain'), g = at; g.project(camera); const x = Math.max(FREE.l + 24, Math.min(FREE.r - 24, (g.x * 0.5 + 0.5) * window.innerWidth + 26)), y = Math.max(FREE.t + 30, Math.min(FREE.b - 10, (0.5 - g.y * 0.5) * window.innerHeight - 26));
  e.textContent = '+' + n; e.style.left = x + 'px'; e.style.top = y + 'px'; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop');
}
/* ---------- the time of day: one clock for the whole page ----------
   Day, sunset and night each hold for five minutes and then melt into the next. The vertices carry only a role
   and a shade, so a blend is one small array of uniforms per frame, never a repaint of the model. */
const HOLD = 300, BLEND = reduceMotion ? 60 : 25;                         // seconds
const cyc = { i: 0, t: 0, speed: 1, w: [1, 0, 0], done: null, css: 0, lm: null, pal: null };
const SKY = [['#4fb4f6', '#a4deff', '#ffe7b0'], ['#ee8a4e', '#ffbd78', '#ffedb8'], ['#0c1638', '#1d3262', '#466088']].map(s => s.map(h => new THREE.Color(h)))
/* halfway colours: blue and orange mixed straight would pass through grey */
const SKY_MID = [['#93a9d8', '#ffd2ac', '#ffe9b4'], ['#57557e', '#a08a9c', '#d8b098'], ['#7f97c4', '#f2c8a8', '#ffe6bc']].map(s => s.map(h => new THREE.Color(h)));
const CLOUD = [0.92, 0.7, 0.18];
const TINTS = ['sun', 'sky', 'ground', 'rim', 'glow'], LEVELS_OF = ['sunI', 'hemiI', 'rimI', 'glowK', 'lamp', 'exposure'], mixC = new THREE.Color();
const mixN = (w, a) => w[0] * a[0] + w[1] * a[1] + w[2] * a[2];
const blendC = (out, w, c) => out.setRGB(mixN(w, [c[0].r, c[1].r, c[2].r]), mixN(w, [c[0].g, c[1].g, c[2].g]), mixN(w, [c[0].b, c[1].b, c[2].b]));
const skyBlend = () => { const x = Math.min(1, Math.max(0, (cyc.t - HOLD) / BLEND)); return x * x * (3 - 2 * x); };
function skyWeights() {
  const k = skyBlend(), w = [0, 0, 0];
  if (cyc.i === 2) { w[2] = (1 - k) * (1 - k); w[1] = 2 * k * (1 - k); w[0] = k * k; }      // night turns to day by way of a dawn
  else { w[cyc.i] = 1 - k; w[cyc.i + 1] = k; }
  return w;
}
const sky = { lamp: 0, night: 0 };
function applySky(now, force) {
  const w = cyc.w = skyWeights(), old = cyc.done;
  if (!force && old && Math.abs(w[0] - old[0]) + Math.abs(w[1] - old[1]) + Math.abs(w[2] - old[2]) < 5e-4 && (w.some(v => v === 1) === old.some(v => v === 1))) return;
  cyc.done = w; cyc.fresh = true;
  const P = look().PALETTES, roles = look().ROLE_KEYS; AMBIENT.roles(roles);
  if (cyc.lm !== look()) {
    cyc.lm = look(); cyc.pal = {};
    cyc.pal.roles = P.map(p => roles.map(k => lin(p[k])));
    for (const k of TINTS) cyc.pal[k] = P.map(p => lin(p[k]));
  }
  const q = cyc.pal, out = palU.value;
  for (let r = 0; r < roles.length; r++) blendC(mixC, w, q.roles.map(a => a[r])).toArray(out, r * 3);
  const v = {}; for (const k of LEVELS_OF) v[k] = mixN(w, P.map(p => p[k]));
  const L = LIGHTS[0];
  blendC(L.sun.color, w, q.sun); blendC(L.hemi.color, w, q.sky); blendC(L.hemi.groundColor, w, q.ground); blendC(L.rim.color, w, q.rim);
  L.sun.intensity = v.sunI; L.hemi.intensity = v.hemiI; L.rim.intensity = v.rimI;
  glowU.value = v.glowK; renderer.toneMappingExposure = v.exposure; sky.lamp = v.lamp; sky.night = w[2];
  for (const sp of HALOS) { blendC(sp.material.color, w, q.glow); sp.material.opacity = Math.min(1, sp.userData.o * (0.1 + 0.42 * v.glowK)); }
  for (const l of LAMPS) blendC(l.light.color, w, q.glow);
}
function paintSky(now) {
  const w = cyc.w, still = w.some(v => v === 1), key = w.map(v => v.toFixed(3)).join();
  if (key === cyc.css || (!still && now - cyc.cssAt < 80)) return;       // the page behind the canvas needs no more than a dozen steps a second
  cyc.css = key; cyc.cssAt = now;
  const x = Math.min(1, Math.max(0, (cyc.t - HOLD) / BLEND)), k = 2 * x * x * (3 - 2 * x), a = SKY[cyc.i], m = SKY_MID[cyc.i], b = SKY[(cyc.i + 1) % 3];
  const c = [0, 1, 2].map(i => (k < 1 ? mixC.copy(a[i]).lerp(m[i], k) : mixC.copy(m[i]).lerp(b[i], k - 1)).getStyle());
  document.body.style.backgroundImage = 'linear-gradient(' + c[0] + ' 0%,' + c[1] + ' 48%,' + c[2] + ' 100%)';
  document.querySelector('.clouds').style.opacity = mixN(w, CLOUD).toFixed(3); $('stars-bg').style.opacity = (w[2] * w[2]).toFixed(3);
}
function tickSky(dt, now) {
  if (!document.hidden) cyc.t += dt * cyc.speed;
  while (cyc.t >= HOLD + BLEND) { cyc.t -= HOLD + BLEND; cyc.i = (cyc.i + 1) % 3; }
  S.pal = cyc.i;
  if (S.phase === 'land') { cyc.w = skyWeights(); return; }      // the land asks for the hour itself
  applySky(now); paintSky(now);
}
function setCycle(i, t) { cyc.i = i; cyc.t = t; S.pal = i; applySky(0, true); cyc.css = ''; paintSky(performance.now()); }

/* ---------- HUD + tray ---------- */
function remainingGroups() {
  const map = new Map();
  for (const p of BY_STAGE[stage]) {
    if (placedSet.has(p.id)) continue;
    let g = map.get(p.key);
    if (!g) map.set(p.key, g = { key: p.key, panel: p.panel, trade: p.trade, label: MG ? p.label : '', verb: MG ? p.verb : '', n: 0 });
    g.n++;
  }
  return rackOrder.filter(k => map.has(k)).map(k => map.get(k));
}
function renderTray() {
  if (rackOrder.stage !== stage || rackOrder.of !== BY_STAGE) { orderRack(); rackOrder.stage = stage; rackOrder.of = BY_STAGE; }
  const groups = remainingGroups();
  if (sel && !groups.some(g => g.key === sel)) sel = nextKey(sel);
  if (!sel) sel = nextKey(null);      // something is always in hand
  const left = groups.reduce((s, g) => s + g.n, 0);
  $('trayTag').classList.toggle('long', STAGES[stage].name.length > 7);
  $('trayTag').innerHTML = '<b>' + (MG ? stageLabel(STAGES[stage].name) : STAGES[stage].name).replace('·', '⁠·​') + '</b> <span>' + left + '개 남음</span>';
  const box = $('parts');
  const keep = [box.scrollLeft, box.scrollTop];
  box.innerHTML = groups.map((g, i) =>
    '<button class="part' + (MG && !canPlace(g.key) ? ' wait' : '') + '" type="button" data-k="card" data-s="' + (rackOrder.indexOf(g.key) + 3) + '" data-key="' + g.key + '" aria-pressed="' + (g.key === sel) + '" aria-label="' + (g.verb ? g.verb + ', ' + g.label + ' ' : pieceName(g) + ' 조각 ') + g.n + '개' + (MG && !canPlace(g.key) ? ', 아직 차례가 아님' : '') + '">' +
    '<img src="' + thumbOf(g.key) + '" alt="" width="66" height="66" draggable="false">' +
    (g.n > 1 ? '<span class="count" data-k="tag" data-c="red" data-s="4">×' + g.n + '</span>' : '') + (g.verb ? '<span class="verb" data-k="tag" data-c="' + VERB_C[g.verb] + '" data-s="2">' + g.verb + '</span>' : '') + '</button>').join('');
  dressIn(box);
  box.classList.toggle('few', groups.length < 4);
  [box.scrollLeft, box.scrollTop] = keep;
  renderInspector();
}
/* one candy-striped bar with a notch per stage */
function renderPips() { $('pipFill').innerHTML = '<b></b>' + (STAGES.length > 20 ? [] : STAGES.slice(1)).map((_, i) => '<i style="left:' + (i + 1) * 100 / STAGES.length + '%"></i>').join(''); }
function updateHud() {
  $('stepNum').textContent = stage + 1;
  $('stepOf').textContent = '/ ' + STAGES.length + ' 단계';
  $('stepName').textContent = STAGES[stage].name;
  if (MG) $('stepName').innerHTML = stageLabel(STAGES[stage].name);
  $('stepName').classList.toggle('two', !!MG && STAGES[stage].name.length > 7);
  $('stepName').style.fontSize = MG ? '' : STAGES[stage].name.length > 9 ? '12px' : STAGES[stage].name.length > 7 ? '14px' : '';
  $('miss').innerHTML = digits(S.miss);
  $('time').innerHTML = digits(fmt(S.elapsed));
  renderPurse();
  $('soundIc').innerHTML = ico(S.muted ? 'mute' : 'sound'); $('soundBtn').dataset.c = S.muted ? 'brown' : 'teal'; dress($('soundBtn'));
  $('soundBtn').setAttribute('aria-label', S.muted ? '소리 켜기' : '소리 끄기');
  const all = BY_STAGE.reduce((s, ps) => s + ps.filter(p => placedSet.has(p.id)).length / ps.length, 0) / STAGES.length;
  $('pipFill').firstChild.style.width = (100 * all).toFixed(1) + '%';
  $('pips').setAttribute('aria-valuenow', Math.round(100 * all));
}
let toastT = 0;
/* kind: 'stage' = banner ribbon, 'bad' / 'hint' = notched flag */
function toast(msg, ms, kind) {
  const t = $('toast'), big = kind === 'stage';
  t.classList.remove('on'); t.classList.toggle('big', big); t.classList.toggle('wrap', big && !!MG); t.classList.toggle('far', big && !!MG && msg.length > 11);
  t.dataset.k = big ? 'ribbon' : 'flag'; t.dataset.c = kind === 'hint' || kind === 'wait' ? 'teal' : 'red';
  t.innerHTML = (big ? '<b class="tok" data-k="token" data-c="yellow">' + (stage + 1) + '</b>' : ico(kind === 'hint' ? 'bulb' : kind === 'wait' ? 'glass' : 'x')) + '<span>' + msg + (big && STAGES[stage].cap ? '<small>' + STAGES[stage].cap + '</small>' : '') + '</span>';
  dress(t); dressIn(t); void t.offsetWidth;
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), ms || 1500);
}
function comboPop(n) {
  const c = $('combo');
  c.innerHTML = ico('bolt') + '<span>콤보 ×' + n + '</span>'; dress(c);
  c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop');
}
function shakeTray() { const tray = $('tray'); tray.classList.remove('shake'); void tray.offsetWidth; tray.classList.add('shake'); }

/* ---------- sound ---------- */
let actx = null;
function wake() {
  if (S.muted) return;
  try {
    if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) actx = new AC(); }
    if (actx && actx.state === 'suspended') actx.resume().catch(() => {});
  } catch (e) { actx = null; }
}
function tone(freq, dur, type, vol, delay) {
  if (!actx || S.muted) return;
  try {
    const t = actx.currentTime + (delay || 0);
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(actx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  } catch (e) {}
}
function sfxSnap(combo) {
  const d = reduceMotion ? 0 : 0.22;
  tone(170, 0.06, 'square', 0.07, d);
  tone(500 + Math.min(combo, 16) * 28, 0.1, 'triangle', 0.16, d + 0.01);
}
function sfxWrong() { tone(150, 0.16, 'sawtooth', 0.09); tone(110, 0.2, 'sawtooth', 0.07, 0.06); }
function sfxStage() { [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', 0.14, 0.26 + i * 0.08)); }
function sfxDone() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.28, 'triangle', 0.15, 0.27 + i * 0.11)); }
function buzz(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }

/* ---------- flow ---------- */
function currentStage() {
  for (let i = 0; i < STAGES.length; i++) if (BY_STAGE[i].some(p => !placedSet.has(p.id))) return i;
  return STAGES.length;
}
function setPhase(p) { AMBIENT.setMode(p); redraw(); resetFocus();
  S.phase = p;
  $('intro').hidden = p !== 'intro';
  $('result').hidden = p !== 'done';
  $('hud').hidden = p !== 'play';
  $('tray').hidden = p !== 'play';
  $('tools').hidden = p !== 'play';
  if (p !== 'play') $('coach').hidden = true;
  document.body.classList.toggle('on-land', p === 'land');
  canvas.setAttribute('aria-label', p === 'land' ? '내 땅. 한 손가락으로 이동, 두 손가락으로 확대와 회전' : '3D 조립 화면. 드래그로 회전, 두 손가락으로 확대');
  document.body.classList.toggle('playing', p === 'play'); document.body.classList.toggle('master', p === 'play' && !!MG);
  $('coachText').textContent = MG ? '진한 선은 지금 할 자리, 흐린 선은 아직 아닌 자리, 점선은 안쪽에 가려진 자리예요. 안 보이면 ‘자리 보기’를 누르세요. 맞출수록 쌓이는 포인트로 힌트를 볼 수 있어요.' : '맞는 자리를 찾아 탭하세요. 점선은 안쪽에 가려진 자리예요. 안 보이면 ‘자리 보기’를 누르세요. 맞출수록 포인트가 쌓이고, 포인트로 힌트를 볼 수 있어요.';
  $('picker').hidden = p !== 'intro';
  $('inspect').hidden = p !== 'play';
  $('landBtn').hidden = !done.size; storyDot(); if (p !== 'play') hideStoryCard();
  if (p === 'play') { dressIn($('inspect')); ins.dirty = true; requestAnimationFrame(() => showCard(false)); } else { closeBig(); clearHint(); }
  requestAnimationFrame(fit);
}
function toIntro() {
  sel = null;
  showWhole();
  renderLandmarks(); renderPicks();
  renderPicks();
  setPhase('intro');
  aim(LM.view, 1.26);
}
function startGame(ready) {
  wake();
  if (S.lvl === MASTER_LVL && ready !== true) { startMaster(null); return; }      // cutting the plan takes a moment: behind a sheet
  if (S.lvl !== MASTER_LVL) clearPlay(LM.id);      // asked first, or nothing there
  S.placed = []; placedSet = new Set();
  S.miss = 0; S.combo = 0; S.maxCombo = 0; S.score = 0; newPurse(); S.elapsed = 0;
  sel = null; stage = 0;
  if (loaded !== loadKey(S.lvl, S.ord)) { loadModel(S.lvl, S.ord); applyPalette(); }
  clearSolids(); if (MG) MG.stale = true;
  buildGhosts(); renderPips(); renderTray(); updateHud();
  hideStoryCard(); $('coach').hidden = false;
  setPhase('play');
  aim(LM.view, 1.15);
  toast(STAGES[0].name, MG ? 5000 : 3000, 'stage');
  tone(440, 0.1, 'triangle', 0.12); tone(660, 0.14, 'triangle', 0.12, 0.09);
}
function resume(was) {
  placedSet = new Set(S.placed);
  clearSolids();
  if (MG) MG.stale = true; else for (const p of PIECES) if (placedSet.has(p.id)) addSolid(p, false);
  stage = currentStage();
  if (stage >= STAGES.length) { if (MG) MG.resume(STAGES.length); stage = STAGES.length - 1; finish(true); return; }
  buildGhosts(); sel = ghosts.some(g => g.userData.piece.key === was) ? was : null;
  renderPips(); renderTray(); updateHud();
  storyReach(stage);
  $('coach').hidden = S.placed.length > 0;
  setPhase('play');
}
function place(g) {
  const p = g.userData.piece;
  ghostGroup.remove(g);
  ghosts.splice(ghosts.indexOf(g), 1);
  placedSet.add(p.id); S.placed.push(p.id);
  clearHint(); addSolid(p, true); dropOutline(g);
  S.combo++; S.maxCombo = Math.max(S.maxCombo, S.combo);
  let won = earn(placePoints(S.combo)); const spot = slotSpot(g).c;
  if (MG) sfxMaster(p); else sfxSnap(S.combo);
  buzz(12);
  if (S.combo >= 5 && S.combo % 5 === 0) comboPop(S.combo);
  $('coach').hidden = true;
  if (!ghosts.length) won += stagePoints();
  gainPop(p, won, spot);
  if (!ghosts.length) {
    if (stage < STAGES.length - 1) {
      storyStage(stage); stage++;
      sel = null;
      buildGhosts(); sfxStage();
      toast(STAGES[stage].name, MG ? 4500 : 3000, 'stage');
    } else { updateHud(); finish(false); return; }
  }
  if (MG) { refreshReady(); masterLights(); if (sel && !canPlace(sel)) sel = nextKey(sel); saveMaster(); }
  closeBig(); renderTray(); showCard(true); updateHud(); savePlay();
  fit();
}
function wrong(g) {
  S.miss++; S.sMiss++; S.combo = 0; savePlay();
  g.userData.bad = performance.now() + 380;
  g.material.color.setRGB(1.6, 0.25, 0.25);
  setTimeout(() => g.material.color.setRGB(1, 1, 1), 380);
  shakeTray();
  sfxWrong(); buzz([20, 40, 20]);
  toast(MG && MG.removing ? '지금 고른 것이 아니에요' : MG ? '이 자리에 할 일이 아니에요' : '이 자리의 조각이 아니에요', 1100, 'bad');
  updateHud();
}
function useHint() {
  if (S.phase !== 'play' || !ghosts.length || (hint.key === sel && hinting(performance.now()))) return;
  if (!payHint()) return;
  wake();
  if (MG && !canPlace(sel)) { sel = nextKey(sel); renderTray(); showCard(true); }
  clearHint(); hint.key = sel; hint.job = hintJob();
  saveGame();
  toast(MG && MG.removing ? '들썩이는 것을 걷어 내세요' : MG ? '들썩이는 자리예요' : '들썩이는 자리에 끼우세요', 1600, 'hint');
  tone(880, 0.12, 'sine', 0.1);
  updateHud();
}
function finish(quiet) {
  clearGhosts();
  if (MG) { if (MG.stage < STAGES.length) MG.next(); masterLights(); shadowDirty = true; clearMaster(LM.id); } else clearPlay(LM.id);
  const total = PIECES.length;
  const acc = total / (total + S.miss);
  const stars = MG ? acc >= 0.95 ? 3 : acc >= 0.88 ? 2 : 1 : acc >= 0.92 ? 3 : acc >= 0.78 ? 2 : 1;
  $('stars').innerHTML = starSvg(true) + starSvg(stars >= 2) + starSvg(stars >= 3);
  $('stars').setAttribute('aria-label', '별 3개 중 ' + stars + '개');
  const d = new Date();
  $('rDate').textContent = d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
  $('rLm').textContent = LM.displayName;
  $('rMode').textContent = LEVELS[S.lvl].name + (MG ? ' · ' + STAGES.length + '단계 ' + total + '작업' : '');
  $('rTime').textContent = fmt(S.elapsed);
  $('rMiss').textContent = S.miss;
  $('rCombo').textContent = S.maxCombo;
  $('rScore').textContent = S.earned.toLocaleString('ko-KR'); $('rHint').textContent = S.used + '번';
  const prev = +store(bestKey()) || 0;
  const t = Math.max(1, Math.floor(S.elapsed));
  if (!quiet && (!prev || t < prev)) { store(bestKey(), String(t)); $('rBest').textContent = '새 최고 기록입니다'; }
  else $('rBest').textContent = prev ? '내 최고 기록 ' + fmt(prev) : '';
  hideStoryCard(); openStories(LM.id, storiesOf(LM.id)); $('rStoryN').textContent = '이야기 ' + storyCount(LM.id) + '/' + storiesOf(LM.id).length;
  markDone(LM.id);
  $('landGo').lastChild.textContent = onLand(LM.id) ? '내 땅으로 가기' : '내 땅에 놓기';
  setPhase('done'); if (!quiet) { const r = $('result'); r.style.pointerEvents = 'none'; setTimeout(() => { r.style.pointerEvents = ''; }, 600); }
  aim(LM.view, 1.26);
  if (!quiet) { sfxDone(); buzz([30, 60, 30, 60, 80]); if (!reduceMotion) burst(); }
}
function burst() {
  const p = LM.PALETTES[S.pal];
  conf.length = 0;
  for (let i = 0; i < CONF_N; i++) {
    const a = Math.random() * Math.PI * 2, r = 8 + Math.random() * 30;
    conf.push({
      x: Math.cos(a) * r, y: 30 + Math.random() * 70, z: Math.sin(a) * r,
      vx: Math.cos(a) * (10 + Math.random() * 30), vy: 30 + Math.random() * 50, vz: Math.sin(a) * (10 + Math.random() * 30),
      rx: Math.random() * 6, ry: Math.random() * 6, wx: (Math.random() - 0.5) * 12, wy: (Math.random() - 0.5) * 12
    });
    confMesh.setColorAt(i, lin(p[LM.COLOR_KEYS[i % 4]]));
  }
  confMesh.instanceColor.needsUpdate = true;
  confMesh.visible = true;
  confLife = 4;
}
/* difficulty: the chosen tag is coloured and gets a check token */
function renderPicks() {
  $('levels').innerHTML = LEVELS.map((l, i) => '<button class="pick press" type="button" role="radio" data-v="' + i + '" aria-checked="' + (i === S.lvl) + '" data-k="tag" data-c="' + (i === S.lvl ? ['olive', 'teal', 'red', 'indigo'][i] : 'paper') + '" data-s="' + (i + 2) + '"><b>' + l.name + '</b><small>' + (i === MASTER_LVL ? ico('helmet') : ico('hammer', i > 1 ? 'many' : '').repeat(i + 1)) + (i === MASTER_LVL ? MASTER_COUNT[LM.id][0] : LM.COUNTS[S.ord][i]) + '개</small></button>').join('');
  dressIn($('levels'));
  const best = store(bestKey());
  $('best').textContent = best ? fmt(+best) : '';
  $('best').parentNode.hidden = !best;
  renderSaved();
}
$('levels').addEventListener('click', e => {
  const b = e.target.closest('.pick'); if (!b) return;
  S.lvl = +b.dataset.v; renderPicks(); $('levels').children[S.lvl].focus({ preventScroll: true });
  wake(); tone(560 + 60 * S.lvl, 0.06, 'triangle', 0.08);
});
/* landmarks: one paper card each, on the same rack that holds the pieces while playing */
const LM_THUMB = {"sagrada":"data:image/webp;base64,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","paris_gothic":"data:image/webp;base64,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","seoul_gate":"data:image/webp;base64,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","beijing_temple":"data:image/webp;base64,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","london_bridge":"data:image/webp;base64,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"};
function renderLandmarks() {
  $('lmCards').innerHTML = LANDMARKS.map((l, i) => '<button class="lm" type="button" role="radio" data-v="' + i + '" aria-checked="' + (l === LM) + '" data-k="slot" data-s="' + (i + 3) + '"><span class="shot" data-k="well" data-s="' + (i + 2) + '"><img src="' + LM_THUMB[l.id] + '" alt="" draggable="false"></span><span class="nm sign">' + l.displayName + '</span><span class="ck" data-k="token" data-c="olive">' + ico('check') + '</span>' + (savesOf(l.id).length ? '<span class="sv" data-k="tag" data-c="orange" data-s="4"><span>이어하기</span></span>' : '') + '</button>').join('');
  dressIn($('lmCards')); showLm(); requestAnimationFrame(showLm);
  storyDot(); $('lmName').textContent = LM.displayName; $('lmName').classList.toggle('long', LM.displayName.length > 11);
}
/* bring the chosen card fully onto the rack */
function showLm() {
  const box = $('lmCards'), card = box.querySelector('[aria-checked="true"]');
  if (!card || !box.clientWidth) return;
  requestAnimationFrame(pickerMore);
  const a = card.getBoundingClientRect(), b = box.getBoundingClientRect(), m = 14;
  box.scrollLeft += Math.max(0, a.right + m - b.right) || Math.min(0, a.left - m - b.left);
  box.scrollTop += Math.max(0, a.bottom + m - b.bottom) || Math.min(0, a.top - m - b.top);
}
/* loadModel frees the previous landmark's geometries, materials and pictures before building the next */
function setLandmark(l) {
  if (l === LM) return;
  LM = l;
  loadModel(0, S.ord); applyPalette(); showWhole();
  renderLandmarks(); renderPicks(); fit();
  TARGET.y = tgtY; cam.dist = cam.base; aim(LM.view, 1.26);
}
$('lmCards').addEventListener('click', e => {
  const b = e.target.closest('.lm'); if (!b) return;
  const i = +b.dataset.v;
  if (LANDMARKS[i] !== LM) savedLvl(LANDMARKS[i]); setLandmark(LANDMARKS[i]); $('lmCards').children[i].focus({ preventScroll: true });
  wake(); tone(520, 0.07, 'triangle', 0.09); tone(700, 0.09, 'triangle', 0.09, 0.07);
});

/* =========================================================
   4. Camera, input, loop
   ========================================================= */
const TARGET = new THREE.Vector3(0, LM.MODEL_H * 0.41, 0);
let tgtY = TARGET.y;
const cam = { theta: LM.view, phi: 1.26, zoom: 1, dist: 400, base: 400, tTheta: null, tPhi: null };
function aim(theta, phi) { if (theta != null) cam.tTheta = theta; if (phi != null) cam.tPhi = phi; }

/* The stage is whatever the panels leave free: in landscape the rack (or a side panel) takes a
   strip at the side, in portrait the rack or sheet takes the bottom and the HUD the top. */
const FIT_W = 146, FREE = { l: 0, t: 0, r: 1, b: 1 };
/* While building, frame only as high as the placed pieces and open slots reach (STAGE_TOP). */
const underEaves = () => S.phase === 'play' && paintStage(), maxPhi = () => underEaves() ? 1.65 : 1.5;
const lookOf = () => S.phase === 'play' && LM.LOOK && STAGES[stage] ? LM.LOOK.find(l => l[0].test(STAGES[stage].name)) : null;
function fit() {
  if (cam.phi > maxPhi()) aim(null, 1.4);
  const low = underEaves() ? LM.id + S.lvl + '.' + stage : '';
  if (low !== fit.low) { fit.low = low; if (low && cam.phi < 1.5) aim(null, 1.5); }      // such a stage opens with a look at the walls, not at the roof
  const lk = lookOf(), lid = lk ? LM.id + S.lvl + '.' + stage : ''; if (lid !== fit.look) { fit.look = lid; if (lk) { const t = lk[1] - cam.theta; const hf = lk[3] ? Math.PI * 2 : Math.PI; aim(cam.theta + t - hf * Math.round(t / hf), lk[2]); } }
  if (S.phase === 'land') return;
  const viewTop = S.phase === 'play' ? Math.min(LM.MODEL_H, Math.max(34, STAGE_TOP[stage] + 6)) : LM.MODEL_H;
  const head = S.phase === 'play' ? LM.head || 0 : 0;                 // clearance under the HUD for wide, low models
  const nr = LM.NEAR, at = S.phase !== 'play' ? null : MG ? MG.span[stage] : nr && stage >= nr[0] && stage <= nr[1] ? { lo: nr[2], hi: Math.max(34, STAGE_TOP[stage]), r: nr[3] } : null;      // a wide terrace: come closer while the hall on it is built
  const FIT_H = at ? Math.max(70, (at.hi - at.lo) * 0.9 + at.r * 0.8 + 14 + head * 0.5) : viewTop * 0.86 + 68 + (S.phase === 'play' ? head : -(LM.trim || 0));
  tgtY = at ? (at.hi + at.lo) / 2 + head * 0.2 : viewTop * 0.5 - 9 + head * 0.4;
  const w = window.innerWidth, h = window.innerHeight;
  if (!w || !h) return;
  if (canvas.width !== Math.floor(w * PR) || canvas.height !== Math.floor(h * PR)) renderer.setSize(w, h, false);
  camera.aspect = w / h;
  let top = 0, bottom = 0, left = 0, right = 0;
  if (!$('picker').hidden) { const r = $('picker').getBoundingClientRect(); if (r.width < w * 0.75) right = w - r.left; else top = r.bottom; }
  for (const id of ['tray', 'intro', 'result']) {
    if ($(id).hidden) continue;
    const r = $(id).getBoundingClientRect();
    if (r.width < w * 0.75) { if (r.left < w / 2) left = Math.max(left, r.right); else right = Math.max(right, w - r.left); }
    else {
      bottom = Math.max(bottom, h - r.top);
      if (id === 'tray') document.documentElement.style.setProperty('--tray-h', Math.round(h - r.top) + 'px');
    }
  }
  if (!$('hud').hidden) {
    const r = $('hud').getBoundingClientRect();
    if (bottom > 0) top = r.bottom; else { left = Math.max(left, r.right * 0.42); bottom = 44; }
  }
  if (S.phase === 'play') {
    if (w > h) left = Math.max(left, $('inspect').getBoundingClientRect().right + 4);      // landscape: the inspector takes the left edge
    else bottom = Math.max(bottom, h - $('tools').getBoundingClientRect().top + 4);         // portrait: it sits on the rack, below the buttons
  }
  bottom = Math.min(bottom, h * 0.62); left = Math.min(left, w * 0.5);
  FREE.l = left; FREE.t = top; FREE.r = w - right; FREE.b = h - bottom;
  const fw = Math.max(160, w - left - right), fh = Math.max(140, h - top - bottom);
  const vf = camera.fov * Math.PI / 180;
  const hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
  const dW = ((at ? Math.max(92, Math.min(FIT_W, at.r * 2 + 18)) : LM.fitW || FIT_W) / 2) / Math.tan(hf / 2) * (w / fw);
  const dH = (FIT_H / 2) / Math.tan(vf / 2) * (h / fh);
  cam.base = Math.max(dW, dH);
  camera.setViewOffset(w, h, Math.round((right - left) / 2), Math.round((bottom - top) / 2), w, h);
  camera.updateProjectionMatrix(); redraw();
}
window.addEventListener('resize', () => { fit(); ins.dirty = true; if (S.phase === 'play') showCard(false); });
window.addEventListener('orientationchange', () => setTimeout(fit, 250));

const pts = new Map();
let pinch = 0;
canvas.addEventListener('pointerdown', e => {
  if (S.phase === 'land') return;
  try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
  pts.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), moved: false });
  if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); a.moved = b.moved = true; }
  lastInput = performance.now();
  cam.tTheta = cam.tPhi = null;
});
canvas.addEventListener('pointermove', e => {
  const p = pts.get(e.pointerId);
  if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  p.x = e.clientX; p.y = e.clientY;
  lastInput = performance.now();
  if (pts.size === 1) {
    if (!p.moved && Math.hypot(p.x - p.sx, p.y - p.sy) > 9) p.moved = true;
    if (p.moved) {
      cam.theta += dx * 0.0085;
      cam.phi = Math.max(0.2, Math.min(maxPhi(), cam.phi - dy * 0.0065));
    }
  } else if (pts.size === 2) {
    const [a, b] = [...pts.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinch > 0 && d > 0) cam.zoom = Math.max(focMin(), Math.min(1.5, cam.zoom * pinch / d));
    pinch = d;
  }
});
function endPointer(e, cancelled) {
  const p = pts.get(e.pointerId);
  pts.delete(e.pointerId);
  if (pts.size < 2) pinch = 0;
  if (!p || cancelled) return;
  if (!p.moved && performance.now() - p.t < 450 && S.phase === 'play') tap(e.clientX, e.clientY);
}
canvas.addEventListener('pointerup', e => endPointer(e, false));
canvas.addEventListener('pointercancel', e => endPointer(e, true));
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  if (S.phase === 'land') return;
  cam.zoom = Math.max(focMin(), Math.min(1.5, cam.zoom * (e.deltaY > 0 ? 1.08 : 0.93)));
  lastInput = performance.now();
}, { passive: false });
document.addEventListener('gesturestart', e => e.preventDefault());

/* only what can be seen counts: a slot behind stone or behind another slot has to be turned into view first */
function tap(cx, cy) {
  wake();
  if (!ghosts.length) return;
  const { front, hit, wait, deep } = pickSlot(cx, cy, sel);
  if (hit) place(hit); else if (wait) early(wait); else if (front) wrong(front); else if (deep) toast('안쪽의 다른 자리예요', 1100, 'wait');
}

$('parts').addEventListener('click', e => {
  const btn = e.target.closest('.part');
  if (!btn) return;
  wake();
  sel = btn.dataset.key;
  for (const el of $('parts').children) el.setAttribute('aria-pressed', String(el.dataset.key === sel));
  renderInspector();
  if (sel) tone(700, 0.05, 'triangle', 0.08);
});
$('startBtn').addEventListener('click', goStart);
$('againBtn').addEventListener('click', () => startGame());
$('wayBtn').addEventListener('click', () => { if (MG) behindSheet(LM.displayName + ' 준비하는 중', () => { toIntro(); fit(); endSheet(); }); else toIntro(); });
/* portrait tip: once per session, gone by itself; it floats over the sky and never moves the camera */
const turnMq = window.matchMedia('(orientation: portrait)');
function turnTip() {
  if (!turnMq.matches || S.phase === 'done') return;
  let seen = false;
  try { seen = sessionStorage.getItem('landmark.turnTip') === '1'; sessionStorage.setItem('landmark.turnTip', '1'); } catch (e) {}
  if (seen || turnTip.done) return;
  turnTip.done = true; $('turnTip').hidden = false; dressIn($('turnTip')); dress($('turnTip'));
  setTimeout(() => { $('turnTip').hidden = true; }, 5000);
}
$('turnTipClose').addEventListener('click', () => { $('turnTip').hidden = true; });
window.addEventListener('resize', () => requestAnimationFrame(showLm));
if (turnMq.addEventListener) turnMq.addEventListener('change', turnTip);
turnTip();
$('hintBtn').addEventListener('click', useHint);
$('soundBtn').addEventListener('click', () => { S.muted = !S.muted; if (!S.muted) { wake(); tone(660, 0.08, 'triangle', 0.1); } updateHud(); });

const dummy = new THREE.Object3D();
let last = performance.now(), hudClock = 0; loop.eye = new Array(32).fill(0);
const hour = { w: cyc.w, i: 0, t: 0 };
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));      // after a long load the frame's own time can lie before last
  sampleQ(now); benchQ(); perfTag(now);
  tickSky(Math.min(1, (now - last) / 1000), now);
  last = now;
  if (S.phase === 'land') { AMBIENT.update(dt, now); return; }

  if (S.phase === 'play' && !document.hidden && $('pause').hidden && $('story').hidden) {
    S.elapsed += dt;
    hudClock += dt;
    if (hudClock > 0.25) { hudClock = 0; $('time').innerHTML = digits(fmt(S.elapsed)); }
  }

  const idle = now - lastInput > 2500 && !pts.size && awake(now);
  if (S.phase !== 'play' && idle && !reduceMotion) cam.theta += dt * 0.2;
  tickFocus(dt, now);
  if (cam.tTheta != null) {
    let d = (cam.tTheta - cam.theta) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
    cam.theta += d * Math.min(1, dt * 4);
    if (Math.abs(d) < 0.01) cam.tTheta = null;
  }
  if (cam.tPhi != null) {
    cam.phi += (cam.tPhi - cam.phi) * Math.min(1, dt * 4);
    if (Math.abs(cam.tPhi - cam.phi) < 0.005) cam.tPhi = null;
  }
  if (!FOC.tw) cam.dist += (cam.base * cam.zoom - cam.dist) * Math.min(1, dt * 8);
  TARGET.y += (tgtY - TARGET.y) * Math.min(1, dt * 6);
  const sp = Math.sin(cam.phi);
  camera.position.set(
    TARGET.x + FOC.off.x + cam.dist * sp * Math.cos(cam.theta),
    Math.max(FOC.on ? 1.5 : -1e9, TARGET.y + FOC.off.y + cam.dist * Math.cos(cam.phi)),
    TARGET.z + FOC.off.z + cam.dist * sp * Math.sin(cam.theta));
  camera.lookAt(fw3.copy(TARGET).add(FOC.off)); camera.updateMatrixWorld(); aimCut(); sortSlots(now);

  if (AMBIENT.sunlight(LIGHTS[0].sun, awake(now))) shadowDirty = true;
  /* while something moves, weaker phones redraw the shadows less often, or only once it has come to rest */
  const stir = anims.length > 0 || !!(MG && MG.fx.length), nth = tierNow().every, shadowNow = stir ? nth > 0 && picture % nth === 0 : shadowDirty;
  shadowDirty = stir && !shadowNow;
  /* pieces dropping into place, with one small bounce */
  for (let i = anims.length - 1; i >= 0; i--) {
    const a = anims[i];
    a.t += dt;
    const fall = Math.min(1, a.t / 0.22);
    if (fall < 1) a.m.position.y = a.y + DROP * (1 - fall * fall);
    else {
      const u = Math.min(1, (a.t - 0.22) / 0.18);
      a.m.position.y = a.y + 1.6 * Math.sin(Math.PI * u);
      if (u >= 1) { a.m.position.y = a.y; anims.splice(i, 1); settle(a.p); shadowDirty = true; }
    }
  }

  for (const L of LAMPS) L.light.intensity = (L.act ? placedSet.has(L.act.id) : L.piece.mesh.parent === solidGroup) ? sky.lamp : 0;

  /* open slots breathe; hinted ones hop */
  const breathe = reduceMotion || !awake(now) ? 0.42 : 0.32 + 0.16 * (0.5 + 0.5 * Math.sin(now / 420));
  tickHint(now);
  for (const g of ghosts) {
    /* every open slot looks the same whatever is in hand; only a hint singles one out */
    const on = g === hint.g, k = !on ? 0 : reduceMotion ? 0.8 : 0.5 + 0.5 * Math.sin(now / 140);
    g.material.opacity = on ? 0.62 + 0.2 * k : S.lvl === 2 ? breathe * 1.4 : breathe;      // plain plaster silhouettes need a little more body
    g.material.emissive.setRGB(k * 0.42 + (on ? 0.1 : 0), k * 0.3 + (on ? 0.07 : 0), 0);
    if (MG) { const bad = g.userData.bad > now; g.visible = on || bad; if (bad) g.material.opacity = 0.6; }      // on this level a slot is only its outline
    g.position.y = g.userData.piece.oy + (on && !reduceMotion ? Math.abs(Math.sin(now / 140)) * 4 : 0);
  }

  if (confLife > 0) {
    confLife -= dt;
    for (let i = 0; i < conf.length; i++) {
      const c = conf[i];
      c.vy -= 80 * dt;
      c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt;
      if (c.y < 4) { c.y = 4; c.vy *= -0.35; c.vx *= 0.7; c.vz *= 0.7; }
      c.rx += c.wx * dt; c.ry += c.wy * dt;
      dummy.position.set(c.x, c.y, c.z);
      dummy.rotation.set(c.rx, c.ry, 0);
      const s = Math.min(1, confLife / 0.5);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      confMesh.setMatrixAt(i, dummy.matrix);
    }
    confMesh.instanceMatrix.needsUpdate = true;
    if (confLife <= 0) confMesh.visible = false;
  }

  if (MG) MG.tickFx(dt);
  /* is there anything new to see? */
  camera.updateMatrixWorld(); const eye = [...camera.matrixWorld.elements, ...camera.projectionMatrix.elements], turned = eye.some((v, i) => Math.abs(v - loop.eye[i]) > 1e-3 * (i > 11 && i < 15 ? 10 : 1) * (i > 11 ? 1 : 0.1));
  const flash = MG && ghosts.some(g => g.userData.bad > 0 && now - g.userData.bad < 120), breath = !MG && !reduceMotion && ghosts.length > 0 && S.phase === 'play' && awake(now);
  const must = wantDraw || turned || stir || shadowNow || shadowDirty || confLife > 0 || hint.g || hint.job || flash || outline.dirty || ins.dirty || pts.size > 0, slow = now - lastDraw > 48 && (cyc.fresh || breath) || now - lastDraw > 100 && AMBIENT.stirs(!!MG && S.phase === 'play');
  if (document.hidden) return;
  renderer.info.autoReset = false; renderer.info.reset();
  const solo = [MG && S.phase === 'play' && MG.tickPics(), tickInspector(now, dt)].some(Boolean);
  if (must || slow || solo) {
    wantDraw = cyc.fresh = false; loop.eye = eye; picture++; tickOutline(); sizeHalos(); CUT.k.value.z = canvas.width; CUT.k.value.w = canvas.height;
    renderer.shadowMap.needsUpdate = shadowNow && !!tierNow().shadow;
    renderer.render(scene, camera);
    lastDraw = now; Q.drew = true; Q.calls = renderer.info.render.calls; Q.tris = renderer.info.render.triangles;
  }
  renderer.info.autoReset = true;
  AMBIENT.update(dt, now);
}

/* =========================================================
   내 땅: a wide open land on which the finished landmarks are placed and decorated.
   Needs the global THREE (r128). Everything else comes in through World.open(options); see world_notes.md.
   World units are the landmarks' own units. +x east, +y up, +z south; the default camera looks north.
   ========================================================= */
const World = (() => {
'use strict';
const VERSION = 1, SAVE_KEY = 'landmark.world.v1', MAX_PROPS = 400, UNDO_MAX = 40;
const N = 481, CELL = 4.2, SIZE = (N - 1) * CELL, HALF = SIZE / 2, CH = 24, NC = (N - 1) / CH;      // fine height grid, 20 x 20 chunks
const EN = 121, ECELL = SIZE / (EN - 1);                                                         // coarse grid of the player's terrain edits
const PN = 1024, LN = 512, LIMIT = 850;                                                          // path map, lamp map, playable half-width
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const hash = (x, y) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1103515245); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const lin = h => new THREE.Color(h).convertSRGBToLinear();

/* ---------- the three skies. Only the land's own colours live here: landmark colours and the light itself
   are read from the landmark objects' PALETTES, so the land follows whatever the game uses ---------- */
const SKIES = [
  { top: '#3f97e2', mid: '#93d0f4', hor: '#e8efe0', ridge0: '#7ba39a', ridge1: '#9bbcc4', cloud: '#fff8ec', cloudA: 0.95, stars: 0,
    grass: '#80a54c', grass2: '#6c9242', sand: '#dfc48a', rock: '#9a8b76', stone: '#cfbd9c', dirt: '#ae7d50', shallow: '#62bdb8', water: '#2f94a4', deep: '#1f7086', foam: '#eef8f0', lamp: 0, glow: 0.22, boost: 1 },
  { top: '#d9785a', mid: '#ffb273', hor: '#ffe2a8', ridge0: '#a27a6c', ridge1: '#cda07c', cloud: '#ffd9b0', cloudA: 0.85, stars: 0,
    grass: '#768d42', grass2: '#667d39', sand: '#e2bd80', rock: '#9c7e68', stone: '#d2b48c', dirt: '#aa7248', shallow: '#78b3a4', water: '#3f8a96', deep: '#31677c', foam: '#ffeccb', lamp: 0.7, glow: 0.9, boost: 1 },
  { top: '#0b1432', mid: '#1c3160', hor: '#46618a', ridge0: '#263a52', ridge1: '#33496a', cloud: '#7585a4', cloudA: 0.35, stars: 1,
    grass: '#4c6632', grass2: '#40582b', sand: '#92886f', rock: '#6a665f', stone: '#a29a88', dirt: '#6e5540', shallow: '#356f7c', water: '#1a4e63', deep: '#0f3448', foam: '#a9bcc4', lamp: 1, glow: 1.35, boost: 1.05 }
];
const LAND_KEYS = ['grass', 'grass2', 'sand', 'rock', 'stone', 'dirt', 'shallow', 'water', 'deep', 'foam'], SKY_KEYS = ['top', 'mid', 'hor', 'ridge0', 'ridge1', 'cloud'];
const PROP_ROLES = ['leaf', 'leaf2', 'pine', 'cypress', 'blossom', 'blossom2', 'trunk', 'stone', 'stone2', 'wood', 'wood2', 'iron', 'lampglass', 'red', 'yellow', 'white', 'violet', 'water', 'foam', 'cloth', 'soil', 'reed'];
const PROP_DAY = ['#3fa03a', '#5cba3c', '#2c8450', '#24784a', '#f58fb0', '#ffc0d2', '#8c5630', '#cbb792', '#a08c70', '#c17a3a', '#8d4f26', '#3d4248', '#ffd98a', '#e0402f', '#ffc928', '#fff3dc', '#8f4fc4', '#22afc0', '#e9fff6', '#1c7f8c', '#8a5a36', '#86bb3a'];
const tintHex = (h, k) => { const c = new THREE.Color(h); return k === 1 ? c.multiply(new THREE.Color('#ffe2c0')).lerp(new THREE.Color('#ff9a4a'), 0.08) : c.lerp(new THREE.Color('#4d5358'), 0.2).multiplyScalar(0.84); };

/* ---------- how each landmark's own base meets the land ----------
   ground: its height in the model that is laid on the land; drop: triangles wholly below this are left out (floating rock, soil, water disc);
   fp: footprint super-ellipse [a, b, n]; hole: where the land surface is cut away under solid paving; moat: sits at water level in its own ring of water */
const BASES = {
  sagrada:      { ground: 2.3, drop: 2.36, fp: [63, 57, 2.9], hole: [52, 46, 3.6], low: [4.2, 2.6], grass: ['grass'] },
  paris_gothic: { ground: 0.9, drop: 0.98, fp: [73, 58, 2.5], hole: [60, 35.4, 3], moat: [69, 52.5, 2.5], isle: [62, 37, 3], low: [3.9, 1.5], grass: ['grass'] },
  seoul_gate:   { ground: 4.9, drop: 4.67, fp: [70, 56, 2.5], hole: [46, 45, 2.6], low: [3.2, 1.25], grass: ['grass'] }
};
const LS = 1.6;                                  // landmarks stand this much larger than they are modelled, so that a tree beside one is small
const baseOf = lm => { const b = Object.assign({}, rawBase(lm)), up = e => e && [e[0] * LS, e[1] * LS, e[2]]; b.drop0 = b.drop; for (const k of ['fp', 'hole', 'moat', 'isle']) b[k] = up(b[k]); b.ground *= LS; return b; };
const rawBase = lm => lm.world || BASES[lm.id] || { ground: 2.3, drop: 0, fp: [66, 58, 2.5], hole: null, grass: ['grass'] };
/* signed distance (along the ray from the centre) to a super-ellipse */
const seDist = (x, z, e, grow) => { const r = Math.hypot(x, z); if (r < 1e-4) return -Math.min(e[0], e[1]); const rho = Math.pow(Math.pow(Math.abs(x / e[0]), e[2]) + Math.pow(Math.abs(z / e[1]), e[2]), 1 / e[2]); return r - r / rho - (grow || 0); };
const sePoint = (t, e, grow) => { const c = Math.cos(t), s = Math.sin(t), r = Math.pow(Math.pow(Math.abs(c / e[0]), e[2]) + Math.pow(Math.abs(s / e[1]), e[2]), -1 / e[2]) + (grow || 0); return [r * c, r * s]; };
/* local (model) <-> land. rot is the three.js rotation.y */
const toLocal = (p, x, z) => { const c = Math.cos(p.rot), s = Math.sin(p.rot), dx = x - p.x, dz = z - p.z; return [dx * c - dz * s, dx * s + dz * c]; };
const toLand = (p, x, z) => { const c = Math.cos(p.rot), s = Math.sin(p.rot); return [p.x + x * c + z * s, p.z - x * s + z * c]; };

/* ---------- the natural land ---------- */
const riverX = z => 40 + 0.42 * z + 110 * Math.sin(z / 190) + 35 * Math.sin(z / 71 + 1);
const riverSlope = z => 0.42 + 110 / 190 * Math.cos(z / 190) + 35 / 71 * Math.cos(z / 71 + 1);
const riverDist = (x, z) => Math.abs(x - riverX(z)) / Math.hypot(1, riverSlope(z));
const HILLS = [[-560, -520, 210, 40], [-330, -760, 260, 56], [430, -640, 240, 46], [-760, 60, 190, 34], [-420, 640, 170, 20], [620, -210, 150, 22], [160, -470, 120, 13], [-140, 330, 130, 9], [-520, 220, 120, 11]];
const seaAt = (x, z) => { const u = x * 0.66 - z * 0.75; return x * 0.75 + z * 0.66 - (570 + 62 * Math.sin(u / 230) + 22 * Math.sin(u / 87 + 2)); };
function landH(x, z) {
  const rd = riverDist(x, z), s = seaAt(x, z), open = ss(26, 260, rd) * (1 - ss(-260, -20, s));
  let h = 4.4 + 4.2 * (noise(x / 210 + 9, z / 210) - 0.5) + 1.7 * (noise(x / 67, z / 67 + 4) - 0.5), up = 0;
  for (const g of HILLS) { const d = ((x - g[0]) ** 2 + (z - g[1]) ** 2) / (g[2] * g[2]); if (d < 6) up += g[3] * Math.exp(-d); }
  const e = Math.max(-z, -x, Math.min(x, 1e9) - 60, z - 60);
  up += ss(850, 1500, e) * (70 + 90 * noise(x / 300 + 3, z / 300 + 7)) + ss(840, 1010, e) * 16 * noise(x / 90, z / 90);
  h += up * open * (0.86 + 0.28 * noise(x / 95 + 1, z / 95));
  h = lerp(h, -10, ss(-95, 125, s));
  return lerp(h, Math.min(h, -4.6), (1 - ss(9, 38, rd)) * ss(-1290, -1090, z));
}

/* =========================================================  shaders  ========================================================= */
const U = {                                         // shared by every material of the land
  tData: { value: null }, tPath: { value: null }, tLight: { value: null }, uLamp: { value: 0 }, cLamp: { value: new THREE.Color() },
  uHoleA: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uHoleB: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uFine: { value: 0.3 },
  uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uRidge0: { value: new THREE.Color() }, uRidge1: { value: new THREE.Color() }, uStars: { value: 0 }, uSunCol: { value: new THREE.Color() }, uSunDir: { value: new THREE.Vector3() }, uHalo: { value: 0 }, cHalo: { value: new THREE.Color() }
};
for (const k of LAND_KEYS) U['c_' + k] = { value: new THREE.Color() };
const GLSL_COMMON = `
  varying vec3 vW;
  uniform sampler2D tData, tPath, tLight; uniform float uLamp; uniform vec3 cLamp;
  uniform vec3 ${LAND_KEYS.map(k => 'c_' + k).join(', ')};
  float hsh(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
  float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hsh(i), hsh(i + vec2(1, 0)), f.x), mix(hsh(i + vec2(0, 1)), hsh(i + vec2(1, 1)), f.x), f.y); }
  vec2 dataUv(vec2 p){ return (p / ${CELL.toFixed(1)} + ${((N - 1) / 2).toFixed(1)} + 0.5) / ${N.toFixed(1)}; }`;
const WORLD_POS = '#include <begin_vertex>\n  vW = (modelMatrix * vec4(position, 1.0)).xyz;';
const LAMP_ADD = '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * cLamp * uLamp * texture2D(tLight, vW.xz / ' + SIZE.toFixed(1) + ' + 0.5).r;';
const TERRAIN_COL = `
  {
    vec4 d = texture2D(tData, dataUv(vW.xz));
    for (int i = 0; i < 4; i++) { vec4 A = uHoleA[i], B = uHoleB[i]; if (B.w < 0.5) continue; vec2 q = vW.xz - A.xy, l = vec2(q.x * A.z - q.y * A.w, q.x * A.w + q.y * A.z); if (pow(abs(l.x / B.x), B.z) + pow(abs(l.y / B.y), B.z) < 1.0) discard; }
    float px = max(fwidth(vW.x), fwidth(vW.z)), pad = d.a, near = clamp(1.5 - px * 2.2, 0.0, 1.0);
    float wob = ns(vW.xz * 0.23) - 0.5, wob2 = ns(vW.xz * 0.9) - 0.5;
    /* grass: two near greens that melt into each other in broad patches, and small painted tufts close up */
    float tone = smoothstep(0.44, 0.56, d.b + wob * 0.05);
    vec3 col = mix(c_grass, c_grass2, tone * 0.7 * (1.0 - pad)) * (1.0 + 0.05 * wob);
    vec2 gp = vW.xz / 5.2, gc = floor(gp), gf = fract(gp) - 0.5; float r1 = hsh(gc), r2 = hsh(gc + 17.0);
    gf -= vec2(r1 - 0.5, r2 - 0.5) * 0.55; vec2 g2 = vec2(abs(gf.x) - 0.045 - max(0.0, -gf.y) * 0.45, gf.y);
    float tuft = (1.0 - smoothstep(0.016, 0.034, abs(g2.x))) * step(-0.17, gf.y) * step(gf.y, 0.03) * step(0.45, r2);
    col *= 1.0 - 0.17 * tuft * near;
    float fleck = (1.0 - smoothstep(0.03, 0.05, length(gf + vec2(0.24, 0.1)))) * step(0.9, r1); col = mix(col, vec3(1.0, 0.92, 0.6), fleck * near * 0.8 * (1.0 - pad));
    /* bare rock on the steep high parts, sand by the water */
    float rk = smoothstep(0.5, 0.56, d.g * 2.0 - 1.0 + wob * 0.2) * step(0.5, d.g); col = mix(col, c_rock * (0.94 + 0.12 * step(0.5, ns(vW.xz * 0.12 + vW.y * 0.3))), rk);
    float h = d.r * 24.0 - 12.0, sd = (1.0 - d.g * 2.0) * step(d.g, 0.499), sand = smoothstep(0.42, 0.5, sd + wob * 0.22);
    col = mix(col, c_grass2 * 0.94, smoothstep(0.3, 0.36, sd + wob * 0.22) * (1.0 - sand));
    vec3 sandC = c_sand * (1.0 - 0.13 * (1.0 - smoothstep(0.45, 0.6, vW.y + wob * 0.5))) * (1.0 + 0.05 * wob2 * near); col = mix(col, sandC, sand);
    /* painted ground and paths, from a distance map so their edges stay crisp */
    vec4 pm = (texture2D(tPath, vW.xz / ${SIZE.toFixed(1)} + 0.5) - 0.50196) * 15.94; float aa = clamp(px * 0.8, 0.09, 1.4);
    float e = wob * 0.9 + wob2 * 0.35, keep = smoothstep(0.1, 0.5, vW.y);
    { float s = pm.b + wob * 1.6; col = mix(col, c_grass2 * 0.94, smoothstep(-0.8 - aa, -0.8 + aa, s)); col = mix(col, c_sand * (1.0 + 0.05 * wob2 * near), smoothstep(-aa, aa, s)); }
    if (pm.a > -1.0) { vec2 t = vW.xz / 4.6, c = floor(t), f = abs(fract(t) - 0.5); float j = smoothstep(0.455 - px * 0.2, 0.475, max(f.x, f.y)); vec3 pv = c_stone * (0.97 + 0.1 * (hsh(c) - 0.5)) * (1.0 - 0.2 * j * near); pv = mix(c_stone * 0.74, pv, smoothstep(0.7, 0.7 + 2.0 * aa, pm.a)); col = mix(col, pv, smoothstep(-aa, aa, pm.a)); }
    { float s = pm.g + e; vec3 dt = c_dirt * (1.0 + 0.1 * smoothstep(0.5, 2.6, s)); vec2 t = vW.xz / 2.3, c = floor(t), f = fract(t) - 0.5 - (vec2(hsh(c), hsh(c + 9.0)) - 0.5) * 0.6; dt = mix(dt, c_stone * 0.96, (1.0 - smoothstep(0.1, 0.14, length(f * vec2(1.0, 1.4)))) * step(0.72, hsh(c + 3.0)) * near);
      col = mix(col, c_dirt * 0.72, smoothstep(-0.75 - aa, -0.75 + aa, s) * keep); col = mix(col, dt, smoothstep(-aa, aa, s) * keep); }
    if (pm.r > -2.0) { float s = pm.r + wob2 * 0.35;                       // cobbles: jittered cells with dark joints
      vec2 t = vW.xz / 2.05, c = floor(t), f = fract(t); float a = 9.0, b = 9.0, id = 0.0;
      if (near > 0.0) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(x, y), q = o + 0.5 + (vec2(hsh(c + o), hsh(c + o + 31.0)) - 0.5) * 0.62 - f; float l = dot(q, q); if (l < a) { b = a; a = l; id = hsh(c + o + 7.0); } else b = min(b, l); }
      float j = near > 0.0 ? 1.0 - smoothstep(0.05, 0.05 + 0.06 + px * 0.25, sqrt(b) - sqrt(a)) : 0.0; vec3 st = c_stone * mix(0.97, (0.9 + 0.2 * id) * (1.0 - 0.36 * j), near);
      col = mix(col, c_stone * 0.62, smoothstep(-0.6 - aa, -0.6 + aa, s) * keep); col = mix(col, st, smoothstep(-aa, aa, s) * keep); }
    diffuseColor.rgb = col;
  }`;
const WATER_COL = `
  {
    vec4 d = texture2D(tData, dataUv(vW.xz)); float out1 = max(abs(vW.x), abs(vW.z)) - ${(HALF - 6).toFixed(1)}, dep = 12.0 - d.r * 24.0;
    float w1 = ns(vW.xz * 0.11), px = max(fwidth(vW.x), fwidth(vW.z)), w2 = mix(0.5, ns(vW.xz * 0.37), clamp(1.6 - px * 0.7, 0.0, 1.0));
    dep = mix(dep, 7.5, clamp(out1 / 60.0, 0.0, 1.0));
    vec3 col = mix(c_shallow, c_water, smoothstep(0.9, 1.7, dep + w1 * 0.7)); col = mix(col, c_deep, smoothstep(4.2, 9.0, dep + w1) * 0.85);
    /* long flat glints */
    vec2 t = vW.xz / vec2(34.0, 7.5); t.x += 0.5 * mod(floor(t.y), 2.0); vec2 c = floor(t), f = fract(t) - 0.5; float r = hsh(c), len = 0.16 + 0.26 * hsh(c + 5.0); f.y += 0.05 * sin(f.x * 9.0 + r * 6.0) + (r - 0.5) * 0.4;
    float th = 0.075 * (1.0 - smoothstep(0.0, len, abs(f.x))); float gl = step(0.35, hsh(c + 2.0)) * (1.0 - smoothstep(th - 0.01, th + 0.02 + px * 0.05, abs(f.y))) * step(abs(f.x), len);
    col = mix(col, c_shallow, gl * 0.55 * clamp(1.6 - px * 0.55, 0.0, 1.0));
    float ed = 0.42 + 0.3 * w2; col = mix(col, c_foam, (1.0 - smoothstep(ed - 0.05, ed + 0.05, dep)) * 0.95); float l2 = abs(dep - 1.05 - 0.35 * w1); col = mix(col, c_foam, (1.0 - smoothstep(0.04, 0.12, l2)) * step(0.42, w2) * 0.45);
    diffuseColor.rgb = col;
  }`;
const COURSES = `
  if (vGlow < -0.5) {
    float cv = vST.y, cw = fwidth(cv), cr = floor(cv), cf = fract(cv);
    float joint = 1.0 - smoothstep(0.05, 0.07 + cw, min(cf, 1.0 - cf)), id = cr;
    if (vGlow > -1.5) { float cu = vST.x + 0.5 * mod(cr, 2.0), uw = fwidth(cu), uf = fract(cu); joint = max(joint, 1.0 - smoothstep(0.03, 0.045 + uw, min(uf, 1.0 - uf))); id += floor(cu) * 17.0; }
    float bt = fract(sin(id * 12.9898) * 43758.5453) - 0.5;
    diffuseColor.rgb *= (1.0 + 0.14 * bt * clamp(1.5 - cw, 0.0, 1.0)) * (1.0 - 0.32 * joint * clamp(1.3 - 1.6 * cw, 0.0, 1.0));
  }`;
/* colour by palette role: aC = (role, shade / 1.7, glow code). Changing the time of day only changes uniforms */
/* uFade: how much of this version of a landmark is drawn, and (y) which half of the dither it takes, so two versions melt into each other without a gap */
function roleMaterial(stone, uPal, uGlow, uTint, uFade) {
  const m = stone ? new THREE.MeshStandardMaterial({ roughness: 0.82, metalness: 0 }) : new THREE.MeshLambertMaterial();
  m.extensions = { derivatives: true };
  m.onBeforeCompile = sh => {
    sh.uniforms.uPal = uPal; sh.uniforms.uGlow = uGlow; sh.uniforms.uTint = uTint; if (stone) sh.uniforms.uFade = uFade; sh.uniforms.tLight = U.tLight; sh.uniforms.uLamp = U.uLamp; sh.uniforms.cLamp = U.cLamp;
    sh.vertexShader = 'attribute vec4 aC;\n' + (stone ? 'attribute vec2 aS;\nvarying vec2 vST;\n' : 'varying vec3 vW;\n') + 'uniform vec3 uPal[24];\nvarying vec3 vRC;\nvarying float vGlow;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
  float sh1 = aC.y / 150.0; vRC = uPal[int(aC.x + 0.5)] * sh1; vGlow = aC.z < 0.5 ? 0.0 : aC.z < 1.5 ? -2.0 : aC.z < 2.5 ? -1.0 : (aC.z - 3.0) / 150.0;` + (stone ? '\n  vST = aS / 256.0;' : `
  #ifdef USE_INSTANCING
  vec4 ww = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = ww.xyz; vRC *= 0.93 + 0.16 * fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453);
  #else
  vW = (modelMatrix * vec4(position, 1.0)).xyz;
  #endif`));
    sh.fragmentShader = 'uniform float uGlow, uLamp;\nuniform vec4 uTint;\nuniform vec3 cLamp;\nuniform sampler2D tLight;\nvarying vec3 vRC;\nvarying float vGlow;\n' + (stone ? 'varying vec2 vST;\nuniform vec2 uFade;\n' : 'varying vec3 vW;\n') + sh.fragmentShader.replace('#include <color_fragment>', (stone ? 'if (uFade.x < 0.999) { float dn = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))); if (uFade.y > 0.5 ? dn >= uFade.x : dn < 1.0 - uFade.x) discard; }\n' : '') + 'diffuseColor.rgb = vRC;\n' + (stone ? COURSES : '') + '\n  diffuseColor.rgb = mix(diffuseColor.rgb, uTint.rgb, uTint.a);')
      .replace('#include <emissivemap_fragment>', (stone ? '#include <emissivemap_fragment>' : LAMP_ADD.replace('uLamp *', 'uLamp * 0.8 * clamp(1.4 - (vW.y - 4.0) * 0.02, 0.0, 1.0) *')) + '\n  totalEmissiveRadiance += diffuseColor.rgb * max(vGlow, 0.0) * uGlow;');
    if (!stone) AMBIENT.prop(sh);
  };
  m.customProgramCacheKey = () => stone ? 'world-stone' : 'world-prop';
  return m;
}
function landMaterial(body, key) {
  const m = new THREE.MeshLambertMaterial(); m.extensions = { derivatives: true };
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vW;\n' + sh.vertexShader.replace('#include <begin_vertex>', WORLD_POS);
    sh.fragmentShader = GLSL_COMMON + '\nuniform vec4 uHoleA[4], uHoleB[4];\n' + sh.fragmentShader.replace('#include <color_fragment>', body).replace('#include <emissivemap_fragment>', LAMP_ADD);
    AMBIENT.ground(sh);
  };
  m.customProgramCacheKey = () => 'world-' + key;
  return m;
}

/* =========================================================  a small sculpting kit for the props  ========================================================= */
function sculpt(fn) {
  const P = [], Q = [], C = [], v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
  const at = (x, y, z, rx, ry, rz, s) => { const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0, 'YXZ')); if (s) m.scale(Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s)); return m.setPosition(x, y, z); };
  const add = (geo, m, role, o) => {
    o = o || {}; const g = geo.index ? geo.toNonIndexed() : geo; if (!o.smooth) g.computeVertexNormals();
    const p = g.attributes.position, q = g.attributes.normal, r = PROP_ROLES.indexOf(role), ys = []; nm.getNormalMatrix(m);
    const s0 = P.length; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); P.push(v.x, v.y, v.z); ys.push(v.y); n.fromBufferAttribute(q, i).applyMatrix3(nm).normalize(); Q.push(n.x, n.y, n.z); }
    const lo = Math.min(...ys), sp = Math.max(0.001, Math.max(...ys) - lo), a = o.lo == null ? 0.8 : o.lo, b = o.hi == null ? 1.08 : o.hi, t = o.tint || 1, gl = o.glow ? 3 + o.glow * 150 : 0;
    for (let i = 0; i < p.count; i++) { const ny = Q[s0 + i * 3 + 1]; C.push(r, clamp(t * (a + (b - a) * (ys[i] - lo) / sp) * (ny > 0.55 ? 1.05 : ny < -0.55 ? 0.8 : 1) * 150, 0, 255), gl, 0); }
  };
  const k = { add, at,
    box: (w, h, d, x, y, z, role, o) => add(new THREE.BoxGeometry(w, h, d), at(x, y, z, o && o.rx, o && o.ry, o && o.rz), role, o),
    cyl: (a, b, h, s, x, y, z, role, o) => add(new THREE.CylinderGeometry(a, b, h, s), at(x, y, z, o && o.rx, o && o.ry, o && o.rz), role, o),
    cone: (r, h, s, x, y, z, role, o) => add(new THREE.ConeGeometry(r, h, s), at(x, y, z, o && o.rx, o && o.ry, o && o.rz), role, o),
    ball: (r, x, y, z, role, o) => { const g = new THREE.IcosahedronGeometry(1, o && o.d != null ? o.d : 1); g.attributes.normal.copy(g.attributes.position); add(g, at(x, y, z, 0, o && o.ry, 0, Array.isArray(r) ? r : [r, r, r]), role, Object.assign({ smooth: true, lo: 0.66, hi: 1.14 }, o)); },
    lathe: (pts, s, x, y, z, role, o) => add(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), s), at(x, y, z, 0, o && o.ry), role, o) };
  fn(k);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(Q), 3)); g.setAttribute('aC', new THREE.BufferAttribute(new Uint8Array(C), 4));
  g.computeBoundingBox(); g.computeBoundingSphere(); return g;
}
const flowers = (a, b) => k => {
  const r = seeded(a.length * 31 + b.length); k.cyl(3.5, 3.8, 0.7, 10, 0, 0.1, 0, 'soil', { lo: 0.9 });
  for (let i = 0; i < 7; i++) { const t = i / 7 * TAU, q = i ? 2.2 : 0; k.ball([1.35, 0.8, 1.35], Math.cos(t) * q, 0.75, Math.sin(t) * q, i % 2 ? 'leaf' : 'leaf2', { d: 0, ry: i }); }
  for (let i = 0; i < 13; i++) { const t = i * 2.4, q = 0.85 * Math.sqrt(i), y = 1.7 + r() * 0.6 - q * 0.12; k.cyl(0.62, 0.3, 0.42, 5, Math.cos(t) * q, y, Math.sin(t) * q, i % 3 ? a : b, { lo: 0.82, hi: 1.12, ry: i }); k.box(0.3, 0.2, 0.3, Math.cos(t) * q, y + 0.26, Math.sin(t) * q, i % 3 ? 'yellow' : 'white', { lo: 1 }); }
};
/* cat: tray category; r: radius it occupies; h: height; lay: 'seg' = laid in a line; water: may stand in water; pad: levels the ground */
const PROPS = {
  tb: { name: '활엽수', cat: 'tree', r: 3.2, h: 13, geo: k => { k.cyl(0.55, 0.95, 5.4, 6, 0, 2.5, 0, 'trunk'); k.ball([4, 3.5, 4], 0, 8.2, 0, 'leaf'); k.ball([2.7, 2.3, 2.7], 2.3, 6.8, 1.2, 'leaf', { tint: 0.95 }); k.ball([2.4, 2.1, 2.4], -1.9, 10, -1.1, 'leaf2'); } },
  tp: { name: '소나무', cat: 'tree', r: 2.8, h: 14, geo: k => { k.cyl(0.5, 0.85, 4, 6, 0, 1.8, 0, 'trunk'); [[3.9, 5, 5.2], [3.1, 4.6, 8.2], [2.2, 4.2, 11.2]].forEach((c, i) => k.cone(c[0], c[1], 9, 0.1 * i, c[2], 0, 'pine', { lo: 0.7, hi: 1.1, tint: 0.94 + 0.08 * i, ry: i })); } },
  tc: { name: '사이프러스', cat: 'tree', r: 1.8, h: 15, geo: k => { k.cyl(0.4, 0.55, 2, 6, 0, 0.8, 0, 'trunk'); k.lathe([[0.01, 1.2], [1.35, 2], [1.85, 4.4], [1.7, 8], [1, 12], [0.01, 15]], 9, 0, 0, 0, 'cypress', { smooth: true, lo: 0.72, hi: 1.2 }); } },
  tf: { name: '꽃나무', cat: 'tree', r: 3.2, h: 11, geo: k => { k.cyl(0.42, 0.85, 4.6, 6, 0, 2.1, 0, 'trunk'); k.cyl(0.25, 0.4, 3.2, 5, 1.1, 5, 0.3, 'trunk', { rz: -0.7 }); k.ball([3.5, 2.7, 3.5], -0.4, 7.4, 0, 'blossom'); k.ball([2.6, 2, 2.6], 2.6, 6.6, 0.9, 'blossom2'); k.ball([2.2, 1.8, 2.2], -2.4, 6.2, 1.4, 'blossom', { tint: 0.94 }); k.ball([2, 1.7, 2], 0.7, 9.3, -0.8, 'blossom2'); } },
  fr: { name: '붉은 꽃밭', cat: 'plant', r: 3.2, h: 2.6, low: 1, geo: flowers('red', 'white') },
  fy: { name: '노란 꽃밭', cat: 'plant', r: 3.2, h: 2.6, low: 1, geo: flowers('yellow', 'red') },
  fv: { name: '보라 꽃밭', cat: 'plant', r: 3.2, h: 2.6, low: 1, geo: flowers('violet', 'white') },
  bu: { name: '덤불', cat: 'plant', r: 2, h: 3, geo: k => { k.ball([2.2, 1.8, 2], 0, 1.1, 0, 'leaf'); k.ball([1.5, 1.2, 1.4], 1.7, 0.8, 0.7, 'leaf2'); k.ball([1.3, 1.1, 1.3], -1.5, 0.7, -0.6, 'leaf', { tint: 1.08 }); } },
  gr: { name: '긴 풀', cat: 'plant', r: 1.5, h: 3, low: 1, geo: k => { const r = seeded(5); for (let i = 0; i < 15; i++) { const t = i * 2.4, q = 0.42 * Math.sqrt(i); k.cone(0.34, 2 + r() * 1.7, 3, Math.cos(t) * q, 1.15, Math.sin(t) * q, i % 3 ? 'reed' : 'leaf2', { rx: Math.sin(t) * 0.28, rz: -Math.cos(t) * 0.28, lo: 0.65, hi: 1.2 }); } } },
  ro: { name: '바위', cat: 'plant', r: 2.2, h: 2.6, water: 1, geo: k => { const b = (r, x, y, z, s, t) => { const g = new THREE.IcosahedronGeometry(1, 0); k.add(g, k.at(x, y, z, 0.3, t, 0.2, r), 'stone2', { tint: s, lo: 0.78, hi: 1.15 }); }; b([2.3, 1.7, 1.9], 0, 0.7, 0, 1, 0.4); b([1.2, 1, 1.2], 2, 0.4, 0.9, 1.1, 1.3); b([0.8, 0.6, 0.8], -1.7, 0.3, 1.4, 0.95, 2); } },
  br: { name: '돌다리', cat: 'path', r: 6, h: 7, water: 1, geo: k => {
    const top = x => 2.4 + 3.4 * Math.pow(Math.cos(clamp(x / 33, -1, 1) * Math.PI / 2), 1.3), s = new THREE.Shape(); s.moveTo(-33, -3);
    for (let i = 0; i <= 20; i++) { const x = -33 + 3.3 * i; s.lineTo(x, top(x)); } s.lineTo(33, -3); s.lineTo(15, -3); for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14; s.lineTo(14.5 * Math.cos(a), -1 + 5.1 * Math.sin(a)); } s.lineTo(-15, -3);
    const ex = (sh, d, z, role, o) => k.add(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }), k.at(0, 0, z), role, o); ex(s, 8, -4, 'stone', { lo: 0.74, hi: 1.06 });
    const p = new THREE.Shape(); p.moveTo(-32, top(-32) - 0.3); for (let i = 0; i <= 16; i++) { const x = -32 + 4 * i; p.lineTo(x, top(x) - 0.3); } for (let i = 16; i >= 0; i--) { const x = -32 + 4 * i; p.lineTo(x, top(x) + 1.35); }
    ex(p, 0.9, 3.7, 'stone2', { lo: 1.05, hi: 1.24 }); ex(p, 0.9, -4.6, 'stone2', { lo: 1.05, hi: 1.24 });
    for (const x of [-32, 32]) for (const z of [-4.15, 4.15]) { k.box(1.7, 4.4, 1.7, x, 2.8, z, 'stone'); k.box(2.1, 0.5, 2.1, x, 5.1, z, 'stone2', { tint: 1.2 }); } } },
  po: { name: '연못', cat: 'water', r: 9, h: 2, pad: 14, geo: k => {
    const r = seeded(77), R = t => 8.6 + 0.9 * Math.sin(2 * t + 0.6) + 0.5 * Math.sin(3 * t), s = new THREE.Shape(), s2 = new THREE.Shape(); for (let i = 0; i < 28; i++) { const t = i / 28 * TAU, a = R(t); s[i ? 'lineTo' : 'moveTo'](a * Math.cos(t), a * Math.sin(t)); s2[i ? 'lineTo' : 'moveTo']((a - 0.55) * Math.cos(t), (a - 0.55) * Math.sin(t)); }
    k.add(new THREE.ShapeGeometry(s), k.at(0, 0.5, 0, -Math.PI / 2), 'foam', { lo: 1, hi: 1 }); k.add(new THREE.ShapeGeometry(s2), k.at(0, 0.58, 0, -Math.PI / 2), 'water', { lo: 1, hi: 1 });
    for (let i = 0; i < 19; i++) { const t = (i + 0.3 * r()) / 19 * TAU, a = R(-t) + 0.7; k.box(2.5 + r() * 0.8, 1.5 + r() * 0.5, 1.7, a * Math.cos(t), 0.35, a * Math.sin(t), i % 3 ? 'stone' : 'stone2', { ry: -t + Math.PI / 2 + (r() - 0.5) * 0.3, lo: 0.84 }); }
    for (const [x, z, q] of [[3, 2, 1.3], [4.8, 0.2, 0.9], [-3.6, -2.6, 1.2]]) k.cyl(q, q, 0.12, 9, x, 0.68, z, 'leaf2', { lo: 0.95 }); k.ball([0.6, 0.45, 0.6], 3.1, 1, 2, 'blossom', { d: 0 }); k.ball([0.5, 0.4, 0.5], -3.5, 1, -2.7, 'white', { d: 0 }); for (let i = 0; i < 6; i++) k.cone(0.26, 3.6, 3, -6 + (i % 3) * 0.7, 2, 3.4 + (i >> 1) * 0.7, 'reed', { rz: (i - 3) * 0.05, lo: 0.7 }); } },
  fo: { name: '분수', cat: 'water', r: 8, h: 9, pad: 12, geo: k => {
    k.lathe([[7.6, -0.6], [7.6, 0.5], [7.1, 0.7], [7, 2], [7.5, 2.2], [7.5, 2.6], [6.4, 2.6], [6.4, 1.2]], 8, 0, 0, 0, 'stone', { lo: 0.84 }); k.cyl(6.45, 6.45, 0.1, 8, 0, 1.95, 0, 'water', { lo: 1, hi: 1, ry: 0 });
    k.lathe([[1.5, 1.2], [1, 2.4], [0.7, 4.2], [1.1, 4.9], [3.1, 5.6], [3.2, 6], [2.7, 6]], 10, 0, 0, 0, 'stone2', { lo: 1, hi: 1.24 }); k.cyl(2.75, 2.75, 0.1, 10, 0, 5.86, 0, 'water', { lo: 1.05, hi: 1.05 }); k.lathe([[0.6, 5.8], [0.4, 7], [0.8, 7.4], [0.01, 8.3]], 8, 0, 0, 0, 'stone', { lo: 0.95 });
    for (let i = 0; i < 6; i++) { const t = i / 6 * TAU; k.cyl(0.14, 0.24, 3.9, 5, 3.25 * Math.cos(t), 3.95, 3.25 * Math.sin(t), 'foam', { lo: 0.95 }); k.cyl(0.8, 0.8, 0.08, 7, 3.3 * Math.cos(t), 2.05, 3.3 * Math.sin(t), 'foam', { lo: 1 }); } } },
  be: { name: '벤치', cat: 'thing', r: 2, h: 2.6, geo: k => { for (const x of [-1.9, 1.9]) { k.box(0.35, 1.2, 1.7, x, 0.55, 0, 'iron'); k.box(0.35, 1.7, 0.35, x, 1.9, -0.85, 'iron', { rx: -0.2 }); } for (let i = 0; i < 3; i++) k.box(5, 0.26, 0.56, 0, 1.25, -0.6 + i * 0.64, 'wood', { tint: 1 + 0.05 * (i % 2) }); for (let i = 0; i < 2; i++) k.box(5, 0.6, 0.24, 0, 1.95 + i * 0.75, -0.86 - i * 0.16, 'wood', { rx: -0.2, tint: 1.04 }); } },
  la: { name: '가로등', cat: 'thing', r: 1.2, h: 8.6, lamp: [0, 7.1, 0], geo: k => { k.lathe([[1, -0.4], [1, 0.5], [0.5, 1.2], [0.26, 1.6], [0.22, 5.9], [0.7, 6.1]], 7, 0, 0, 0, 'iron', { lo: 0.9, hi: 1.3 }); k.cyl(0.95, 0.62, 1.7, 6, 0, 7.05, 0, 'lampglass', { glow: 1, lo: 1 }); k.cone(1.35, 1, 6, 0, 8.35, 0, 'iron', { hi: 1.3 }); k.ball(0.25, 0, 9, 0, 'iron', { d: 0 }); } },
  wa: { name: '돌담', cat: 'thing', r: 3.6, h: 2.6, lay: 'seg', len: 8, geo: k => { for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j % 2; i++) k.box(1.96, 0.78, 1.5, (i - 1.5 + 0.5 * (j % 2)) * 2.02, 0.2 + j * 0.8, 0, (i + j) % 3 ? 'stone' : 'stone2', { tint: 0.98 + 0.05 * ((i * 3 + j) % 3), lo: 0.92 }); for (const x of [-3.55, 3.55]) k.box(0.98, 0.78, 1.5, x, 1, 0, 'stone', { lo: 0.92 }); k.box(8.1, 0.45, 1.9, 0, 2.4, 0, 'stone', { lo: 1.04 }); k.box(8, 1.6, 1.3, 0, -0.7, 0, 'stone2', { lo: 0.8 }); } },
  fe: { name: '나무 울타리', cat: 'thing', r: 3.6, h: 2.8, lay: 'seg', len: 8, geo: k => { for (const x of [-4, 0]) { k.box(0.62, 4, 0.62, x, 0.9, 0, 'wood2'); k.box(0.72, 0.3, 0.72, x, 2.95, 0, 'wood', { lo: 1.05 }); } for (const y of [1, 2.15]) k.box(8, 0.5, 0.3, 0, y, 0.18, 'wood', { lo: 0.92 }); } },
  si: { name: '표지판', cat: 'thing', r: 1.2, h: 5, geo: k => { k.box(0.5, 5.4, 0.5, 0, 2, 0, 'wood2'); k.box(4.4, 2.5, 0.35, 0, 3.7, 0.36, 'wood2'); k.box(4, 2.1, 0.3, 0, 3.7, 0.5, 'wood', { lo: 1.04 }); } },
  fl: { name: '깃발', cat: 'thing', r: 1.2, h: 15, geo: k => { k.cyl(0.8, 1, 0.9, 7, 0, 0.2, 0, 'stone'); k.cyl(0.16, 0.24, 14.5, 6, 0, 7.4, 0, 'wood2'); k.ball(0.45, 0, 14.8, 0, 'yellow', { d: 0 }); const g = new THREE.PlaneGeometry(6, 3.6, 8, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.45 * Math.sin((p.getX(i) + 3) * 1.25)); for (const [z, r] of [[0.03, 0], [-0.03, Math.PI]]) { const q = g.clone(); if (r) { const ix = q.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } } k.add(q, k.at(3.15, 12.4, z), 'cloth', { lo: 0.9, hi: 1.15 }); const b = q.clone(), bp = b.attributes.position; for (let i = 0; i < bp.count; i++) bp.setY(i, bp.getY(i) * 0.24); k.add(b, k.at(3.15, 12.4, z * 3.4), 'yellow', { lo: 1 }); } } }
};
const TYPES = Object.keys(PROPS);

/* =========================================================  state  ========================================================= */
let O = null, ui = null, R3 = null, canvas = null, ownRenderer = false, isOpen = false, built = null;
let scene, camera, hemi, sun, rim, landGroup;
let W = 0, H = 0;
/* the saved layout. lm: [{id,x,z,rot(deg)}], props: [{t,x,z,rot(deg),s(%)}], strokes: [{t,w,p:[x,z,…]}], edits: Int8 grid, cleared: wild tree ids */
let S = null;
const blank = () => ({ lm: [], props: [], strokes: [], edits: new Int8Array(EN * EN), cleared: new Set() });
const G = { base: null, h: null, data: null, path: null, light: null };      // land fields
const LMK = new Map();                                                       // id -> { lm, spec, uPal, uGlow, uTint, mat, bake, group, hi, lo, … }
const editAt = (x, z) => { const u = clamp((x + HALF) / ECELL, 0, EN - 1.001), v = clamp((z + HALF) / ECELL, 0, EN - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, e = S.edits, k = j * EN + i; const f = a * a * (3 - 2 * a), g = b * b * (3 - 2 * b); return 0.25 * lerp(lerp(e[k], e[k + 1], f), lerp(e[k + EN], e[k + EN + 1], f), g); };
const natural = (x, z) => landH(x, z) + editAt(x, z);
/* height of the land as drawn (same triangles as the finest mesh) */
function heightAt(x, z) {
  const u = clamp((x + HALF) / CELL, 0, N - 1.001), v = clamp((z + HALF) / CELL, 0, N - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * N + i, h = G.h;
  return a + b < 1 ? h[k] + (h[k + 1] - h[k]) * a + (h[k + N] - h[k]) * b : h[k + N + 1] + (h[k + N] - h[k + N + 1]) * (1 - a) + (h[k + 1] - h[k + N + 1]) * (1 - b);
}

/* ---------- pads: the land levels itself under a landmark and blends out in a smooth skirt ---------- */
let pads = [];
function padLevel(e, spec) {
  if (spec.moat) return 0;
  let s = 0, n = 0; for (let i = 0; i < 24; i++) for (const k of [0.35, 0.8]) { const p = sePoint(i / 24 * TAU, spec.fp), q = toLand(e, p[0] * k, p[1] * k); s += Math.max(0.5, natural(q[0], q[1])); n++; }
  return clamp(s / n, 2.6, 70);
}
const posOf = l => ({ x: l.x, z: l.z, rot: l.rot * RAD });
function buildPads() {
  pads = [];
  for (const l of S.lm) { const k = LMK.get(l.id); if (!k || k.lifted) continue; const e = posOf(l); pads.push(Object.assign(e, { spec: k.spec, level: padLevel(e, k.spec), reach: Math.max(k.spec.fp[0], k.spec.fp[1]) + 62 })); }
  for (const p of S.props) { const d = PROPS[p.t]; if (d.pad) pads.push({ x: p.x, z: p.z, rot: 0, round: d.pad, level: Math.max(1.4, natural(p.x, p.z)), reach: d.pad + 14 }); }
}
function padded(x, z, h) {
  let flag = 0;
  for (const p of pads) {
    if (Math.abs(x - p.x) > p.reach || Math.abs(z - p.z) > p.reach) continue;
    if (p.round) { h = lerp(p.level, h, ss(p.round - 3, p.round + 12, Math.hypot(x - p.x, z - p.z))); continue; }
    const l = toLocal(p, x, z), s = p.spec;
    if (s.moat) {
      const out = seDist(l[0], l[1], s.moat), inn = s.isle ? seDist(l[0], l[1], s.isle) : 99;
      if (inn < 9) { h = lerp(1.6, -4.5, ss(-1.5, 7, inn)); }
      else if (out < 0) h = Math.min(-0.2, lerp(-4.5, h > 0 ? 0.4 : h, ss(-4.5, 1.5, out)));
      else { const land = ss(-1, 2, h), bank = lerp(4.3, h, ss(7, 58, out)); h = lerp(h, lerp(0.4, bank, ss(0, 3.4, out)), land); }
      flag = Math.max(flag, 1 - ss(0, 20, out));
    } else { const d = seDist(l[0], l[1], s.fp); h = lerp(p.level, h, ss(0, 56, d)); flag = Math.max(flag, 1 - ss(0, 22, d)); }
  }
  padded.flag = flag; return h;
}

/* =========================================================  the land mesh  ========================================================= */
let land, water, sky, far, ridges, clouds, halo, ring;
let hAttr, nAttr, idxAttr, dirtyRows = null, chunkKey = '';
const chunkRiver = new Uint8Array(NC * NC), chunkMin = new Float32Array(NC * NC), chunkMax = new Float32Array(NC * NC);
const dataTex = (arr, w, h, f) => { const t = new THREE.DataTexture(arr, w, h, f, THREE.UnsignedByteType); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.unpackAlignment = 1; t.needsUpdate = true; return t; };
function buildLand() {
  G.base = new Float32Array(N * N); G.h = new Float32Array(N * N);
  for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) G.base[k] = landH(i * CELL - HALF, j * CELL - HALF);
  const pos = new Float32Array(N * N * 3); for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k += 3) { pos[k] = i * CELL - HALF; pos[k + 2] = j * CELL - HALF; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', hAttr = new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', nAttr = new THREE.BufferAttribute(new Int8Array(N * N * 4), 4, true));
  g.setIndex(idxAttr = new THREE.BufferAttribute(new Uint32Array(720000), 1)); idxAttr.setUsage(THREE.DynamicDrawUsage); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 3000);
  G.data = new Uint8Array(N * N * 4); U.tData.value = dataTex(G.data, N, N, THREE.RGBAFormat);
  G.path = new Uint8Array(PN * PN * 4); U.tPath.value = dataTex(G.path, PN, PN, THREE.RGBAFormat);
  G.light = new Uint8Array(LN * LN); U.tLight.value = dataTex(G.light, LN, LN, THREE.LuminanceFormat);
  land = new THREE.Mesh(g, landMaterial(TERRAIN_COL, 'land')); land.receiveShadow = true; land.frustumCulled = false; scene.add(land);
  for (let cj = 0; cj < NC; cj++) for (let ci = 0; ci < NC; ci++) { const x = (ci + 0.5) * CH * CELL - HALF, z = (cj + 0.5) * CH * CELL - HALF; chunkRiver[cj * NC + ci] = riverDist(x, z) < 90 || Math.abs(seaAt(x, z)) < 90 ? 1 : 0; }
  /* water: one flat sheet to the horizon */
  const wg = new THREE.PlaneGeometry(13000, 13000, 1, 1); wg.rotateX(-Math.PI / 2);
  water = new THREE.Mesh(wg, landMaterial(WATER_COL, 'water')); water.receiveShadow = true; water.frustumCulled = false; scene.add(water);
  buildFar(); buildSky();
}
/* everything outside the fine grid: a coarse apron of the same land */
function buildFar() {
  const A = 160, rs = [0.985, 1.04, 1.12, 1.24, 1.42, 1.7, 2.1, 2.7, 3.6, 5], P = [], Q = [], C = [], I = [], n = new THREE.Vector3();
  const hh = (x, z) => { const e = Math.max(Math.abs(x), Math.abs(z)), h = landH(x, z); return e < HALF - 2 ? h - 1.4 : h; };
  rs.forEach((r, j) => { for (let i = 0; i <= A; i++) { const t = i / A * TAU, c = Math.cos(t), s = Math.sin(t), m = HALF * r / Math.max(Math.abs(c), Math.abs(s)), x = c * m, z = s * m, h = hh(x, z), d = 14;
    P.push(x, h, z); n.set(landH(x - d, z) - landH(x + d, z), 2 * d, landH(x, z - d) - landH(x, z + d)).normalize(); Q.push(n.x, n.y, n.z); const wet = ss(3, 0.6, h), rk = ss(170, 230, h); C.push(wet, rk, 0.5 + 0.5 * noise(x / 160, z / 160));
    if (j && i) { const a = (j - 1) * (A + 1) + i - 1, b = a + 1, c2 = a + A + 1, d2 = c2 + 1; I.push(a, b, c2, b, d2, c2); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Q, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = 'attribute vec3 aF; varying vec3 vF;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vF = aF;'); sh.fragmentShader = 'varying vec3 vF; uniform vec3 c_grass, c_grass2, c_sand, c_rock;\n' + sh.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = mix(mix(mix(c_grass, c_grass2, 0.62 * smoothstep(0.72, 0.78, vF.z)), c_rock, smoothstep(0.45, 0.55, vF.y)), c_sand, smoothstep(0.45, 0.55, vF.x));'); };
  m.customProgramCacheKey = () => 'world-far'; far = new THREE.Mesh(g, m); far.frustumCulled = false; scene.add(far);
}
function buildSky() {
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const inv = { value: new THREE.Matrix4() };
  sky = new THREE.Mesh(tri, new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { uInv: inv, uTop: U.uTop, uMid: U.uMid, uHor: U.uHor, uStars: U.uStars, uSunCol: U.uSunCol, uSunDir: U.uSunDir },
    vertexShader: 'varying vec4 vF; uniform mat4 uInv; void main(){ gl_Position = vec4(position.xy, 1.0, 1.0); vF = uInv * vec4(position.xy, 1.0, 1.0); }',
    fragmentShader: `varying vec4 vF; uniform vec3 uTop, uMid, uHor, uSunCol, uSunDir; uniform float uStars;
      float h2(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      void main(){ vec3 d = normalize(vF.xyz / vF.w - cameraPosition); float y = max(d.y, 0.0); vec3 c = mix(uHor, uMid, smoothstep(0.0, 0.16, y)); c = mix(c, uTop, smoothstep(0.1, 0.62, y));
        float s = distance(d, uSunDir); c = mix(c, uSunCol, 0.35 * (1.0 - smoothstep(0.03, 0.4, s)) * (1.0 - 0.6 * uStars)); c = mix(c, mix(uSunCol, vec3(1.0), 0.45), 1.0 - smoothstep(0.052, 0.056, s));
        vec2 p = vec2(atan(d.x, d.z) * 42.0, d.y * 60.0), g = floor(p), f = fract(p) - 0.5 - (vec2(h2(g), h2(g + 3.0)) - 0.5) * 0.6; float r = h2(g + 11.0); c += uStars * step(0.8, r) * (1.0 - smoothstep(0.03, 0.05 + 0.07 * (r - 0.8) * 5.0, length(f))) * smoothstep(0.04, 0.14, y) * vec3(0.9, 0.9, 0.75);
        gl_FragColor = vec4(c, 1.0); }` }));
  sky.frustumCulled = false; sky.renderOrder = -10; sky.onBeforeRender = (r, s, cam) => { inv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); }; scene.add(sky);
  /* two soft mountain ranges in the haze, open towards the sea */
  const P = [], K = [], A = 150;
  [[2750, 150, 260, 0], [3500, 300, 420, 1]].forEach(([r, h0, h1, k]) => {
    const f = [], fade = t => ss(0.62, 0.05, Math.cos(t) * 0.75 + Math.sin(t) * 0.66); for (let i = 0; i <= A; i++) { const t = i / A * TAU, u = i % A; f.push((h0 + h1 * Math.pow(noise(u * 0.16 + k * 40, 2.5 + k), 1.6) + 46 * hash(u, k + 5)) * fade(t) - 30); }
    for (let i = 0; i < A; i++) { const p = q => { const t = q / A * TAU; return [r * Math.cos(t), r * Math.sin(t)]; }, a = p(i), b = p(i + 1), sh = 0.5 + 0.5 * hash(i, k); for (const [q, y, v] of [[a, -40, 0], [b, -40, 0], [a, f[i], 1], [b, -40, 0], [b, f[i + 1], 1], [a, f[i], 1]]) { P.push(q[0], y, q[1]); K.push(k, v * clamp(y / 260, 0, 1), sh); } }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 3));
  ridges = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, toneMapped: false, uniforms: { uHor: U.uHor, uRidge0: U.uRidge0, uRidge1: U.uRidge1 }, vertexShader: 'attribute vec3 aK; varying vec3 vK; void main(){ vK = aK; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 vK; uniform vec3 uHor, uRidge0, uRidge1; void main(){ vec3 c = mix(uRidge0, uRidge1, vK.x) * (0.985 + 0.03 * vK.z); gl_FragColor = vec4(mix(uHor, c, 0.25 + 0.75 * smoothstep(0.0, 0.8, vK.y)), 1.0); }' })); ridges.frustumCulled = false; scene.add(ridges);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 112; const c = cv.getContext('2d'); c.scale(256 / 120, 112 / 52); c.fillStyle = '#fff'; c.fill(new Path2D('M9 46C1 44 1 33 10 32C9 21 22 16 30 21C34 6 58 3 64 18C74 11 90 17 89 29C101 26 114 31 111 40C110 45 105 47 99 47Z')); c.fillStyle = '#d3e2ea'; c.fill(new Path2D('M9 46C3 44 2 38 5 35C10 41 22 40 27 36C36 43 52 42 60 35C68 42 84 41 90 36C98 40 106 39 112 37C112 44 106 47 99 47Z'));
  const cp = [], cu = [], r = seeded(9); for (let i = 0; i < 13; i++) { const t = (i + r() * 0.7) / 13 * TAU, d = 3900, y = 560 + r() * 780, w = 330 + r() * 330, h = w * 0.43, x = Math.cos(t), z = Math.sin(t), q = (a, b) => [x * d - z * a * w / 2, y + b * h / 2, z * d + x * a * w / 2]; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { cp.push(...q(a, b)); cu.push((a + 1) / 2, (b + 1) / 2); } }
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3)); cg.setAttribute('uv', new THREE.Float32BufferAttribute(cu, 2));
  clouds = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false })); clouds.frustumCulled = false; scene.add(clouds);
}
/* recompute the land inside a rectangle (land coordinates) */
function reshape(x0, z0, x1, z1) {
  const i0 = clamp(Math.floor((x0 + HALF) / CELL) - 1, 0, N - 1), i1 = clamp(Math.ceil((x1 + HALF) / CELL) + 1, 0, N - 1), j0 = clamp(Math.floor((z0 + HALF) / CELL) - 1, 0, N - 1), j1 = clamp(Math.ceil((z1 + HALF) / CELL) + 1, 0, N - 1);
  const h = G.h, P = hAttr.array, D = G.data;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const k = j * N + i, x = i * CELL - HALF, z = j * CELL - HALF, y = padded(x, z, G.base[k] + editAt(x, z)); h[k] = y; P[k * 3 + 1] = y;
    const f = padded.flag, s = seaAt(x, z), beach = Math.max(ss(-120, -40, s) * ss(6.5, 3.2, y), ss(1.9, 0.7, y)) * (1 - 0.75 * f), rk = ss(74, 96, y), edge = ss(HALF - 10, HALF - 90, Math.max(Math.abs(x), Math.abs(z)));
    D[k * 4] = clamp((y + 12) / 24 * 255, 0, 255); D[k * 4 + 1] = rk > 0.01 ? 128 + 127 * rk : 127 - 127 * beach; D[k * 4 + 2] = 255 * lerp(0.4, 0.62 * noise(x / 74 + 5, z / 74) + 0.38 * noise(x / 27, z / 27 + 8), edge); D[k * 4 + 3] = 255 * f;
  }
  const Q = nAttr.array, a0 = Math.max(0, i0 - 1), a1 = Math.min(N - 1, i1 + 1), b0 = Math.max(0, j0 - 1), b1 = Math.min(N - 1, j1 + 1);
  for (let j = b0; j <= b1; j++) for (let i = a0; i <= a1; i++) {
    const k = j * N + i, nx = (h[k - (i ? 1 : 0)] - h[k + (i < N - 1 ? 1 : 0)]), nz = (h[k - (j ? N : 0)] - h[k + (j < N - 1 ? N : 0)]), l = 127 / Math.hypot(nx, 2 * CELL, nz); Q[k * 4] = nx * l; Q[k * 4 + 1] = 2 * CELL * l; Q[k * 4 + 2] = nz * l;
  }
  dirtyRows = dirtyRows ? [Math.min(dirtyRows[0], b0), Math.max(dirtyRows[1], b1)] : [b0, b1];
  for (let cj = Math.floor(j0 / CH); cj <= Math.min(NC - 1, Math.floor(j1 / CH)); cj++) for (let ci = Math.floor(i0 / CH); ci <= Math.min(NC - 1, Math.floor(i1 / CH)); ci++) { let lo = 1e9, hi = -1e9; for (let j = 0; j <= CH; j += 2) for (let i = 0; i <= CH; i += 2) { const y = h[(cj * CH + j) * N + ci * CH + i]; if (y < lo) lo = y; if (y > hi) hi = y; } chunkMin[cj * NC + ci] = lo - 1; chunkMax[cj * NC + ci] = hi + 2; }
  U.tData.value.needsUpdate = true; shadowDirty = true; chunkKey = '';
}
const reshapeAll = () => reshape(-HALF, -HALF, HALF, HALF);
function flushRows() {
  if (!dirtyRows) return; const [a, b] = dirtyRows; dirtyRows = null;
  hAttr.updateRange.offset = a * N * 3; hAttr.updateRange.count = (b - a + 1) * N * 3; hAttr.needsUpdate = true;
  nAttr.updateRange.offset = a * N * 4; nAttr.updateRange.count = (b - a + 1) * N * 4; nAttr.needsUpdate = true;
}
/* choose a grid step per chunk and stitch neighbours; the whole land is one draw call */
const lod = new Uint8Array(NC * NC), vis = new Uint8Array(NC * NC), frus = new THREE.Frustum(), pm4 = new THREE.Matrix4(), cbox = new THREE.Box3();
function updateChunks() {
  frus.setFromProjectionMatrix(pm4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  const cs = CH * CELL, cx = camera.position.x, cy = camera.position.y, cz = camera.position.z; let key = '';
  for (let j = 0, k = 0; j < NC; j++) for (let i = 0; i < NC; i++, k++) {
    const x0 = i * cs - HALF, z0 = j * cs - HALF, x = clamp(cx, x0, x0 + cs), z = clamp(cz, z0, z0 + cs), d = Math.hypot(x - cx, cy - chunkMax[k], z - cz);
    let s = d < 230 ? 1 : d < 620 || chunkRiver[k] && d < 1300 ? 2 : 4;
    if (s > 1 && d < 1500) for (const p of pads) if (!p.round) { const u = clamp(p.x, x0, x0 + cs), v = clamp(p.z, z0, z0 + cs); if (Math.hypot(u - p.x, v - p.z) < 84 * LS) { s = p.spec.moat || d < 700 ? 1 : 2; break; } }
    cbox.min.set(x0, chunkMin[k], z0); cbox.max.set(x0 + cs, chunkMax[k], z0 + cs); lod[k] = s; vis[k] = frus.intersectsBox(cbox) ? 1 : 0; key += vis[k] ? s : 0;
  }
  for (let k = 0; k < NC * NC; k++) key += lod[k];
  if (key === chunkKey) return; chunkKey = key;
  const I = idxAttr.array; let n = 0;
  for (let j = 0, k = 0; j < NC; j++) for (let i = 0; i < NC; i++, k++) {
    if (!vis[k] || n > I.length - 7000) continue; const s = lod[k], w = i ? lod[k - 1] : 4, e = i < NC - 1 ? lod[k + 1] : 4, u = j ? lod[k - NC] : 4, d = j < NC - 1 ? lod[k + NC] : 4, o = j * CH * N + i * CH;
    const at = (a, b) => { if (a === 0 && w > s) b = Math.round(b / w) * w; else if (a === CH && e > s) b = Math.round(b / e) * e; if (b === 0 && u > s) a = Math.round(a / u) * u; else if (b === CH && d > s) a = Math.round(a / d) * d; return o + b * N + a; };
    for (let b = 0; b < CH; b += s) for (let a = 0; a < CH; a += s) {
      if (a > 0 && b > 0 && a + s < CH && b + s < CH) { const p = o + b * N + a, q = p + s, r = p + s * N, t = r + s; I[n++] = p; I[n++] = r; I[n++] = q; I[n++] = q; I[n++] = r; I[n++] = t; }
      else { const p = at(a, b), q = at(a + s, b), r = at(a, b + s), t = at(a + s, b + s); if (p !== q && q !== r && p !== r) { I[n++] = p; I[n++] = r; I[n++] = q; } if (q !== r && r !== t && q !== t) { I[n++] = q; I[n++] = r; I[n++] = t; } }
    }
  }
  idxAttr.updateRange.offset = 0; idxAttr.updateRange.count = n; idxAttr.needsUpdate = true; land.geometry.setDrawRange(0, n);
}

/* ---------- painted paths and ground: strokes drawn into a distance map ----------
   s stone path, d dirt path, a sand, p paved ground, g grass (wipes the others) */
const STROKE = { s: [0, 8.5], d: [1, 7], a: [2, 30], p: [3, 26], g: [-1, 26] };
function rasterSeg(t, w, ax, az, bx, bz, box) {
  const ch = STROKE[t][0], K = PN / SIZE, m = w / 2 + 9, x0 = Math.max(box ? box[0] : 0, Math.floor((Math.min(ax, bx) - m + HALF) * K)), x1 = Math.min(box ? box[2] : PN - 1, Math.ceil((Math.max(ax, bx) + m + HALF) * K)), y0 = Math.max(box ? box[1] : 0, Math.floor((Math.min(az, bz) - m + HALF) * K)), y1 = Math.min(box ? box[3] : PN - 1, Math.ceil((Math.max(az, bz) + m + HALF) * K));
  const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1, D = G.path;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = (x + 0.5) / K - HALF, pz = (y + 0.5) / K - HALF, u = clamp(((px - ax) * dx + (pz - az) * dz) / L, 0, 1), sd = w / 2 - Math.hypot(px - ax - dx * u, pz - az - dz * u), v = clamp(128 + sd * 16, 0, 255) | 0, iv = 256 - v, k = (y * PN + x) * 4;
    for (let c = 0; c < 4; c++) if (c === ch) { if (v > D[k + c]) D[k + c] = v; } else if (ch !== 0 && ch !== 1 || c < 2) { if (iv < D[k + c]) D[k + c] = iv; }
  }
  return [x0, y0, x1, y1];
}
/* paths lie on top of sand and paving, so only paths and grass push other marks away; ground paint pushes paths too */
function rasterStroke(s, box) { const p = s.p; if (p.length === 2) rasterSeg(s.t, s.w, p[0], p[1], p[0], p[1], box); for (let i = 2; i < p.length; i += 2) rasterSeg(s.t, s.w, p[i - 2], p[i - 1], p[i], p[i + 1], box); }
function rasterAll() { G.path.fill(0); for (const s of S.strokes) rasterStroke(s); U.tPath.value.needsUpdate = true; }
const subPos = new THREE.Vector2();
function uploadPath(b) {
  if (!b || !R3.properties || !R3.properties.get(U.tPath.value).__webglTexture) { U.tPath.value.needsUpdate = true; return; }
  const w = b[2] - b[0] + 1, h = b[3] - b[1] + 1; if (w < 1 || h < 1) return; const a = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) a.set(G.path.subarray(((b[1] + y) * PN + b[0]) * 4, ((b[1] + y) * PN + b[0] + w) * 4), y * w * 4);
  R3.copyTextureToTexture(subPos.set(b[0], b[1]), new THREE.DataTexture(a, w, h, THREE.RGBAFormat), U.tPath.value);
}
const pathAt = (x, z) => { const i = clamp(Math.floor((x + HALF) / SIZE * PN), 0, PN - 1), j = clamp(Math.floor((z + HALF) / SIZE * PN), 0, PN - 1), k = (j * PN + i) * 4; return Math.max(G.path[k], G.path[k + 1], G.path[k + 2], G.path[k + 3]) >= 128; };

/* =========================================================  landmarks: one geometry each, plus a light version  ========================================================= */
function* bake(k) {
  const lm = k.lm, spec = k.spec, ord = O.order != null ? O.order : Math.max(0, lm.ORDERS.findIndex(o => o.name === '시공 순서')), pieces = lm.build(0, ord), SC = 200, m = new THREE.Matrix4(), info = new Map();
  yield; let total = 0, top = 0; for (const p of pieces) total += p.role.length / 3;
  const P = new Float32Array(total * 9), Nn = new Int8Array(total * 12), C = new Uint8Array(total * 12), T = new Int16Array(total * 6), size = new Float32Array(total); let n = 0;
  const grass = new Set((spec.grass || []).map(r => lm.ROLE_KEYS.indexOf(r)));
  for (const p of pieces) {
    const g = p.geo, a = g.attributes, src = a.position.array, nor = a.normal.array, op = a.op ? a.op.array : src, on = a.on ? a.on.array : nor, gl = a.glow.array, c = Math.cos(p.ry), s = Math.sin(p.ry);
    let comp = info.get(g); if (!comp) info.set(g, comp = elementSizes(src));
    for (let t = 0, cnt = p.role.length / 3; t < cnt; t++) {
      const v = t * 3, y0 = src[v * 3 + 1] + p.oy, y1 = src[v * 3 + 4] + p.oy, y2 = src[v * 3 + 7] + p.oy, my = Math.max(y0, y1, y2); if (my <= spec.drop0) continue; if (my > top) top = my;
      const g0 = gl[v]; let ax = 0, az = 0, ay = 0; if (g0 < 0) for (let e = 0; e < 3; e++) { ax += on[(v + e) * 3]; ay += on[(v + e) * 3 + 1]; az += on[(v + e) * 3 + 2]; }
      const wall = g0 < 0 && Math.abs(ay) / 3 < 0.75, byX = Math.abs(ax) > Math.abs(az), code = g0 > 0 ? clamp(3 + g0 * 150, 3, 255) : wall ? (g0 < -1.5 ? 1 : 2) : 0;
      size[n] = comp[t];
      for (let e = 0; e < 3; e++) {
        const i = (v + e) * 3, o = (n * 3 + e), x = src[i], z = src[i + 2], nx = nor[i], nz = nor[i + 2];
        P[o * 3] = x * c + z * s + p.ox; P[o * 3 + 1] = src[i + 1] + p.oy; P[o * 3 + 2] = -x * s + z * c + p.oz; Nn[o * 4] = (nx * c + nz * s) * 127; Nn[o * 4 + 1] = nor[i + 1] * 127; Nn[o * 4 + 2] = (-nx * s + nz * c) * 127;
        const ro = p.role[v + e]; C[o * 4] = grass.has(ro) ? 23 : ro; C[o * 4 + 1] = clamp((p.shade[v + e] < 1 ? Math.pow(p.shade[v + e], 1.35) : p.shade[v + e]) * 150, 0, 255); C[o * 4 + 2] = code;
        if (wall) { T[o * 2] = (byX ? op[i + 2] : op[i]) / 3.1 * 256; T[o * 2 + 1] = op[i + 1] / 1.9 * 256; }
      }
      n++;
    }
  }
  yield; k.halos = []; k.lights = []; const hv = new THREE.Vector3();
  for (const p of pieces) { m.makeRotationY(p.ry).setPosition(p.ox, p.oy, p.oz); for (const h of p.halos) { hv.set(h.x, h.y, h.z).applyMatrix4(m); k.halos.push([hv.x * LS, hv.y * LS, hv.z * LS, h.s * LS, h.o]); } if (p.lamp) { hv.set(p.lamp.x, p.lamp.y, p.lamp.z).applyMatrix4(m); if (hv.y < 20) k.lights.push([hv.x * 1.06 * LS, hv.z * 1.06 * LS]); } p.geo.dispose(); }
  /* coarse height map of the building, for tapping it and keeping the camera out of it */
  const HM = 40, hm = new Float32Array(HM * HM), put = (x, y, z) => { const i = Math.floor((x / 76 + 1) * HM / 2), j = Math.floor((z / 76 + 1) * HM / 2); if (i >= 0 && j >= 0 && i < HM && j < HM && y > hm[j * HM + i]) hm[j * HM + i] = y; };
  for (let t = 0; t < n; t++) { const o = t * 9; for (let e = 0; e < 3; e++) { put(P[o + e * 3], P[o + e * 3 + 1], P[o + e * 3 + 2]); const f = (e + 1) % 3; put((P[o + e * 3] + P[o + f * 3]) / 2, (P[o + e * 3 + 1] + P[o + f * 3 + 1]) / 2, (P[o + e * 3 + 2] + P[o + f * 3 + 2]) / 2); } }
  for (let i = 0; i < hm.length; i++) hm[i] *= LS; k.hm = hm; k.HM = HM; k.top = top * LS; k.height = k.top - spec.ground;
  /* the light version: leave out small elements, then merge vertices on a grid until at most a fifth of the triangles are left */
  let keep = null, q = null, kn = 0, [minS, cell] = spec.low || [1.7, 0.7];
  for (let it = 0; it < 9; it++) {
    yield;
    keep = new Uint32Array(n); kn = 0; const BIG = 1 << 19, tab = new Int32Array(BIG).fill(-1), kx = new Int32Array(BIG), rep = v => { const x = Math.round(P[v * 3] / cell), y = Math.round(P[v * 3 + 1] / cell), z = Math.round(P[v * 3 + 2] / cell), id = (x + 512) * 1048576 + (y + 512) * 1024 + z + 512 | 0; let h = Math.imul(id, 0x9E3779B1) >>> 13; while (tab[h] >= 0 && kx[h] !== id) h = h + 1 & BIG - 1; if (tab[h] < 0) { tab[h] = v; kx[h] = id; } return tab[h]; };
    q = new Uint32Array(n * 3); for (let t = 0; t < n; t++) { if (size[t] < minS && C[t * 12 + 2] < 3) continue; if (C[t * 12 + 2] >= 3 && size[t] < 14) { q[kn * 3] = t * 3; q[kn * 3 + 1] = t * 3 + 1; q[kn * 3 + 2] = t * 3 + 2; keep[kn++] = t; continue; } const a = rep(t * 3), b = rep(t * 3 + 1), c = rep(t * 3 + 2); if (a === b || b === c || a === c) continue; q[kn * 3] = a; q[kn * 3 + 1] = b; q[kn * 3 + 2] = c; keep[kn++] = t; }
    if (kn <= total * 0.235) break; const over = kn / (total * 0.235); minS = Math.min(4.2, minS * (over > 1.5 ? 1.3 : 1.12)); cell *= over > 1.5 ? 1.32 : 1.1;
  }
  const mk = (cnt, tri, vert) => {
    const pp = new Int16Array(cnt * 12), nn = new Int8Array(cnt * 12), cc = new Uint8Array(cnt * 12), tt = new Int16Array(cnt * 6);
    for (let t = 0; t < cnt; t++) for (let e = 0; e < 3; e++) { const o = t * 3 + e, a = tri(t) * 3 + e, b = vert(t, e); for (let i = 0; i < 3; i++) { pp[o * 4 + i] = Math.round(P[b * 3 + i] / SC * 32767); nn[o * 4 + i] = Nn[a * 4 + i]; cc[o * 4 + i] = C[a * 4 + i]; } tt[o * 2] = T[a * 2]; tt[o * 2 + 1] = T[a * 2 + 1]; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pp, 4, true)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 4, true)); g.setAttribute('aC', new THREE.BufferAttribute(cc, 4)); g.setAttribute('aS', new THREE.BufferAttribute(tt, 2)); for (const key in g.attributes) g.attributes[key].onUpload(function () { this.array = null; });
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.25, 0), 0.62); g.boundingBox = new THREE.Box3(new THREE.Vector3(-0.4, -0.05, -0.4), new THREE.Vector3(0.4, 0.8, 0.4)); return g;
  };
  yield; const gh = mk(n, t => t, (t, e) => t * 3 + e); yield; const gl = mk(kn, t => keep[t], (t, e) => q[t * 3 + e]);
  k.group = new THREE.Group(); const add = (g, mat) => { const o = new THREE.Mesh(g, mat); o.scale.setScalar(SC * LS); o.receiveShadow = true; o.castShadow = true; k.group.add(o); return o; };
  k.hi = add(gh, k.matHi); k.lo = add(gl, k.matLo); k.fade = k.want = 0; k.px = null; k.hi.visible = false; k.hi.castShadow = false;
  k.tris = [total, n, kn, +minS.toFixed(2), +cell.toFixed(2)]; k.group.visible = false; landGroup.add(k.group);
}
/* size of the element each triangle belongs to: triangles that share corners are one element */
function elementSizes(p) {
  const n = p.length / 3, BIG = 1 << Math.ceil(Math.log2(n * 2 + 16)), tab = new Int32Array(BIG).fill(-1), par = new Int32Array(n); const find = a => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; };
  for (let v = 0; v < n; v++) { par[v] = v; const x = Math.round(p[v * 3] * 200), y = Math.round(p[v * 3 + 1] * 200), z = Math.round(p[v * 3 + 2] * 200); let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & BIG - 1; for (;;) { const o = tab[h]; if (o < 0) { tab[h] = v; break; } if (Math.round(p[o * 3] * 200) === x && Math.round(p[o * 3 + 1] * 200) === y && Math.round(p[o * 3 + 2] * 200) === z) { par[v] = o; break; } h = h + 1 & BIG - 1; } }
  for (let v = 0; v < n; v += 3) { const a = find(v), b = find(v + 1); if (a !== b) par[b] = a; const c = find(v + 2), d = find(v); if (c !== d) par[c] = d; }
  const B = new Map(); for (let v = 0; v < n; v++) { const r = find(v); let b = B.get(r); if (!b) B.set(r, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]); for (let i = 0; i < 3; i++) { const c = p[v * 3 + i]; if (c < b[i]) b[i] = c; if (c > b[i + 3]) b[i + 3] = c; } }
  const out = new Float32Array(n / 3); for (let t = 0; t < n / 3; t++) { const b = B.get(find(t * 3)); out[t] = Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]); } return out;
}
const groundY = (l, k) => padLevel(posOf(l), k.spec) - k.spec.ground;
function seatLandmarks() {
  for (const k of LMK.values()) { if (!k.group || k.lifted) continue; const l = S.lm.find(q => q.id === k.id); k.group.visible = !!l; if (l) { k.group.position.set(l.x, groundY(l, k) + (k.hop || 0), l.z); k.group.rotation.y = l.rot * RAD; k.group.updateMatrixWorld(true); } }
  let i = 0; for (const l of S.lm) { const k = LMK.get(l.id); if (!k || k.lifted || !k.group || !k.spec.hole || i > 3) continue; const r = l.rot * RAD, h = k.spec.hole; U.uHoleA.value[i].set(l.x, l.z, Math.cos(r), Math.sin(r)); U.uHoleB.value[i++].set(h[0], h[1], h[2], 1); }
  for (; i < 4; i++) U.uHoleB.value[i].w = 0;
}
/* bake what is needed one after another, in slices, so a sheet or a tag can keep moving meanwhile */
let bakeQueue = [], bakeBusy = false, bakeAll = 0, bakeDone = 0;
function wantBake(id, done) { const k = LMK.get(id); if (!k) return; if (k.group) { done && done(); return; } if (!bakeBusy) bakeAll = bakeDone = 0; bakeAll++; bakeQueue.push([k, done]); if (ui && !loading) ui.busy(true); if (!bakeBusy) { bakeBusy = true; setTimeout(bakeNext, 16); } }
function bakeNext(job) {
  const j = job ? null : bakeQueue.shift(); if (!isOpen || !job && !j) { bakeBusy = false; bakeQueue = []; if (isOpen) baked(); return; }
  if (!job) { if (j[0].group) { bakeDone++; if (j[1]) j[1](); setTimeout(bakeNext, 0); return; } job = { k: j[0], done: j[1], run: bake(j[0]), ms: 0, n: 0 }; if (O.onProgress) O.onProgress(bakeDone, bakeAll, job.k.lm.displayName); setTimeout(bakeNext, 16, job); return; }
  const t = performance.now(), r = job.run.next(); job.ms += performance.now() - t; job.n++; if (!r.done) { if (O.onProgress) O.onProgress(bakeDone + Math.min(0.9, job.n / 8), bakeAll, job.k.lm.displayName); setTimeout(bakeNext, 0, job); return; }
  job.k.ms = job.ms; bakeDone++; applyCycle(true); seatLandmarks(); buildHalos(); buildLight(); shadowDirty = true; invalidate(); if (job.done) job.done(); if (O.onProgress) O.onProgress(bakeDone, bakeAll, job.k.lm.displayName); setTimeout(bakeNext, 16);
}
/* nothing left to bake: put everything in the frame, draw it once, then say so */
function baked() { if (ui) ui.busy(false); if (!loading) return; loading = false; if (loadFrame) { frameAll(); if (tool && S.lm.length) { cam.dist = Math.min(maxDist(), Math.max(cam.dist * 1.35, 900)); placeCamera(); } }      /* one in hand: step back so there is free ground to put it on */ draw(); invalidate(); if (O.onReady) O.onReady(); }

/* =========================================================  props  ========================================================= */
const propGeo = {}, propMesh = {}; let propMat, wildMesh = [], wild = [];
const uPropPal = { value: Array.from({ length: 24 }, () => new THREE.Color()) }, uPropGlow = { value: 1 }, uNoTint = { value: new THREE.Vector4(0, 0, 0, 0) };
const qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), vA = new THREE.Vector3(), vB = new THREE.Vector3(), mA = new THREE.Matrix4(), UPV = new THREE.Vector3(0, 1, 0), ZV = new THREE.Vector3(0, 0, 1);
const underLandmark = (x, z, m) => { for (const l of S.lm) { const k = LMK.get(l.id); if (!k || k.lifted) continue; const p = toLocal(posOf(l), x, z); if (seDist(p[0], p[1], k.spec.fp) < (m || 0) - 4) return true; } return false; };
function propMatrix(p, out) {
  const d = PROPS[p.t], s = p.s / 100, r = p.rot * RAD; qA.setFromAxisAngle(UPV, r); let y;
  if (p.t === 'br') y = Math.abs(riverDist(p.x, p.z)) < 30 || heightAt(p.x, p.z) < 1 ? 0 : heightAt(p.x, p.z) - 2.6;
  else if (d.lay) { const c = Math.cos(r) * d.len / 2, q = -Math.sin(r) * d.len / 2, a = heightAt(p.x - c, p.z - q), b = heightAt(p.x + c, p.z + q); y = (a + b) / 2; qB.setFromAxisAngle(ZV, Math.atan2(b - a, d.len)); qA.multiply(qB); }
  else y = heightAt(p.x, p.z);
  p.y = y; return out.compose(vA.set(p.x, y, p.z), qA, vB.set(s, s, s));
}
function refreshProps() {
  const by = {}; for (const t of TYPES) by[t] = [];
  for (const p of S.props) { p.hid = PROPS[p.t].pad ? false : underLandmark(p.x, p.z); propMatrix(p, mA); if (!p.hid) by[p.t].push(p); }
  for (const t of TYPES) {
    const list = by[t]; let m = propMesh[t];
    if (list.length && (!m || m.cap < list.length)) { if (m) { scene.remove(m); m.dispose(); } const cap = Math.max(32, Math.ceil(list.length / 64) * 64); m = propMesh[t] = new THREE.InstancedMesh(propGeo[t], propMat, cap); m.cap = cap; m.frustumCulled = false; m.receiveShadow = true; m.castShadow = !PROPS[t].low; scene.add(m); }
    if (!m) continue; m.visible = list.length > 0; m.count = list.length; list.forEach((p, i) => m.setMatrixAt(i, propMatrix(p, mA))); m.instanceMatrix.needsUpdate = true;
  }
  refreshWild(); buildHalos(); buildLight(); shadowDirty = true;
}
/* wild trees: scenery of the empty land. They step aside for landmarks and props, and the eraser removes them */
function makeWild() {
  const r = seeded(4021); wild = [];
  const spot = (x, z, p) => { if (r() < p && landH(x, z) > 2.8 && landH(x, z) < 62 && riverDist(x, z) > 30 && seaAt(x, z) < -45) wild.push({ x, z, k: r() < 0.55 ? 0 : 1, s: 0.85 + r() * 0.75, rot: r() * TAU }); };
  for (let i = 0; i < 5200 && wild.length < 470; i++) { const x = (r() * 2 - 1) * 1350, z = -1350 + r() * 2400, e = Math.max(Math.abs(x), Math.abs(z)); spot(x, z, e > 870 ? 0.9 * ss(0.5, 0.62, noise(x / 150 + 2, z / 150)) + 0.03 : 0.9 * ss(0.68, 0.76, noise(x / 120 + 7, z / 120 + 1))); }
  const a = sculpt(k => { k.cyl(0.6, 0.9, 4, 5, 0, 1.6, 0, 'trunk'); k.ball([4, 3.6, 4], 0, 7.2, 0, 'leaf'); k.ball([2.7, 2.4, 2.7], 2.2, 5.6, 1.2, 'leaf2', { d: 0, smooth: true }); }), b = sculpt(k => { k.cyl(0.5, 0.8, 3.4, 5, 0, 1.4, 0, 'trunk'); k.cone(3.7, 6.4, 7, 0, 5.6, 0, 'pine', { lo: 0.7 }); k.cone(2.5, 5.6, 7, 0, 9.8, 0, 'pine', { tint: 1.08, ry: 1 }); });
  wildMesh = [a, b].map(g => { const m = new THREE.InstancedMesh(g, propMat, wild.length); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; scene.add(m); return m; });
}
function refreshWild() {
  const n = [0, 0]; wild.forEach((w, i) => { w.hid = S.cleared.has(i); if (w.hid) return; if (Math.max(Math.abs(w.x), Math.abs(w.z)) < HALF) { w.y = heightAt(w.x, w.z); if (w.y < 1.2 || underLandmark(w.x, w.z, 8) || S.props.some(p => Math.abs(p.x - w.x) < 14 && Math.hypot(p.x - w.x, p.z - w.z) < PROPS[p.t].r + 3.4) || pathAt(w.x, w.z)) { w.hid = true; return; } } else w.y = landH(w.x, w.z) - 1.2;
    mA.compose(vA.set(w.x, w.y, w.z), qA.setFromAxisAngle(UPV, w.rot), vB.set(w.s, w.s, w.s)); wildMesh[w.k].setMatrixAt(n[w.k]++, mA); }); wildMesh.forEach((m, k) => { m.count = n[k]; m.instanceMatrix.needsUpdate = true; });
}
/* light pools on the ground: a small map, so any number of lamps costs nothing to draw */
function buildLight() {
  const D = G.light, K = LN / SIZE; D.fill(0);
  const spot = (x, z, r, a) => { const cx = (x + HALF) * K, cz = (z + HALF) * K, q = r * K; for (let j = Math.max(0, Math.floor(cz - q)); j <= Math.min(LN - 1, cz + q); j++) for (let i = Math.max(0, Math.floor(cx - q)); i <= Math.min(LN - 1, cx + q); i++) { const f = 1 - Math.hypot(i + 0.5 - cx, j + 0.5 - cz) / q; if (f > 0) D[j * LN + i] = Math.min(255, D[j * LN + i] + 255 * a * f * f * (1.6 - 0.6 * f)); } };
  for (const p of S.props) if (p.t === 'la' && !p.hid) spot(p.x, p.z, 34, 0.95);
  for (const l of S.lm) { const k = LMK.get(l.id); if (k && k.lights && !k.lifted) for (const q of k.lights) { const w = toLand(posOf(l), q[0], q[1]); spot(w[0], w[1], 46 * LS, 0.6); } }
  U.tLight.value.needsUpdate = true;
}
function buildHalos() {
  const P = [], Q = []; const one = (x, y, z, s, o) => { for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { P.push(x, y, z); Q.push(a, b, s, o); } };
  for (const l of S.lm) { const k = LMK.get(l.id); if (!k || !k.halos || k.lifted) continue; const e = posOf(l), y = groundY(l, k); for (const h of k.halos) { const w = toLand(e, h[0], h[2]); one(w[0], y + h[1], w[1], h[3], h[4]); } }
  for (const p of S.props) if (p.t === 'la' && !p.hid) one(p.x, p.y + 7.1 * p.s / 100, p.z, 12, 0.85);
  const g = halo.geometry; g.dispose(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aQ', new THREE.Float32BufferAttribute(Q, 4)); halo.visible = P.length > 0;
}

/* =========================================================  time of day  ========================================================= */
/* phase p holds, then blends into p + 1. One clock object can be shared by the assembly screen and the land */
function makeCycle(o) {
  o = Object.assign({ hold: 300, fade: 25, start: 0, speed: 1 }, o); const len = o.hold + o.fade; let t = o.start, last = performance.now();
  const c = { hold: o.hold, fade: o.fade, speed: o.speed,
    tick() { const n = performance.now(); if (!document.hidden) t += Math.min(5000, n - last) / 1000 * c.speed; last = n; },           // only time the page is visible counts
    get() { c.tick(); const q = ((t % (len * 3)) + len * 3) % (len * 3), phase = Math.floor(q / len), r = q - phase * len; return { phase, blend: r > o.hold ? ss(0, 1, (r - o.hold) / o.fade) : 0 }; },
    get time() { return t; }, set time(v) { t = v; last = performance.now(); } };
  document.addEventListener('visibilitychange', () => c.tick()); return c;
}
let cyc = { phase: -1, blend: 0 }, SKYC = null, wKey = ''; const cA = new THREE.Color(), SUN_DIR = new THREE.Vector3(-85, 137, 115).normalize();
const sunAt = [new THREE.Vector3(-0.5, 0.62, 0.62), new THREE.Vector3(-0.72, 0.17, 0.4), new THREE.Vector3(-0.42, 0.42, -0.62)].map(v => v.normalize());
/* how much of day, dusk and night there is; night turns to day by way of a dawn, as on the assembly screen */
function weights(c) { if (c.weights) return c.weights; const k = clamp(c.blend, 0, 1), w = [0, 0, 0]; if (c.phase === 2) { w[2] = (1 - k) * (1 - k); w[1] = 2 * k * (1 - k); w[0] = k * k; } else { w[c.phase] = 1 - k; w[c.phase + 1] = k; } return w; }
const mix3 = (out, a, w) => { out.r = a[0].r * w[0] + a[1].r * w[1] + a[2].r * w[2]; out.g = a[0].g * w[0] + a[1].g * w[1] + a[2].g * w[2]; out.b = a[0].b * w[0] + a[1].b * w[1] + a[2].b * w[2]; return out; };
function applyCycle(force) {
  const c = O.getCycle(), w = weights(c), key = w.map(v => v.toFixed(4)).join(); cyc = { phase: c.phase, blend: c.blend }; if (!force && key === wKey) return false; wKey = key;
  if (!SKYC) { SKYC = {}; for (const k of LAND_KEYS) SKYC[k] = SKIES.map(s => lin(s[k])); for (const k of SKY_KEYS) SKYC[k] = SKIES.map(s => new THREE.Color(s[k])); SKYC.props = PROP_DAY.map(h => SKIES.map((s, i) => (i ? tintHex(h, i) : new THREE.Color(h)).convertSRGBToLinear())); }
  const num = (a, k) => a[0][k] * w[0] + a[1][k] * w[1] + a[2][k] * w[2], n = k => num(SKIES, k);
  for (const k of LAND_KEYS) mix3(U['c_' + k].value, SKYC[k], w);
  mix3(U.uTop.value, SKYC.top, w); mix3(U.uMid.value, SKYC.mid, w); mix3(U.uHor.value, SKYC.hor, w); mix3(U.uRidge0.value, SKYC.ridge0, w); mix3(U.uRidge1.value, SKYC.ridge1, w);
  scene.fog.color.copy(U.uHor.value); mix3(clouds.material.color, SKYC.cloud, w); clouds.material.opacity = n('cloudA'); U.uStars.value = n('stars');
  SKYC.props.forEach((q, i) => mix3(uPropPal.value[i], q, w)); uPropGlow.value = 0.15 + 1.5 * n('lamp');
  /* the light itself comes from the landmarks' palettes, so the land and the assembly screen are lit alike */
  const P = O.landmarks[0].PALETTES, L = (k, o) => mix3(o, P.map(p => lin(p[k])), w), m = k => num(P, k), boost = n('boost');
  L('sun', sun.color); sun.intensity = m('sunI') * boost; L('sky', hemi.color); L('ground', hemi.groundColor); hemi.intensity = m('hemiI') * boost; L('rim', rim.color); rim.intensity = m('rimI'); R3.toneMappingExposure = m('exposure');
  L('glow', U.cHalo.value); U.uHalo.value = (0.1 + 0.42 * m('glowK')) * (0.3 + 0.7 * n('lamp')); L('glow', U.cLamp.value); U.uLamp.value = 1.9 * n('lamp');
  mix3(U.uSunCol.value, P.map(p => new THREE.Color(p.sun)), w); U.uSunDir.value.set(0, 0, 0); sunAt.forEach((v, i) => U.uSunDir.value.addScaledVector(v, w[i])); U.uSunDir.value.normalize();
  for (const k of LMK.values()) {
    if (k.palSrc !== k.lm.PALETTES) { k.palSrc = k.lm.PALETTES; k.pal = k.lm.ROLE_KEYS.map(r => k.lm.PALETTES.map(x => lin(x[r]))); }
    k.pal.forEach((q, i) => mix3(k.uPal.value[i], q, w)); k.uPal.value[23].copy(U.c_grass.value); k.uGlow.value = num(k.lm.PALETTES, 'glowK');
  }
  if (ui) ui.sky(w.indexOf(Math.max(...w))); return true;
}

/* =========================================================  camera, shadow, drawing  ========================================================= */
const cam = { x: 0, z: 0, yaw: 0, dist: 760, tilt: 0, mode: 0 }, vel = { x: 0, z: 0 }; let tween = null, raf = 0, shadowDirty = true, needs = false, mode = 'view', hops = [], lastT = 0;
const stats = { ms: 0, calls: 0, tris: 0, shadowCalls: 0, shadowTris: 0, frames: 0 };
const invalidate = () => { needs = true; if (!raf && isOpen) raf = requestAnimationFrame(frame); };
const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function clampCam() { cam.x = clamp(cam.x, -LIMIT, LIMIT); cam.z = clamp(cam.z, -LIMIT, LIMIT); cam.dist = clamp(cam.dist, 70, maxDist()); cam.tilt = clamp(cam.tilt, -8 * RAD, 42 * RAD); }
const portrait = () => H > W, maxDist = () => portrait() ? 1700 : 1300;
function pitchOf(d) { return clamp(lerp(8, 17.5, ss(140, 900, d)) * RAD + cam.mode * lerp(9, 15, ss(140, 700, d)) * RAD + cam.tilt, 5 * RAD, 72 * RAD); }
let camY = 5; const smoothH = (x, z) => Math.max(1, landH(x, z));
function placeCamera() {
  clampCam(); let pitch = pitchOf(cam.dist), lift = 0;
  for (const l of S.lm) { const k = LMK.get(l.id); if (k && k.height) lift = Math.max(lift, k.height * 0.36 * ss(150 * LS, 30 * LS, Math.hypot(l.x - cam.x, l.z - cam.z)) * ss(900, 260, cam.dist)); }
  const ty = smoothH(cam.x, cam.z) * 0.8 + 4 + lift; camY = ty;
  for (let it = 0; it < 14; it++) {                                      // rise over hills and buildings instead of flying through them
    const c = Math.cos(pitch), x = cam.x + Math.sin(cam.yaw) * c * cam.dist, z = cam.z + Math.cos(cam.yaw) * c * cam.dist, y = ty + Math.sin(pitch) * cam.dist; let floor = Math.max(0, Math.max(Math.abs(x), Math.abs(z)) < HALF ? heightAt(x, z) : landH(x, z)) + 9;
    for (const l of S.lm) { const k = LMK.get(l.id); if (k && k.hm && !k.lifted) floor = Math.max(floor, groundY(l, k) + topAt(k, toLocal(posOf(l), x, z), 14) + 6); }
    camera.position.set(x, y, z); if (y >= floor || pitch > 1.2) break; pitch += 0.05;
  }
  camera.lookAt(cam.x, ty, cam.z); camera.near = clamp(cam.dist * 0.05, 4, 30); camera.updateProjectionMatrix(); camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
}
/* highest point of a building near a local position */
function topAt(k, l, r) { const n = k.HM, X = 76 * LS, c = 2 * X / n, i0 = Math.floor((l[0] - r + X) / c), i1 = Math.floor((l[0] + r + X) / c), j0 = Math.floor((l[1] - r + X) / c), j1 = Math.floor((l[1] + r + X) / c); let y = -99; for (let j = Math.max(0, j0); j <= Math.min(n - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(n - 1, i1); i++) y = Math.max(y, k.hm[j * n + i]); return y; }
let shFit = [0, 0, 0];
function fitShadow() {
  let r = 170; while (r < cam.dist * 1.05) r *= 1.4; r = Math.min(r, 1150);
  const f = r * 0.45, x = cam.x - Math.sin(cam.yaw) * f * 0.5, z = cam.z - Math.cos(cam.yaw) * f * 0.5;
  if (r !== shFit[2] || Math.hypot(x - shFit[0], z - shFit[1]) > r * 0.3) { shFit = [Math.round(x), Math.round(z), r]; shadowDirty = true; }
  if (!shadowDirty || !shSize || hops.length && qual().every !== 1 && (!qual().every || stats.frames % qual().every)) return; const c = sun.shadow.camera, tx = 2 * r / shSize;
  sun.target.position.set(shFit[0], 0, shFit[1]); sun.position.copy(SUN_DIR).multiplyScalar(1600).add(sun.target.position); sun.target.updateMatrixWorld(); sun.updateMatrixWorld();
  c.left = c.bottom = -r; c.right = c.top = r; c.near = 200; c.far = 3200; c.updateProjectionMatrix(); sun.shadow.normalBias = 0.12 + tx * 1.5; sun.shadow.bias = -0.0004; R3.shadowMap.needsUpdate = true;
}
/* detailed or light version of each landmark. The switch has a wide dead band, and the two melt into each other over a third of a second */
const HI_PX = 250;
function pickLods() {
  const tan = Math.tan(camera.fov * RAD / 2), c = []; for (const l of S.lm) { const k = LMK.get(l.id); if (k && k.group) c.push([k, Math.max(k.height, k.spec.fp[0] * 2) / (2 * tan * Math.max(1, camera.position.distanceTo(k.group.position))) * H]); }
  c.sort((a, b) => b[1] - a[1]); c.forEach(([k, px], i) => { const lim = (k.want ? 0.78 : 1) * (i ? HI_PX * 1.1 : HI_PX), first = k.px == null; k.want = (qual().low ? sel && sel.kind === 'lm' && sel.id === k.id : px > lim) && !k.lifted ? 1 : 0; if (first || k.lifted || reduce()) k.fade = k.want; k.px = px; });
  for (const k of LMK.values()) if (k.group) { if (k.lifted) k.fade = k.want = 0; k.fHi.value.x = k.fade; k.fLo.value.x = 1 - k.fade; k.hi.visible = k.fade > 0; k.lo.visible = k.fade < 1; }
}
const fading = () => { for (const k of LMK.values()) if (k.group && k.group.visible && k.fade !== k.want) return true; return false; };
function draw() {
  if (!W || !H) return; placeCamera(); pickLods(); fitShadow(); flushRows(); updateChunks(); const t = performance.now();
  if (ring.userData.on) ring.visible = true; else ring.visible = false;
  const inf = R3.info; inf.autoReset = false; inf.reset(); shStat = null; R3.render(scene, camera);
  stats.calls = inf.render.calls - (shStat ? shStat[0] : 0); stats.tris = inf.render.triangles - (shStat ? shStat[1] : 0); if (shStat) { stats.shadowCalls = shStat[0]; stats.shadowTris = shStat[1]; } stats.ms = performance.now() - t; stats.frames++; inf.autoReset = true;
  shadowDirty = false; if (O.onDraw) O.onDraw(stats.calls + (shStat ? shStat[0] : 0), stats.tris + (shStat ? shStat[1] : 0)); if (ui) ui.follow();
}
/* the shadow map is always drawn from the light versions */
let shStat = null, origShadow = null;
function hookShadow(on) {
  const sm = R3.shadowMap; if (on) { origShadow = sm.render; sm.render = function (l, s, c) { if (s !== scene) return origShadow.apply(sm, arguments); const work = sm.needsUpdate, was = []; for (const k of LMK.values()) if (k.hi) { was.push([k, k.hi.visible, k.lo.visible]); k.hi.visible = false; k.lo.visible = true; } const a = [R3.info.render.calls, R3.info.render.triangles]; origShadow.apply(sm, arguments); for (const [k, h, o] of was) { k.hi.visible = h; k.lo.visible = o; } if (work) shStat = [R3.info.render.calls - a[0], R3.info.render.triangles - a[1]]; }; }
  else if (origShadow) { sm.render = origShadow; origShadow = null; }
}
let slow = 0;
function frame(t) {
  raf = 0; if (!isOpen) return; const dt = Math.min(0.05, (t - lastT) / 1000 || 0.016); lastT = t; let more = false;
  if (tween) { tween.t = Math.min(1, tween.t + dt / tween.d); const e = 1 - Math.pow(1 - tween.t, 3); for (const k in tween.to) cam[k] = lerp(tween.from[k], tween.to[k], e); needs = true; if (tween.t >= 1) tween = null; else more = true; }
  if (!ptr.size && (Math.abs(vel.x) + Math.abs(vel.z) > cam.dist * 0.004)) { cam.x += vel.x * dt; cam.z += vel.z * dt; const f = Math.exp(-dt * 4.2); vel.x *= f; vel.z *= f; needs = more = true; } else if (!ptr.size) vel.x = vel.z = 0;
  for (const h of hops) { h.t = Math.min(1, h.t + dt / 0.42); const u = h.t; h.k.hop = u < 0.55 ? 16 * (1 - (u / 0.55) ** 2) : 2.2 * Math.sin((u - 0.55) / 0.45 * Math.PI); if (u >= 1) h.k.hop = 0; seatLandmarks(); shadowDirty = needs = true; } hops = hops.filter(h => h.t < 1); if (hops.length) more = true;
  if (fading()) { for (const k of LMK.values()) if (k.group && k.fade !== k.want) k.fade = k.want > k.fade ? Math.min(1, k.fade + dt / 0.35) : Math.max(0, k.fade - dt / 0.35); needs = true; }
  if (applyCycle()) needs = true;
  if (needs && !loading) { needs = false; draw(); }
  if (fading()) more = true;
  if (more) invalidate(); else if (cyc.blend > 0 && cyc.blend < 1 && !slow) slow = setTimeout(() => { slow = 0; invalidate(); }, 70);          // about 14 pictures a second while the sky changes
}
/* the host says how finely to draw; on its own the land draws at full quality */
const FULL = { dpr: 2, shadow: 2048, every: 1, low: false, halo: 1 }, qual = () => O.quality ? O.quality() : FULL; let shSize = 2048;
function applyQuality() { const q = qual(); if (q.shadow !== shSize) { shSize = q.shadow; if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } if (shSize) sun.shadow.mapSize.set(shSize, shSize); sun.castShadow = !!shSize; } shadowDirty = true; }
function resize() {
  const r = (O.root || document.body).getBoundingClientRect(), w = O.root ? r.width : innerWidth, h = O.root ? r.height : innerHeight; if (!w || !h) return; W = w; H = h;
  R3.setPixelRatio(Math.min(window.devicePixelRatio || 1, qual().dpr)); R3.setSize(W, H, false); camera.aspect = W / H; camera.fov = portrait() ? 50 : 33; camera.updateProjectionMatrix(); invalidate();
}
function flyTo(to, d) { vel.x = vel.z = 0; if (to.yaw != null) { while (to.yaw - cam.yaw > Math.PI) to.yaw -= TAU; while (to.yaw - cam.yaw < -Math.PI) to.yaw += TAU; } if (reduce()) { Object.assign(cam, to); invalidate(); return; } const from = {}; for (const k in to) from[k] = cam[k]; tween = { from, to, t: 0, d: d || 0.8 }; invalidate(); }
function flyToLandmark(id) { const l = S.lm.find(q => q.id === id), k = LMK.get(id); if (!l || !k) return; flyTo({ x: l.x, z: l.z, dist: Math.max(330, (k.height || 90 * LS) * (portrait() ? 3.1 : 2.5)), tilt: 0 }, 1.1); }

/* an opening view that has every landmark on the land in it, clear of the buttons */
function frameAll() {
  tween = null; Object.assign(cam, { x: 20, z: 60, yaw: 0, tilt: portrait() && mode !== 'edit' ? 0.2 : 0, dist: portrait() ? 1000 : 800 }); if (!S.lm.length || !W) return;
  const ed = mode === 'edit', q = portrait() ? [16, 118, W - 16, H - (ed ? document.querySelector('#world.w-tall') ? 310 : 262 : 60)] : [ed ? 24 : 20, 62, W - (ed ? 172 : 20), H - (ed ? 74 : 26)], P = [];
  for (const l of S.lm) { const k = LMK.get(l.id), e = posOf(l), y = groundY(l, k) + k.spec.ground, h = k.height || k.lm.MODEL_H * LS; for (let i = 0; i < 8; i++) { const a = sePoint(i / 8 * TAU, k.spec.fp), b = toLand(e, a[0], a[1]); P.push([b[0], y, b[1]]); } P.push([l.x, y + h, l.z]); }
  /* how much the landmarks stand in front of one another on screen: 9 points each */
  const hides = () => { const B = []; for (let i = 0; i < P.length; i += 9) { const s = P.slice(i, i + 9).map(p => project(p[0], p[1], p[2])), X = s.map(q => q.x), Y = s.map(q => q.y); B.push([Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]); } let o = 0; for (let i = 0; i < B.length; i++) for (let j = 0; j < i; j++) { const a = B[i], b = B[j], w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); if (w > 0 && h > 0) o += w * h / Math.min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1])); } return o; };
  const x0 = Math.min(...P.map(p => p[0])), x1 = Math.max(...P.map(p => p[0])), z0 = Math.min(...P.map(p => p[2])), z1 = Math.max(...P.map(p => p[2])), box = () => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of P) { const s = project(p[0], p[1], p[2]); a = Math.min(a, s.x); c = Math.max(c, s.x); b = Math.min(b, s.y); d = Math.max(d, s.y); } return [a, b, c, d]; };
  let best = null;
  for (const yaw of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05]) for (let dist = 520; ; dist *= 1.07) {
    const last = dist >= maxDist(); Object.assign(cam, { x: (x0 + x1) / 2, z: (z0 + z1) / 2, yaw, dist: Math.min(dist, maxDist()) }); let b;
    for (let i = 0; i < 3; i++) { placeCamera(); b = box(); const u = planeAt((b[0] + b[2]) / 2, (b[1] + b[3]) / 2 + 30), v = planeAt((q[0] + q[2]) / 2, (q[1] + q[3]) / 2 + 30); if (i < 2) { cam.x += u.x - v.x; cam.z += u.z - v.z; } }
    const over = Math.max(0, q[0] - b[0], q[1] - b[1], b[2] - q[2], b[3] - q[3]); if (over > 0.5 && !last) continue;
    const cost = cam.dist * (1 + 0.3 * Math.abs(yaw) + 0.7 * hides()) + over * 40; if (!best || cost < best.cost) best = { cost, c: Object.assign({}, cam) }; break;
  }
  Object.assign(cam, best.c); placeCamera(); framed = JSON.stringify([cam.x, cam.z, cam.dist, cam.yaw]);
}
let framed = '';
const stillFramed = () => framed === JSON.stringify([cam.x, cam.z, cam.dist, cam.yaw]);

/* =========================================================  picking  ========================================================= */
const ray = new THREE.Ray(), vR = new THREE.Vector3();
function setRay(sx, sy) { ray.origin.copy(camera.position); vR.set(sx / W * 2 - 1, 1 - sy / H * 2, 0.5).unproject(camera).sub(camera.position).normalize(); ray.direction.copy(vR); return ray; }
/* where the finger touches the land (or water); null for the sky */
function groundAt(sx, sy) {
  setRay(sx, sy); const o = ray.origin, d = ray.direction; let t = 5, pt = 0; if (d.y > 0.12) return null;
  for (let i = 0; i < 400 && t < 3200; i++) { const x = o.x + d.x * t, z = o.z + d.z * t, y = o.y + d.y * t, h = Math.max(0, Math.max(Math.abs(x), Math.abs(z)) < HALF ? heightAt(x, z) : 0); if (y <= h) { let a = pt, b = t; for (let j = 0; j < 14; j++) { const m = (a + b) / 2, q = Math.max(0, heightAt(o.x + d.x * m, o.z + d.z * m)); if (o.y + d.y * m <= q) b = m; else a = m; } return { x: o.x + d.x * b, z: o.z + d.z * b, t: b }; } pt = t; t += Math.max(1.5, (y - h) * 0.7); }
  return null;
}
function pickLandmark(sx, sy) {
  setRay(sx, sy); let best = null; const o = ray.origin, d = ray.direction;
  for (const l of S.lm) { const k = LMK.get(l.id); if (!k || !k.hm) continue; const e = posOf(l), y0 = groundY(l, k), near = Math.hypot(l.x - o.x, l.z - o.z); for (let t = Math.max(5, near - 120 * LS); t < near + 130 * LS; t += 2.5) { const y = o.y + d.y * t; if (y - y0 > k.top + 4) continue; const q = toLocal(e, o.x + d.x * t, o.z + d.z * t); if (Math.abs(q[0]) > 75 * LS || Math.abs(q[1]) > 75 * LS) continue; if (y - y0 <= topAt(k, q, 2) && topAt(k, q, 2) > k.spec.ground + 0.5) { if (!best || t < best.t) best = { t, id: l.id }; break; } } }
  return best;
}
function project(x, y, z) { vA.set(x, y, z).project(camera); return { x: (vA.x + 1) / 2 * W, y: (1 - vA.y) / 2 * H, ok: vA.z < 1 }; }
function pickProp(sx, sy, tight) {
  let best = null; for (const p of S.props) { if (p.hid) continue; const d = PROPS[p.t], s = p.s / 100, a = project(p.x, p.y + (p.t === 'br' ? 3 : 0), p.z), b = project(p.x, p.y + d.h * s, p.z); if (!a.ok) continue; const u = clamp(((sx - a.x) * (b.x - a.x) + (sy - a.y) * (b.y - a.y)) / Math.max(1, (b.x - a.x) ** 2 + (b.y - a.y) ** 2), 0, 1), q = Math.hypot(sx - lerp(a.x, b.x, u), sy - lerp(a.y, b.y, u)), rp = Math.abs(project(p.x + d.r * s * Math.cos(cam.yaw), p.y, p.z - d.r * s * Math.sin(cam.yaw)).x - a.x), lim = tight ? Math.max(9, rp) : Math.max(20, rp + 4); if (q < lim && (!best || q / lim < best.q)) best = { p, q: q / lim, t: camera.position.distanceTo(vB.set(p.x, p.y, p.z)) }; } return best;
}

/* =========================================================  editing  ========================================================= */
let tool = null, sel = null, undo = [], redo = [], saveT = 0, placing = null;
const r1 = v => Math.round(v * 10) / 10, r10 = v => Math.round(v * 10);
/* v1: lm [[id, x, z, rot°]…] · pr flat [type, 10x, 10z, rot°, scale%]… · st [[kind, width, 10x, 10z, …]…] · te flat [cell, quarter-units]… · cl [wild tree ids] */
function serialize() {
  const pr = []; for (const p of S.props) pr.push(TYPES.indexOf(p.t), r10(p.x), r10(p.z), p.rot, p.s);
  const te = []; S.edits.forEach((v, i) => { if (v) te.push(i, v); });
  return { v: VERSION, types: TYPES.join(), lm: S.lm.map(l => [l.id, r1(l.x), r1(l.z), l.rot]), pr, st: S.strokes.map(s => [s.t, s.w].concat(s.p.map(r10))), te, cl: [...S.cleared].sort((a, b) => a - b) };
}
function parse(o) {
  const s = blank(), num = v => typeof v === 'number' && isFinite(v); if (typeof o === 'string') try { o = JSON.parse(o); } catch (e) { return s; } if (!o || o.v !== VERSION) return s;
  const names = typeof o.types === 'string' ? o.types.split(',') : TYPES, seen = new Set();                 // the type list travels with the save, so new props can be added later
  for (const l of o.lm || []) if (LMK.has(l[0]) && !seen.has(l[0]) && num(l[1]) && num(l[2])) { seen.add(l[0]); s.lm.push({ id: l[0], x: clamp(l[1], -LIMIT, LIMIT), z: clamp(l[2], -LIMIT, LIMIT), rot: num(l[3]) ? ((l[3] % 360) + 360) % 360 : 0 }); }
  const p = o.pr || []; for (let i = 0; i + 4 < p.length && s.props.length < MAX_PROPS; i += 5) if (PROPS[names[p[i]]] && num(p[i + 1]) && num(p[i + 2])) s.props.push({ t: names[p[i]], x: p[i + 1] / 10, z: p[i + 2] / 10, rot: p[i + 3] || 0, s: p[i + 4] || 100 });
  for (const q of o.st || []) if (STROKE[q[0]] && num(q[1]) && q.length >= 4) s.strokes.push({ t: q[0], w: q[1], p: q.slice(2).filter(num).map(v => v / 10) });
  for (let i = 0; i + 1 < (o.te || []).length; i += 2) if (o.te[i] >= 0 && o.te[i] < EN * EN) s.edits[o.te[i]] = clamp(o.te[i + 1], -64, 64);
  for (const i of o.cl || []) s.cleared.add(i); return s;
}
const snap = () => JSON.stringify(serialize());
/* FNV-1a of the saved layout: equal hashes mean equal lands */
function hashState() { let h = 0x811c9dc5; for (const c of snap()) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0).toString(16).padStart(8, '0'); }
const padKey = p => [r1(p.x), r1(p.z), p.rot.toFixed(4), p.level.toFixed(3), p.reach, p.round || 0].join();
/* bring the land surface in line with the current layout; only what changed is recomputed */
function syncLand(box) {
  const old = new Map(pads.map(p => [padKey(p), p])); buildPads(); const now = new Map(pads.map(p => [padKey(p), p]));
  for (const [k, p] of old) if (!now.has(k)) reshape(p.x - p.reach, p.z - p.reach, p.x + p.reach, p.z + p.reach); for (const [k, p] of now) if (!old.has(k)) reshape(p.x - p.reach, p.z - p.reach, p.x + p.reach, p.z + p.reach);
  if (box) reshape(...box); seatLandmarks(); refreshProps(); invalidate();
}
function setLayout(s) {
  const a = S; S = s; const st = x => JSON.stringify(x.strokes); let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
  for (let i = 0; i < EN * EN; i++) if (a.edits[i] !== s.edits[i]) { const x = (i % EN) * ECELL - HALF, z = Math.floor(i / EN) * ECELL - HALF; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  for (const k of LMK.values()) k.lifted = false; if (st(a) !== st(s)) rasterAll();
  for (const l of s.lm) wantBake(l.id); if (bakeQueue.length && ui) ui.busy(true);
  syncLand(x1 > x0 - 1 && x1 > -1e8 ? [x0 - ECELL, z0 - ECELL, x1 + ECELL, z1 + ECELL] : null); select(null); changed();
}
function changed() { if (ui) ui.refresh(); clearTimeout(saveT); saveT = setTimeout(save, 350); if (O.onChange) O.onChange(); }
function save() { clearTimeout(saveT); if (O.storage === false) return; try { localStorage.setItem(O.saveKey || SAVE_KEY, snap()); } catch (e) { /* private mode: the host can still keep serialize() */ } }
let before = null; const begin = () => { before = snap(); };
function commit() { if (before == null) return; const b = before; before = null; if (snap() !== b) { undo.push(b); if (undo.length > UNDO_MAX) undo.shift(); redo.length = 0; } changed(); }
function step(from, to) { if (!from.length || placing) return false; to.push(snap()); setLayout(parse(from.pop())); return true; }
const doUndo = () => step(undo, redo), doRedo = () => step(redo, undo);
const deg = a => ((Math.round(a) % 360) + 360) % 360;

/* ---------- landmarks ---------- */
/* returns '' when the spot is good, otherwise why not */
function whyNot(id, x, z, rot) {
  const k = LMK.get(id), s = k.spec, e = { x, z, rot: rot * RAD }; let deep = 0, n = 0, lo = 1e9, hi = -1e9, sum = 0, edge = false;
  for (let i = 0; i < 32; i++) for (const q of [0.4, 0.75, 1]) { const a = sePoint(i / 32 * TAU, s.fp), p = toLand(e, a[0] * q, a[1] * q), h = natural(p[0], p[1]); if (Math.abs(p[0]) > LIMIT || Math.abs(p[1]) > LIMIT) edge = true; n++; sum += h; if (h < (s.moat ? -6.5 : -0.8)) deep++; lo = Math.min(lo, h); hi = Math.max(hi, h); }
  if (edge) return '땅 가장자리예요'; for (const l of S.lm) { if (l.id === id) continue; const o = LMK.get(l.id), f = posOf(l); for (let i = 0; i < 48; i++) { const a = sePoint(i / 48 * TAU, s.fp, 3), p = toLand(e, a[0], a[1]), b = sePoint(i / 48 * TAU, o.spec.fp, 3), c = toLand(f, b[0], b[1]), u = toLocal(f, p[0], p[1]), v = toLocal(e, c[0], c[1]); if (seDist(u[0], u[1], o.spec.fp) < 3 || seDist(v[0], v[1], s.fp) < 3) return '다른 랜드마크와 겹쳐요'; } }
  if (deep / n > (s.moat ? 0.3 : 0.05)) return '물이 너무 깊어요'; if (s.moat && sum / n > 13) return '물길을 내기엔 너무 높아요'; if (hi - Math.max(lo, 0) > (s.moat ? 34 : 42)) return '너무 가팔라요'; return '';
}
function lift(id, x, z, rot, from) {
  const k = LMK.get(id); placing = { id, x, z, rot, from, why: '', seen: !!from }; k.lifted = true; syncLand(); wantBake(id, () => { if (placing && placing.id === id) hover(placing.x, placing.z); }); hover(x, z); ui && ui.refresh();
}
function hover(x, z) {
  const p = placing, k = LMK.get(p.id); if (x != null) { p.x = r1(x); p.z = r1(z); p.seen = true; } p.why = whyNot(p.id, p.x, p.z, p.rot);
  if (k.group) { k.group.visible = p.seen; k.group.position.set(p.x, padLevel({ x: p.x, z: p.z, rot: p.rot * RAD }, k.spec) - k.spec.ground + 5, p.z); k.group.rotation.y = p.rot * RAD; k.group.updateMatrixWorld(true); k.uTint.value.set(0.75, 0.08, 0.04, p.why ? 0.5 : 0); }
  if (p.seen) drawRing(p.x, p.z, p.rot * RAD, k.spec.fp, !p.why, true); shadowDirty = true; ui && ui.why(p.why); invalidate();
}
function drop() {
  const p = placing, k = LMK.get(p.id); placing = null; k.lifted = false; k.uTint.value.w = 0; ui && ui.why(null);
  const ok = p.seen && !p.why, to = ok ? { id: p.id, x: p.x, z: p.z, rot: deg(p.rot) } : p.from; S.lm = S.lm.filter(l => l.id !== p.id); if (to) S.lm.push(to); S.lm.sort((a, b) => a.id < b.id ? -1 : 1);
  if (ok && !reduce() && k.group) { k.hop = 16; hops.push({ k, t: 0 }); } syncLand(); if (to) select({ kind: 'lm', id: p.id }); else select(null);
  if (!ok && p.seen && ui) ui.toast(p.why + (p.from ? '. 제자리로 돌려놨어요' : ''), 'red'); commit(); return ok;
}
function placeLandmark(id, x, z, rot) { if (!LMK.has(id) || !O.completed.includes(id)) return false; begin(); S.lm = S.lm.filter(l => l.id !== id); lift(id, x, z, rot || 0, null); return drop(); }
const nameOf = id => LMK.get(id).lm.displayName;

/* ---------- props, strokes, eraser, ground ---------- */
function cannotPut(t, x, z, skip) {
  const d = PROPS[t]; if (Math.abs(x) > LIMIT || Math.abs(z) > LIMIT) return '땅 가장자리예요'; if (underLandmark(x, z)) return '랜드마크 자리예요'; if (!d.water && heightAt(x, z) < 0.5) return '물 위에는 놓을 수 없어요';
  for (const p of S.props) if (p !== skip && p.t !== 'br' && t !== 'br' && Math.hypot(p.x - x, p.z - z) < (d.lay && PROPS[p.t].lay ? 3 : (d.r + PROPS[p.t].r) * 0.42)) return '너무 붙어 있어요'; return '';
}
function addProp(t, x, z, rot) {
  if (S.props.length >= MAX_PROPS) { ui && ui.toast('꾸밈은 ' + MAX_PROPS + '개까지 놓을 수 있어요', 'red'); return null; }
  if (t === 'br' && riverDist(x, z) < 60) { let q = z; for (let i = 0; i < 10; i++) { const m = riverSlope(q); q += ((x - riverX(q)) * m + z - q) / (1 + m * m) * 0.8; } z = q; x = riverX(q); rot = Math.atan2(riverSlope(q), 1) / RAD; }
  const why = cannotPut(t, x, z); if (why) { ui && ui.toast(why, 'red'); return null; }
  const tree = PROPS[t].cat === 'tree' || PROPS[t].cat === 'plant', q = hash(Math.round(x * 10), Math.round(z * 10)), p = { t, x: r1(x), z: r1(z), rot: deg(rot != null ? rot : tree ? q * 360 : cam.yaw / RAD), s: tree ? 88 + Math.round(q * 30) : 100 }; S.props.push(p); return p;
}
const afterProps = (...ps) => { if (ps.some(p => p && PROPS[p.t].pad)) syncLand(); else { refreshProps(); invalidate(); } };
function simplify(p, eps) { const n = p.length / 2; if (n < 3) return p; const keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1; const go = (a, b) => { let m = 0, mi = -1; const ax = p[a * 2], az = p[a * 2 + 1], dx = p[b * 2] - ax, dz = p[b * 2 + 1] - az, L = Math.hypot(dx, dz) || 1; for (let i = a + 1; i < b; i++) { const d = Math.hypot(dx, dz) < 1e-3 ? Math.hypot(p[i * 2] - ax, p[i * 2 + 1] - az) : Math.abs((p[i * 2] - ax) * dz - (p[i * 2 + 1] - az) * dx) / L; if (d > m) { m = d; mi = i; } } if (m > eps) { keep[mi] = 1; go(a, mi); go(mi, b); } }; go(0, n - 1); const o = []; for (let i = 0; i < n; i++) if (keep[i]) o.push(r1(p[i * 2]), r1(p[i * 2 + 1])); return o; }
function endStroke(t, w, pts) {
  const p = simplify(pts, 0.7); if (!p.length) return; S.strokes.push({ t, w, p });
  if (t === 's' || t === 'd') for (let i = 2; i < p.length; i += 2) { const a = p[i - 2] - riverX(p[i - 1]), b = p[i] - riverX(p[i + 1]); if (a * b < 0) { const f = a / (a - b), z = lerp(p[i - 1], p[i + 1], f), x = riverX(z); if (landH(x, z) < 0 && seaAt(x, z) < -60 && !underLandmark(x, z, 16) && !S.props.some(q => q.t === 'br' && Math.hypot(q.x - x, q.z - z) < 45)) addProp('br', x, z); } }          // a path that crosses the river gets its bridge
  rasterAll(); refreshProps(); invalidate();
}
function eraseAt(x, z, r) {
  let hit = false; S.props = S.props.filter(p => { const d = Math.hypot(p.x - x, p.z - z) < r + (p.t === 'br' ? 8 : 1); hit = hit || d && !!(PROPS[p.t].pad ? 2 : 1); return !d; });
  wild.forEach((w, i) => { if (!w.hid && Math.hypot(w.x - x, w.z - z) < r + 2) { S.cleared.add(i); hit = true; } }); if (hit) syncLand(); return hit;
}
function sculptAt(op, x, z) {
  const R = 46, i0 = clamp(Math.floor((x - R + HALF) / ECELL), 0, EN - 1), i1 = clamp(Math.ceil((x + R + HALF) / ECELL), 0, EN - 1), j0 = clamp(Math.floor((z - R + HALF) / ECELL), 0, EN - 1), j1 = clamp(Math.ceil((z + R + HALF) / ECELL), 0, EN - 1), mid = natural(x, z);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const px = i * ECELL - HALF, pz = j * ECELL - HALF, f = 1 - ss(6, R, Math.hypot(px - x, pz - z)); if (f <= 0 || Math.max(Math.abs(px), Math.abs(pz)) > LIMIT) continue; const k = j * EN + i, v = S.edits[k], d = op ? op * 3 * f : clamp((mid - natural(px, pz)) * 4 * 0.35 * f, -4, 4); S.edits[k] = clamp(Math.round(v + d), -64, 64); }
  const q = R + ECELL * 2; reshape(x - q, z - q, x + q, z + q); invalidate(); return [x - q, z - q, x + q, z + q];
}
function clearAll() { begin(); setLayout(blank()); commit(); }

/* ---------- selection ring: a band draped on the land ---------- */
const RN = 96;
function makeRing() {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RN * 4 * 3), 3)); const I = []; for (let i = 0; i < RN; i++) { const j = (i + 1) % RN; for (const o of [0, 2]) I.push((i * 4 + o), (j * 4 + o), (i * 4 + o + 1), (j * 4 + o), (j * 4 + o + 1), (i * 4 + o + 1)); }
  g.setIndex(I); g.addGroup(0, 0, 0); g.clearGroups(); const c = new Float32Array(RN * 16); for (let i = 0; i < RN; i++) { c.set([1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.42, 1, 1, 1, 0.1], i * 16); } g.setAttribute('color', new THREE.BufferAttribute(c, 4));
  ring = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ transparent: true, vertexColors: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -40 })); ring.material.defines = { USE_COLOR_ALPHA: '' }; ring.frustumCulled = false; ring.renderOrder = 5; ring.visible = false; scene.add(ring);
}
function drawRing(x, z, rot, e, ok, big) {
  const p = ring.geometry.attributes.position, a = p.array, w = Math.max(big ? 1.6 : 0.35, cam.dist * 0.0042), lift = big ? 1 : 0.35;
  for (let i = 0, k = 0; i < RN; i++) for (const g of [w, 0, 0, big ? -Math.min(16, cam.dist * 0.03) : -Math.min(1.2, e[0] * 0.3)]) { const q = sePoint(i / RN * TAU, e, g), l = toLand({ x, z, rot }, q[0], q[1]); a[k++] = l[0]; a[k++] = Math.max(0.1, heightAt(l[0], l[1])) + lift; a[k++] = l[1]; }
  p.needsUpdate = true; ring.material.color.set(ok ? (big && !placing ? '#fff1c9' : '#8ef04a') : '#ff3b2a'); ring.userData.on = true;
}
function select(s) {
  sel = s; ring.userData.on = false; if (sel && sel.kind === 'lm') { const l = S.lm.find(q => q.id === sel.id); if (!l) sel = null; else drawRing(l.x, l.z, l.rot * RAD, LMK.get(l.id).spec.fp, true, true); }
  if (sel && sel.kind === 'prop') { const p = sel.p; if (!S.props.includes(p)) sel = null; else drawRing(p.x, p.z, p.rot * RAD, [PROPS[p.t].lay ? 5 : PROPS[p.t].r + 1.2, PROPS[p.t].lay ? 2 : PROPS[p.t].r + 1.2, 2.2], true, false); } if (ui) ui.act(); invalidate();
}
function rotateSel(d, live) {
  if (placing) { placing.rot += d; hover(null); return; } if (!sel) return; if (!live) begin(); const o = sel.kind === 'lm' ? S.lm.find(q => q.id === sel.id) : sel.p; let r = o.rot + d; if (!live && Math.abs(d) >= 15) r = Math.round(r / 15) * 15; r = live ? r : deg(r);
  if (sel.kind === 'lm') { const why = whyNot(sel.id, o.x, o.z, r); if (why) { if (!live) { before = null; ui && ui.toast(why, 'red'); } return; } } o.rot = r; if (sel.kind === 'lm') syncLand(); else afterProps(o); select(sel); if (!live) commit();
}
function removeSel() { if (placing) { const p = placing, k = LMK.get(p.id); placing = null; k.lifted = false; k.uTint.value.w = 0; ui.why(null); S.lm = S.lm.filter(l => l.id !== p.id); syncLand(); select(null); commit(); return; } if (!sel) return; begin(); if (sel.kind === 'lm') S.lm = S.lm.filter(l => l.id !== sel.id); else S.props = S.props.filter(p => p !== sel.p); select(null); syncLand(); commit(); }
function setTool(t) { tool = t; if (t) select(null); if (ui) ui.refresh(); }

/* =========================================================  fingers and mouse  ========================================================= */
const ptr = new Map(); let g1 = null, pinch = null, tapT = 0, tapAt = null;
const local = e => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
const drawing = () => mode === 'edit' && tool && (tool.k === 'stroke' || tool.k === 'erase' || tool.k === 'ground' || tool.k === 'prop' && PROPS[tool.t].lay);
/* pan so that the grabbed point of the land stays under the finger; near the horizon the reach is limited */
function planeAt(sx, sy) { setRay(sx, sy); const d = ray.direction, o = ray.origin, y = camY - 3, t = d.y < -0.035 ? (y - o.y) / d.y : 1e9, m = Math.min(t, cam.dist * 2.1), h = Math.hypot(d.x, d.z) || 1, k = t > m ? m / h * Math.hypot(d.x, d.y, d.z) : t; return { x: o.x + d.x * k, z: o.z + d.z * k }; }
function onDown(e) {
  if (!isOpen || e.button > 0 && e.button !== 2) return; canvas.setPointerCapture && e.isTrusted && canvas.setPointerCapture(e.pointerId); const p = local(e); ptr.set(e.pointerId, p); vel.x = vel.z = 0; tween = tween && tween.to.mode != null ? tween : null;
  if (ptr.size === 2) { finishOne(true); const [a, b] = [...ptr.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, a: Math.atan2(b.y - a.y, b.x - a.x), y: (a.y + b.y) / 2, at: planeAt((a.x + b.x) / 2, (a.y + b.y) / 2), turn: null }; if (mode === 'edit' && sel && sel.kind === 'lm') { const h = pickLandmark((a.x + b.x) / 2, (a.y + b.y) / 2); if (h && h.id === sel.id) { begin(); pinch.turn = 1; } } return; }
  if (ptr.size > 2) return;
  g1 = { id: e.pointerId, x0: p.x, y0: p.y, x: p.x, y: p.y, t0: performance.now(), moved: false, kind: e.button === 2 || e.shiftKey ? 'orbit' : 'pan', at: null, last: performance.now() };
  if (g1.kind === 'orbit') return;
  if (drawing()) { g1.kind = 'draw'; begin(); const q = groundAt(p.x, p.y); g1.pts = []; if (q) drawTo(q); else before = null; return; }
  if (mode === 'edit' && sel) {
    if (sel.kind === 'lm') { const h = pickLandmark(p.x, p.y), q = groundAt(p.x, p.y), l = S.lm.find(o => o.id === sel.id), lq = q && l && toLocal(posOf(l), q.x, q.z); if (h && h.id === sel.id || lq && seDist(lq[0], lq[1], LMK.get(sel.id).spec.fp) < 0) { g1.kind = 'lm'; const c = planeAt(p.x, p.y); g1.off = { x: l.x - (q || c).x, z: l.z - (q || c).z }; } }
    else { const h = pickProp(p.x, p.y); if (h && h.p === sel.p) g1.kind = 'prop'; }
  }
  if (g1.kind === 'pan') g1.at = planeAt(p.x, p.y);
}
let segEnd = null;
function drawTo(q) {
  const P = g1.pts, n = P.length, lx = n ? P[n - 2] : q.x, lz = n ? P[n - 1] : q.z, d = Math.hypot(q.x - lx, q.z - lz);
  if (tool.k === 'stroke') { if (n && d < 2.2) return; const x = clamp(q.x, -LIMIT, LIMIT), z = clamp(q.z, -LIMIT, LIMIT); P.push(x, z); uploadPath(rasterSeg(tool.t, STROKE[tool.t][1], n ? lx : x, n ? lz : z, x, z)); invalidate(); }
  else if (tool.k === 'erase') { if (n && d < 2.5) return; P.push(q.x, q.z); const r = clamp(cam.dist * 0.014, 4, 11); g1.r = Math.max(g1.r || 0, r); eraseAt(q.x, q.z, r); if (pathAt(q.x, q.z) || g1.wipe) { g1.wipe = true; uploadPath(rasterSeg('g', r * 2, n ? lx : q.x, n ? lz : q.z, q.x, q.z)); } invalidate(); }
  else if (tool.k === 'ground') { const now = performance.now(); if (n && now - g1.last < 45) return; g1.last = now; P.push(q.x, q.z); const b = sculptAt(tool.op, q.x, q.z); g1.box = g1.box ? [Math.min(b[0], g1.box[0]), Math.min(b[1], g1.box[1]), Math.max(b[2], g1.box[2]), Math.max(b[3], g1.box[3])] : b; }
  else if (tool.k === 'prop') {                                             // walls and fences are laid end to end along the finger
    const L = PROPS[tool.t].len; if (!n) { P.push(q.x, q.z); segEnd = [q.x, q.z]; for (const p of S.props) if (PROPS[p.t].lay) for (const s of [-1, 1]) { const ex = p.x + s * Math.cos(p.rot * RAD) * L / 2, ez = p.z - s * Math.sin(p.rot * RAD) * L / 2; if (Math.hypot(ex - q.x, ez - q.z) < 5) segEnd = [ex, ez]; } return; }
    let guard = 0; while (guard++ < 30) { const dx = q.x - segEnd[0], dz = q.z - segEnd[1], m = Math.hypot(dx, dz); if (m < L) break; const ux = dx / m, uz = dz / m, o = addProp(tool.t, segEnd[0] + ux * L / 2, segEnd[1] + uz * L / 2, Math.atan2(-uz, ux) / RAD); if (!o) break; segEnd = [segEnd[0] + ux * L, segEnd[1] + uz * L]; g1.laid = true; } if (g1.laid) { refreshProps(); invalidate(); ui && ui.count(); }
  }
}
function onMove(e) {
  if (!ptr.has(e.pointerId)) return; const p = local(e), was = ptr.get(e.pointerId); ptr.set(e.pointerId, p);
  if (pinch && ptr.size >= 2) {
    const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1, an = Math.atan2(b.y - a.y, b.x - a.x), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; let da = an - pinch.a; if (da > Math.PI) da -= TAU; if (da < -Math.PI) da += TAU;
    if (pinch.turn) { pinch.acc = (pinch.acc || 0) - da / RAD; if (Math.abs(pinch.acc) >= 1) { rotateSel(pinch.acc, true); pinch.acc = 0; } } else { cam.dist *= pinch.d / d; cam.yaw += da; cam.tilt += (my - pinch.y) * 0.0032; clampCam(); placeCamera(); const q = planeAt(mx, my); cam.x += clamp(pinch.at.x - q.x, -90, 90) * 0.6; cam.z += clamp(pinch.at.z - q.z, -90, 90) * 0.6; placeCamera(); pinch.at = planeAt(mx, my); }
    pinch.d = d; pinch.a = an; pinch.y = my; invalidate(); return;
  }
  if (!g1 || g1.id !== e.pointerId) return; if (!g1.moved && Math.hypot(p.x - g1.x0, p.y - g1.y0) > 7) { g1.moved = true; if (g1.kind === 'lm') { const l = S.lm.find(q => q.id === sel.id); begin(); lift(sel.id, l.x, l.z, l.rot, Object.assign({}, l)); ui && ui.act(); } if (g1.kind === 'prop') begin(); }
  if (!g1.moved && g1.kind !== 'draw') return; const now = performance.now(), dt = Math.max(0.008, (now - g1.last) / 1000);
  if (g1.kind === 'orbit') { cam.yaw -= (p.x - was.x) * 0.006; cam.tilt += (p.y - was.y) * 0.005; }
  else if (g1.kind === 'pan') { const q = planeAt(p.x, p.y), m = cam.dist * 0.4, dx = clamp(g1.at.x - q.x, -m, m), dz = clamp(g1.at.z - q.z, -m, m); cam.x += dx; cam.z += dz; const k = 0.55; vel.x = lerp(vel.x, dx / dt, k); vel.z = lerp(vel.z, dz / dt, k); const v = Math.hypot(vel.x, vel.z), mv = cam.dist * 2.4; if (v > mv) { vel.x *= mv / v; vel.z *= mv / v; } placeCamera(); g1.at = planeAt(p.x, p.y); g1.last = now; }
  else if (g1.kind === 'draw') { const q = groundAt(p.x, p.y); if (q && before != null) drawTo(q); }
  else if (g1.kind === 'lm') { const q = groundAt(p.x, p.y); if (q) hover(q.x + g1.off.x, q.z + g1.off.z); }
  else if (g1.kind === 'prop') { const q = groundAt(p.x, p.y), o = sel.p; if (q && !cannotPut(o.t, q.x, q.z, o)) { o.x = r1(q.x); o.z = r1(q.z); if (PROPS[o.t].pad) { const n = performance.now(); if (n - g1.last > 60) { g1.last = n; syncLand(); } } else afterProps(o); select(sel); } }
  invalidate();
}
function finishOne(cancel) {
  const g = g1; g1 = null; if (!g) return;
  if (g.kind === 'draw' && before != null) {
    const n = g.pts.length; if (cancel && n < 8) { S = parse(before); before = null; rasterAll(); syncLand(g.box); return; }
    if (tool.k === 'stroke' && n) endStroke(tool.t, STROKE[tool.t][1], g.pts); else if (tool.k === 'erase' && g.wipe) { S.strokes.push({ t: 'g', w: r1(g.r * 2), p: simplify(g.pts, 0.5) }); if (!S.strokes.some(s => s.t !== 'g')) S.strokes = []; rasterAll(); refreshProps(); } else if (tool.k === 'ground') syncLand();
    else if (tool.k === 'prop' && !g.laid && !g.moved && n) { const o = addProp(tool.t, g.pts[0], g.pts[1]); if (o) refreshProps(); } commit(); invalidate();
  } else if (g.kind === 'lm' && g.moved) drop(); else if (g.kind === 'prop' && g.moved) { syncLand(); select(sel); commit(); }
}
function onUp(e) {
  if (!ptr.has(e.pointerId)) return; const p = local(e); ptr.delete(e.pointerId);
  if (pinch) { if (ptr.size < 2) { if (pinch.turn) { const l = sel && S.lm.find(q => q.id === sel.id); if (l) { l.rot = deg(l.rot); syncLand(); select(sel); } commit(); } pinch = null; } return; }
  const g = g1; if (!g || g.id !== e.pointerId) return; if (g.kind === 'pan' && performance.now() - g.last > 70) vel.x = vel.z = 0;
  const tap = !g.moved && g.kind !== 'draw' && e.type !== 'pointercancel' && performance.now() - g.t0 < 600; finishOne(e.type === 'pointercancel'); if (tap) onTap(p.x, p.y); invalidate();
}
function onTap(x, y) {
  if (ui && ui.photoTap()) return; const now = performance.now(), dbl = now - tapT < 340 && tapAt && Math.hypot(tapAt[0] - x, tapAt[1] - y) < 34; tapT = dbl ? 0 : now; tapAt = [x, y]; const L = pickLandmark(x, y);
  if (dbl && L && !(tool && tool.k === 'prop')) { flyToLandmark(L.id); return; }
  if (mode === 'view') { if (L) ui && ui.toast(nameOf(L.id), 'teal'); return; }
  if (tool && tool.k === 'lm') { const q = groundAt(x, y), id = tool.id, rot = tool.rot || 0; if (!q) return; begin(); lift(id, q.x, q.z, rot, null); if (drop()) setTool(null), select({ kind: 'lm', id }); return; }
  if (tool && tool.k === 'prop') { const q = groundAt(x, y); if (!q) return; const h = pickProp(x, y, true); if (h && cannotPut(tool.t, q.x, q.z) === '너무 붙어 있어요') { const p = h.p; setTool(null); select({ kind: 'prop', p }); return; } begin(); const o = addProp(tool.t, q.x, q.z); if (o) afterProps(o); commit(); return; }
  const P = pickProp(x, y); if (P && (!L || P.t < L.t + 60)) { select(sel && sel.p === P.p ? null : { kind: 'prop', p: P.p }); return; } if (L) { select({ kind: 'lm', id: L.id }); return; } select(null);
}
function onWheel(e) { e.preventDefault(); const p = local(e), a = planeAt(p.x, p.y); cam.dist *= Math.exp(clamp(e.deltaY, -120, 120) * 0.0014); placeCamera(); const b = planeAt(p.x, p.y); cam.x += clamp(a.x - b.x, -160, 160); cam.z += clamp(a.z - b.z, -160, 160); tween = null; invalidate(); }
const stop = e => e.preventDefault(), onKey = e => { if (!isOpen || mode !== 'edit') return; if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? doRedo() : doUndo(); } if ((e.key === 'Delete' || e.key === 'Backspace') && sel) removeSel(); if (e.key === 'Escape') { setTool(null); select(null); } };
const EV = [['pointerdown', onDown], ['pointermove', onMove], ['pointerup', onUp], ['pointercancel', onUp], ['wheel', onWheel, { passive: false }], ['contextmenu', stop]];
/* dragging a landmark card from the tray onto the land */
function cardDrag(id, e) {
  const st = { x: e.clientX, y: e.clientY, on: false, id: e.pointerId }, mv = q => { if (q.pointerId !== st.id) return; const p = local(q); if (!st.on && Math.hypot(q.clientX - st.x, q.clientY - st.y) > 14 && document.elementFromPoint(q.clientX, q.clientY) === canvas) { st.on = true; ui.dragged = true; setTool(null); begin(); lift(id, cam.x, cam.z, 0, null); placing.seen = false; } if (st.on) { const g = groundAt(p.x, p.y); if (g) hover(g.x, g.z); } },
    up = q => { if (q.pointerId !== st.id) return; window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); if (st.on) { const over = document.elementFromPoint(q.clientX, q.clientY) === canvas; if (!over || q.type === 'pointercancel') placing.seen = false; drop(); setTimeout(() => { ui.dragged = false; }, 50); } };
  window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
}

/* =========================================================  screens  ========================================================= */
/* extra glyphs on the kit's 28px grid */
const SV = (d, w) => '<path d="' + d + '" fill="none" stroke="currentColor" stroke-width="' + (w || 3.6) + '" stroke-linecap="round" stroke-linejoin="round"/>', FV = d => '<path d="' + d + '" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>';
const GLYPHS = {
  w_undo: SV('M8 11.500H17.500A5.800 5.800 0 0 1 17.500 23H11', 4) + FV('M10.500 5.200V17.800L3.600 11.400Z'), w_redo: SV('M20 11.500H10.500A5.800 5.800 0 0 0 10.500 23H17', 4) + FV('M17.500 5.200V17.800L24.400 11.400Z'),
  w_erase: FV('M4.500 16.800L15.300 5.300L24 13.200L15.200 22.700H9.600Z') + '<path d="M9.700 11.700L18.200 19.500" stroke="var(--sh)" stroke-width="2.200" fill="none"/>' + SV('M7 25.200H23', 2.4),
  w_trash: FV('M7 10H21.300L20.200 24H8.200Z') + SV('M5 7.200H23.300M11.500 4.300H16.800', 3) + '<path d="M11.700 13.500L12.200 20.500M16.700 13.500L16.200 20.500" stroke="var(--sh)" stroke-width="2" fill="none" stroke-linecap="round"/>',
  w_cam: FV('M4.200 9.500H9L10.800 6.300H17.400L19.200 9.500H24V22.500H4.200Z') + '<circle cx="14.100" cy="15.700" r="4.300" fill="none" stroke="var(--sh)" stroke-width="2.400"/>',
  w_ccw: SV('M7.200 9.500A8.600 8.600 0 1 1 5.600 16.500', 3.8) + FV('M4.200 3.800L5 11.800L12.300 9.700Z'), w_cw: SV('M20.800 9.500A8.600 8.600 0 1 0 22.400 16.500', 3.8) + FV('M23.800 3.800L23 11.800L15.700 9.700Z'),
  w_lm: FV('M4.500 23.800V12.500L7.200 5.500L9.900 12.500V15.500H18.100V12.500L20.800 5.500L23.500 12.500V23.800Z') + '<path d="M11.700 24V20.300C11.900 17.600 16.100 17.600 16.300 20.300V24Z" fill="var(--sh)"/>',
  w_tree: FV('M14 3.500C19 3.500 20.300 7 19.900 8.800C23.600 9.800 23.600 16.800 18.600 17H9.400C4.400 16.800 4.400 9.800 8.100 8.800C7.700 7 9 3.500 14 3.500Z') + SV('M14 16V24.200', 3.8), w_plant: FV('M14 9.500C12 4 16 4 14 9.500C19 6.500 20.500 10.300 14.800 11.200C19 14.500 15.600 16.800 14 12.500C12.400 16.800 9 14.500 13.200 11.200C7.500 10.300 9 6.500 14 9.500Z') + SV('M14 15V24M14 22C10 22 8 20 7.500 17.500M14 22C18 22 20 20 20.500 17.500', 2.6),
  w_path: FV('M11.500 4H17C18.500 8.500 10 11 12.500 15C14.500 18 23 18.500 22 24.500H8.500C9.500 20 5.500 17.500 7 13.500C8.300 10 12.500 8.500 11.500 4Z'), w_water: FV('M14 3.500C18 9.500 21.500 12.700 21.500 17A7.500 7.500 0 0 1 6.500 17C6.500 12.700 10 9.500 14 3.500Z') + '<path d="M10.300 17.500A4 4 0 0 0 13.600 21" fill="none" stroke="var(--sh)" stroke-width="2" stroke-linecap="round"/>',
  w_thing: SV('M4.500 14H23.500M4.500 9H23.500M7.500 15V22.500M20.500 15V22.500', 3.4), w_hill: FV('M3 22.800C7 22 8.500 8.500 13 8.500C16.500 8.500 16.500 15 19 15C21.500 15 22 22 25 22.800Z'),
  w_up: FV('M14 4.500L22 13H17.200V19H10.800V13H6Z') + SV('M6 24H22', 3), w_down: FV('M14 20L22 11.500H17.200V5H10.800V11.500H6Z') + SV('M6 24.300H22', 3), w_flat: SV('M4 17.500H24M8 23.500H20', 3.6) + FV('M9 5H19L16 11H12Z'),
  w_lock: FV('M6.500 12.500H21.500V23.500H6.500Z') + SV('M9.700 12V9A4.300 4.300 0 0 1 18.300 9V12', 3), w_bag: FV('M4.500 13H23.500L21.500 23.500H6.500Z') + SV('M14 3.500V10M10.500 7.500L14 11L17.500 7.500', 3), w_brush: FV('M16.500 14.500L23.500 4.500L25 6L18.500 16.500Z') + FV('M15.500 15.500C12 14.500 10.500 17 10.500 19C10.500 21 8.500 22 6 22C8 25 17.500 25.500 18 18Z')
};
/* sun, sunset and moon pictures (from an earlier version of the kit) */
const SKY_PIC = [
  '<path d="M30 4L34.500 12L43 8.300L42.400 17.600L51.800 19L46.200 26.600L53.700 32.600L45 36.300L47.600 45.300L38.500 43.500L35.400 52.300L29.300 45.300L21.600 50.800L20.600 41.500L11.200 41.800L14.800 33.300L6.600 28.700L14.500 23.700L10.400 15.300L19.700 15.900L21.800 6.800Z" fill="#d3951c" transform="translate(0 2)"/><path d="M30 4L34.500 12L43 8.300L42.400 17.600L51.800 19L46.200 26.600L53.700 32.600L45 36.300L47.600 45.300L38.500 43.500L35.400 52.300L29.300 45.300L21.600 50.800L20.600 41.500L11.200 41.800L14.800 33.300L6.600 28.700L14.500 23.700L10.400 15.300L19.700 15.900L21.800 6.800Z" fill="#f6c33b"/><circle cx="30.300" cy="28.300" r="12.300" fill="#ffe384"/><path d="M41.800 24.300A12.300 12.300 0 0 1 22 37.500C31 38 38.500 33 41.800 24.300Z" fill="#f9d056"/>',
  '<path d="M12.500 38C12 26.300 20 18.600 30.200 18.700C40.500 18.800 48 26.600 47.600 38Z" fill="#fff0c4"/><path d="M35 19.400C43 21.500 48 28.500 47.600 38H40C41 30 39.500 24 35 19.400Z" fill="#ffd968"/><path d="M29.200 5.500L32 5.400L32.500 13L28.800 13.100ZM10.200 13.200L12.600 11.500L17 17.700L14.200 19.800ZM48 11.300L50.300 13.200L45.800 19.600L43.200 17.500Z" fill="#fff0c4"/><path d="M4 37.500L56.500 36.800L56.300 41.300L4.200 42Z" fill="#96500a"/><path d="M13.500 45L46 44.600L45.800 48.200L13.800 48.400ZM22 51.300L38 51L37.700 54.200L22.300 54.300Z" fill="#ffd968"/>',
  '<path d="M33.500 6.500C17.500 7 9 18 9.500 30.200C10 43 20.500 52.300 32.600 51.600C40.500 51.200 46.800 47.200 50 41C36.500 44 26.500 36.300 26 25.200C25.700 17.200 28.500 10.500 33.500 6.500Z" fill="#fff0c4"/><path d="M50 41C46.800 47.200 40.500 51.200 32.600 51.600C24 52 16 47.200 12 40C24 49 38 48 50 41Z" fill="#e9c77d"/><path d="M42.500 12L44.700 17L50 17.600L46 21.200L47.200 26.500L42.500 23.700L37.800 26.500L39 21.200L35 17.600L40.300 17Z" fill="#ffe384"/><circle cx="51.500" cy="31.500" r="2" fill="#fff0c4"/><circle cx="33.500" cy="31" r="1.600" fill="#fff0c4"/>'
];
const CATS = [['lm', '랜드마크', 'w_lm', 'red'], ['tree', '나무', 'w_tree', 'olive'], ['plant', '꽃과 풀', 'w_plant', 'orange'], ['path', '길', 'w_path', 'rust'], ['water', '물', 'w_water', 'sky'], ['thing', '시설', 'w_thing', 'teal'], ['ground', '지형', 'w_hill', 'olive']];
const STROKES = { path: [['s', '돌길'], ['d', '흙길']], ground: [['g', '잔디'], ['a', '모래'], ['p', '돌바닥']] }, GROUND = [[1, '올리기', 'w_up'], [-1, '낮추기', 'w_down'], [0, '고르기', 'w_flat']];
const TIPS = { stroke: '손가락으로 땅에 그리세요. 화면은 두 손가락으로 움직여요', erase: '지울 곳을 문지르세요', ground: '땅을 문질러 모양을 바꾸세요', line: '끌어서 이어 놓으세요. 화면은 두 손가락으로 움직여요', prop: '놓을 곳을 누르세요', lm: '놓을 자리를 누르세요. 카드를 끌어다 놓아도 돼요', first: '완성한 랜드마크입니다. 놓고 싶은 땅을 누르세요' };
const swatch = k => { const c = { s: ['#cfbd9c', '#96845f'], d: ['#ae7d50', '#855a36'], g: ['#86a653', '#6a8b42'], a: ['#f2cd7c', '#d9ac56'], p: ['#e2d0ae', '#b7a07a'] }[k]; let s = '<svg viewBox="0 0 60 60" width="54" height="54" aria-hidden="true">'; if (k === 's' || k === 'd') s += '<path d="M14 56C10 40 38 36 34 22C32 14 26 10 28 3" fill="none" stroke="' + c[1] + '" stroke-width="19" stroke-linecap="round"/><path d="M14 56C10 40 38 36 34 22C32 14 26 10 28 3" fill="none" stroke="' + c[0] + '" stroke-width="15" stroke-linecap="round"/>' + (k === 's' ? '<path d="M10 49L20 47M17 40L29 39M28 32L40 29M27 22L39 20M24 12L34 11" stroke="' + c[1] + '" stroke-width="2.200"/>' : '<circle cx="24" cy="40" r="2" fill="' + c[1] + '"/><circle cx="33" cy="25" r="1.700" fill="' + c[1] + '"/><circle cx="15" cy="50" r="1.700" fill="' + c[1] + '"/>'); else s += '<path d="M6 30C4 14 18 6 32 8C48 8 57 18 54 32C54 48 42 54 28 53C14 54 7 44 6 30Z" fill="' + c[1] + '"/><path d="M9 29C8 16 19 9 32 11C46 11 53 19 51 31C51 45 41 50 28 49C16 50 10 42 9 29Z" fill="' + c[0] + '"/>' + (k === 'g' ? '<path d="M20 26V19M24 26L27 20M38 38V31M42 38L45 32M22 42V36" stroke="' + c[1] + '" stroke-width="3" stroke-linecap="round"/>' : k === 'p' ? '<path d="M10 24H50M11 38H49M24 11V24M38 24V38M22 38V49" stroke="' + c[1] + '" stroke-width="2.200"/>' : '<circle cx="22" cy="24" r="2" fill="' + c[1] + '"/><circle cx="38" cy="34" r="2" fill="' + c[1] + '"/><circle cx="27" cy="40" r="1.600" fill="' + c[1] + '"/>'); return s + '</svg>'; };
function makeUI() {
  const K = O.kit; Object.assign(K.GLYPH, GLYPHS); const ic = (n, c) => K.ico(n, c), el = document.createElement('div'); el.id = 'world'; el.dataset.mode = mode;
  const jelly = (id, g, c, s, label) => '<button class="w-jelly press" id="' + id + '" type="button" data-k="jelly" data-c="' + c + '" data-s="' + s + '" aria-label="' + label + '">' + ic(g) + '</button>';
  el.innerHTML = (ownRenderer ? '<canvas id="wScene" aria-label="내 땅. 한 손가락으로 이동, 두 손가락으로 확대와 회전"></canvas>' : '') +
    '<div class="w-top"><div class="w-title sign" data-k="stage" data-c="cream" data-s="2"><span id="wSky" aria-hidden="true"></span><b>내 땅</b></div><span class="w-count tag" id="wCount" data-k="tag" data-c="brown" data-s="4" aria-label="놓은 꾸밈 수"></span></div>' +
    '<div class="w-right">' + jelly('wPhoto', 'w_cam', 'orange', 7, '사진 보기') + '<button class="w-build pill press" id="wBuild" type="button" data-k="pill" data-c="terra" data-s="5">' + ic('hammer') + '<span>조립</span></button><button class="w-mode pill press" id="wMode" type="button" data-k="pill" data-c="olive" data-s="3"></button></div>' +
    '<div class="w-tools">' + jelly('wUndo', 'w_undo', 'teal', 3, '되돌리기') + jelly('wRedo', 'w_redo', 'teal', 5, '다시 하기') + jelly('wErase', 'w_erase', 'orange', 4, '지우개') + jelly('wClear', 'w_trash', 'red', 6, '모두 지우기') + '</div>' +
    '<section class="w-rack" data-k="rack" data-s="6" aria-label="꾸미기 도구"><div class="w-tabs" role="tablist">' + CATS.map(c => '<button type="button" role="tab" class="w-tab" data-cat="' + c[0] + '" data-k="chip" data-c="' + c[3] + '" data-s="4">' + ic(c[2]) + '<span>' + c[1] + '</span></button>').join('') + '</div><div class="w-items" id="wItems"></div></section>' +
    '<div class="w-act" id="wAct" hidden></div><p class="w-tip" id="wTip" data-k="note" data-s="4" hidden></p><div class="w-why tag" id="wWhy" data-k="tag" data-c="red" data-s="5" role="status" hidden></div><div class="w-toast sign" id="wToast" data-k="flag" data-c="teal" data-s="5" role="status" aria-live="polite"></div><div class="w-busy tag" id="wBusy" data-k="tag" data-c="brown" data-s="2" hidden>랜드마크를 옮겨 오는 중</div>' +
    '<button type="button" class="w-knob" id="wKnob" aria-label="끌어서 돌리기" hidden><span data-k="token" data-c="orange" data-s="3">' + ic('again') + '</span></button>' +
    '<div class="w-confirm" id="wConfirm" role="dialog" aria-modal="true" aria-labelledby="wCq" hidden><div class="w-slab" data-k="slab" data-c="terra" data-s="5"><div class="w-paper" data-k="paper" data-s="7"><b class="sign" id="wCq">모두 지울까요?</b><p>놓은 랜드마크는 선반으로 돌아가고 꾸밈과 길, 바꾼 땅이 모두 지워집니다. 되돌리기로 살릴 수 있어요.</p><div class="w-row"><button class="pill press" id="wNo" type="button" data-k="pill" data-c="teal" data-s="8">그대로 두기</button><button class="pill press" id="wYes" type="button" data-k="pill" data-c="red" data-s="5">모두 지우기</button></div></div></div></div>';
  (O.root || document.body).appendChild(el); const $ = id => el.querySelector('#' + id); let cat = 'lm', toastT = 0, skyKey = '', photo = false;
  const dressUp = r => K.dressIn(r || el), set = (e, c) => { if (e.dataset.c !== c) { e.dataset.c = c; K.dress(e); } };
  const card = (attrs, pic, name, cls) => '<button type="button" class="w-card ' + (cls || '') + '" ' + attrs + ' data-k="slot" data-s="' + (name.length % 5 + 1) + '"><span class="w-pic">' + pic + '</span><span class="w-nm">' + name + '</span></button>';
  const rank = k => S.lm.some(l => l.id === k.id) ? 1 : O.completed.includes(k.id) ? 0 : 2;                  // waiting to be placed, placed, still to be built
  /* the edges of a row that goes on fade out; in portrait the shelf is taller while cards with a button under them are on it */
  const more = () => { for (const b of [$('wItems'), el.querySelector('.w-tabs')]) { const row = portrait(), at = row ? b.scrollLeft : b.scrollTop, end = row ? b.scrollWidth - b.clientWidth : b.scrollHeight - b.clientHeight; b.classList.toggle('m0', at > 6); b.classList.toggle('m1', at < end - 6); } };
  function items() {
    const box = $('wItems'); let h = ''; el.classList.toggle('w-tall', cat === 'lm' && [...LMK.values()].some(k => rank(k) === 2));
    if (cat === 'lm') for (const k of [...LMK.values()].sort((a, b) => rank(a) - rank(b))) {
      const on = S.lm.some(l => l.id === k.id), done = on || O.completed.includes(k.id), t = O.thumbs && O.thumbs[k.id], pic = (t ? '<img src="' + t + '" alt="" draggable="false">' : ic('w_lm')) + (done ? '' : '<i class="w-lk" data-k="token" data-c="brown" data-s="2">' + ic('w_lock') + '</i>') + (on ? '<i class="w-ck" data-k="token" data-c="olive" data-s="2">' + ic('check') + '</i>' : '');
      const book = O.onStory && O.hasStory(k.id) ? '<button type="button" class="w-story" data-story="' + k.id + '" aria-label="' + k.lm.displayName + ' 이야기 읽기"><span data-k="token" data-c="orange" data-s="4">' + ic('book') + '</span></button>' : '';
      h += done ? '<div class="w-lmbox">' + card('data-lm="' + k.id + '" aria-pressed="' + !!(tool && tool.k === 'lm' && tool.id === k.id) + '" aria-label="' + k.lm.displayName + (on ? ', 땅에 있음' : ', 끌어다 놓기') + '"', pic, k.lm.displayName, 'w-lm' + (on ? ' on' : '')) + book + '</div>' : '<div class="w-lockbox">' + card('disabled', pic, k.lm.displayName, 'w-lm off') + book + '<small>조립하면 놓을 수 있어요</small><button type="button" class="w-go press sign" data-build="' + k.id + '" data-k="chip" data-c="olive" data-s="3">조립하러 가기</button></div>';
    }
    for (const s of STROKES[cat] || []) h += card('data-stroke="' + s[0] + '" aria-pressed="' + !!(tool && tool.k === 'stroke' && tool.t === s[0]) + '"', swatch(s[0]), s[1]);
    if (cat === 'ground') h = GROUND.map(g => card('data-ground="' + g[0] + '" aria-pressed="' + !!(tool && tool.k === 'ground' && tool.op === g[0]) + '"', '<span class="w-gi">' + ic(g[2]) + '</span>', g[1])).join('') + h;
    for (const t of TYPES) if (PROPS[t].cat === cat) h += card('data-prop="' + t + '" aria-pressed="' + !!(tool && tool.k === 'prop' && tool.t === t) + '"', '<img src="' + (propThumb[t] || '') + '" alt="" draggable="false">', PROPS[t].name);
    const y = box.scrollTop, x = box.scrollLeft; box.innerHTML = h; dressUp(box); box.scrollTop = y; box.scrollLeft = x; more();
  }
  const tipKey = () => !tool || mode !== 'edit' ? '' : tool.k === 'prop' && PROPS[tool.t].lay ? 'line' : tool.k === 'lm' && O.coach && !S.lm.length ? 'first' : tool.k;
  const me = {
    el, dragged: false,
    refresh() { el.dataset.mode = mode; $('wMode').lastChild && ($('wMode').querySelectorAll('.i,span').forEach(q => q.remove())); $('wMode').insertAdjacentHTML('beforeend', mode === 'edit' ? ic('check') + '<span>다 했어요</span>' : ic('w_brush') + '<span>꾸미기</span>'); set($('wMode'), mode === 'edit' ? 'teal' : 'olive');
      el.querySelectorAll('.w-tab').forEach(b => b.setAttribute('aria-selected', b.dataset.cat === cat)); $('wUndo').disabled = !undo.length; $('wRedo').disabled = !redo.length; $('wErase').setAttribute('aria-pressed', !!(tool && tool.k === 'erase')); items(); me.count(); const k = tipKey(); $('wTip').hidden = !k || !!sel; if (k) { $('wTip').querySelectorAll('span').forEach(q => q.remove()); $('wTip').insertAdjacentHTML('beforeend', '<span>' + TIPS[k] + '</span>'); } dressUp(); },
    count() { const c = $('wCount'), n = S.props.length; c.querySelectorAll('b').forEach(q => q.remove()); c.insertAdjacentHTML('beforeend', '<b>' + n + ' / ' + MAX_PROPS + '</b>'); K.dress(c); },
    act() { const a = $('wAct'); a.innerHTML = ''; const lm = sel && sel.kind === 'lm' || placing; a.hidden = mode !== 'edit' || !sel && !placing; $('wTip').hidden = !a.hidden || !tipKey();
      if (!a.hidden) { const nm = lm ? nameOf(placing ? placing.id : sel.id) : PROPS[sel.p.t].name; a.innerHTML = '<span class="w-an tag" data-k="tag" data-c="rust" data-s="3"><b>' + nm + '</b></span><div>' + jelly('wL', 'w_ccw', 'teal', 2, '왼쪽으로 15도 돌리기') + jelly('wR', 'w_cw', 'teal', 4, '오른쪽으로 15도 돌리기') + jelly('wDel', lm ? 'w_bag' : 'w_trash', lm ? 'orange' : 'red', 5, lm ? '선반에 넣기' : '지우기') + jelly('wOk', 'check', 'olive', 3, '선택 끝내기') + '</div>'; a.querySelector('#wL').onclick = () => rotateSel(15); a.querySelector('#wR').onclick = () => rotateSel(-15); a.querySelector('#wDel').onclick = removeSel; a.querySelector('#wOk').onclick = () => select(null); dressUp(a); } me.follow(); },
    why(w) { const e = $('wWhy'); e.hidden = !w; if (w) { e.querySelectorAll('b,.i').forEach(q => q.remove()); e.insertAdjacentHTML('beforeend', ic('x') + '<b>' + w + '</b>'); dressUp(); } me.follow(); },
    follow() {                                                               // knob and warning ride along with the ring
      const kn = $('wKnob'), l = sel && sel.kind === 'lm' && !placing && mode === 'edit' && S.lm.find(q => q.id === sel.id); kn.hidden = !l || photo; if (l && !knobDrag) { const f = LMK.get(l.id).spec.fp, w = toLand(posOf(l), 0, f[1] + 9), p = project(w[0], heightAt(w[0], w[1]) + 1, w[1]); kn.style.transform = 'translate(' + clamp(p.x, 34, W - 34) + 'px,' + clamp(p.y, 34, H - (portrait() ? 300 : 128)) + 'px)'; }
      if (placing && placing.why) { const p = project(placing.x, heightAt(placing.x, placing.z) + 4, placing.z); $('wWhy').style.transform = 'translate(' + clamp(p.x, 90, W - 90) + 'px,' + clamp(p.y + 34, 60, H - 40) + 'px) translate(-50%,0)'; } },
    toast(t, c) { const e = $('wToast'); e.dataset.c = c || 'teal'; e.querySelectorAll('span').forEach(q => q.remove()); e.insertAdjacentHTML('beforeend', '<span>' + t + '</span>'); K.dress(e); e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 1900); },
    busy(b) { $('wBusy').hidden = !b; if (b) dressUp(); },
    sky(i) { const k = 's' + i; if (k === skyKey) return; skyKey = k; $('wSky').innerHTML = '<svg viewBox="0 0 60 60" aria-hidden="true">' + SKY_PIC[i] + '</svg>'; },
    photoTap() { if (!photo) return false; photo = false; el.classList.remove('photo'); invalidate(); return true; }, get photo() { return photo; },
    confirm(on) { $('wConfirm').hidden = !on; if (on) { dressUp($('wConfirm')); $('wNo').focus(); } }, setCat(c) { cat = c; me.refresh(); }, cat: () => cat
  };
  let knobDrag = null;
  { const kn = $('wKnob'); kn.addEventListener('pointerdown', e => { const l = sel && S.lm.find(q => q.id === sel.id); if (!l) return; e.isTrusted && kn.setPointerCapture(e.pointerId); begin(); knobDrag = { l, a: null, r: l.rot, id: e.pointerId }; });
    kn.addEventListener('pointermove', e => { if (!knobDrag) return; const p = local(e), q = planeAt(p.x, p.y), l = knobDrag.l, a = Math.atan2(q.x - l.x, q.z - l.z) / RAD; if (knobDrag.a == null) { knobDrag.a = a; return; } const want = knobDrag.r + a - knobDrag.a, d = want - l.rot; if (Math.abs(((d + 540) % 360) - 180) < 0.8) return; rotateSel(((d + 540) % 360) - 180, true); kn.style.transform = 'translate(' + p.x + 'px,' + p.y + 'px)'; });
    const end = () => { if (!knobDrag) return; const l = knobDrag.l; knobDrag = null; l.rot = deg(l.rot); syncLand(); select(sel); commit(); }; kn.addEventListener('pointerup', end); kn.addEventListener('pointercancel', end); }
  $('wMode').onclick = () => setMode(mode === 'edit' ? 'view' : 'edit'); $('wUndo').onclick = doUndo; $('wRedo').onclick = doRedo; $('wErase').onclick = () => setTool(tool && tool.k === 'erase' ? null : { k: 'erase' });
  $('wClear').onclick = () => me.confirm(true); $('wNo').onclick = () => me.confirm(false); $('wYes').onclick = () => { me.confirm(false); setTool(null); clearAll(); me.toast('땅을 비웠어요', 'teal'); };
  $('wPhoto').onclick = () => { select(null); photo = true; el.classList.add('photo'); me.toast('화면을 누르면 돌아와요', 'teal'); invalidate(); }; $('wBuild').onclick = () => { save(); if (O.onClose) O.onClose(); };
  el.querySelector('.w-tabs').onclick = e => { const b = e.target.closest('.w-tab'); if (!b) return; cat = b.dataset.cat; tool = null; $('wItems').scrollTop = $('wItems').scrollLeft = 0; me.refresh(); };
  for (const b of [$('wItems'), el.querySelector('.w-tabs')]) b.addEventListener('scroll', more, { passive: true }); if (window.ResizeObserver) new ResizeObserver(() => { more(); dressUp(); }).observe($('wItems'));
  $('wItems').addEventListener('pointerdown', e => { const b = e.target.closest('[data-lm]'); if (b && !b.classList.contains('on')) cardDrag(b.dataset.lm, e); });
  $('wItems').addEventListener('click', e => {
    if (me.dragged) return; const b = e.target.closest('button'); if (!b) return; const d = b.dataset, same = (k, v, f) => tool && tool.k === k && tool[f || 't'] === v;
    if (d.story) { O.onStory(d.story); return; }
    if (d.build) { save(); if (O.onBuild) O.onBuild(d.build); return; } if (d.lm) { if (b.classList.contains('on')) { setTool(null); flyToLandmark(d.lm); select({ kind: 'lm', id: d.lm }); } else setTool(same('lm', d.lm, 'id') ? null : { k: 'lm', id: d.lm }); }
    if (d.prop) setTool(same('prop', d.prop) ? null : { k: 'prop', t: d.prop }); if (d.stroke) setTool(same('stroke', d.stroke) ? null : { k: 'stroke', t: d.stroke }); if (d.ground) setTool(same('ground', +d.ground, 'op') ? null : { k: 'ground', op: +d.ground });
  });
  return me;
}
/* pictures of the props for the tray, drawn once with the game renderer */
const propThumb = {};
function makeThumbs() {
  const Z = 132, rt = new THREE.WebGLRenderTarget(Z, Z); rt.texture.encoding = THREE.sRGBEncoding; const sc = new THREE.Scene(), h = new THREE.HemisphereLight(0xe6f2ff, 0xb59a7c, 0.75), l = new THREE.DirectionalLight(0xfff0d2, 1.15), c = new THREE.PerspectiveCamera(24, 1, 1, 500), buf = new Uint8Array(Z * Z * 4), cv = document.createElement('canvas'); cv.width = cv.height = Z; l.position.set(-1, 1.6, 1.4); sc.add(h, l); const g = cv.getContext('2d'), id = g.createImageData(Z, Z);
  const m = new THREE.Mesh(undefined, propMat), col = new THREE.Color(), al = R3.getClearAlpha(); R3.getClearColor(col); m.frustumCulled = false; sc.add(m); const pal = uPropPal.value.map(q => q.clone()), lamp = U.uLamp.value; PROP_DAY.forEach((x, i) => uPropPal.value[i].copy(lin(x))); U.uLamp.value = 0; R3.setClearColor(0, 0);
  for (const t of TYPES) { m.geometry = propGeo[t]; const b = m.geometry.boundingBox, y = (b.max.y + Math.max(b.min.y, 0)) / 2, r = Math.max(b.max.y - Math.max(0, b.min.y), Math.hypot(b.max.x - b.min.x, b.max.z - b.min.z) * 0.8) * 0.56, d = r / Math.tan(12 * RAD) + r * 0.4; c.position.set(d * 0.52, y + d * 0.42, d * 0.76); c.lookAt(0, y, 0); c.updateMatrixWorld(); R3.setRenderTarget(rt); R3.clear(); R3.render(sc, c); R3.readRenderTargetPixels(rt, 0, 0, Z, Z, buf); for (let j = 0; j < Z; j++) id.data.set(buf.subarray((Z - 1 - j) * Z * 4, (Z - j) * Z * 4), j * Z * 4); g.putImageData(id, 0, 0); try { propThumb[t] = cv.toDataURL('image/png'); } catch (e) { propThumb[t] = ''; } }
  R3.setRenderTarget(null); R3.setClearColor(col, al); rt.dispose(); pal.forEach((q, i) => uPropPal.value[i].copy(q)); U.uLamp.value = lamp;
}
function setMode(m) { mode = m; tool = null; select(null); const to = { mode: m === 'edit' ? 1 : 0 }; if (stillFramed()) { const was = Object.assign({}, cam); cam.mode = to.mode; frameAll(); Object.assign(to, cam); Object.assign(cam, was); placeCamera(); } flyTo(to, 0.6); if (ui) ui.refresh(); }

/* =========================================================  open, close  ========================================================= */
let saved = null, timer = 0, loading = false, loadFrame = false;
/* the scene is built on the first open and kept; close() only hides it, dispose() frees everything */
function buildWorld() {
  scene = new THREE.Scene(); scene.fog = new THREE.Fog(0xffffff, 800, 4200); camera = new THREE.PerspectiveCamera(33, 1, 10, 9000); hemi = new THREE.HemisphereLight(); sun = new THREE.DirectionalLight(); rim = new THREE.DirectionalLight(); rim.position.set(100, 70, -130); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 2; scene.add(hemi, sun, sun.target, rim); landGroup = new THREE.Group(); scene.add(landGroup);
  propMat = roleMaterial(false, uPropPal, uPropGlow, uNoTint); for (const t of TYPES) propGeo[t] = sculpt(PROPS[t].geo);
  const hg = new THREE.BufferGeometry(); halo = new THREE.Mesh(hg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { uHalo: U.uHalo, cHalo: U.cHalo }, vertexShader: 'attribute vec4 aQ; varying vec2 vQ; varying float vO; void main(){ vQ = aQ.xy; vO = aQ.w; vec4 p = viewMatrix * vec4(position, 1.0); p.xy += aQ.xy * aQ.z * 0.5; p.z += min(aQ.z * 0.3, -p.z * 0.3); gl_Position = projectionMatrix * p; }', fragmentShader: 'varying vec2 vQ; varying float vO; uniform float uHalo; uniform vec3 cHalo; void main(){ float d = clamp(1.0 - length(vQ), 0.0, 1.0); gl_FragColor = vec4(cHalo, d * d * vO * uHalo); }' })); halo.frustumCulled = false; halo.renderOrder = 4; scene.add(halo);
  buildLand(); makeRing(); makeWild(); built = true;
}
function open(o) {
    if (isOpen) close(); O = Object.assign({ completed: null, storage: true }, o); if (!O.kit || !O.landmarks) throw new Error('World.open needs kit and landmarks'); if (!O.completed) O.completed = O.landmarks.map(l => l.id);
  if (!O.getCycle) { const c = O.cycle || (World.cycle = World.cycle || makeCycle()); O.getCycle = () => c.get(); }
  for (const lm of O.landmarks) if (!LMK.has(lm.id)) { const k = { id: lm.id, lm, spec: baseOf(lm), uPal: { value: Array.from({ length: 24 }, () => new THREE.Color()) }, uGlow: { value: 1 }, uTint: { value: new THREE.Vector4(0, 0, 0, 0) } }; k.fHi = { value: new THREE.Vector2(0, 1) }; k.fLo = { value: new THREE.Vector2(1, 0) }; k.matHi = roleMaterial(true, k.uPal, k.uGlow, k.uTint, k.fHi); k.matLo = roleMaterial(true, k.uPal, k.uGlow, k.uTint, k.fLo); LMK.set(lm.id, k); }
  mode = O.mode || (O.ready ? 'edit' : 'view'); cam.mode = mode === 'edit' ? 1 : 0; tool = sel = placing = null; undo = []; redo = []; isOpen = loading = true; loadFrame = !O.camera; ownRenderer = !O.renderer; ui = makeUI();
  if (ownRenderer) { canvas = ui.el.querySelector('#wScene'); if (R3 && R3.own) { R3.dispose(); } try { R3 = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: !!O.preserve }); } catch (e) { isOpen = false; ui.el.remove(); ui = null; throw e; } R3.own = true; R3.outputEncoding = THREE.sRGBEncoding; R3.toneMapping = THREE.ACESFilmicToneMapping; R3.shadowMap.enabled = true; R3.shadowMap.type = THREE.PCFSoftShadowMap; }
  else { R3 = O.renderer; canvas = R3.domElement; } saved = { auto: R3.shadowMap.autoUpdate, exp: R3.toneMappingExposure, pr: R3.getPixelRatio() }; R3.shadowMap.autoUpdate = false; hookShadow(true);
  const first = !built; if (first) { S = blank(); buildWorld(); } cyc.phase = -1; applyCycle(true); if (!propThumb.tb) makeThumbs();
  let st = O.state; if (st == null && O.storage !== false) try { st = localStorage.getItem(O.saveKey || SAVE_KEY); } catch (e) { st = null; } const s = parse(st || null); S = s; rasterAll(); buildPads(); reshapeAll(); seatLandmarks(); refreshProps(); for (const l of S.lm) wantBake(l.id); if (O.ready) wantBake(O.ready);
  if (O.camera) Object.assign(cam, O.camera);
  for (const [n, f, p] of EV) canvas.addEventListener(n, f, p); canvas.style.touchAction = 'none'; window.addEventListener('resize', resize); window.addEventListener('keydown', onKey); window.addEventListener('pagehide', save); document.addEventListener('visibilitychange', onVis);
  timer = setInterval(() => { if (!document.hidden && !raf && !slow) { const c = O.getCycle(); if (c.phase !== cyc.phase || Math.abs(c.blend - cyc.blend) > 1e-3) invalidate(); } }, 400);
  applyQuality(); resize(); ui.refresh(); applyCycle(true); if (O.ready && O.completed.includes(O.ready) && !S.lm.some(l => l.id === O.ready)) { ui.setCat('lm'); setTool({ k: 'lm', id: O.ready }); } if (O.focus) { const l = S.lm.find(q => q.id === O.focus); if (l) loadFrame = true; } if (loadFrame) frameAll(); invalidate(); if (!bakeBusy) setTimeout(() => { if (isOpen && !bakeBusy) baked(); }, 0); return api;
}
const onVis = () => { if (document.hidden) save(); else invalidate(); };
function close() {
  if (!isOpen) return; save(); isOpen = false; cancelAnimationFrame(raf); raf = 0; clearInterval(timer); clearTimeout(slow); slow = 0; for (const [n, f, p] of EV) canvas.removeEventListener(n, f, p); window.removeEventListener('resize', resize); window.removeEventListener('keydown', onKey); window.removeEventListener('pagehide', save); document.removeEventListener('visibilitychange', onVis);
  hookShadow(false); R3.shadowMap.autoUpdate = saved.auto; R3.toneMappingExposure = saved.exp; R3.setPixelRatio(saved.pr); ptr.clear(); g1 = pinch = tween = null; hops = []; bakeQueue = []; if (ui) ui.el.remove(); ui = null; for (const k of LMK.values()) { k.lifted = false; k.px = null; k.hop = 0; k.uTint.value.w = 0; } if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } shadowDirty = true; if (ownRenderer) dispose();
}
function dispose() {
  if (isOpen) { close(); if (!built) return; } if (!built) return; scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); if (o.isInstancedMesh) o.dispose(); }); for (const k of ['tData', 'tPath', 'tLight']) U[k].value.dispose(); clouds.material.map.dispose(); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } for (const k in propMesh) delete propMesh[k]; for (const k of LMK.values()) k.group = null; LMK.clear(); pads = []; built = null; scene = null; chunkKey = ''; if (R3 && R3.own) R3.dispose(); R3 = null;
}
const api = {
  VERSION, SAVE_KEY, open, close, dispose, makeCycle, get skyParts() { return { home: scene, sky, clouds, camera }; }, get isOpen() { return isOpen; },
  serialize, get ready() { return isOpen && !loading; }, frameAll: () => { frameAll(); invalidate(); }, restore: s => { const p = parse(s); if (isOpen) { setLayout(p); undo.length = redo.length = 0; ui.refresh(); } else try { localStorage.setItem(SAVE_KEY, typeof s === 'string' ? s : JSON.stringify(s)); } catch (e) { /* nothing to keep it in */ } }, hash: hashState,
  setCompleted(ids) { O.completed = ids.slice(); if (ui) ui.refresh(); }, setMode, placeLandmark, flyToLandmark, invalidate, setQuality() { if (!isOpen) return; applyQuality(); resize(); if (!loading) draw(); },
  view: c => { tween = null; vel.x = vel.z = 0; Object.assign(cam, c); invalidate(); }, get camera() { return Object.assign({}, cam); }, get stats() { return Object.assign({}, stats); },
  debug: { cam, whyNot, heightAt, riverX, seaAt, project: (x, z) => project(x, heightAt(x, z), z), get S() { return S; }, get LMK() { return LMK; }, get undo() { return undo.length; }, get redo() { return redo.length; }, get tool() { return tool; }, get sel() { return sel; }, get placing() { return placing; }, get mode() { return mode; }, get tween() { return tween; }, get busy() { return bakeBusy; }, get cyc() { return cyc; }, applyCycle, draw, get R3() { return R3; }, U, PROPS, addProp: (...a) => { const p = addProp(...a); if (p) afterProps(p); return p; }, select, get ui() { return ui; } }
};
return api;
})();

/* ---------- 내 땅 ----------
   Once a landmark has been finished the land (world.js) is the home screen. It borrows this page's canvas, renderer, kit
   and clock; while it is open (S.phase === 'land') the assembly draws nothing, and the other way round. */
const DONE_KEY = 'landmark.done.v1', LAND_AT = 'landmark.world.at', COACH_KEY = 'landmark.world.coach';
const done = new Set();                 // finished landmarks, whatever the difficulty
let landSave = null, landAt = 0;
function readDone(more) {
  const add = a => { if (Array.isArray(a)) for (const id of a) if (LANDMARKS.some(l => l.id === id)) done.add(id); };
  try { add(JSON.parse(store(DONE_KEY) || '[]')); } catch (e) { /* start from the records */ }
  add(more);
  /* players from before the land: a best time means the landmark was finished */
  try { for (let i = 0; i < localStorage.length; i++) { const m = /^(\w+)\.best(1$|\.l\d)/.exec(localStorage.key(i)); if (m) add([m[1] === 'sagradafamilia' ? 'sagrada' : m[1]]); } } catch (e) { /* private mode */ }
  if (done.size) store(DONE_KEY, JSON.stringify([...done]));
}
function markDone(id) { if (!done.has(id)) { done.add(id); store(DONE_KEY, JSON.stringify([...done])); } }
/* the newer of the browser's own copy and the one that travelled with a page update */
function readLand(data) {
  landSave = store(World.SAVE_KEY); landAt = +store(LAND_AT) || 0;
  if (data.land && data.land.v && (!landSave || +data.landAt > landAt)) { landSave = JSON.stringify(data.land); landAt = +data.landAt || 0; }
}
const onLand = id => { try { return JSON.parse(landSave).lm.some(l => l[0] === id); } catch (e) { return false; } };
const landNow = () => World.isOpen ? World.serialize() : landSave ? JSON.parse(landSave) : null;
/* anything that takes a moment happens behind a sheet with a bar; two frames first, so the sheet is on screen before the work starts */
function behindSheet(title, f) {
  $('loadTitle').textContent = title; loadStep(0, ''); $('loading').hidden = false; dressIn($('loading'));
  requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(f, 0)));
}
function loadStep(k, text) { $('loadFill').style.width = Math.round(6 + 94 * Math.min(1, k)) + '%'; $('loadText').textContent = text; $('loading').setAttribute('aria-valuenow', Math.round(100 * k)); }
const endSheet = () => { $('loading').hidden = true; settleQ(20); redraw(); };
const dropShadow = () => { const s = LIGHTS[0].sun.shadow; if (s.map) { s.map.dispose(); s.map = null; } shadowDirty = true; };
function openLand(ready, focus) {
  if (S.phase === 'land') return;
  sel = null; confLife = 0; confMesh.visible = false; $('turnTip').hidden = true; saveGame();
  setPhase('land');
  behindSheet('내 땅으로 가는 중', () => {
    dropMaster(); dropShadow();
    World.open({
      landmarks: LANDMARKS, thumbs: LM_THUMB, kit: { TONE, SHAPE, GLYPH, dress, dressIn, ico }, renderer, order: S.ord, completed: [...done], state: landSave, ready, focus, coach: !store(COACH_KEY),
      quality: tierNow, onDraw: (calls, tris) => { Q.drew = true; Q.calls = calls; Q.tris = tris; lastDraw = performance.now(); AMBIENT.draw(); },
      getCycle: () => ({ weights: cyc.w, phase: cyc.i, blend: skyBlend() }),
      onProgress: (i, n, name) => loadStep(0.2 + 0.8 * i / n, name + ' 옮겨 오는 중 (' + Math.min(n, Math.floor(i) + 1) + '/' + n + ')'),
      onReady: endSheet,
      onChange: () => { landAt = Date.now(); store(LAND_AT, String(landAt)); if (World.serialize().lm.length) store(COACH_KEY, '1'); },
      onBuild: id => leaveLand(LANDMARKS.find(l => l.id === id)),
      hasStory: id => !!STORIES[id], onStory: id => openStory(id),
      onClose: () => leaveLand(recentSave() || LANDMARKS.find(l => !done.has(l.id)) || LM)
    });
    AMBIENT.setLand(World.skyParts);
  });
}
function leaveLand(l) {
  const go = () => {
    landSave = JSON.stringify(World.serialize()); World.close(); renderer.setPixelRatio(PR);
    if (l !== LM || !loaded) { LM = l; loadModel(0, S.ord); applyPalette(); }
    savedLvl(l);      // a site is waiting there
    S.phase = 'intro'; cyc.css = ''; applySky(0, true); dropShadow();
    toIntro(); fit(); TARGET.y = tgtY; cam.dist = cam.base; cam.theta = LM.view; cam.phi = 1.26; endSheet();
  };
  wake(); behindSheet(l.displayName + ' 준비하는 중', go);
}
$('landBtn').addEventListener('click', () => { wake(); openLand(); });
$('landGo').addEventListener('click', () => { wake(); const id = LM.id; if (onLand(id)) openLand(null, id); else openLand(id); });


const STORIES = {"sagrada":{"history":{"lede":"1882년에 첫 돌을 놓은 뒤 140년 넘게 지어 온 대성당이에요. 두 번째로 일을 맡은 건축가가 43년을 바쳐 설계했고, 여러 세대의 장인과 건축가가 그 뜻을 이어 쌓고 있습니다.","timeline":[{"when":"1882년","text":"첫 돌을 놓았어요. 처음에는 다른 건축가가 그린 평범한 고딕풍 설계였습니다."},{"when":"1883년","text":"새 건축가가 일을 이어받아 설계를 완전히 바꾸었어요."},{"when":"1925년","text":"첫 종탑이 완성됐어요. 이듬해 건축가는 세상을 떠나 지하 성당에 묻혔습니다."},{"when":"1936년","text":"내전 중에 작업실이 불타 도면이 사라지고 석고 모형이 부서졌어요. 남은 조각을 다시 맞춰 가며 설계를 되살렸습니다."},{"when":"1950년대","text":"서쪽 파사드 공사를 시작했어요."},{"when":"2010년","text":"지붕이 닫히고 실내가 완성되어 사람들을 맞기 시작했어요."},{"when":"2021년","text":"별 탑이 완성되어 꼭대기 별에 불이 켜졌어요."},{"when":"2026년","text":"2월에 중앙 탑 꼭대기의 십자가가 완성되어 높이가 약 172.5m에 닿았어요. 남쪽 정면 공사는 계속됩니다."}],"facts":["공사비는 처음부터 기부금으로 마련했고, 요즘은 관람객의 입장료가 큰 몫을 합니다.","건축가는 다른 성당을 설계하며 끈에 추를 매달아 늘어뜨린 모양을 거꾸로 뒤집어 튼튼한 아치를 찾았고, 그 경험을 이곳에도 살렸어요.","곡면이 복잡한 돌을 정확히 깎으려고, 20세기 말부터는 항공기 설계에 쓰던 컴퓨터 프로그램까지 썼습니다.","땅에서 보면 탑이 숲처럼 겹쳐 보이는데, 설계에 있는 탑은 모두 열여덟 개예요."]},"spaces":[{"key":"crypt","title":"지하 성당","stages":[1],"master":[6],"text":"가장 먼저 지은 곳이에요. 첫 건축가가 시작했고, 이듬해 일을 이어받은 건축가가 설계를 고쳐 1880년대 말에 마무리했습니다. 위에서 공사가 이어지는 동안 사람들은 이 지하에 모였고, 건축가도 1926년 여기에 묻혔어요."},{"key":"columns","title":"나무를 닮은 기둥","stages":[2],"master":[11],"text":"숲속을 걷는 듯한 실내를 만들려고 기둥을 나무처럼 세웠어요. 위로 가면 가지가 갈라져 천장을 나누어 받칩니다. 돌도 자리마다 달라서, 무게를 많이 받는 기둥에는 단단한 붉은 반암과 현무암을 골라 썼어요."},{"key":"apse","title":"제단부 벽의 작은 동물","stages":[3],"master":[14],"text":"제단을 둥글게 감싼 이 벽은 지하 성당 다음으로 1890년대 초에 올라갔어요. 빗물을 뱉는 홈통에는 도마뱀과 도롱뇽, 달팽이가 붙어 있습니다. 용이나 괴물 대신 이 고장에서 흔히 보던 동물을 새긴 거예요."},{"key":"vault","title":"빛이 새는 천장","stages":[4],"master":[20],"text":"본당 천장은 약 45m 높이에 있어요. 꽃처럼 벌어진 둥근 구멍은 가운데가 잘록하게 휜 쌍곡면 모양이라, 위에서 들어온 빛이 부드럽게 퍼져 내려옵니다. 가운데 천장은 2000년에 모두 이어졌어요."},{"key":"east","title":"동쪽 파사드","stages":[5],"master":[24],"text":"해가 뜨는 쪽 정면으로, 탄생과 어린 시절 이야기를 새겼어요. 건축가는 조각을 실감 나게 만들려고 실제 사람과 동물의 본을 석고로 떴습니다. 전해지는 이야기로는 가만있지 않는 당나귀를 띠로 살짝 들어 올려 본을 떴다고 해요."},{"key":"west","title":"서쪽 파사드","stages":[5],"master":[25],"text":"해가 지는 쪽 정면은 슬픔을 담은 곳이라 일부러 장식을 덜고, 뼈처럼 생긴 기둥을 비스듬히 세웠어요. 건축가가 남긴 그림을 바탕으로 1950년대에 공사를 시작했고, 각진 조각은 1980년대부터 다른 조각가가 맡았습니다."},{"key":"bells","title":"종탑","stages":[6],"master":[30],"text":"세 정면에 네 개씩 모두 열두 개를 세우는 설계예요. 건축가가 완성을 지켜본 종탑은 1925년에 끝난 하나뿐이었습니다. 세로로 길게 난 틈은 안에서 울리는 종소리가 도시로 퍼져 나가게 낸 길이에요."},{"key":"star","title":"별 탑","stages":[7],"master":[32],"text":"제단부 위에 선 탑으로 높이는 약 138m예요. 꼭대기에는 유리와 강철로 만든 커다란 별이 있습니다. 2021년 12월, 별에 처음 불이 켜지던 저녁에는 많은 사람이 거리로 나와 함께 지켜봤어요."},{"key":"central","title":"중앙 탑","stages":[7],"master":[33],"text":"가장 높은 탑이에요. 돌판을 강철로 조여 만든 커다란 조각을 미리 맞춘 뒤 크레인으로 쌓아 올렸고, 2026년 2월 약 172.5m에 닿았습니다. 건축가는 자연보다 높지 않도록, 가까운 언덕보다 조금 낮게 계획했다고 해요."},{"key":"glass","title":"아침 빛과 저녁 빛","stages":[8],"master":[36],"text":"유리 작가 한 사람이 20년 가까이 매달려 만든 색유리예요. 해 뜨는 쪽에는 푸른색과 초록색, 해 지는 쪽에는 붉은색과 주황색을 많이 써서 아침과 저녁의 실내 빛이 다릅니다. 높은 창에는 빛이 잘 들게 맑은 유리를 끼웠어요."},{"key":"pinnacles","title":"종탑 끝의 모자이크","stages":[9],"master":[38],"text":"종탑 끝은 색색의 유리 조각을 붙인 모자이크로 덮여 있어요. 비바람에도 색이 잘 바래지 않고, 햇빛을 받으면 멀리서도 반짝입니다. 본당 벽 꼭대기에는 색 타일을 입힌 과일 바구니 장식도 있어요."},{"key":"school","title":"공사장의 작은 학교","stages":[10],"master":[40],"text":"1909년, 건축가는 공사장 한쪽에 작은 학교를 지었어요. 일꾼의 아이들과 동네 아이들이 다니던 곳입니다. 얇은 벽돌집이지만 지붕과 벽을 물결처럼 휘게 해 튼튼했어요. 2002년에 자리를 옮겨 지금도 볼 수 있습니다."}]},"paris_gothic":{"history":{"lede":"센강 한가운데 섬에 선 대성당이에요. 12세기 중반에 짓기 시작해 200년 가까이 다듬었고, 19세기에 크게 고쳐 우리가 아는 모습이 되었습니다.","timeline":[{"when":"1163년 무렵","text":"섬에 있던 옛 성당 자리에 새 대성당을 짓기 시작했어요."},{"when":"1182년","text":"가장 먼저 지은 동쪽 제단부를 쓰기 시작했어요. 서쪽은 아직 공사 중이었습니다."},{"when":"13세기 중반","text":"서쪽 정면과 두 종탑이 모습을 갖추고, 남쪽과 북쪽에 커다란 장미창이 생겼어요."},{"when":"14세기 중반","text":"제단부 둘레의 예배실과 반아치까지 손보며 긴 공사가 마무리됐어요."},{"when":"1790년대","text":"혁명기에 조각과 종이 많이 사라졌고, 건물은 한동안 창고로 쓰였어요."},{"when":"1831년","text":"이 대성당을 무대로 한 소설이 큰 인기를 끌면서, 낡은 건물을 살리자는 목소리가 커졌어요."},{"when":"1844~1864년","text":"20년에 걸쳐 크게 복원했어요. 사라졌던 첨탑도 1859년에 새로 세웠습니다."},{"when":"2024년","text":"2019년 화재로 지붕과 첨탑을 잃었다가 복구를 거쳐 12월에 다시 문을 열었어요."}],"facts":["두 종탑의 높이는 약 69m예요.","1804년에는 이곳에서 나폴레옹의 황제 대관식이 열렸어요.","서쪽 장미창 앞에 놓인 큰 오르간에는 파이프가 8,000개쯤 있습니다.","최근 조사에서, 12세기 장인들이 돌과 돌을 잇는 데 쇠꺾쇠를 많이 썼다는 것이 밝혀졌어요."]},"spaces":[{"key":"island","title":"강 위의 섬","stages":[0],"master":[3],"text":"파리에서 가장 오래된 동네 가운데 하나예요. 로마 시대부터 사람들이 살았고, 대성당이 서기 전에는 더 오래된 성당이 있었습니다. 새 건물에는 파리 둘레에서 캔 밝은 석회암을 썼어요."},{"key":"nave","title":"본당의 둥근 기둥","stages":[1],"master":[4],"text":"굵은 기둥이 줄지어 서서 약 33m 높이의 천장을 받칩니다. 12세기 말에는 손꼽히게 높은 실내였어요. 1630년부터 1707년까지는 금세공인 조합이 거의 해마다 5월에 큰 그림을 바쳤고, 그 그림들이 이 기둥 사이에 걸렸습니다."},{"key":"chapels","title":"둘레의 작은 예배실","stages":[2],"master":[10],"text":"처음 설계에는 없던 방들이에요. 13세기에 바깥 버팀벽 사이의 빈 곳을 벽으로 막아 작은 예배실을 하나씩 만들어 넣었습니다. 조합이나 집안이 저마다 방을 맡아 꾸몄어요."},{"key":"buttress","title":"플라잉 버트레스","stages":[3],"master":[14],"text":"돌 천장은 높은 벽을 바깥으로 밀어내요. 이 반쪽 아치가 그 힘을 받아 땅으로 내려보낸 덕분에 벽에 큰 창을 낼 수 있었습니다. 동쪽 끝의 길고 날씬한 아치는 14세기에 다시 만든 것으로, 한 번에 약 15m를 건너요."},{"key":"forest","title":"숲이라 불린 지붕틀","stages":[4],"master":[16],"text":"납 지붕 속에는 참나무를 촘촘히 짜 맞춘 뼈대가 있었어요. 나무가 얼마나 많았는지 사람들은 이곳을 ‘숲’이라고 불렀습니다. 대부분 12세기와 13세기에 벤 나무로, 도끼로 다듬어 올린 것이었어요."},{"key":"portals","title":"세 개의 문","stages":[5],"master":[21],"text":"글을 모르는 사람이 많던 시대에 문 위의 조각은 눈으로 읽는 이야기책이었어요. 본래는 색도 칠해져 있었습니다. 오른쪽 문은 이 정면보다 수십 년 앞서 만든 조각을 가져와 다시 맞춘 것이라 가장 예스러워요."},{"key":"kings","title":"왕들의 회랑","stages":[5],"master":[22],"text":"스물여덟 왕의 조각이 나란히 선 띠예요. 성서에 나오는 옛 왕들인데, 1793년 프랑스 왕으로 여겨져 끌어내려졌습니다. 1977년 파리의 한 건물 공사장에서 머리 스물한 개가 나와 지금은 박물관에 있고, 여기 선 조각은 19세기 작품이에요."},{"key":"bell","title":"남쪽 탑의 큰 종","stages":[6],"master":[23],"text":"남쪽 탑에는 17세기 말에 만든 13톤짜리 큰 종이 있어요. 혁명기에 다른 종들은 대부분 녹여졌지만 이 종은 살아남아, 지금도 큰 축일이나 특별한 날에 울립니다."},{"key":"spire","title":"첨탑","stages":[7],"master":[24],"text":"13세기에 세운 첫 첨탑은 약해져서 18세기 말에 해체됐어요. 1859년, 복원을 맡은 건축가가 참나무와 납으로 새 첨탑을 세웠습니다. 발치에 둔 구리 조각 가운데 하나에는 자기 얼굴을 넣어 첨탑을 올려다보게 했어요."},{"key":"rose","title":"장미창","stages":[8],"master":[26],"text":"북쪽과 남쪽의 장미창은 지름이 약 13m예요. 13세기 중반에 만들었고, 북쪽 창에는 그때의 유리가 많이 남아 있습니다. 남쪽 창은 여러 번 크게 고쳤어요. 꽃잎처럼 얇게 깎은 돌살이 유리를 붙잡고 있습니다."},{"key":"gargoyle","title":"가고일과 괴물 조각","stages":[9],"master":[28],"text":"목을 길게 내민 가고일은 빗물을 벽에서 멀리 뱉어 내는 홈통이에요. 종탑 난간에서 도시를 내려다보는 괴물들은 가고일이 아니라 장식 조각입니다. 중세가 아니라 19세기 복원 때 새로 올린 것이에요."},{"key":"square","title":"대성당 앞마당","stages":[10],"master":[30],"text":"바닥에는 파리에서 다른 도시까지 거리를 잴 때 기준이 되는 작은 금속 별이 박혀 있어요. 1965년 지하 주차장 공사에 앞서 땅을 파다가 로마 시대 건물터가 나왔고, 1980년부터 그 유적을 지하에서 볼 수 있습니다."}]},"seoul_gate":{"history":{"lede":"한양을 둘러싼 성곽의 정문이에요. 조선이 새 도읍을 만들던 14세기 말에 지어 600년 넘게 자리를 지켜 왔습니다. 이름에는 ‘예를 높인다’는 뜻이 담겨 있어요.","timeline":[{"when":"1398년","text":"한양에 성곽을 두르면서 남쪽 정문으로 완성했어요."},{"when":"1448년","text":"세종 때 크게 고쳐 지었어요."},{"when":"1479년","text":"성종 때 다시 큰 공사를 했어요."},{"when":"1907년 무렵","text":"길을 넓히면서 문 양옆의 성벽이 헐렸어요."},{"when":"1961~1963년","text":"건물을 풀어 수리하면서 옛 공사 기록을 찾아냈어요."},{"when":"2006년","text":"약 100년 만에 가운데 통로를 시민에게 열었어요."},{"when":"2008년","text":"화재로 문루의 많은 부분을 잃었습니다."},{"when":"2013년","text":"복구를 마치고 5월에 다시 문을 열었습니다."}],"facts":["문루는 앞에서 보면 다섯 칸, 옆에서 보면 두 칸인 이층 건물이에요.","한양의 큰 문들은 인·의·예·지에서 글자를 따 이름을 지었고, 숭례문이 바로 ‘예’의 문입니다.","문 앞에는 ‘남지’라는 연못이 있었어요.","2005년에 문 둘레에 광장이 생기면서 걸어서 가까이 다가갈 수 있게 됐어요."]},"spaces":[{"key":"ground","title":"땅속에 묻힌 바닥","stages":[0],"master":[3],"text":"2005년 조사에서 그때 땅보다 약 1.6m 아래에 있던 옛 바닥돌과 문짝을 달던 돌이 드러났어요. 20세기 초 찻길을 내며 흙을 돋우는 바람에 문의 아랫부분이 묻힌 것으로 보입니다."},{"key":"arch","title":"홍예 통로","stages":[1],"master":[7],"text":"사람과 수레가 한양을 드나들던 길이에요. 밤 10시 무렵 종을 스물여덟 번 치면 성문을 닫고, 새벽 4시 무렵 서른세 번 치면 다시 열었습니다. 천장의 용 그림은 복구 때 옛 자료를 살펴 새로 그린 거예요."},{"key":"pavilion","title":"문루","stages":[2],"master":[16],"text":"돌로 쌓은 육축 위에 올린 이층 누각이에요. 성문을 지키는 군사들이 여기서 성 안팎을 살폈습니다. 둥근 기둥은 돌의 생긴 모양에 맞춰 밑동을 깎아 세우는데, 이 솜씨를 ‘그렝이질’이라고 해요."},{"key":"record","title":"지붕 밑의 기록","stages":[3],"master":[22],"text":"1960년대 초 건물을 풀어 수리할 때, 지붕 밑 나무에서 공사 내용을 적은 상량문이 나왔어요. 덕분에 1448년 공사는 물론, 그때까지 잘 몰랐던 1479년의 큰 공사까지 확인할 수 있었습니다."},{"key":"brackets","title":"공포","stages":[4],"master":[21],"text":"기둥 위뿐 아니라 기둥 사이에도 받침을 올린 ‘다포’ 방식이에요. 나무토막을 서로 물려 쌓아 무거운 기와지붕의 무게를 여러 갈래로 나눕니다. 처마를 밖으로 멀리 내밀 수 있는 것도 이 덕분이에요."},{"key":"roofline","title":"우진각지붕","stages":[5],"master":[24],"text":"앞뒤와 양옆 네 면이 모두 비탈진 지붕을 ‘우진각지붕’이라고 해요. 1960년대 수리 때의 조사와 뒤이은 연구에서는, 원래 옆면에 삼각형 벽이 있는 팔작지붕이었다가 나중에 지금 모양으로 바뀌었다고 봅니다."},{"key":"tiles","title":"손으로 만든 기와","stages":[6],"master":[29],"text":"2013년 복구 때는 공장에서 찍은 기와 대신, 흙을 손으로 빚어 전통 가마에서 구운 기와를 얹었어요. 기와 만드는 장인을 ‘제와장’이라고 합니다. 손으로 만든 기와는 빛깔이 조금씩 달라요."},{"key":"figures","title":"지붕 위의 잡상","stages":[7],"master":[31],"text":"추녀마루에 줄지어 앉은 작은 흙 인형이 잡상이에요. 나쁜 기운을 막아 준다고 여겨 궁궐과 성문에 올렸습니다. 조선 시대 책 『어우야담』에는 잡상을 손오공이나 저팔계 같은 이름으로 불렀다는 이야기가 전해져요."},{"key":"doors","title":"쇠를 입힌 문짝","stages":[8],"master":[34],"text":"두꺼운 나무 문짝에 쇠판을 비늘처럼 촘촘히 박았어요. 불이나 무기에 쉽게 상하지 않게 한 것입니다. 문을 여닫고 지키는 일은 수문군이 맡았고, 요즘은 그 모습을 재현하는 행사가 열려요."},{"key":"paint","title":"단청","stages":[9],"master":[37],"text":"단청은 멋을 낼 뿐 아니라 나무를 습기와 벌레에서 지켜 주는 옷이에요. 2013년 복구 때는 옛 자료를 살펴, 그전보다 차분한 조선 전기의 색조를 따랐습니다."},{"key":"sign","title":"세로로 건 현판","stages":[9],"master":[38],"text":"성문 현판은 가로가 많지만 숭례문은 세로예요. 전해지는 이야기로는 관악산의 불기운을 누르려고 세워 걸었다고 합니다. 글씨는 세종의 형 양녕대군이 썼다고 옛 책에 적혀 있지만, 다른 이야기도 있어요."},{"key":"wall","title":"이어져 있던 성벽","stages":[10],"master":[39],"text":"숭례문은 홀로 선 문이 아니라 길이 약 18.6km인 한양도성의 일부였어요. 양옆 성벽은 1907년 무렵 헐렸고, 2013년 복구 때 문 가까운 부분을 다시 이어 쌓았습니다."}]},"beijing_temple":{"history":{"lede":"천단은 명나라와 청나라 황제가 하늘에 제사를 지내던 곳이고, 기년전은 그 안에서 한 해의 풍년을 빌던 전각이에요. 15세기 초에 처음 세워지고 19세기 말에 다시 지은 건물입니다.","timeline":[{"when":"15세기 초","text":"처음 세워졌어요. 그때는 네모난 전각이었고, 하늘과 땅에 함께 제사를 지냈습니다."},{"when":"16세기 중반","text":"지붕이 세 겹인 둥근 전각으로 새로 지었어요."},{"when":"18세기 중반","text":"지붕을 모두 푸른 기와로 바꾸고 ‘기년전’이라는 이름을 붙였어요."},{"when":"1889년","text":"벼락으로 난 불에 건물을 잃었습니다."},{"when":"19세기 말","text":"여러 해에 걸쳐 옛 모습대로 다시 지었어요. 지금 보는 건물이 이때 것입니다."},{"when":"1918년","text":"황제만 쓰던 제사 터가 공원이 되어 누구나 들어갈 수 있게 됐어요."}],"facts":["‘기년’은 풍년을 빈다는 뜻이에요.","돌 단까지 합친 높이는 약 38m입니다.","천단의 넓이는 약 273헥타르로, 큰 숲과 여러 제단이 함께 있어요.","기년전과 남쪽 제단 사이에는 곧고 긴 돌길이 놓여 있습니다."]},"spaces":[{"key":"grounds","title":"네모난 담과 둥근 담","stages":[0],"master":[2],"text":"천단을 두른 담은 남쪽이 네모나고 북쪽이 둥글어요. 하늘은 둥글고 땅은 네모나다는 옛사람들의 생각을 담은 것입니다. 기년전은 그 북쪽에 있고, 하늘에 제사를 지내던 둥근 제단은 남쪽에 있어요."},{"key":"terrace","title":"세 겹 돌 단","stages":[1],"master":[8],"text":"흰 돌로 쌓은 세 겹 단은 높이가 약 6m예요. 풍년을 비는 제단이라는 뜻으로 ‘기곡단’이라고 부릅니다. 전각이 이 단 한가운데에 서 있어서, 제사를 지내려면 세 번 계단을 올라야 했어요."},{"key":"stairs","title":"계단 가운데의 경사돌","stages":[2],"master":[10],"text":"남쪽과 북쪽 계단 한가운데에는 무늬를 새긴 비스듬한 돌이 있어요. 맨 위 단에는 용, 가운데 단에는 봉황, 아래 단에는 구름을 새겼습니다. 밟는 돌이 아니라서 오르내릴 때는 양옆 계단을 썼어요."},{"key":"stone","title":"바닥 한가운데의 용봉석","stages":[3],"master":[13],"text":"전각 바닥 한가운데에는 둥근 돌 하나가 박혀 있어요. 돌에 저절로 생긴 무늬가 용과 봉황처럼 보인다고 해서 ‘용봉석’이라고 부릅니다. 바로 위 천장에 새긴 용과 봉황과 짝을 이뤄요."},{"key":"four","title":"한가운데 네 기둥","stages":[4],"master":[15],"text":"안쪽의 가장 굵고 높은 기둥 네 개를 ‘용정주’라고 해요. 높이가 약 19m이고, 봄·여름·가을·겨울 사계절을 뜻한다고 합니다. 붉은 바탕에 금빛 무늬를 입혀 전각 안에서 가장 화려해요."},{"key":"ring","title":"열두 달과 열두 시","stages":[4],"master":[16],"text":"네 기둥 둘레로 열두 개씩 두 겹이 서 있어요. 안쪽은 열두 달, 바깥쪽은 옛날에 하루를 나누던 열두 시를 뜻하고, 둘을 합치면 스물네 절기가 된다고 풀이합니다. 농사의 때를 헤아리던 마음이 담긴 셈이에요."},{"key":"beams","title":"대들보가 없는 전각","stages":[5],"master":[18],"text":"이 전각에는 건물을 가로지르는 큰 대들보가 없어요. 대신 둥글게 이은 보로 기둥머리를 엮고, 스물여덟 기둥이 나누어 지붕을 받칩니다. 그래서 안에 들어서면 한가운데가 높이 트여 있어요."},{"key":"ceiling","title":"우물처럼 깊은 천장","stages":[6],"master":[23],"text":"작은 나무토막을 둥글게 겹겹이 짜 올려 만든 천장이에요. 가운데가 우물처럼 움푹 들어간 이런 천장을 ‘조정’이라고 합니다. 가장 안쪽에는 금빛 용과 봉황을 새겨 넣었어요."},{"key":"post","title":"꼭대기의 숨은 기둥","stages":[7],"master":[25],"text":"지붕 꼭대기 한가운데에는 ‘뇌공주’라는 짧은 기둥이 숨어 있어요. 둥근 지붕의 뼈대가 이 기둥으로 모입니다. 바닥까지 내려오지 않아서 아래에서는 천장에 가려 보이지 않아요."},{"key":"blue","title":"세 가지 색이던 지붕","stages":[8],"master":[30],"text":"16세기에 둥근 전각을 지었을 때는 세 지붕의 색이 달랐어요. 위는 푸른색, 가운데는 노란색, 아래는 녹색으로 하늘과 땅과 만물을 뜻했습니다. 18세기 중반에 모두 푸른색으로 바꾸었어요."},{"key":"rite","title":"풍년을 빌던 전각 안","stages":[9],"master":[33],"text":"황제는 음력 정월이면 이곳에 와서 풍년을 빌었어요. 제사 전 사흘 동안은 음식을 가리고 몸과 마음을 가다듬었습니다. 천단 안에는 이때 머물던 ‘재궁’이라는 작은 궁이 따로 있어요."},{"key":"trees","title":"늙은 측백나무 숲","stages":[10],"master":[38],"text":"천단에는 오래된 측백나무와 향나무가 3,500그루쯤 살아요. 300살이 넘은 나무만 1,000그루가 넘습니다. 줄기가 용 여러 마리처럼 뒤틀린 나무에는 ‘구룡백’이라는 이름이 붙었어요."}]},"london_bridge":{"history":{"lede":"큰 배가 드나들던 템스강에 사람과 마차가 건널 길을 내려고 세운 다리입니다. 배가 오면 가운데 길이 두 쪽으로 갈라져 위로 들립니다. 중세 성처럼 보이지만 속은 19세기 강철 구조물입니다.","timeline":[{"when":"1876년","text":"런던 동쪽에 새 다리를 놓을 방법을 찾는 위원회가 꾸려집니다. 공모에는 쉰 가지가 넘는 안이 들어왔습니다."},{"when":"1884년","text":"건축가 호러스 존스가 토목 기술자 존 울프 배리와 함께 다듬은 도개교 안이 뽑힙니다."},{"when":"1886년","text":"공사가 시작되고, 강바닥에 첫 케이슨을 내립니다."},{"when":"1887년","text":"존스가 세상을 떠나고 배리가 공사를 이어 갑니다."},{"when":"1894년","text":"6월 30일, 8년 만에 다리가 열립니다."},{"when":"1910년","text":"오가는 사람이 적어 높은 보행교가 문을 닫습니다."},{"when":"1976년","text":"증기로 움직이던 장치가 전기와 기름을 쓰는 새 유압 장치로 바뀝니다."},{"when":"1982년","text":"닫혀 있던 보행교가 전시 공간으로 다시 열립니다."}],"facts":["들어 올리는 도개교와 매달린 현수교를 하나로 합친 다리입니다.","두 교각에는 콘크리트가 7만 톤 넘게 들어갔습니다.","탑과 보행교의 뼈대에는 강철이 1만 1천 톤쯤 쓰였습니다.","1952년에는 들리기 시작한 날개 위의 버스가 벌어진 틈을 건너뛰어 반대쪽에 내린 일이 있었습니다.","지금도 큰 배가 지나갈 때면 날개가 들립니다. 배는 미리 예약해야 합니다."]},"spaces":[{"key":"caisson","title":"강바닥의 케이슨","text":"교각을 세우려면 먼저 물속에 마른 자리가 있어야 했습니다. 바닥이 뚫린 철제 상자를 강바닥에 내리고 안쪽 흙을 파내며 가라앉힌 뒤, 물을 빼고 콘크리트를 채웠습니다. 첫 상자를 내린 뒤 두 교각이 자리를 잡기까지 3년이 넘게 걸렸습니다.","stages":[0],"master":[2,3,4,5,6]},{"key":"pier","title":"두 교각","text":"강 가운데 선 두 교각은 탑과 다리 날개의 무게를 함께 받습니다. 양 끝을 뾰족하게 만들어 물살을 가릅니다. 겉은 화강석이지만 속에는 콘크리트와 벽돌이 들어 있습니다.","stages":[1],"master":[7,8,9]},{"key":"chamber","title":"교각 속 도개실","text":"교각 안에는 커다란 빈방이 있습니다. 길 쪽 날개가 올라가면 반대편 꼬리와 평형추가 이 방 안으로 내려옵니다. 평소에는 비어 있는 채로 다음 차례를 기다립니다.","stages":[1,6],"master":[8,27]},{"key":"machine","title":"물의 힘으로 움직인 장치","text":"처음에는 석탄으로 물을 끓여 증기 기관을 돌리고, 그 힘으로 물을 세게 눌러 축압기라는 큰 통에 모아 두었습니다. 다리를 열 때 이 물을 내보내 톱니를 돌렸습니다. 지금은 전기와 기름을 쓰고, 옛 기관은 기관실에 전시되어 있습니다.","stages":[6],"master":[27]},{"key":"bascule","title":"들리는 다리 날개","text":"가운데 길은 두 장의 날개로 되어 있습니다. 한 장이 1천 톤이 넘지만 평형추가 무게를 맞춰 주어 시소처럼 움직입니다. 도개교를 뜻하는 영어 낱말도 프랑스어의 시소에서 왔습니다.","stages":[7],"master":[28,29]},{"key":"frame","title":"돌 속에 숨은 철골","text":"탑은 돌로 쌓은 성처럼 보이지만 무게를 받는 것은 안쪽의 강철 기둥과 보입니다. 돌이 바깥을 덮고 나면 뼈대는 거의 보이지 않습니다. 이 게임에서는 돌을 입히기 전의 모습을 볼 수 있습니다.","stages":[2],"master":[13,14,15]},{"key":"cladding","title":"탑이 입은 돌옷","text":"철골 둘레에는 콘월에서 난 화강석과 포틀랜드석이라는 밝은 석회석을 둘렀습니다. 강철을 비바람에서 지키고, 가까운 런던탑과 어울리게 하려는 뜻이었습니다. 뾰족한 창과 모서리 탑도 그래서 옛 성을 닮았습니다.","stages":[3,8],"master":[30,31,32,33,34,37]},{"key":"walkway","title":"높은 보행교","text":"다리가 들려 있을 때도 걸어서 강을 건널 수 있도록 두 탑의 꼭대기 가까이를 이었습니다. 하지만 많은 사람이 계단을 오르기보다 아래에서 다리가 내려오기를 기다렸습니다. 1910년에 닫혔다가 1982년에 전시 공간으로 다시 열렸습니다.","stages":[4],"master":[16,17]},{"key":"chain","title":"휘어진 강철 체인","text":"강가 쪽 길은 현수교처럼 매달려 있습니다. 흔히 떠올리는 가는 줄 대신 강철을 격자로 짠 단단한 체인이 길을 붙듭니다. 양쪽 체인은 높은 보행교를 지나는 긴 띠쇠로 이어져 서로를 당깁니다.","stages":[5,6],"master":[20,21,22,24]},{"key":"abutment","title":"강가의 작은 탑","text":"다리 양 끝에는 큰 탑을 닮은 작은 탑이 서 있습니다. 길은 아치 아래로 지나가고, 체인은 이 탑을 넘어 땅속에 단단히 묶입니다. 덕분에 매달린 길의 무게가 강가로 전해집니다.","stages":[1,3],"master":[10,18,19]}]}};
/* ---------- 역사와 공간 이야기 ----------
   The words live in stories.js. A story opens when the last of its stages is finished; finishing a landmark opens all of
   its stories. Everything here is page elements and kit shapes, nothing is drawn on the canvas. */
const STORY_KEY = 'landmark.story.v1';
const story = { tell: true, open: {}, fresh: {}, id: '', back: null, timer: 0, wait: 0 };      // open, fresh: landmark id -> story keys
const storiesOf = id => (STORIES[id] || { spaces: [] }).spaces;
const storyIsOpen = (id, key) => done.has(id) || (story.open[id] || []).includes(key);
const storyCount = id => storiesOf(id).filter(s => storyIsOpen(id, s.key)).length;
const storyNow = () => ({ v: 1, tell: story.tell, open: story.open, fresh: story.fresh });
const saveStory = () => store(STORY_KEY, JSON.stringify(storyNow()));
function readStory(more) {
  let own = null; try { own = JSON.parse(store(STORY_KEY) || 'null'); } catch (e) { /* not ours */ }
  for (const d of [more, own]) {      // the browser's own copy has the last word on the switch
    if (!d || d.v !== 1) continue;
    if (typeof d.tell === 'boolean') story.tell = d.tell;
    for (const k of ['open', 'fresh']) for (const l of LANDMARKS) if (d[k] && Array.isArray(d[k][l.id])) story[k][l.id] = storiesOf(l.id).map(s => s.key).filter(q => d[k][l.id].includes(q) || (story[k][l.id] || []).includes(q));
  }
  if (own && own.v === 1 && own.fresh) for (const l of LANDMARKS) story.fresh[l.id] = (story.fresh[l.id] || []).filter(q => (own.fresh[l.id] || []).includes(q) || !((own.open || {})[l.id] || []).includes(q));
  for (const id of done) openStories(id, storiesOf(id), true);      // finished before there were stories
  if (own || more || done.size) saveStory();
}
/* returns the ones that were still closed */
function openStories(id, list, quiet) {
  const had = story.open[id] || (story.open[id] = []), add = list.map(s => s.key).filter(k => !had.includes(k));
  if (add.length) { had.push(...add); if (!quiet) (story.fresh[id] = story.fresh[id] || []).push(...add); saveStory(); storyDot(); }
  return add;
}
const storyStages = s => S.lvl === MASTER_LVL ? s.master : s.stages;
/* everything up to a stage that has been reached: after loading a game */
function storyReach(n) { hideStoryCard(); openStories(LM.id, storiesOf(LM.id).filter(s => storyStages(s).length && Math.max(...storyStages(s)) < n)); storyDot(); }
/* a stage has just been finished; the banner of the next one speaks first, then the card */
function storyStage(n) {
  const l = storiesOf(LM.id).filter(s => storyStages(s).length && Math.max(...storyStages(s)) === n); if (!l.length) return;
  const add = openStories(LM.id, l); l.sort((a, b) => add.includes(b.key) - add.includes(a.key));
  if (!story.tell) return;
  hideStoryCard(); story.wait = setTimeout(() => showStoryCard(l), MG ? 4600 : 3100);
}
function showStoryCard(l) {
  if (S.phase !== 'play' || !$('pause').hidden || !$('story').hidden) return;
  const c = $('storyCard'); c.dataset.key = l[0].key; c.style.pointerEvents = 'none'; clearTimeout(story.arm); story.arm = setTimeout(() => { c.style.pointerEvents = ''; }, 600);      // a finger already on its way to the model still lands there
  $('storyCardT').textContent = l[0].title; $('storyCardP').textContent = l[0].text; $('storyMore').lastElementChild.textContent = l.length > 1 ? '더 보기 +' + (l.length - 1) : '더 보기';
  c.hidden = false; c.classList.remove('on'); seatStoryCard(c); dressIn(c); requestAnimationFrame(() => c.classList.add('on'));
  clearTimeout(story.timer); story.timer = setTimeout(hideStoryCard, 7000 + 260);
}
function hideStoryCard() { clearTimeout(story.timer); clearTimeout(story.wait); $('storyCard').classList.remove('on'); $('storyCard').hidden = true; }
/* of the free places round the building, the one where the fewest open slots would lie underneath */
function seatStoryCard(c) {
  const W = window.innerWidth, H = window.innerHeight, port = H > W, R = id => $(id).getBoundingClientRect(), hud = R('hud'), tools = R('tools'), tray = R('tray'), ins = R('inspect'), spots = [];
  const top0 = Q.perf ? 34 : 10, tall = w => { c.style.width = Math.round(w) + 'px'; return c.offsetHeight; };
  if (port) { const w = Math.min(366, W - 24), h = tall(w), x = (W - w) / 2; spots.push([x, hud.bottom + 9, w, h], [x, tools.top - 16 - h, w, h]); }
  else {
    const r = tray.left - 20, l = hud.right + 10, w = Math.min(356, r - l), h = tall(w), n = Math.min(232, r - ins.right - 12), hn = tall(n);
    spots.push([r - w, top0, w, h], [r - w, H - 14 - h, w, h], [r - n, top0, n, hn], [r - n, H - 14 - hn, n, hn], [hud.bottom + 6 + hn < tools.top - 8 ? ins.right + 10 : Math.max(ins.right, tools.right + 12) + 10, hud.bottom + 6, n, hn]);
  }
  const v = new THREE.Vector3(), box = new THREE.Box3(), slots = [];
  camera.updateMatrixWorld();
  for (const g of ghosts) {
    const p = g.userData.piece; if (MG && !isReady(g)) continue;
    let a = 1e9, b = 1e9, e = -1e9, f = -1e9; box.setFromObject(g);
    for (let i = 0; i < 8; i++) { v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera); const x = (v.x + 1) * W / 2, y = (1 - v.y) * H / 2; a = Math.min(a, x); e = Math.max(e, x); b = Math.min(b, y); f = Math.max(f, y); }
    slots.push([a, b, e, f, p.key === sel ? 3 : 1]);
  }
  let best = null, low = 1e9;
  for (const s of spots) {
    let sum = 0; for (const [a, b, e, f, m] of slots) sum += m * Math.max(0, Math.min(e, s[0] + s[2]) - Math.max(a, s[0])) * Math.max(0, Math.min(f, s[1] + s[3]) - Math.max(b, s[1])) / Math.max(1, (e - a) * (f - b));
    if (sum < low - 0.05) { low = sum; best = s; }
  }
  c.style.width = Math.round(best[2]) + 'px'; c.style.left = Math.round(best[0]) + 'px'; c.style.top = Math.round(Math.max(6, best[1])) + 'px';
}
function storyDot() {
  const n = (story.fresh[LM.id] || []).length, has = !!STORIES[LM.id];
  $('storyDot').hidden = !n; $('bookBtn').hidden = $('storyBtn').hidden = $('rStory').hidden = !has;
  $('bookBtn').setAttribute('aria-label', '이야기 읽기' + (n ? ', 새 이야기 ' + n + '개' : ''));
}
/* ---- the sheet ---- */
function renderStory(id) {
  const s = STORIES[id], h = s.history, l = LANDMARKS.find(q => q.id === id), fresh = story.fresh[id] || [];
  $('storyT').textContent = l.displayName; $('storyT').classList.toggle('long', l.displayName.length > 8);
  $('storyN').textContent = storyCount(id) + '/' + s.spaces.length;
  $('storyBody').innerHTML = '<section id="stHist"><p class="st-lede">' + h.lede + '</p><ol class="st-line">' +
    h.timeline.map((t, i) => '<li><b class="tag" data-k="tag" data-c="' + ['teal', 'terra', 'olive'][i % 3] + '" data-s="' + (i + 2) + '">' + t.when + '</b><p>' + t.text + '</p></li>').join('') + '</ol>' +
    '<h3 class="sign">알아두면 재밌는 사실</h3><ul class="st-facts">' + h.facts.map(f => '<li><span class="ic" data-k="token" data-c="orange" data-s="3">' + ico('bulb') + '</span><p>' + f + '</p></li>').join('') + '</ul></section>' +
    '<section id="stSpaces"><h3 class="sign">공간 이야기</h3><div class="st-spaces">' + s.spaces.map(q => {
      const on = storyIsOpen(id, q.key);
      return '<article class="st-space' + (on ? '' : ' off') + '" data-key="' + q.key + '"><span class="ic" data-k="token" data-c="' + (on ? 'olive' : 'slate') + '" data-s="2">' + ico(on ? 'book' : 'lock') + '</span><div><h4 class="sign">' + q.title + (on && fresh.includes(q.key) ? '<i class="st-new">새 이야기</i>' : '') + '</h4><p>' + (on ? q.text : '지으면 열려요') + '</p></div></article>';
    }).join('') + '</div></section>';
}
function openStory(id, key) {
  if (!STORIES[id]) return;
  wake(); hideStoryCard(); if (S.phase === 'play') saveGame();
  story.id = id; story.back = document.activeElement; renderStory(id);
  $('story').hidden = false; dressIn($('story')); $('storyBody').scrollTop = 0;
  if (key) { const e = key === '*' ? $('stSpaces') : $('storyBody').querySelector('[data-key="' + key + '"]'); if (e) { storyTo(e); if (key !== '*') e.classList.add('here'); } }
  storyTab();
  if ((story.fresh[id] || []).length) { story.fresh[id] = []; saveStory(); } storyDot();
  $('storyClose').focus({ preventScroll: true });
}
const storyTo = e => { const b = $('storyBody'); b.scrollTop += e.getBoundingClientRect().top - b.getBoundingClientRect().top - 6; };
function storyTab() {
  const b = $('storyBody'), on = $('stSpaces').getBoundingClientRect().top - b.getBoundingClientRect().top < b.clientHeight * 0.4;
  for (const [id, sel] of [['stTabH', !on], ['stTabS', on]]) { const t = $(id), c = sel ? 'teal' : 'paper'; if (t.dataset.c !== c) { t.dataset.c = c; dress(t); } t.classList.toggle('on', sel); }
}
function closeStory() { if ($('story').hidden) return; $('story').hidden = true; $('storyBody').innerHTML = ''; settleQ(10); if (story.back && story.back.isConnected && story.back.offsetWidth) story.back.focus({ preventScroll: true }); }
$('storyBtn').addEventListener('click', () => openStory(LM.id));
$('bookBtn').addEventListener('click', () => { if (S.phase === 'play') openStory(LM.id, (story.fresh[LM.id] || [])[0] || '*'); });
$('rStory').addEventListener('click', () => openStory(LM.id, '*'));
$('storyClose').addEventListener('click', closeStory);
$('story').addEventListener('click', e => { if (e.target === $('story')) closeStory(); });
$('stTabH').addEventListener('click', () => { $('storyBody').scrollTop = 0; storyTab(); });
$('stTabS').addEventListener('click', () => { storyTo($('stSpaces')); storyTab(); });
$('storyBody').addEventListener('scroll', storyTab, { passive: true });
$('storyMore').addEventListener('click', e => { e.stopPropagation(); openStory(LM.id, $('storyCard').dataset.key); });
$('storyCard').addEventListener('click', hideStoryCard);
/* a piece dragged from the rack towards the card: the card gives way */
let storyDown = false;
window.addEventListener('pointerdown', e => { storyDown = !$('storyCard').hidden && !$('storyCard').contains(e.target); }, true);
window.addEventListener('pointermove', e => {
  if (!storyDown || !e.buttons || $('storyCard').hidden) return;
  const r = $('storyCard').getBoundingClientRect(); if (e.clientX > r.left - 20 && e.clientX < r.right + 20 && e.clientY > r.top - 20 && e.clientY < r.bottom + 20) hideStoryCard();
}, true);
$('story').addEventListener('keydown', e => {
  e.stopPropagation();      // the land listens for Escape too
  if (e.key === 'Escape') closeStory();
  else if (e.key === 'Tab') { const l = [...$('story').querySelectorAll('button,#storyBody')], i = l.indexOf(document.activeElement), n = i + (e.shiftKey ? -1 : 1); if (i < 0 || n < 0 || n >= l.length) { e.preventDefault(); l[n < 0 ? l.length - 1 : 0].focus(); } }
});
$('tellSw').addEventListener('click', () => { story.tell = !story.tell; if (!story.tell) hideStoryCard(); saveStory(); renderPause(); });
window.addEventListener('resize', () => { if (!$('storyCard').hidden) requestAnimationFrame(() => { if (!$('storyCard').hidden) { seatStoryCard($('storyCard')); dressIn($('storyCard')); } }); });

/* ---------- more cards than fit on the picker: a round arrow at the edge says so, and takes the rack along ---------- */
function pickerMore() {
  const b = $('lmCards'); if ($('picker').hidden) return;
  const row = window.innerHeight > window.innerWidth; $('picker').classList.remove('more'); const over = row ? b.scrollWidth > b.clientWidth + 14 : b.scrollHeight > b.clientHeight + 14; $('picker').classList.toggle('more', over); const at = row ? b.scrollLeft : b.scrollTop, max = row ? b.scrollWidth - b.clientWidth : b.scrollHeight - b.clientHeight;
  for (const [id, on] of [['lmPrev', at > 14], ['lmNext', at < max - 14]]) { const e = $(id), was = e.hidden; e.hidden = !on; if (on && was) dressIn(e.parentNode); }
}
for (const [id, s] of [['lmPrev', -1], ['lmNext', 1]]) $(id).addEventListener('click', () => { const b = $('lmCards'), row = window.innerHeight > window.innerWidth, d = s * (row ? b.clientWidth : b.clientHeight) * 0.6; b.scrollBy({ [row ? 'left' : 'top']: d, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); });
$('lmCards').addEventListener('scroll', pickerMore, { passive: true });
window.addEventListener('resize', () => requestAnimationFrame(pickerMore));

/* =========================================================
   5. Boot (keeps a game in progress across page updates)
   ========================================================= */
function start(data) {
  data = data || {};
  { const c = Array.isArray(data.cyc) ? data.cyc : [data.pal, 0]; if (SKY[c[0]]) { cyc.i = S.pal = c[0]; cyc.t = Math.max(0, Math.min(HOLD + BLEND, +c[1] || 0)); } }      // older saves had a fixed sky
  if (data.muted) S.muted = true;
  readDone(data.done); readLand(data); readMasters(data.masters); readStory(data.story); readPlays(data.plays, +data.at || 0);
  if (data.model >= 7) LM = LANDMARKS.find(l => l.id === data.lm) || LM;      // older saves are all the first landmark
  cam.theta = LM.view;
  if (LEVELS[data.lvl]) S.lvl = data.lvl;
  let live = data.phase === 'play' && data.model >= 5 && data.model <= 10 && data.ord === S.ord, kept = null;      // a game begun in the retired bottom-up order starts over from the intro
  /* the snapshot only says which game was on the screen; the slot holds it. A slot written later than the snapshot wins, and a game finished later is gone */
  if (live && S.lvl !== MASTER_LVL) { const at = +data.at || 0, r = recentPlay(); if (r && at && +plays[r.id].at > at) LM = r; kept = plays[LM.id] || null; if (kept) S.lvl = kept.lvl; else if (at < playAt) live = false; cam.theta = LM.view; }
  if (data.model == null && recentSave()) { LM = recentSave(); savedLvl(LM); cam.theta = LM.view; }      // something was left open in this browser
  if (live && S.lvl === MASTER_LVL) { renderLandmarks(); renderPicks(); requestAnimationFrame(loop); startMaster(masters[LM.id] || null); return; }
  if (!live && done.size) { renderPicks(); openLand(); requestAnimationFrame(loop); return; }      // home is the land; the building is cut only when one is wanted
  loadModel(live ? S.lvl : 0, S.ord);
  applyPalette();
  fit();
  if (live && kept) { if (!loadPlay(kept)) toIntro(); }
  else if (live && Array.isArray(data.placed)) {
    S.placed = data.placed.filter(id => PIECES[id]);
    for (const k of ['miss', 'combo', 'maxCombo', 'score', 'hints', 'elapsed']) if (typeof data[k] === 'number') S[k] = data[k]; readPurse(data);
    resume(typeof data.sel === 'string' ? data.sel : null); savePlay();      // a game from before the slots moves into its own
  } else {
    toIntro();
  }
  cam.dist = cam.base;
  requestAnimationFrame(loop);
}
AMBIENT.init({ canvas, cam, camera, free: FREE, reduce: reduceMotion, tier: Q.tier, rest: REST, hold: HOLD, blend: BLEND, lastTouch: () => lastTouch, redraw: () => { redraw(); if (World.isOpen) World.invalidate(); }, pictures: () => S.phase === "land" ? World.stats.frames : picture, hud: m => hudEnd(m), sky: () => { hour.w = cyc.w; hour.i = cyc.i; hour.t = cyc.t; return hour; } });
function hudEnd(m) { let y = 0; for (const e of document.querySelectorAll(m === 'play' ? '#hud>*,#ptsTag' : m === 'land' ? '#world button,#world [data-k]' : '#picker')) { const r = e.getBoundingClientRect(); if (r.width && r.top < window.innerHeight * 0.2 && r.bottom < window.innerHeight * 0.4) y = Math.max(y, r.bottom); } return y; }
showPerf();
const hot = window.landmarkHost && window.landmarkHost.hot; if (window.landmarkHost) window.landmarkHost.kit = { dressIn };
const hotSnap = () => (saveGame(), {
  at: Date.now(), plays: Object.assign({}, plays),
  model: 10, masters: Object.assign({}, masters), story: storyNow(), done: [...done], land: landNow(), landAt, sel, lm: LM.id, lvl: S.lvl, ord: S.ord, phase: S.phase, pal: S.pal, cyc: [cyc.i, Math.round(cyc.t * 10) / 10], placed: MG ? [] : S.placed.slice(), miss: S.miss, combo: S.combo,
  maxCombo: S.maxCombo, score: S.score, hints: S.hints, pts: S.pts, earned: S.earned, used: S.used, sMiss: S.sMiss, sHint: S.sHint, elapsed: S.elapsed, muted: S.muted
});
if (hot && hot.snapshot) hot.snapshot(hotSnap);
if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
})();
