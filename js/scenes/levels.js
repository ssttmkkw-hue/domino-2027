// New Year Edition: five levels, the last one reveals 2027.
import * as P from '../paths.js';
import { spectacles } from './spectacles.js';
import { machines } from './machines.js';
import { music, assign, playChord } from './music.js';

const PENTA = [0, 2, 4, 7, 9];
const from = (list, id) => list.find(s => s.id === id);
const terraces = from(spectacles, 'terraces'), waves = from(spectacles, 'waves'), musicbox = from(music, 'musicbox'), longway = from(machines, 'longway');

// --- Auld Lang Syne (traditional), verse, in eighth-note steps. 0 is a rest. ---
const C = [48, 55], F = [41, 48], Gs = [43, 50], Am = [45, 52];
const ALS = {
  notes: [[0, 2], [55, 2], [60, 3], [60, 1], [60, 2], [64, 2], [62, 3], [60, 1], [62, 2], [64, 2], [60, 3], [60, 1], [64, 2], [67, 2], [69, 6], [69, 2],
    [67, 3], [64, 1], [64, 2], [60, 2], [62, 3], [60, 1], [62, 2], [64, 2], [60, 3], [57, 1], [57, 2], [55, 2], [60, 8]],
  chords: [C, C, C, Gs, Gs, C, C, F, F, C, C, Gs, Gs, Am, F, C, C],
};

// 5x7 digits
const DIGIT = {
  2: ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  0: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  7: ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
};
function picture2027(T, w, h, rng) {
  const px = [], bg0 = new T.Color('#8a1730'), bg1 = new T.Color('#4a0f3a'), g0 = new T.Color('#ffe9a8'), g1 = new T.Color('#ffc14d');
  for (let r = 0; r < h; r++) { px.push([]); for (let c = 0; c < w; c++) { const k = bg0.clone().lerp(bg1, r / (h - 1)); if (rng() < 0.045) k.lerp(new T.Color('#ff7d8e'), 0.3); else k.offsetHSL(0, 0, (rng() - 0.5) * 0.035); px[r].push(k); } }
  const put = (d, c0, r0) => DIGIT[d].forEach((row, j) => [...row].forEach((v, i) => { if (v === '1') for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const r = r0 + j * 2 + a, c = c0 + i * 2 + b; px[r][c] = g0.clone().lerp(g1, (j * 2 + a) / 13); } }));
  const cL = Math.floor((w - 22) / 2), rT = Math.floor((h - 30) / 2);
  put(2, cL, rT); put(0, cL + 12, rT); put(2, cL, rT + 16); put(7, cL + 12, rT + 16);
  return px;
}

// polyline with rounded right-angle corners
function rounded(v, rc) {
  const out = [v[0]];
  for (let i = 1; i < v.length - 1; i++) {
    const p = v[i], a = v[i - 1], b = v[i + 1], la = Math.hypot(p[0] - a[0], p[1] - a[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const ax = (p[0] - a[0]) / la, az = (p[1] - a[1]) / la, bx = (b[0] - p[0]) / lb, bz = (b[1] - p[1]) / lb;
    const cx = p[0] - ax * rc + bx * rc, cz = p[1] - az * rc + bz * rc;
    const a0 = Math.atan2(-bz, -bx); let a1 = Math.atan2(az, ax), d = a1 - a0; d = Math.atan2(Math.sin(d), Math.cos(d));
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

export const LEVELS = [
  {
    ...terraces, id: 'wood', name: 'Wooden Symphony', zh: '木质交响', env: 'workshop', style: 'wood', step0: '#f0d9b0', step1: '#c79a66',
    melody: false, key: 60, cam: { pitch: 0.74, follow: false, y: 1.2, spin: 1.5, zoom: 0.9 }, hint: 'tap',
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
  { ...musicbox, id: 'crystal', name: 'Crystal Melody', zh: '水晶旋律', mute: '#5c6cae', cam: { pitch: 0.8, follow: 17, spin: 1.2 }, hint: 'tap' },
  {
    ...waves, id: 'rainbow', name: 'Rainbow Cascade', zh: '彩虹瀑布', melody: false, key: 60, quiet: 0.7,
    cam: { pitch: 0.78, yaw: Math.PI, follow: 20, spin: 0 }, hint: 'tap',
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
  { ...longway, id: 'machine', name: 'Mechanical Wonderland', zh: '机械奇境', key: 62, hint: 'tap', cam: { ...longway.cam, zoom: 0.86 } },
  {
    id: 'hello', name: 'Hello 2027', zh: '你好 2027', env: 'eve', style: 'ceramic', quiet: 0.45, melody: false, key: 65, last: true,
    cam: { pitch: 0.82, yaw: 0, follow: 19, followPitch: 0.78, spin: 0, finish: 'top' }, hint: 'tap', doneDelay: 2.2,
    build(B, G, rng) {
      const T = G.THREE, w = 24, h = 32, dz = 0.56, dx = 0.5, x0 = -h * dx / 2, z0 = (w - 1) * dz / 2, tr = 5;
      const px = picture2027(T, w, h, rng), ivory = '#f1ebdf';
      for (let col = 0; col < w; col++) for (let row = 0; row < h; row++) B.domino(x0 + row * dx, z0 - col * dz, 0, { color: ivory, color2: px[row][col] }).field = true;
      // the echelon that feeds every lane; it also plays a rising run while the picture appears
      const fx = x0 - 0.52;
      for (let col = 0; col < w; col++) {
        const e = B.domino(fx, z0 - col * dz, -Math.PI / 4, { color: '#ffcf6b' }); e.feed = col;
        if (col % 2 === 0) { const d = col / 2; e.note = 60 + tr + 12 * Math.floor(d / 5) + PENTA[d % 5]; e.timbre = 'bell'; }
      }
      // a red and gold ribbon circles the hidden picture twice, playing Auld Lang Syne, then enters the corner
      const r = 1.3, E = [fx - 0.354, z0 + 0.354], Cc = [E[0] + 0.707 * r, E[1] + 0.707 * r], zA = Cc[1] + r;
      const frame = rounded([[10.6, zA + 2.5], [-11.9, zA + 2.5], [-11.9, -9.6], [10.6, -9.6], [10.6, zA + 1.25], [-10.7, zA + 1.25], [-10.7, -8.4], [9.4, -8.4], [9.4, zA], [Cc[0], zA]], 1.5);
      const path = P.concat(frame, P.arc(Cc[0], Cc[1], r, Math.PI / 2, Math.PI * 1.25));
      const n = ALS.notes.reduce((s, q) => s + q[1], 0) * 4;
      const sam = P.resample(tail(path, (n - 1) * 0.6), 0.6, { fit: true });
      const gold = new T.Color('#ffd27a'), amber = new T.Color('#ff9a4a');
      assign(G, B, sam, ALS, { per: 4, tr, timbre: 'bell', mute: '#c2304a', pal: t => gold.clone().lerp(amber, t) });
      this.fin = false; this.field = { cx: x0 + (h - 1) * dx / 2 + 0.3, cz: 0, hx: h * dx / 2, hz: w * dz / 2 };
      this.tight = { x0: x0 - 1.5, x1: x0 + h * dx + 1.3, z0: -z0 - 1.1, z1: z0 + 1.1, ymax: 1 };
      return { bounds: { cx: -0.6, cz: 0.9, r: 17, x0: -12.6, x1: 11.3, z0: -10.3, z1: zA + 3.2, ymax: 1.3 } };
    },
    onHit(e, G) {
      playChord(e, G);
      if (e.feed === 0) {
        // the reveal: step back, look down, and let it unfold a little slower
        const cam = G.cam, f = this.field;
        const port = G.vw < G.vh * 0.8, short = G.vh < 560;
        cam.cfg.follow = false; cam.cfg.runPitch = 1.32; cam.cfg.vfrac = short ? 0.82 : port ? 0.5 : 0.55; G.liftGoal = short ? 0.02 : port ? 0.06 : 0.11;
        cam.over.box = this.tight; cam.over.t.set(f.cx, 0, f.cz);
        G.slowFx = 0.62; G.mark('reveal');
      }
    },
    onFall(e, G) { if (!this.fin && e.field && G.fallen >= G.total - 8) this.celebrate(G); },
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
