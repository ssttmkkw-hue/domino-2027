// New Year Edition levels: chain reactions, New Year songs, and a finale that reveals "2027 新年快乐".
import * as P from '../paths.js';
import { spectacles } from './spectacles.js';
import { machines } from './machines.js';
import { music, assign, playChord } from './music.js';

const PI = Math.PI, TAU = PI * 2, PENTA = [0, 2, 4, 7, 9];
const from = (list, id) => list.find(s => s.id === id);
const terraces = from(spectacles, 'terraces'), waves = from(spectacles, 'waves'), musicbox = from(music, 'musicbox'), longway = from(machines, 'longway');
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// ---------- songs (all traditional or long out of copyright). Notes are [midi, eighth-note steps]; 0 is a rest. ----------
const C = [48, 55], F = [41, 48], Gs = [43, 50], Am = [45, 52];
// "新年好" (the tune of "Oh My Darling, Clementine"), sung twice. 3/4 time with a two-step pickup.
const XNH1 = [[60, 1], [60, 1], [60, 2], [55, 2], [64, 1], [64, 1], [64, 2], [60, 2], [60, 1], [64, 1], [67, 2], [67, 2], [65, 1], [64, 1], [62, 4], [62, 1], [64, 1],
  [65, 2], [65, 2], [64, 1], [62, 1], [64, 2], [60, 2], [60, 1], [64, 1], [62, 2], [55, 2], [59, 1], [62, 1], [60, 4]];
const XNH = { notes: [...XNH1, ...XNH1], chords: [C, C, C, Gs, F, C, Gs, C, C, C, C, Gs, F, C, Gs, C] };
// "Jingle Bells" chorus (J. Pierpont, 1857)
const JB_A = [[64, 2], [64, 2], [64, 4], [64, 2], [64, 2], [64, 4], [64, 2], [67, 2], [60, 3], [62, 1], [64, 8]];
const JB_B = [[65, 2], [65, 2], [65, 3], [65, 1], [65, 2], [64, 2], [64, 2], [64, 1], [64, 1]];
const JB = { notes: [...JB_A, ...JB_B, [64, 2], [62, 2], [62, 2], [64, 2], [62, 4], [67, 4], ...JB_A, ...JB_B, [67, 2], [67, 2], [65, 2], [62, 2], [60, 8]], chords: [C, C, C, C, F, C, Gs, Gs, C, C, C, C, F, C, Gs, C] };
// "Ode to Joy" (Beethoven, 1824)
const OJ_A = [[64, 2], [64, 2], [65, 2], [67, 2], [67, 2], [65, 2], [64, 2], [62, 2], [60, 2], [60, 2], [62, 2], [64, 2], [62, 3], [60, 1], [60, 4]];
const OJ_B = [[62, 2], [62, 2], [64, 2], [60, 2], [62, 2], [64, 1], [65, 1], [64, 2], [60, 2], [62, 2], [64, 1], [65, 1], [64, 2], [62, 2], [60, 2], [62, 2], [55, 4]];
const OJ = { notes: [...OJ_A, ...OJ_B, ...OJ_A], chords: [C, C, Gs, Gs, C, C, Gs, C, Gs, C, Gs, C, Gs, Am, C, Gs, C, C, Gs, Gs, C, C, Gs, C] };
// "Auld Lang Syne" (traditional): the verse, then its second half once more as a coda
const ALS_T = [[67, 3], [64, 1], [64, 2], [60, 2], [62, 3], [60, 1], [62, 2], [64, 2], [60, 3], [57, 1], [57, 2], [55, 2]];
const ALS = {
  notes: [[0, 2], [55, 2], [60, 3], [60, 1], [60, 2], [64, 2], [62, 3], [60, 1], [62, 2], [64, 2], [60, 3], [60, 1], [64, 2], [67, 2], [69, 6], [69, 2], ...ALS_T, [60, 6], [69, 2], ...ALS_T, [60, 8]],
  chords: [C, C, C, Gs, Gs, C, C, F, F, C, C, Gs, Gs, Am, F, C, C, C, C, Gs, Gs, Am, F, C, C],
};
const steps = mel => mel.notes.reduce((s, q) => s + q[1], 0);

// ---------- path shapes ----------
// a five-petalled blossom drawn as one line that winds inward
function blossom(turns, { r0 = 2.4, gap = 2.1, k = 0.11, lobes = 5 } = {}) {
  const pts = [], n = Math.ceil(turns * 150);
  for (let i = 0; i <= n; i++) { const th = (1 - i / n) * turns * TAU, rb = r0 + gap * th / TAU, r = rb * (1 + k * Math.min(1, th / 3) * Math.sin(lobes * th)); pts.push([Math.cos(th) * r, Math.sin(th) * r]); }
  return pts;
}
// a fir tree: rows that widen toward the bottom, joined by half circles
function tree(w1, { n = 13, gap = 1.8, w0 = 1.2 } = {}) {
  const R = gap / 2, pts = [[0, 0]]; let dir = 1, x = 0;
  for (let i = 0; i < n; i++) {
    const zEnd = dir * (w0 + (w1 - w0) * i / (n - 1));
    pts.push([x, zEnd]);
    if (i < n - 1) pts.push(...P.arc(x + R, zEnd, R, PI, PI - dir * PI).slice(1));
    x += gap; dir = -dir;
  }
  return P.xform(pts, { dx: -(n - 1) * gap / 2 });
}
// two spirals in one line: it winds in, turns through the middle and winds out again between its own tracks
function twin(sMax, { rIn = 1.8, a = 0.52 } = {}) {
  const arm = [], n = Math.ceil(sMax * 30), h = rIn / 2;
  for (let i = 0; i <= n; i++) { const s = sMax * i / n, r = rIn + a * s; arm.push([Math.cos(s) * r, Math.sin(s) * r]); }
  return P.concat(arm.map(([x, z]) => [-x, -z]).reverse(), P.arc(-h, 0, h, PI, 0), P.arc(h, 0, h, PI, TAU), arm);
}
// choose the shape parameter so the line holds exactly the song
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
// polyline with rounded right-angle corners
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
// keep only the last `len` units of a path
function tail(pts, len) {
  let acc = 0;
  for (let i = pts.length - 1; i > 0; i--) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (acc + d >= len) { const u = (len - acc) / d; return [[pts[i][0] + (pts[i - 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i - 1][1] - pts[i][1]) * u], ...pts.slice(i)]; }
    acc += d;
  }
  return pts;
}

// A song level: one line of dominoes whose length is the song. Every `per` dominoes is one eighth note.
function song(o) {
  return {
    quiet: 0.35, melody: false, hint: 'tap', key: 60 + (o.tr || 0), ...o,
    build(B, G) {
      const T = G.THREE, n = steps(o.mel) * o.per, pts = o.shape((n - 1) * 0.6);
      const sam = P.resample(pts, 0.6, { fit: true }), [n0, n1] = o.notes || ['#fff', '#fff'], c0 = new T.Color(n0), c1 = new T.Color(n1);
      assign(G, B, sam, o.mel, { per: o.per, bar: o.bar || 4, off: o.off || 0, tr: o.tr || 0, timbre: o.timbre, mute: o.mute, pal: o.pal ? o.pal(G) : t => c0.clone().lerp(c1, (t * 3) % 1) });
      return { bounds: boundsOf(pts) };
    },
    onHit: playChord,
  };
}

// ---------- the 2027 picture ----------
const DIG = {
  2: ['011110', '111111', '110011', '000011', '000110', '001100', '011000', '110000', '111111', '111111'],
  0: ['011110', '111111', '110011', '110011', '110011', '110011', '110011', '110011', '111111', '011110'],
  7: ['111111', '111111', '000011', '000110', '000110', '001100', '001100', '011000', '011000', '011000'],
};
// 11 x 11 characters, after the WenQuanYi bitmap font
const HAN = {
  新: ['00010000011', '11111101100', '01000101000', '00101001000', '11111101111', '00010001010', '11111101010', '00010001010', '01010101010', '10010010010', '00110100010'],
  年: ['00100000000', '00111111111', '01000010000', '10000010000', '00111111110', '00100010000', '00100010000', '11111111111', '00000010000', '00000010000', '00000010000'],
  快: ['00100010000', '00100010000', '00110111110', '10101010010', '10100010010', '10111111111', '00100010000', '00100011000', '00100100100', '00101000010', '00110000001'],
  乐: ['00000001110', '00111110000', '00100000000', '00100010000', '00100010000', '00111111111', '00000010000', '00010010100', '00100010010', '01000010001', '00000110000'],
};
function picture(T, W, H, RA, GAP, rng) {
  const px = [], bg0 = new T.Color('#9c1b31'), bg1 = new T.Color('#5c1142');
  for (let r = 0; r < H; r++) { px.push([]); for (let c = 0; c < W; c++) { const k = bg0.clone().lerp(bg1, r / (H - 1)); k.offsetHSL(0, 0, (rng() - 0.5) * 0.03); px[r].push(k); } }
  const put = (rows, r0, c0, a, b) => rows.forEach((row, j) => [...row].forEach((v, i) => { if (v === '1') px[r0 + j][c0 + i] = new T.Color(a).lerp(new T.Color(b), j / (rows.length - 1)); }));
  [2, 0, 2, 7].forEach((d, i) => put(DIG[d], 1, 1 + i * 7, '#ffe9a8', '#ffbf4a'));
  const rb = RA + GAP + 1;
  put(HAN.新, rb, 2, '#fff6de', '#ffe2a2'); put(HAN.年, rb, 16, '#fff6de', '#ffe2a2');
  put(HAN.快, rb + 13, 2, '#fff6de', '#ffe2a2'); put(HAN.乐, rb + 13, 16, '#fff6de', '#ffe2a2');
  return px;
}

export const LEVELS = [
  {
    ...terraces, id: 'wood', name: 'Wooden Symphony', zh: '木质交响', env: 'workshop', style: 'wood', step0: '#f0d9b0', step1: '#c79a66',
    melody: false, key: 60, cam: { pitch: 0.74, follow: 13, followPitch: 0.6, radial: [0, 0], y: 1.2, zoom: 0.9 }, hint: 'tap',
    build(B, G, rng) {
      const res = terraces.build.call(this, B, G, rng);
      // a marimba line that steps down the mountain with the chain
      let k = 0;
      for (const e of G.ents) if (e.kind === G.K.DOMINO && e.y0 > 0.6 && e.order % 3 === 0) {
        const d = Math.max(0, 13 - Math.floor(k / 5) + [0, 2, 1, 3][k % 4]); k++;
        e.note = 41 + 12 * Math.floor(d / 5) + PENTA[d % 5]; e.timbre = 'marimba'; e.soft = true;
      }
      return res;
    },
  },
  song({
    id: 'xinnian', name: 'Happy New Year Song', zh: '新年好', env: 'lunar', style: 'ceramic', mel: XNH, per: 3, bar: 6, off: 2, tr: 2, timbre: 'kalimba',
    mute: '#d63c3a', notes: ['#ffd76a', '#fff0c2'], shape: len => fitLen(blossom, len, 2, 6),
    cam: { pitch: 0.8, follow: 14, followPitch: 0.68, radial: [0, 0] },
  }),
  {
    ...waves, id: 'rainbow', name: 'Rainbow Cascade', zh: '彩虹瀑布', melody: false, key: 60, quiet: 0.7,
    cam: { pitch: 0.78, yaw: PI, follow: 20, spin: 0 }, hint: 'tap',
    build(B, G, rng) {
      const res = waves.build.call(this, B, G, rng);
      // each lane plucks its own pitch as the ripple passes: a rising harp figure
      for (const e of G.ents) {
        if (e.kind !== G.K.DOMINO || Math.abs(e.h) > 0.06 || e.s !== 1 || e.x0 < 6) continue;
        const lane = Math.round(e.z0 / 1.55 + 3.5), g = Math.round(e.x0 / 0.5);
        if ((g + lane * 2) % 16 !== 0) continue;
        const d = lane + Math.floor((e.x0 - 6) / 10);
        e.note = 48 + 12 * Math.floor(d / 5) + PENTA[d % 5]; e.timbre = 'kalimba'; e.soft = true;
      }
      return res;
    },
  },
  { ...musicbox, id: 'crystal', name: 'Crystal Melody', zh: '水晶旋律', mute: '#5c6cae', cam: { pitch: 0.8, follow: 14, followPitch: 0.7, radial: [0, 0] }, hint: 'tap' },
  song({
    id: 'jingle', name: 'Jingle Bells', zh: '铃儿响叮当', env: 'winter', style: 'ceramic', mel: JB, per: 2, bar: 8, tr: 5, timbre: 'bell',
    mute: '#2f9460', pal: G => t => G.styles.candy.pal(t * 5), shape: len => fitLen(tree, len, 3, 16),
    cam: { pitch: 0.92, yaw: 0, follow: 21, followPitch: 0.74, axis: true, spin: 0 },
  }),
  { ...longway, id: 'machine', name: 'Mechanical Wonderland', zh: '机械奇境', key: 62, hint: 'tap', cam: { ...longway.cam, zoom: 0.86 } },
  song({
    id: 'joy', name: 'Ode to Joy', zh: '欢乐颂', env: 'garden', style: 'ceramic', mel: OJ, per: 3, bar: 4, tr: 2, timbre: 'piano',
    mute: '#f3efe6', notes: ['#2f66c9', '#7fb6ee'], shape: len => fitLen(twin, len, 6, 30),
    cam: { pitch: 0.8, follow: 14, followPitch: 0.68, radial: [0, 0] },
  }),
  {
    id: 'hello', name: 'Hello 2027', zh: '你好 2027', env: 'eve', style: 'ceramic', quiet: 0.45, melody: false, key: 65, last: true,
    cam: { pitch: 0.82, radial: [0, 0], follow: 16, followPitch: 0.68, spin: 0, finish: 'top' }, hint: 'tap', doneDelay: 2.2,
    build(B, G, rng) {
      const T = G.THREE, W = 29, RA = 12, GAP = 4, RB = 26, H = RA + GAP + RB, dz = 0.56, dx = 0.5, x0 = -H * dx / 2, z0 = (W - 1) * dz / 2, tr = 5;
      // two fields of ivory dominoes; their hidden backs hold "2027" and "新年快乐"
      const px = picture(T, W, H, RA, GAP, rng);
      for (let col = 0; col < W; col++) for (let row = 0; row < H; row++) {
        if (row >= RA && row < RA + GAP) continue;
        B.domino(x0 + row * dx, z0 - col * dz, 0, { color: '#f1ebdf', color2: px[row][col] }).field = row < RA ? 1 : 2;
      }
      // a diagonal row feeds every lane of a field; the top one starts on the left, the lower one on the right
      const fxA = x0 - 0.52, fxB = x0 + (RA + GAP) * dx - 0.52, gold = '#ffcf6b';
      const run = d => 48 + tr + 12 * Math.floor(d / 5) + PENTA[d % 5];
      for (let k = 0; k < W; k++) {
        const a = B.domino(fxA, z0 - k * dz, -PI / 4, { color: gold }), b = B.domino(fxB, -z0 + k * dz, PI / 4, { color: gold });
        a.feedA = k; b.feedB = k;
        if (k % 3 === 0) { a.note = run(k / 3); b.note = run(k / 3 + 2); a.timbre = b.timbre = 'bell'; }
      }
      // The ribbon plays Auld Lang Syne around both fields. Near the end of the verse it forks: one arm tips the first
      // picture, the other carries the coda around the bottom and tips the second.
      const q = 0.354, r = 1.3, ang = 0.66, ca = Math.cos(ang), sa = Math.sin(ang), kb = 4, sb = 0.55;
      const EA = [fxA - q, z0 + q], EB = [fxB - q, -z0 - q], Fk = [EA[0] - ca * (0.5 + (kb - 1) * sb), EA[1] + sa * (0.5 + (kb - 1) * sb)];
      for (let i = 0; i < kb; i++) B.domino(Fk[0] + ca * (0.5 + i * sb), Fk[1] - sa * (0.5 + i * sb), i === kb - 1 ? -PI / 4 : -ang, { color: gold });
      const M0 = [Fk[0] + ca * 0.5, Fk[1] + sa * 0.5], M1 = [M0[0] + ca * 0.8, M0[1] + sa * 0.8], Rm = 2, Cm = [M1[0] + Rm * sa, M1[1] - Rm * ca];
      const zM = Cm[1] + Rm, CB = [EB[0] + 0.707 * r, EB[1] - 0.707 * r], zR = CB[1] - r, xBot = x0 + H * dx + 1.9;
      const post = P.concat([M0, M1], P.arc(Cm[0], Cm[1], Rm, ang + PI / 2, PI / 2), rounded([[Cm[0], zM], [xBot, zM], [xBot, zR], [CB[0], zR]], 1.5), P.arc(CB[0], CB[1], r, -PI / 2, -1.25 * PI));
      const zLo = zM + 1.3, xBo = xBot + 1.25, zRo = zR - 1.25, xTi = Fk[0] - 2.4, xTo = xTi - 1.25;
      const pre = rounded([[xTo, zRo + 2], [xTo, zLo], [xBo, zLo], [xBo, zRo], [xTi, zRo], [xTi, Fk[1]], Fk], 1.5);
      const n = steps(ALS) * 3, samPost = P.resample(post, 0.6, { fit: true }), nPre = n - samPost.length;
      const samPre = P.resample(tail(pre, (nPre - 1) * 0.6), 0.6, { fit: true });
      const goldC = new T.Color('#ffd27a'), amber = new T.Color('#ff9a4a');
      const ents = assign(G, B, [...samPre.slice(-nPre), ...samPost], ALS, { per: 3, tr, timbre: 'bell', mute: '#c2304a', pal: t => goldC.clone().lerp(amber, t) });
      ents[Math.max(0, samPre.length - 26)].cue = true;
      this.fin = false;
      this.tight = { x0: fxA - 0.9, x1: x0 + H * dx + 1.3, z0: -z0 - 0.9, z1: z0 + 0.9, ymax: 1 };
      this.field = { cx: (this.tight.x0 + this.tight.x1) / 2, cz: 0, hx: H * dx / 2, hz: W * dz / 2 };
      return { bounds: { cx: (xTo + xBo) / 2, cz: (zRo + zLo) / 2, r: 21, x0: xTo - 0.8, x1: xBo + 0.8, z0: zRo - 0.8, z1: zLo + 0.8, ymax: 1.3 } };
    },
    onHit(e, G) {
      playChord(e, G);
      if (e.cue) {
        // rise to look straight down on the fields, upright, a moment before the first picture starts
        const cam = G.cam, f = this.field, port = G.vw < G.vh * 0.8, short = G.vh < 560;
        cam.cfg.follow = false; cam.cfg.runPitch = cam.cfg.topPitch = 1.46; cam.cfg.vfrac = short ? 0.84 : port ? 0.59 : 0.6; G.liftGoal = short ? 0.02 : port ? 0.035 : 0.1;
        cam.over.box = this.tight; cam.over.t.set(f.cx, 0, f.cz); cam.gyaw = cam.yaw + wrap(-cam.yaw);
      }
      if (e.feedA === 0) G.mark('reveal');
      if (e.feedB === 0) { G.slowFx = 0.62; G.mark('reveal2'); }
    },
    onFall(e, G) { if (!this.fin && e.field === 2 && G.fallen >= G.total - 8) this.celebrate(G); },
    onDone(G) { if (!this.fin) this.celebrate(G); },
    celebrate(G) {
      this.fin = true; G.slowFx = 1; G.mark('celebrate');
      const f = this.field, R = Math.random, key = 65;
      const cols = ['#ffd27a', '#ff8fa3', '#fff3d0', '#ffb347', '#ff6b81'];
      for (let i = 0; i < 9; i++) G.after(0.25 + i * 0.46, () => G.fx.firework(f.cx + (R() - 0.5) * f.hx * 1.9, 4.5 + R() * 4, f.cz + (R() - 0.5) * f.hz * 1.9, [0.11, 0.97, 0.06, 0.13, 0.94][i % 5]));
      for (let i = 0; i < 80; i++) G.after(R() * 3.6, () => G.fx.emit(f.cx + (R() - 0.5) * f.hx * 2.4, 8 + R() * 3, f.cz + (R() - 0.5) * f.hz * 2.4, (R() - 0.5) * 1.2, -0.6, (R() - 0.5) * 1.2, cols[(R() * cols.length) | 0], 0.13, 4.2, 1.1, 0.5));
      [0, 4, 7, 12, 16, 19, 24].forEach((s, i) => G.after(0.12 + i * 0.13, () => G.audio.note(key + s, 'bell', 0.42 - i * 0.03)));
      [-24, -17, -12].forEach(s => G.audio.note(key + s, 'piano', 0.4));
      G.after(4.4, () => {});
      G.emit('greet');
    },
  },
];
