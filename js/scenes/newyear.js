// New Year music levels: original pentatonic tunes, lantern / firecracker / dragon / gong layouts.
import * as P from '../paths.js';
import { assign, playChord } from './music.js';

const PI = Math.PI, TAU = PI * 2;
const C = [48, 55], F = [41, 48], Gs = [43, 50], Am = [45, 52];
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const steps = mel => mel.notes.reduce((s, q) => s + q[1], 0);

// Original festive tunes in the pentatonic "greeting song" style. Notes are [midi, eighth-note steps].
const GX_A = [[67, 2], [69, 2], [72, 2], [69, 2], [67, 2], [64, 2], [67, 4]];
const GX_B = [[69, 2], [72, 2], [74, 2], [72, 2], [69, 2], [67, 2], [69, 4]];
const GX_C = [[72, 2], [74, 2], [76, 2], [74, 2], [72, 2], [69, 2], [67, 4]];
const GX_D = [[64, 2], [67, 2], [69, 2], [67, 2], [64, 2], [62, 2], [60, 4]];
const GONGXI = { notes: [...GX_A, ...GX_B, ...GX_C, ...GX_D, ...GX_A, ...GX_B, [64, 2], [67, 2], [69, 2], [67, 2], [64, 2], [62, 2], [60, 8]], chords: [C, C, F, C, Gs, C, F, Gs, C, C, F, C, Gs, C, C] };

const BN_A = [[60, 2], [64, 2], [67, 2], [64, 2], [69, 2], [67, 2], [64, 4]];
const BN_B = [[62, 2], [64, 2], [67, 2], [69, 2], [67, 2], [64, 2], [62, 4]];
const BN_C = [[67, 2], [69, 2], [72, 2], [69, 2], [67, 2], [64, 2], [67, 4]];
const BAINIAN = { notes: [...BN_A, ...BN_B, ...BN_C, ...BN_A, [64, 2], [67, 2], [69, 2], [72, 2], [69, 2], [67, 2], [64, 4], [62, 2], [64, 2], [62, 2], [60, 2], [62, 2], [64, 2], [60, 8]], chords: [C, C, Gs, C, F, C, C, Gs, F, Gs, C, C, C] };

const CR_A = [[72, 1], [72, 1], [74, 1], [72, 1], [69, 2], [67, 2]];
const CR_B = [[67, 1], [69, 1], [72, 1], [69, 1], [67, 2], [64, 2]];
const CR_C = [[64, 1], [67, 1], [69, 1], [72, 1], [74, 2], [72, 2]];
const CRACK = { notes: [...CR_A, ...CR_B, ...CR_C, ...CR_A, ...CR_B, [67, 1], [69, 1], [67, 1], [64, 1], [62, 2], [60, 2], [64, 2], [62, 2], [60, 4]], chords: [C, C, Gs, C, F, C, Gs, C, F, Gs, C] };

const DR_A = [[64, 2], [67, 2], [69, 3], [67, 1], [64, 2], [62, 2], [60, 4]];
const DR_B = [[67, 2], [69, 2], [72, 3], [69, 1], [67, 2], [64, 2], [67, 4]];
const DR_C = [[69, 2], [72, 2], [74, 2], [72, 2], [69, 2], [67, 2], [64, 4]];
const DRAGON = { notes: [...DR_A, ...DR_B, ...DR_C, ...DR_A, ...DR_B, [72, 2], [69, 2], [67, 2], [64, 2], [62, 2], [64, 2], [60, 8]], chords: [C, Gs, C, F, C, Gs, C, F, Gs, C, Gs, C, C] };

const LG_A = [[60, 1], [60, 1], [67, 2], [64, 1], [64, 1], [67, 2]];
const LG_B = [[69, 1], [67, 1], [64, 1], [62, 1], [60, 2], [67, 2]];
const LG_C = [[72, 1], [72, 1], [69, 2], [67, 1], [67, 1], [64, 2]];
const LUOGU = { notes: [...LG_A, ...LG_B, ...LG_C, ...LG_A, ...LG_B, [67, 1], [69, 1], [72, 2], [69, 1], [67, 1], [64, 2], [62, 2], [60, 2], [60, 4]], chords: [C, C, Gs, C, F, C, Gs, C, F, Gs, C] };

const CH_A = [[76, 2], [74, 2], [72, 2], [69, 2], [72, 4], [67, 4]];
const CH_B = [[69, 2], [72, 2], [74, 2], [76, 2], [74, 4], [72, 4]];
const CHIME = { notes: [...CH_A, ...CH_B, ...CH_A, [74, 2], [72, 2], [69, 2], [67, 2], [64, 2], [67, 2], [72, 8]], chords: [C, F, C, Gs, Am, F, C, Gs, C] };

function fitLen(make, len, lo, hi) {
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (P.length(make(mid)) < len) lo = mid; else hi = mid; }
  return make((lo + hi) / 2);
}
function boundsOf(pts, pad = 1.2) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  x0 -= pad; x1 += pad; z0 -= pad; z1 += pad;
  return { cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, r: Math.hypot(x1 - x0, z1 - z0) / 2, x0, x1, z0, z1, ymax: 1.3 };
}
function rounded(v, rc) {
  const out = [v[0]];
  for (let i = 1; i < v.length - 1; i++) {
    const p = v[i], a = v[i - 1], b = v[i + 1], la = Math.hypot(p[0] - a[0], p[1] - a[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const ax = (p[0] - a[0]) / la, az = (p[1] - a[1]) / la, bx = (b[0] - p[0]) / lb, bz = (b[1] - p[1]) / lb;
    const cx = p[0] - ax * rc + bx * rc, cz = p[1] - az * rc + bz * rc;
    const a0 = Math.atan2(-bz, -bx), d = wrap(Math.atan2(az, ax) - a0);
    for (let k = 0; k <= 12; k++) { const t = a0 + d * k / 12; out.push([cx + Math.cos(t) * rc, cz + Math.sin(t) * rc]); }
  }
  out.push(v[v.length - 1]);
  return out;
}
function tail(pts, len) {
  let acc = 0;
  for (let i = pts.length - 1; i > 0; i--) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (acc + d >= len) { const u = (len - acc) / d; return [[pts[i][0] + (pts[i - 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i - 1][1] - pts[i][1]) * u], ...pts.slice(i)]; }
    acc += d;
  }
  return pts;
}
function meander(a, { p = 1.8, ratio = 0.66, rc = 1 } = {}) {
  let x0 = -a, x1 = a, z0 = -a * ratio, z1 = a * ratio; const m = 2 * rc + 0.4, v = [[x0, z1], [x0, z0], [x1, z0], [x1, z1]];
  for (;;) {
    x0 += p; if (x1 - x0 < m) break; v.push([x0, z1]);
    z0 += p; if (z1 - z0 < m) break; v.push([x0, z0]);
    x1 -= p; if (x1 - x0 < m) break; v.push([x1, z0]);
    z1 -= p; if (z1 - z0 < m) break; v.push([x1, z1]);
  }
  return rounded(v, rc);
}

// Nested lantern: a hanging tassel, then rounded rectangles taller than wide, winding inward.
function lanternNest(a, { p = 1.72, ratio = 1.28, rc = 1.05 } = {}) {
  const body = meander(a, { p, ratio, rc });
  const [x, z] = body[0], tass = [];
  for (let i = 7; i >= 1; i--) tass.push([x, z + 0.42 * i]);
  return P.concat(tass, body);
}
// Hanging firecracker string: a tall sine wave that reads as a fuse on a portrait screen.
function crackerString(s) {
  const L = 16 * s, amp = 1.85, pts = [], n = 240;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    pts.push([-L / 2 + L * u, Math.sin(u * PI * 9) * amp]);
  }
  return pts;
}
// Dragon dance: a long S-curve. The head is a wide hook, not a tight loop.
function dragonPath(s) {
  const L = 18 * s, amp = 3.4 * s, pts = [], n = 240;
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = -L / 2 + L * u, z = Math.sin(u * PI * 5.2) * amp * (0.55 + 0.45 * Math.sin(u * PI));
    pts.push([x, z]);
  }
  const last = pts[pts.length - 1], prev = pts[pts.length - 2];
  const h = Math.atan2(last[1] - prev[1], last[0] - prev[0]), r = 3.4 * s;
  const cx = last[0] + Math.cos(h + PI / 2) * r, cz = last[1] + Math.sin(h + PI / 2) * r;
  const hook = P.arc(cx, cz, r, h - PI / 2, h - PI / 2 + 1.15), end = hook[hook.length - 1], pre = hook[hook.length - 2];
  const hh = Math.atan2(end[1] - pre[1], end[0] - pre[0]);
  return P.concat(pts, hook, [[end[0] + Math.cos(hh) * 3.2, end[1] + Math.sin(hh) * 3.2]]);
}
// Concentric rings: stay on each circle, then ease inward so headings never snap.
function gongRings(turns, { rMax = 11.2, gap = 1.9 } = {}) {
  const pts = [], n = Math.ceil(turns * 140);
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = -PI / 2 + u * turns * TAU, ring = Math.min(turns - 1e-6, u * turns), k0 = ring - Math.floor(ring);
    const r0 = rMax - Math.floor(ring) * gap, r1 = r0 - gap, k = k0 < 0.8 ? 0 : (k0 - 0.8) / 0.2, e = k * k * (3 - 2 * k);
    const r = Math.max(2.8, r0 + (r1 - r0) * e);
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return pts;
}
function chimeSpiral(turns) { return P.spiral(0, 0, 2.1, 2.1 + turns * 1.85, turns, -PI / 2, 1); }
function fuMeander(a) { return meander(a, { p: 1.78, ratio: 1.18, rc: 0.95 }); }

function lanternMesh(B, x, z, s = 1, lit = 0.55) {
  const g = B.group(
    B.mesh('cyl', 0.07 * s, 1.15 * s, 0.07 * s, '#6b2a1c', { p: [0, 1.85 * s, 0] }),
    B.mesh('cyl', 0.42 * s, 0.12 * s, 0.42 * s, '#ffcf6b', { p: [0, 1.28 * s, 0], metal: 0.45, rough: 0.35 }),
    B.mesh('cyl', 0.58 * s, 0.92 * s, 0.58 * s, '#d8334a', { p: [0, 0.78 * s, 0], extra: { emissive: '#ff6a3a', emissiveIntensity: lit } }),
    B.mesh('cyl', 0.42 * s, 0.12 * s, 0.42 * s, '#ffcf6b', { p: [0, 0.28 * s, 0], metal: 0.45, rough: 0.35 }),
    B.mesh('cyl', 0.035 * s, 0.55 * s, 0.035 * s, '#ffcf6b', { p: [0, 0.02 * s, 0] }),
  );
  g.position.set(x, 0, z); B.deco(g);
  g.userData.lamp = g.children[2];
  return g;
}
function couplet(B, x, z, ry = 0) {
  const g = B.group(
    B.mesh('box', 0.72, 2.6, 0.08, '#c2304a', { p: [0, 1.4, 0] }),
    B.mesh('box', 0.78, 0.1, 0.1, '#ffcf6b', { p: [0, 2.72, 0], metal: 0.4, rough: 0.4 }),
    B.mesh('box', 0.78, 0.1, 0.1, '#ffcf6b', { p: [0, 0.12, 0], metal: 0.4, rough: 0.4 }),
  );
  g.position.set(x, 0, z); g.rotation.y = ry; B.deco(g); return g;
}
function fuPlaque(B, x, z, ry = 0) {
  const g = B.group(
    B.mesh('box', 1.15, 1.15, 0.08, '#c2304a', { p: [0, 1.15, 0], rot: [0, 0, PI / 4] }),
    B.mesh('box', 0.42, 0.42, 0.1, '#ffcf6b', { p: [0, 1.15, 0.02], rot: [0, 0, PI / 4], metal: 0.35, rough: 0.4 }),
  );
  g.position.set(x, 0, z); g.rotation.y = ry; B.deco(g); return g;
}
function dressCourt(B, bounds, lamps) {
  const { cx, cz, r } = bounds, n = 6;
  for (let i = 0; i < n; i++) {
    const a = -PI / 2 + i / n * TAU, rr = r + 2.4;
    lamps.push(lanternMesh(B, cx + Math.cos(a) * rr, cz + Math.sin(a) * rr, 0.92 + (i % 2) * 0.12, 0.35));
  }
  couplet(B, cx - r - 1.6, cz + r * 0.15, 0.4);
  couplet(B, cx + r + 1.6, cz + r * 0.15, -0.4);
  fuPlaque(B, cx, cz + r + 2.1, PI);
}

function lightLamps(lamps, v) {
  for (const g of lamps) if (g.userData.lamp) g.userData.lamp.material.emissiveIntensity = v;
}

function celebrateNY(lv, G) {
  if (lv.fin) return;
  lv.fin = true; G.mark('celebrate');
  lightLamps(lv.lamps || [], 1.7);
  const b = G.bounds, R = Math.random, key = lv.key || 62;
  const cols = ['#ffd27a', '#ff8fa3', '#fff3d0', '#ffb347', '#ff6b81'];
  for (let i = 0; i < 8; i++) G.after(0.18 + i * 0.36, () => G.fx.firework(b.cx + (R() - 0.5) * b.r * 1.5, 4.4 + R() * 3.6, b.cz + (R() - 0.5) * b.r * 1.5, [0.02, 0.08, 0.12, 0.0, 0.95][i % 5]));
  for (let i = 0; i < 50; i++) G.after(R() * 2.8, () => G.fx.emit(b.cx + (R() - 0.5) * b.r * 1.8, 7 + R() * 3, b.cz + (R() - 0.5) * b.r * 1.8, (R() - 0.5) * 1.1, -0.55, (R() - 0.5) * 1.1, cols[(R() * cols.length) | 0], 0.12, 3.6, 1.1, 0.5));
  G.audio.one('gong', 0.42, 0.72, b.cx, 1, b.cz);
  [0, 4, 7, 12, 16, 19].forEach((s, i) => G.after(0.1 + i * 0.12, () => G.audio.note(key + s, 'bell', 0.38 - i * 0.03)));
  G.emit('greet');
}

function songNY(o) {
  const lv = {
    quiet: 0.35, melody: false, hint: 'tap', key: 60 + (o.tr || 0), doneDelay: 2.6,
    greet: ['Happy New Year 2027', '新年快乐 · 2027'], ...o,
    build(B, G) {
      const T = G.THREE, n = steps(o.mel) * o.per, L = (n - 1) * 0.6; let pts = o.shape(L + (o.slack || 0));
      if (P.length(pts) > L + 0.2) pts = tail(pts, L);
      const sam = P.resample(pts, 0.6, { fit: true }), [n0, n1] = o.notes || ['#ffd76a', '#fff0c2'], c0 = new T.Color(n0), c1 = new T.Color(n1);
      const ents = assign(G, B, sam, o.mel, { per: o.per, bar: o.bar || 8, off: o.off || 0, tr: o.tr || 0, timbre: o.timbre, mute: o.mute, pal: o.pal ? o.pal(G) : t => c0.clone().lerp(c1, (t * 3) % 1) });
      lv.fin = false; lv.lamps = []; lv.sam = sam; lv.ents = ents;
      const bounds = boundsOf(pts, o.pad || 1.4);
      dressCourt(B, bounds, lv.lamps);
      if (o.dress) o.dress(B, G, sam, pts, lv);
      if (o.after) o.after(B, G, sam, lv);
      return { bounds };
    },
    onHit(e, G) {
      playChord(e, G);
      if (e.chord) G.audio.one('gong', 0.16, 1.15, e.x, e.y, e.z);
      if (o.hit) o.hit(e, G, lv);
    },
    onDone(G) { celebrateNY(lv, G); if (o.done) o.done(G, lv); },
  };
  return lv;
}

function pearlFinish(B, G, sam, lv, { tint = '#ffcf6b' } = {}) {
  const last = sam[sam.length - 1], h = last.h, c = Math.cos(h), s = Math.sin(h);
  for (let i = 1; i <= 6; i++) B.domino(last.x + c * i * 0.58, last.z + s * i * 0.58, h, { color: i % 2 ? '#d8334a' : '#ffcf6b' });
  const tipX = last.x + c * 6 * 0.58, tipZ = last.z + s * 6 * 0.58;
  const ball = B.ball(tipX + c * 0.95, 0.37, tipZ + s * 0.95, 0.35, { color: tint, density: 2.3, linDamp: 0.28, track: true });
  lv.pearl = ball;
  for (let i = 0; i < 7; i++) {
    const e = B.domino(tipX + c * (2.3 + i * 0.58), tipZ + s * (2.3 + i * 0.58), h, { color: i % 2 ? '#ffcf6b' : '#d8334a' });
    if (i === 6) { e.gong = true; e.note = (lv.key || 62) + 12; e.timbre = 'bell'; }
  }
}

export const NEWYEAR_META = [
  { id: 'gongxi', notes: GONGXI.notes, chords: GONGXI.chords },
  { id: 'bainian', notes: BAINIAN.notes, chords: BAINIAN.chords },
  { id: 'cracker', notes: CRACK.notes, chords: CRACK.chords },
  { id: 'dragon', notes: DRAGON.notes, chords: DRAGON.chords },
  { id: 'luogu', notes: LUOGU.notes, chords: LUOGU.chords },
  { id: 'chimes', notes: CHIME.notes, chords: CHIME.chords },
];

export const newyear = [
  songNY({
    id: 'gongxi', name: 'Lantern Congratulations', zh: '灯笼·恭喜', env: 'lunar', style: 'ceramic',
    mel: GONGXI, per: 3, bar: 8, tr: 0, timbre: 'kalimba', mute: '#c2304a', notes: ['#ffd76a', '#fff0c2'],
    blurb: 'A lantern-shaped nest of red and gold dominoes.',
    slack: 4, shape: len => fitLen(lanternNest, len, 4.5, 16),
    cam: { pitch: 0.88, follow: 13, followPitch: 0.7, radial: [0, 0], zoom: 0.9 },
    hit(e, G) { if (e.note != null) G.audio.note(e.note + 12, 'chime', 0.12, e.x, e.y, e.z); },
  }),
  songNY({
    id: 'bainian', name: 'New Year Visit', zh: '拜年调', env: 'lunar', style: 'ceramic',
    mel: BAINIAN, per: 3, bar: 8, tr: 2, timbre: 'bell', mute: '#a01b2e', notes: ['#ffe9a8', '#ffbf4a'],
    slack: 5, shape: len => fitLen(fuMeander, len, 5, 16),
    cam: { pitch: 0.84, follow: 14, followPitch: 0.7, radial: [0, 0] },
    dress(B, G, sam, pts, lv) { fuPlaque(B, 0, 0, 0); lv.lamps.push(lanternMesh(B, 0, -1.6, 1.15, 0.5)); },
    hit(e, G) { if (e.chord) G.audio.one('fengling', 0.22, 1.05, e.x, e.y, e.z); },
  }),
  songNY({
    id: 'cracker', name: 'Firecracker Chain', zh: '鞭炮串', env: 'eve', style: 'ceramic',
    mel: CRACK, per: 3, bar: 8, tr: 0, timbre: 'marimba', mute: '#8f1a3a', notes: ['#ff6b4a', '#ffd27a'],
    slack: 3, shape: len => fitLen(crackerString, len, 0.8, 8),
    cam: { pitch: 0.9, yaw: 0, follow: 18, followPitch: 0.72, axis: true, spin: 0 },
    dress(B, G, sam) {
      sam.forEach((p, i) => {
        if (i % 5 !== 2) return;
        const nx = Math.cos(p.h + PI / 2), nz = Math.sin(p.h + PI / 2), side = (i % 10 < 5 ? 1 : -1) * 0.72;
        B.deco(B.mesh('cyl', 0.11, 0.52, 0.11, i % 10 < 5 ? '#d8334a' : '#ffcf6b', { p: [p.x + nx * side, 0.28, p.z + nz * side] }));
      });
    },
    hit(e, G) {
      if (e.note == null) return;
      G.audio.one('cracker', 0.38, 0.9 + Math.random() * 0.35, e.x, e.y, e.z);
      G.fx.burst(e.x, 0.35, e.z, { n: 8, colors: ['#ffd27a', '#ff6b4a', '#fff3d0'], speed: 2.4, up: 2.2, size: 0.1, life: 0.55, grav: 3 });
    },
  }),
  songNY({
    id: 'dragon', name: 'Dragon Dance', zh: '舞龙', env: 'lunar', style: 'ceramic',
    mel: DRAGON, per: 3, bar: 8, tr: 0, timbre: 'pluck', mute: '#c2304a', notes: ['#ffcf6b', '#ff8a4a'],
    slack: 6, shape: len => fitLen(dragonPath, len, 0.7, 8),
    cam: { pitch: 0.78, yaw: 0, follow: 16, followPitch: 0.64, axis: true, spin: 0 },
    dress(B, G, sam) {
      sam.forEach((p, i) => {
        if (i % 8 !== 0) return;
        const s = 0.28 + (i % 24 === 0 ? 0.1 : 0);
        B.deco(B.mesh('ball', s, s * 0.85, s, i % 16 === 0 ? '#ffcf6b' : '#d8334a', { p: [p.x, 0.22, p.z], extra: { emissive: '#ff8a3a', emissiveIntensity: 0.25 } }));
      });
    },
    after(B, G, sam, lv) { pearlFinish(B, G, sam, lv, { tint: '#ffe27a' }); },
    hit(e, G) { if (e.gong) { G.audio.one('gong', 0.5, 0.8, e.x, e.y, e.z); G.fx.firework(e.x, 4.2, e.z, 0.08); } },
    doneDelay: 3.4,
  }),
  songNY({
    id: 'luogu', name: 'Drums and Gongs', zh: '锣鼓喧天', env: 'eve', style: 'metal',
    mel: LUOGU, per: 3, bar: 8, tr: 0, timbre: 'marimba', mute: '#5c4030', notes: ['#f0cf7a', '#e39b6b'],
    slack: 3, shape: len => fitLen(t => gongRings(t, { rMax: 6.2, gap: 1.55 }), len, 1.4, 5.5),
    cam: { pitch: 0.92, follow: 13, followPitch: 0.72, radial: [0, 0], zoom: 0.92 },
    dress(B, G, sam, pts, lv) {
      B.deco(B.mesh('cyl', 1.15, 0.12, 1.15, '#c9a36a', { p: [0, 0.08, 0], metal: 0.7, rough: 0.3 }));
      B.deco(B.mesh('cyl', 0.95, 0.08, 0.95, '#ffcf6b', { p: [0, 0.16, 0], metal: 0.85, rough: 0.22, extra: { emissive: '#ffb347', emissiveIntensity: 0.35 } }));
    },
    hit(e, G) {
      if (e.chord) G.audio.one('gong', 0.28, 0.85, e.x, e.y, e.z);
    },
  }),
  songNY({
    id: 'chimes', name: 'Spring Wind Chimes', zh: '风铃迎春', env: 'lunar', style: 'crystal',
    mel: CHIME, per: 4, bar: 8, tr: 0, timbre: 'chime', mute: '#c2304a', notes: ['#ffe9a8', '#fff6de'], quiet: 0.28,
    slack: 4, shape: len => fitLen(chimeSpiral, len, 2.2, 8),
    cam: { pitch: 0.8, follow: 14, followPitch: 0.7, radial: [0, 0] },
    dress(B, G, sam) {
      sam.forEach((p, i) => {
        if (i % 10 !== 0) return;
        const h = 1.6 + (i % 30) * 0.02;
        B.deco(B.mesh('cyl', 0.025, h, 0.025, '#ffcf6b', { p: [p.x, h / 2 + 0.9, p.z], metal: 0.6, rough: 0.3 }));
        B.deco(B.mesh('cyl', 0.09, 0.28, 0.09, '#fff6de', { p: [p.x, 0.85, p.z], metal: 0.75, rough: 0.2, extra: { emissive: '#ffe9a8', emissiveIntensity: 0.4 } }));
      });
    },
    hit(e, G) { if (e.note != null) G.audio.one('fengling', 0.2, 0.95 + (e.note % 5) * 0.04, e.x, e.y, e.z); },
  }),
];
