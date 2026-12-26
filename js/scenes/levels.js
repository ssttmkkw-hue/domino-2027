// New Year Edition levels: chain reactions, New Year songs, and a finale that reveals "2027 新年快乐".
import * as P from '../paths.js';
import { spectacles } from './spectacles.js';
import { machines, relays } from './machines.js';
import { music, assign, playChord } from './music.js';
import { pictures, postcard, rainbowKeys, tiles } from './pictures.js';
import { lab } from './lab.js';
import { impossible } from './impossible.js';
import { wonders } from './wonders.js';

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
const OJ = { notes: [...OJ_A.slice(0, 12), [64, 3], [62, 1], [62, 4], ...OJ_A, ...OJ_B, ...OJ_A], chords: [C, C, Gs, Gs, C, C, C, Gs, C, C, Gs, Gs, C, C, Gs, C, Gs, C, Gs, C, Gs, Am, C, Gs, C, C, Gs, Gs, C, C, Gs, C] };
// "Auld Lang Syne" (traditional): the verse, then its second half once more as a coda
const ALS_T = [[67, 3], [64, 1], [64, 2], [60, 2], [62, 3], [60, 1], [62, 2], [64, 2], [60, 3], [57, 1], [57, 2], [55, 2]];
const ALS = {
  notes: [[0, 2], [55, 2], [60, 3], [60, 1], [60, 2], [64, 2], [62, 3], [60, 1], [62, 2], [64, 2], [60, 3], [60, 1], [64, 2], [67, 2], [69, 6], [69, 2], ...ALS_T, [60, 6], [69, 2], ...ALS_T, [60, 8]],
  chords: [C, C, C, Gs, Gs, C, C, F, F, C, C, Gs, Gs, Am, F, C, C, C, C, Gs, Gs, Am, F, C, C],
};
// "茉莉花" (Jasmine Flower, Jiangsu folk song)
const MLH = {
  notes: [[64, 2], [64, 1], [67, 1], [69, 1], [72, 1], [72, 1], [69, 1], [67, 2], [67, 1], [69, 1], [67, 4],
    [67, 2], [67, 2], [67, 2], [64, 1], [67, 1], [69, 2], [69, 2], [67, 4],
    [64, 2], [62, 1], [64, 1], [67, 2], [64, 1], [62, 1], [60, 2], [60, 1], [62, 1], [60, 4],
    [64, 1], [62, 1], [60, 1], [64, 1], [62, 3], [64, 1], [67, 2], [69, 1], [72, 1], [67, 4],
    [62, 2], [64, 1], [67, 1], [62, 1], [64, 1], [60, 1], [57, 1], [55, 4], [57, 2], [60, 2],
    [62, 3], [64, 1], [60, 1], [62, 1], [60, 1], [57, 1], [55, 8]],
  chords: [C, C, C, F, C, C, Gs, C, Gs, Gs, Gs, C],
};
// "Twinkle, Twinkle, Little Star" (the French tune "Ah! vous dirai-je, maman"). Steps here are quarter notes.
const TW_A = [[60, 1], [60, 1], [67, 1], [67, 1], [69, 1], [69, 1], [67, 2], [65, 1], [65, 1], [64, 1], [64, 1], [62, 1], [62, 1], [60, 2]];
const TW_B = [[67, 1], [67, 1], [65, 1], [65, 1], [64, 1], [64, 1], [62, 2]];
const TW = { notes: [...TW_A, ...TW_B, ...TW_B, ...TW_A], chords: [C, F, F, Gs, C, Gs, C, Gs, C, F, F, C] };
// "Frère Jacques" (两只老虎), a round
const TG = [[60, 2], [62, 2], [64, 2], [60, 2], [60, 2], [62, 2], [64, 2], [60, 2], [64, 2], [65, 2], [67, 4], [64, 2], [65, 2], [67, 4],
  [67, 1], [69, 1], [67, 1], [65, 1], [64, 2], [60, 2], [67, 1], [69, 1], [67, 1], [65, 1], [64, 2], [60, 2], [60, 2], [55, 2], [60, 4], [60, 2], [55, 2], [60, 4]];
const steps = mel => mel.notes.reduce((s, q) => s + q[1], 0);

// ---------- path shapes ----------
// a five-petalled blossom drawn as one line that winds inward
function blossom(turns, { r0 = 2.4, gap = 2.1, k = 0.11, lobes = 5, sharp = 0 } = {}) {
  const pts = [], n = Math.ceil(turns * 150);
  for (let i = 0; i <= n; i++) { const th = (1 - i / n) * turns * TAU, rb = r0 + gap * th / TAU, r = rb * (1 + k * Math.min(1, th / 3) * (Math.sin(lobes * th) - sharp * Math.sin(3 * lobes * th))); pts.push([Math.cos(th) * r, Math.sin(th) * r]); }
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
// a squared spiral with rounded corners, like the Chinese meander pattern; taller than wide for portrait screens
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
      const T = G.THREE, n = steps(o.mel) * o.per, L = (n - 1) * 0.6; let pts = o.shape(L + (o.slack || 0));
      if (P.length(pts) > L + 0.2) pts = tail(pts, L);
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

const BASE = [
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
        B.domino(x0 + row * dx, z0 - col * dz, 0, { style: 'pastel', color: '#f1ebdf', color2: px[row][col] }).field = row < RA ? 1 : 2;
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

// ---------- 16 x 16 characters for the picture levels (after the WenQuanYi bitmap font) ----------
const HAN16 = {
  福: ['0100000000000000', '0010001111111110', '0010000000000000', '1111100111111100', '0001000100000100', '0001000100000100', '0010000111111100', '0011000000000000', '0110101111111110', '1010101000100010', '0010001000100010', '0010001111111110', '0010001000100010', '0010001000100010', '0010001111111110', '0010001000000010'],
  羊: ['0000100000100000', '0000010000100000', '0000010001000000', '0111111111111100', '0000000100000000', '0000000100000000', '0000000100000000', '0011111111111000', '0000000100000000', '0000000100000000', '0000000100000000', '1111111111111110', '0000000100000000', '0000000100000000', '0000000100000000', '0000000100000000'],
  年: ['0001000000000000', '0001000000000000', '0001111111111100', '0010000010000000', '0010000010000000', '0100000010000000', '0001111111111000', '0001000010000000', '0001000010000000', '0001000010000000', '1111111111111110', '0000000010000000', '0000000010000000', '0000000010000000', '0000000010000000', '0000000010000000'],
  大: ['0000000100000000', '0000000100000000', '0000000100000000', '0000000100000000', '0000000100000000', '1111111111111110', '0000000100000000', '0000000100000000', '0000001010000000', '0000001010000000', '0000010001000000', '0000010001000000', '0000100000100000', '0001000000010000', '0010000000001000', '1100000000000110'],
  吉: ['0000000100000000', '0000000100000000', '0000000100000000', '1111111111111110', '0000000100000000', '0000000100000000', '0000000100000000', '0011111111111000', '0000000000000000', '0000000000000000', '0001111111110000', '0001000000010000', '0001000000010000', '0001000000010000', '0001111111110000', '0001000000010000'],
};

const EXTRA = [
  // 《The Baby’s Opera》（1877）高声部移调，每行一小节。
  song({
    id: 'mulberry', name: 'Mulberry Bush', zh: '桑树绕圈舞', env: 'garden', style: 'ceramic', per: 2, bar: 6, off: 0, timbre: 'marimba',
    mel: { notes: [
      [60, 1], [60, 1], [60, 1], [60, 2], [64, 1],
      [67, 2], [64, 1], [60, 2], [60, 1],
      [62, 2], [62, 1], [62, 2], [64, 1],
      [62, 2], [59, 1], [55, 3],
      [60, 1], [60, 1], [60, 1], [60, 2], [64, 1],
      [67, 2], [64, 1], [60, 2], [64, 1],
      [62, 1], [64, 1], [62, 1], [60, 1], [59, 1], [57, 1],
      [55, 3], [55, 2], [0, 1],
      [62, 1], [62, 1], [62, 1], [62, 2], [64, 1],
      [62, 2], [59, 1], [55, 3],
      [67, 1], [67, 1], [67, 1], [67, 2], [69, 1],
      [67, 2], [64, 1], [60, 3],
      [62, 1], [62, 1], [64, 1], [65, 2], [67, 1],
      [69, 2], [71, 1], [72, 2], [69, 1],
      [67, 1], [69, 1], [67, 1], [65, 1], [64, 1], [62, 1],
      [60, 3], [60, 2], [0, 1],
    ], chords: [C, C, Gs, Gs, C, C, Gs, Gs, Gs, Gs, C, C, Gs, F, Gs, C] },
    mute: '#147461', notes: ['#ffbd55', '#fff6d9'], shape: len => fitLen(t => blossom(t, { lobes: 3, k: 0.14 }), len, 1, 14),
    cam: { pitch: 0.9, follow: 16, spin: 0, radial: [0, 0] },
  }),
  song({
    id: 'lavender', name: 'Lavender’s Blue', zh: '蓝色薰衣草', env: 'night', style: 'ceramic', per: 3, bar: 6, off: 0, timbre: 'kalimba',
    mel: { notes: [
      [60, 2], [67, 2], [67, 2],
      [67, 2], [65, 1], [64, 1], [62, 1], [60, 1],
      [60, 2], [69, 2], [69, 2],
      [69, 6],
      [60, 2], [67, 2], [67, 2],
      [67, 2], [65, 1], [64, 1], [62, 1], [60, 1],
      [65, 2], [64, 2], [62, 2],
      [60, 6],
    ], chords: [C, C, F, F, C, C, Gs, C] },
    mute: '#6244a6', notes: ['#ffbd55', '#fff6d9'], shape: len => fitLen(t => blossom(t, { lobes: 2, k: 0.21, gap: 2.4 }), len, 1, 14),
    cam: { pitch: 0.9, follow: 16, spin: 0, radial: [0, 0] },
  }),
  song({
    id: 'threeships', name: 'Three Ships', zh: '三艘帆船', env: 'winter', style: 'ceramic', per: 4, bar: 6, off: 1, timbre: 'pluck',
    mel: { notes: [
      [60, 1],
      [60, 2], [60, 1], [60, 2], [69, 1],
      [67, 2], [65, 1], [64, 3],
      [62, 1], [64, 1], [65, 1], [64, 3],
      [62, 1], [64, 1], [65, 1], [64, 2], [60, 1],
      [60, 2], [60, 1], [60, 2], [69, 1],
      [67, 2], [65, 1], [64, 2], [67, 1],
      [69, 1], [67, 1], [65, 1], [64, 1], [62, 1], [60, 1],
      [62, 3], [60, 2],
    ], chords: [C, C, Gs, Gs, C, C, F, Gs] },
    mute: '#175e93', notes: ['#ffbd55', '#fff6d9'], shape: len => fitLen(t => tree(t, { n: 9, gap: 2.2 }), len, 1, 14),
    cam: { pitch: 0.9, follow: 16, spin: 0, axis: true, yaw: 0 },
  }),

  song({
    id: 'jasmine', name: 'Jasmine Flower', zh: '茉莉花', env: 'garden', style: 'ceramic', mel: MLH, per: 3, bar: 8, tr: 0, timbre: 'pluck',
    mute: '#f4f1e8', notes: ['#2f9e7c', '#9fe3c4'], slack: 6, shape: len => fitLen(meander, len, 5, 16),
    cam: { pitch: 0.8, follow: 14, followPitch: 0.68, radial: [0, 0] },
  }),
  song({
    id: 'twinkle', name: 'Twinkle, Twinkle', zh: '小星星', env: 'night', style: 'crystal', mel: TW, per: 5, bar: 4, tr: 0, timbre: 'bell', quiet: 0.3,
    mute: '#5c6cae', notes: ['#ffe27a', '#fff6c8'], shape: len => fitLen(t => blossom(t, { k: 0.17, gap: 2.5, sharp: 0.111 }), len, 2, 6),
    cam: { pitch: 0.8, follow: 14, followPitch: 0.7, radial: [0, 0] },
  }),
  {
    id: 'tigers', name: 'Two Tigers Round', zh: '两只老虎·轮唱', env: 'island', style: 'wood', quiet: 0.35, melody: false, key: 60, hint: 'tap',
    cam: { pitch: 1.0, follow: false, spin: 0.5, zoom: 0.86 },
    build(B, G) {
      // Two voices leave one fork on neighbouring tracks of the same spiral. The outer voice waits four bars, then sings the same tune.
      const T = G.THREE, per = 2, p = 3.3, R0 = 9.5, sp = 0.6, ang = 0.66;
      const track = (r0, n) => {
        const S = [R0 + p / 4, -1.07], st = [r0, 0], dl = Math.hypot(st[0] - S[0], st[1] - S[1]), first = [S[0] + (st[0] - S[0]) / dl * 0.5, S[1] + (st[1] - S[1]) / dl * 0.5];
        const make = r1 => P.concat([first, st], P.spiral(0, 0, r0, r1, (r0 - r1) / p, 0, 1));
        let lo = 1.2, hi = r0 - 0.5; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (P.length(make(mid)) > (n - 1) * sp) lo = mid; else hi = mid; }
        return make((lo + hi) / 2);
      };
      const pa = track(R0, 64 * per), pb = track(R0 + p / 2, 96 * per), dark = new T.Color('#4f2e16'), dark2 = new T.Color('#7a4a1e');
      for (let i = 5; i >= 0; i--) B.domino(R0 + p / 4, -1.07 - i * 0.55, PI / 2, { color: '#fff3d6', starter: i === 5 });
      assign(G, B, P.resample(pa, sp, { fit: true }), { notes: TG, chords: [C, C, C, Gs, C, C, Gs, C] }, { per, bar: 8, timbre: 'marimba', mute: '#ff9f43', pal: () => dark.clone(), starter: false });
      assign(G, B, P.resample(pb, sp, { fit: true }), { notes: [[0, 32], ...TG], chords: [] }, { per, bar: 8, timbre: 'kalimba', mute: '#ffd36b', pal: () => dark2.clone(), starter: false });
      return { bounds: boundsOf([...pa, ...pb, [R0 + p / 4, -4.4]]) };
    },
    onHit: playChord,
  },
  { ...from(music, 'callresponse'), zh: '一问一答', hint: 'tap' },

  // ---- machines ----
  { ...from(lab, 'giant'), zh: '巨人的脚步', hint: 'tap' },
  { ...from(lab, 'gallery'), zh: '玻璃画廊', hint: 'tap' },
  { ...from(impossible, 'planet'), zh: '小小星球', hint: 'tap' },
  {
    id: 'fireworks', name: 'Fireworks Show', zh: '烟花大会', env: 'eve', style: 'ceramic', quiet: 0.5, key: 62, hint: 'tap', doneDelay: 2.4,
    cam: { pitch: 0.3, yaw: 0, follow: false, spin: 0, y: 5.6, zoom: 0.9 },
    build(B, G) {
      // The fuse climbs the field in long rows and every launch tube it passes sends a rocket up.
      // The camera stays low and still: field in the lower half of a tall screen, sky above it.
      const T = G.THREE, pts = P.xform(tree(6.2, { n: 6, gap: 2.1, w0: 6.2 }), { rot: PI }), c0 = new T.Color('#d8334a'), c1 = new T.Color('#ffc857');
      const run = B.run(pts, { spacing: 0.55, starter: true, color: u => c0.clone().lerp(c1, u) });
      let k = 0;
      run.forEach((e, i) => {
        if (i % 11 !== 6 || Math.abs(Math.cos(e.h)) > 0.2) return;
        e.tube = k; e.note = 62 + 12 * Math.floor(k / 5) + PENTA[k % 5] - 12; e.timbre = 'bell'; k++;
        B.slab(e.x0 - 0.95, 0.4, e.z0, 0.4, 0.8, 0.4, { color: '#2c2238' });
        B.slab(e.x0 - 0.95, 0.84, e.z0, 0.5, 0.08, 0.5, { color: '#ffc857' });
      });
      this.fin = false;
      return { bounds: boundsOf(pts, 1.2) };
    },
    rocket(G, x, z, hue, top) {
      for (let i = 0; i < 9; i++) G.after(i * 0.045, () => G.fx.emit(x, 0.9 + i * top / 9.5, z, 0, 2.5, 0, '#ffe2a0', 0.2, 0.4, 1, 1));
      G.audio.one('whoosh', 0.18, 1.5, x, 1, z);
      G.after(0.45, () => {
        const T = G.THREE, c1 = new T.Color().setHSL(hue, 0.95, 0.6), c2 = new T.Color().setHSL((hue + 0.07) % 1, 0.9, 0.72);
        G.fx.burst(x, top, z, { n: 110, speed: 9.5, colors: ['#' + c1.getHexString(), '#' + c1.getHexString(), '#' + c2.getHexString(), '#fff4d8'], size: 0.4, life: 1.7, grav: 3.6, drag: 1.5 });
        G.audio.one('pop', 0.5, 0.6 + Math.random() * 0.5, x, top, z); G.audio.one('sparkle', 0.2, 0.9 + Math.random() * 0.3, x, top, z);
      });
    },
    onHit(e, G) { if (e.tube != null) this.rocket(G, e.x - 0.95, e.z, (e.tube * 0.19) % 1, 7 + (e.tube % 3) * 1.4 + Math.random()); },
    onFall(e, G) {
      if (this.fin || G.fallen < G.total) return;
      this.fin = true;
      for (let i = 0; i < 9; i++) G.after(0.3 + i * 0.24, () => this.rocket(G, e.x - 3 - Math.random() * 9, (Math.random() - 0.5) * 11, Math.random(), 7 + Math.random() * 4));
      [0, 4, 7, 12, 16].forEach((s, i) => G.after(0.5 + i * 0.14, () => G.audio.note(62 + s, 'bell', 0.4 - i * 0.04)));
    },
  },

  // 贺卡分别从中间、两侧和交错的琴键展开。
  postcard('midnight', 'Midnight 2027', '零点 2027', 'night', tiles(DIG[2], DIG[0], DIG[2], DIG[7]),
    (c, w) => Math.abs(c - (w - 1) / 2) * 0.15, ['#fff5a3', '#ff9960'], ['#141443', '#442058']),
  // 中轴先行，左翼略早于右翼，最后点亮两侧星光。年份沿用终章的数字。
  postcard('orbit', 'Lift-off 2027', '星际 2027', 'night', [
    '0000000000000000000000000000000',
    '0000000000000001000000000000000',
    '0000000000000011100000001000000',
    '0000000000000111110000011100000',
    '0000000000001111111000001000000',
    '0000010000001111111000000000000',
    '0000111000001100011000000000000',
    '0000010000001000001000000000000',
    '0000000000001000001000000000000',
    '0000000000001100011000000000000',
    '0000000000001111111000000000000',
    '0000000000001111111000000001000',
    '0000000000011111111100000011100',
    '0000000000111111111110000001000',
    '0000000001111111111111000000000',
    '0001000011111111111111100000000',
    '0011100011100111110011100000000',
    '0001000011000000000001100000000',
    '0000000010000101010000100000000',
    '0000000000000101010000000000000',
    '0000000000000010100000000000000',
    '0000000000000001000000000000000',
    '0000000000000000000000000000000',
    '0000000000000000000000000000000',
    ...DIG[2].map((row, i) => '00' + [row, DIG[0][i], row, DIG[7][i]].join('0') + '00'),
    '0000000000000000000000000000000',
    '0000000000000000000000000000000',
  ], (c, w) => {
    const offset = c - (w - 1) / 2, d = Math.abs(offset);
    return d * 0.11 + (offset > 0 ? 0.06 : 0) + (d > 3 ? 0.32 : 0) + (d > 7 ? 0.48 : 0);
  }, ['#8ffaff', '#ffdf79'], ['#08183e', '#35205d']),
  // 沙流先落下，玻璃轮廓从瓶颈展开，最后两根立柱同时合框。
  postcard('hourglass', 'Golden Hourglass', '流金沙漏', 'night', [
    '0000000000000000000',
    '0111111111111111110',
    '0011111111111111100',
    '0101000000000001010',
    '0101000000000001010',
    '0101000000000001010',
    '0100111111111110010',
    '0100011111111100010',
    '0100001111111000010',
    '0100000111110000010',
    '0100000011100000010',
    '0100000001000000010',
    '0100000010100000010',
    '0100000101010000010',
    '0100001000001000010',
    '0100010001000100010',
    '0100100000000010010',
    '0101000001000001010',
    '0101000011100001010',
    '0101001111111001010',
    '0101111111111111010',
    '0011111111111111100',
    '0111111111111111110',
    '0000000000000000000',
  ], (c, w) => {
    const center = (w - 1) / 2, d = Math.abs(c - center);
    if (d >= 8) return 2.4 + (d - 8) * 0.12;
    return d === 0 ? 0 : 0.7 + d * 0.15 + (c < center ? 0.08 : 0);
  }, ['#fff3ba', '#ffa532'], ['#142650', '#361347']),
  // 花心先开，花瓣展开后，右叶和左叶依次接力。
  postcard('tulip', 'Tulip', '郁金香', 'garden', [
    '000000000000000000000',
    '000000000010000000000',
    '000010000111000010000',
    '000011001111100110000',
    '000011101111101110000',
    '000011110111011110000',
    '000011111010111110000',
    '000011111101111110000',
    '000011111111111110000',
    '000001111111111100000',
    '000000111111111000000',
    '000000001111100000000',
    '000000000020000000000',
    '000000000020000000220',
    '022000000020000002220',
    '022200000020000022200',
    '002220000020000222200',
    '002222000020002222000',
    '000222200020022222000',
    '000222220020022220000',
    '000022220020222200000',
    '000002222022222000000',
    '000000222222200000000',
    '000000002220000000000',
    '000000000020000000000',
    '000000000020000000000',
    '000000000000000000000',
  ], (c, w) => {
    const offset = c - (w - 1) / 2, d = Math.abs(offset);
    if (d <= 6) return d * 0.16;
    return (offset > 0 ? 1.4 : 2.1) + (d - 7) * 0.14;
  }, ['#ffac92', '#ed1655'], ['#15274f', '#17263b'], ['#c9ff78', '#28cd96']),
  // 偶数列从蝶身向翼尖展开，奇数列再从两端回填。
  postcard('butterfly', 'Butterfly', '蝶舞', 'garden', [
    '0000000000000000000000000',
    '0000000020000000200000000',
    '0110000002000002000000110',
    '0111100000200020000011110',
    '0111111000020200001111110',
    '0112211100002000011122110',
    '0112211110022200111122110',
    '0011111111022201111111100',
    '0011100111122211110011100',
    '0001111011122211101111000',
    '0000111111122211111110000',
    '0000000111122211110000000',
    '0000111111122211111110000',
    '0001111011122211101111000',
    '0011100111022201110011100',
    '0011221110022200111221100',
    '0011221100002000011221100',
    '0001111000002000001111000',
    '0001100000000000000011000',
    '0001000000000000000001000',
    '0000000000000000000000000',
  ], (c, w) => {
    const d = Math.abs(c - (w - 1) / 2);
    return d % 2 === 0 ? d * 0.1 : 1.4 + (11 - d) * 0.1;
  }, ['#83fff5', '#8971ff'], ['#101442', '#281040'], ['#fff9bd', '#ffb643']),
  postcard('beacon', 'Night Beacon', '灯塔夜航', 'night', [
    '000000000000000000000',
    '000200000020000000000',
    '000000000010000002000',
    '000000000111000000000',
    '000000001111100000000',
    '002200000222000002200',
    '002222221222122222200',
    '022222221222122222220',
    '022222201222102222220',
    '022200001111100002220',
    '000000011111110000000',
    '000000000111000000000',
    '000000000121000000000',
    '000000000111000000000',
    '000000002222200000000',
    '000000002222200000000',
    '000000001111100000000',
    '000000001121100000000',
    '000000001111100000000',
    '000000022222220000000',
    '000000022222220000000',
    '000000011111110000000',
    '000000111000111000000',
    '000001111000111100000',
    '000111111111111111000',
    '000000000000000000000',
    '011110002222200011110',
    '000000000222000000000',
    '000011100000001110000',
    '000000000000000000000',
  ], c => {
    // 中央七列从塔尖向两侧展开，左束由远及近，右束接着扫向远处。
    if (c >= 7 && c <= 13) return Math.abs(c - 10) * 0.12;
    return 0.72 + (c < 7 ? c : c - 7) * 0.14;
  }, ['#f5ffff', '#63dcff'], ['#0c1036', '#103965'], ['#fff593', '#ff8c38']),
  postcard('heartbeat', 'Heartbeat', '心跳', 'night', [
    '00000000000000000000000',
    '00001111100000111110000',
    '00111111110001111111100',
    '01111111111011111111110',
    '01112211111111111111110',
    '11122111111111111111111',
    '11121111111121111111111',
    '11111111111121111111111',
    '11111112111212111111111',
    '01111121211212111111110',
    '01122221121211222222210',
    '00111111121211111111100',
    '00011111112111111111000',
    '00001111112111111110000',
    '00000111111111111100000',
    '00000011111111111000000',
    '00000001111111110000000',
    '00000000111111100000000',
    '00000000011111000000000',
    '00000000001110000000000',
    '00000000000100000000000',
    '00000000000000000000000',
  ], c => {
    // 两瓣先后起跳，向外缘传播后再沿内侧合拢，最后补上心尖。
    if (c === 11) return 2.48;
    const left = c < 11, d = left ? c - 5 : 17 - c;
    return (left ? 0 : 0.24) + (d <= 0 ? -d * 0.16 : 1 + (d - 1) * 0.24);
  }, ['#ff7995', '#e81955'], ['#191039', '#351144'], ['#ffffff', '#ffe392']),
  postcard('liftoff', 'Liftoff', '星火升空', 'night', [
    '000000000000000000000',
    '000000000020000000000',
    '000000000222000000000',
    '000200002222200002000',
    '002220002222200022200',
    '000200011111110002000',
    '000000011111110000000',
    '000000111000111000000',
    '000000110222011000000',
    '000000110222011000000',
    '000000111000111000000',
    '020000111111111000020',
    '000000111111111000000',
    '000002111111111200000',
    '000022111111111220000',
    '000222111111111222000',
    '000220222222222022000',
    '000200000000000002000',
    '000000002222200000000',
    '000000022121220000000',
    '000000021111120000000',
    '000000002121200000000',
    '000200002121200002000',
    '002220000222000022200',
    '000200000020000002000',
    '000000000020000000000',
    '000000000000000000000',
  ], (c, w) => {
    // 舷窗与机身先展开，停一拍后从星空两端向内收拢，最后接上尾翼。
    const d = Math.abs(c - (w - 1) / 2);
    return d <= 4 ? d * 0.14 : 0.84 + (10 - d) * 0.18;
  }, ['#f4ffff', '#83eaff'], ['#0b163d', '#381959'], ['#ffdf65', '#ff6935']),
  postcard('balloon', 'Dawn Balloon', '晨曦热气球', 'garden', [
    '000000000000000000000',
    '000000011111110000000',
    '000001122111221100000',
    '000011222111222110000',
    '000112221111122211000',
    '001122221111122221100',
    '001122211111112221100',
    '011122211111112221110',
    '011122211111112221110',
    '011122211111112221110',
    '011122211111112221110',
    '001122211111112221100',
    '001122221111122221100',
    '000112221111122211000',
    '000011222111222110000',
    '000001122111221100000',
    '000000112111211000000',
    '000000011111110000000',
    '000000020000020000000',
    '000000020020020000000',
    '000000020222020000000',
    '000000011111110000000',
    '000000001222100000000',
    '000000001111100000000',
    '000000000000000000000',
  ], c => {
    // 每三列为一束，左右交替向内，最后点亮中央火焰。
    const band = Math.floor(c / 3);
    return (2 * Math.min(band, 6 - band) + (band > 3 ? 1 : 0)) * 0.24;
  }, ['#ff475e', '#ae2149'], ['#77dfff', '#fff3cf'], ['#fff6a4', '#ff9a16']),
  rainbowKeys(),
  // 从晶核向外逐列加速，最后两列同时收束。
  postcard('snowflake', 'Frost Crystal', '冰晶绽放', 'night', [
    '00000000000000000000000',
    '00000000000000000000000',
    '00000000000200000000000',
    '00000000000100000000000',
    '00000020200100202000000',
    '00002010010101001020000',
    '00000110001110001100000',
    '00021110000100001112000',
    '00000001000100010000000',
    '00020000101110100002000',
    '00001000020202000010000',
    '00000100102220100100000',
    '02111111122222111111120',
    '00000100102220100100000',
    '00001000020202000010000',
    '00020000101110100002000',
    '00000001000100010000000',
    '00021110000100001112000',
    '00000110001110001100000',
    '00002010010101001020000',
    '00000020200100202000000',
    '00000000000100000000000',
    '00000000000200000000000',
    '00000000000000000000000',
    '00000000000000000000000',
  ], c => {
    const d = Math.abs(c - 11);
    return d * (0.28 - 0.01 * d);
  }, ['#efffff', '#62deff'], ['#101638', '#312056'], ['#fff594', '#ffbd48']),
  // 去程隔列勾出轮廓，返程补齐帆面，卡林巴琴从右向左逐级落下。
  postcard('moonSail', 'Moonlit Sail', '月下扬帆', 'night', [
    '00000000000000000000000',
    '00000000000000000222000',
    '00000000000000002222200',
    '00002000000000022222220',
    '00000000000000022222220',
    '00000000002222002222200',
    '00000000002200000222000',
    '00000000012000000000000',
    '00000000112010000000000',
    '00000001112011000000000',
    '00000011112011100000000',
    '00000111112011110000000',
    '00001111112011111000000',
    '00011111112011111100000',
    '00111111112011111110000',
    '00000000002000000000000',
    '02222222222222222222220',
    '00111111111111111111100',
    '00011111111111111111000',
    '00002222222222222220000',
    '00000000000000000000000',
    '01111000111110002222000',
    '00000000000000022222200',
    '00001111100000022220000',
    '00000000000011002200110',
    '00111000011000000200000',
    '00000000000000000000000',
  ], c => (c % 2 ? (45 - c) / 2 : c / 2) * 0.11,
  ['#f2ffff', '#55dbff'], ['#19133e', '#06365e'], ['#fff390', '#ffaf42']),
  postcard('wishes', 'New Year Wishes', '新年快乐', 'lunar', tiles(HAN.新, HAN.年, HAN.快, HAN.乐),
    (c, w) => Math.min(c, w - 1 - c) * 0.13, ['#ffffee', '#ffdb7a'], ['#95152c', '#610934']),
  // 先勾出灯笼两侧，再从左到右点亮春字，流苏随中间牌列落下。
  postcard('lantern', 'Spring Lantern', '春灯', 'lunar', [
    '000000000000000000000',
    '000000000010000000000',
    '000000000010000000000',
    '000000111111111000000',
    '000001111111111100000',
    '000110000000000011000',
    '001100000010000001100',
    '011000111111111000110',
    '010000000100000000010',
    '110000111111111000011',
    '110000001000000000011',
    '110001111111111100011',
    '110000010000010000011',
    '110000100000001000011',
    '010001011111110100010',
    '011000010000010000110',
    '001100011111110001100',
    '000110010000010011000',
    '000011011111110110000',
    '000001000000000100000',
    '000000111111111000000',
    '000000000010000000000',
    '000000001111100000000',
    '000000001010100000000',
    '000000001010100000000',
    '000000000010000000000',
  ], (c, w) => {
    const edge = Math.min(c, w - 1 - c);
    return edge < 5 ? edge * 0.18 : 1.1 + (c - 5) * 0.16;
  }, ['#fffad1', '#ffbf42'], ['#560d32', '#aa1227']),

  postcard('ram', 'Year of the Sheep', '金羊迎春', 'garden', [
    '00000000000000000',
    '00011000000011000',
    '00111100000111100',
    '00100111111100100',
    '00101111111110100',
    '00011111111111000',
    '01111111111111110',
    '00111111111111100',
    '00011001110011000',
    '00011001110011000',
    '00011111111111000',
    '00001110001110000',
    '00001111011110000',
    '00000111111100000',
    '00000011111000000',
    '00000000000000000',
  ], c => (c % 2) * 1.25 + c * 0.065, ['#fffde6', '#ffc461'], ['#062d43', '#09695f']),

  {
    ...from(pictures, 'reveal'), zh: '像素画', hint: 'tap', reseed: true,   // a different picture every time it is replayed
    cam: { pitch: 0.6, yaw: 0, follow: false, runPitch: 1.3, finish: 'top', topPitch: 1.45, spin: 0, zoom: 0.94 },
    build(B, G, rng) {
      const res = from(pictures, 'reveal').build.call(this, B, G, rng), s = G.starters.pop();
      // a short run-up, so the first feeder is tipped by a domino and not by the tap itself
      s.starter = false;
      for (let k = 1; k <= 4; k++) B.domino(s.x0 - k * 0.39, s.z0 + k * 0.39, -PI / 4, { color: '#ffcf6b', starter: k === 4 });
      return res;
    },
  },
  {
    id: 'fu', name: 'Good Fortune', zh: '福到', env: 'lunar', style: 'ceramic', quiet: 0.45, melody: false, key: 62, hint: 'tap', doneDelay: 2.2,
    cam: { pitch: 1.0, yaw: 0, follow: false, runPitch: 1.42, finish: 'top', topPitch: 1.46, spin: 0 },
    build(B, G, rng) {
      // A red square with a gold 福. The chain forks at the top and enters at both upper corners, so the picture opens like a curtain.
      const T = G.THREE, n = 36, dz = 0.56, dx = 0.5, x0 = -n * dx / 2 + 2.6, z0 = (n - 1) * dz / 2, q = 0.354, r = 1.3, ang = 0.66, ca = Math.cos(ang), sa = Math.sin(ang);
      const bg0 = new T.Color('#c9282c'), bg1 = new T.Color('#a01b2e'), g0 = new T.Color('#ffe9a8'), g1 = new T.Color('#ffc24f'), glyph = HAN16.福;
      for (let col = 0; col < n; col++) for (let row = 0; row < n; row++) {
        const edge = row === 0 || col === 0 || row === n - 1 || col === n - 1, on = !edge && (glyph[(row - 2) >> 1] || '')[(col - 3) >> 1] === '1' && row >= 2 && col >= 3;
        const c = on ? g0.clone().lerp(g1, row / n) : edge ? new T.Color('#f0b93f') : bg0.clone().lerp(bg1, row / n).offsetHSL(0, 0, (rng() - 0.5) * 0.025);
        B.domino(x0 + row * dx, z0 - col * dz, 0, { style: 'pastel', color: '#f6efe3', color2: c }).field = true;
      }
      const fx = x0 - 0.52, gold = '#ffcf6b';
      for (let k = 0; k < n / 2; k++) {
        // 中央两张向各自的像素列转正，避免慢动作下迎面互相支撑。
        const angle = k === n / 2 - 1 ? 0.5 : PI / 4;
        const a = B.domino(fx, z0 - k * dz, -angle, { color: gold }), b = B.domino(fx, -z0 + k * dz, angle, { color: gold });
        a.feed = b.feed = k;
        if (k % 3 === 0) { a.note = 62 + PENTA[(k / 3) % 5] + 12 * Math.floor(k / 15); b.note = a.note - 12; a.timbre = b.timbre = 'bell'; }
      }
      // fork above the top edge; each arm runs out to a corner and curls into the first feeder
      const CL = [fx - q - 0.707 * r, z0 + q - 0.707 * r], xT = CL[0] - r, Rm = 1.5, Sx = xT - 1.2 * ca - Rm * (1 - sa);
      const A1 = [Sx + 0.5 * ca, 0.5 * sa], A2 = [Sx + 1.2 * ca, 1.2 * sa], Cc = [A2[0] - Rm * sa, A2[1] + Rm * ca];
      const arm = P.concat([A1, A2], P.arc(Cc[0], Cc[1], Rm, ang - PI / 2, 0), [[xT, CL[1]]], P.arc(CL[0], CL[1], r, PI, PI / 4));
      B.run(arm, { spacing: 0.6, color: gold });
      B.run(arm.map(([x, z]) => [x, -z]), { spacing: 0.6, color: gold });
      const lead = B.run(P.line(Sx - 7.7, 0, Sx, 0), { spacing: 0.55, starter: true, color: u => new T.Color('#d8334a').lerp(new T.Color(gold), u) });
      lead.forEach((e, i) => { if (i % 2 === 0) { const d = 9 - i / 2; e.note = 62 + 12 * Math.floor(d / 5) + PENTA[((d % 5) + 5) % 5]; e.timbre = 'bell'; } });
      return { bounds: { cx: (Sx - 8 + x0 + n * dx + 1.2) / 2, cz: 0, r: 18, x0: Sx - 8.4, x1: x0 + n * dx + 1.4, z0: -z0 - 1.6, z1: z0 + 1.6, ymax: 1 } };
    },
    onHit(e, G) { if (e.feed === 0) { G.slowFx = 0.62; G.mark('reveal'); } },
    onFall(e, G) { if (e.field && G.fallen >= G.total - 4) G.slowFx = 1; },
  },
  {
    id: 'window', name: 'Paper-cut Window', zh: '窗花·羊年大吉', env: 'eve', sunDir: [0.7, 1, 0.7], style: 'ceramic', quiet: 0.42, melody: false, key: 62, hint: 'tap', doneDelay: 2.4,
    cam: { pitch: 1.15, yaw: 0, follow: false, runPitch: 1.44, finish: 'top', topPitch: 1.46, spin: 0 },
    build(B, G, rng) {
      // Four panes around a cross. A ribbon runs once around the window; at each side it forks and tips one pane,
      // and every pane falls outward, so the four characters appear one after another.
      const T = G.THREE, n = 18, d = 0.56, a = 1.2, xf = 0.4, q = 0.354, ang = 0.66, ca = Math.cos(ang), sa = Math.sin(ang), Rm = 2, H = PI / 2;
      const tf = j => { const A = PI - j * H, c = Math.cos(A), s = Math.sin(A); return (x, z, h = 0) => [x * c - z * s, -(x * s + z * c), -(h + A)]; };
      const zs = a + (n - 1) * d, E = [xf - q, zs + d + q], Fk = [E[0] - ca * 2.15, E[1] + sa * 2.15];
      const M1 = [Fk[0] + ca * 1.3, Fk[1] + sa * 1.3], Cm = [M1[0] + Rm * sa, M1[1] - Rm * ca], zO = Cm[1] + Rm;
      const post = P.concat([[Fk[0] + ca * 0.5, Fk[1] + sa * 0.5], M1], P.arc(Cm[0], Cm[1], Rm, ang + H, H), rounded([[Cm[0], zO], [Fk[1], zO], [Fk[1], -Fk[0]]], 1.5));
      const lead = rounded([[-zO, Cm[0] - 4], [-zO, Fk[1]], [Fk[0], Fk[1]]], 1.5);
      const chars = { tl: HAN16.羊, tr: HAN16.年, bl: HAN16.大, br: HAN16.吉 }, bg0 = new T.Color('#b8232f'), bg1 = new T.Color('#8f1a3a'), g0 = new T.Color('#ffe9a8'), g1 = new T.Color('#ffc24f');
      const ribbon = (pts, f, first) => {
        const sam = P.resample(pts.map(([x, z]) => f(x, z).slice(0, 2)), 0.6, { fit: true });
        sam.forEach((p, i) => {
          const e = B.domino(p.x, p.z, p.h, { color: i % 3 === 0 ? '#ffd27a' : '#c2304a', starter: first && i === 0, s: i % 3 === 0 ? 1.06 : 0.94 });
          if (i % 3 === 0) { const k = this.rn++; e.note = 62 + PENTA[[0, 2, 4, 2, 3, 4, 2, 1][k % 8]] + (k % 16 >= 8 ? 12 : 0); e.timbre = 'pluck'; e.soft = true; }
        });
      };
      this.rn = 0;
      ribbon(lead, tf(0), true);
      for (let j = 0; j < 4; j++) {
        const f = tf(j), cells = [];
        // the short arm into this pane
        for (let i = 0; i < 4; i++) { const [x, z, h] = f(Fk[0] + ca * (0.5 + i * 0.55), Fk[1] - sa * (0.5 + i * 0.55), i === 3 ? -PI / 4 : -ang); B.domino(x, z, h, { color: '#ffcf6b' }); }
        for (let c = -1; c < n; c++) {
          const [x, z, h] = f(xf, zs - c * d, -PI / 4), e = B.domino(x, z, h, { color: '#ffcf6b' }); e.feed = c + 1;
          if ((c + 1) % 3 === 0) { e.note = 50 + PENTA[((c + 1) / 3) % 5] + 12 * Math.floor((c + 1) / 15) + j * 2; e.timbre = 'bell'; }
        }
        for (let c = 0; c < n; c++) for (let rr = 0; rr < n; rr++) cells.push(f(xf + 0.5 + rr * d, zs - c * d, 0));
        let xm = 1e9, zM = -1e9, sx = 0, sz = 0;
        for (const [x, z] of cells) { xm = Math.min(xm, x); zM = Math.max(zM, z); sx += x; sz += z; }
        const glyph = chars[(sx < 0 ? 't' : 'b') + (sz > 0 ? 'l' : 'r')], hd = cells[0][2], fu = Math.round(-Math.sin(hd)), fv = Math.round(Math.cos(hd));
        for (const [x, z, h] of cells) {
          const u = Math.round((zM - z) / d) + fu - 1, v = Math.round((x - xm) / d) + fv - 1, on = (glyph[v] || '')[u] === '1';
          B.domino(x, z, h, { style: 'pastel', color: '#f1ebdf', color2: on ? g0.clone().lerp(g1, v / 16) : bg0.clone().lerp(bg1, (x + 12) / 24).offsetHSL(0, 0, (rng() - 0.5) * 0.025) }).field = true;
        }
        if (j < 3) ribbon(post, f, false);
      }
      const R = zO + 1.2;
      return { bounds: { cx: 0, cz: 0, r: R * 1.42, x0: -R, x1: R, z0: -R, z1: R, ymax: 1 } };
    },
    onHit(e, G) {
      if (e.feed !== 0) return;
      [0, 7, 12].forEach((s, i) => G.audio.note(38 + s, 'piano', 0.5 - i * 0.1, e.x, e.y, e.z));
      G.fx.ring(e.x, 0.02, e.z, '#ffe2a0', 3.2); G.mark('pane');
    },
  },
  { ...from(wonders, 'citylights'), zh: '万家灯火', hint: 'tap' },
  { ...from(wonders, 'paint'), zh: '彩绘轨迹', hint: 'tap' },

  // ---- classic chains ----
  { ...from(spectacles, 'spiral'), id: 'galaxy', zh: '螺旋银河', hint: 'tap', cam: { pitch: 0.95, follow: false, spin: 1.4 } },
  { ...from(spectacles, 'lotus'), zh: '莲花绽放', hint: 'tap', style: 'candy', env: 'candy' },
  { ...from(spectacles, 'tree'), id: 'cherry', zh: '樱花树', hint: 'tap', seedBase: 1 },
];

// ---------- the catalogue: four groups, played in this order ----------
export const CATS = [
  { id: 'classic', name: 'Chain reactions', zh: '经典连锁' },
  { id: 'music', name: 'Music', zh: '音乐' },
  { id: 'machine', name: 'Machines', zh: '连锁机关' },
  { id: 'picture', name: 'Words and pictures', zh: '字与图案' },
];
const ORDER = {
  classic: ['wood', 'rainbow', 'galaxy', 'lotus', 'cherry'],
  music: ['xinnian', 'crystal', 'jingle', 'joy', 'jasmine', 'twinkle', 'tigers', 'callresponse', 'mulberry', 'lavender', 'threeships'],
  machine: ['machine', 'giant', 'gallery', 'planet', 'express', 'chimes', 'slide', 'junction', 'freight', 'drawbridge', 'fireworks'],
  picture: ['reveal', 'fu', 'window', 'citylights', 'paint', 'midnight', 'orbit', 'hourglass', 'tulip', 'butterfly', 'beacon', 'heartbeat', 'liftoff', 'balloon', 'rainbowKeys', 'snowflake', 'moonSail', 'ram', 'lantern', 'wishes', 'hello'],
};
const ALL = [...BASE, ...EXTRA, ...relays];
export const LEVELS = CATS.flatMap(c => ORDER[c.id].map(id => ({ ...ALL.find(l => l.id === id), cat: c.id })));
