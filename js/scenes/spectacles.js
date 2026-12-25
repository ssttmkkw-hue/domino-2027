// Mode A: Grand Domino Spectacles
import * as P from '../paths.js';

const TAU = Math.PI * 2;

export const spectacles = [
  {
    id: 'spiral', mode: 'spectacle', name: 'Spiral Galaxy', env: 'night', style: 'crystal',
    blurb: 'Interleaved spiral arms unwind from the centre.',
    cam: { pitch: 0.75, follow: 17, spin: 1.4 },
    build(B, G, rng) {
      const arms = rng.pick([2, 3, 3, 4]), dir = rng() < 0.5 ? 1 : -1, gap = 1.12, r0 = 1.3 + arms * 0.38;
      const turns = arms === 2 ? 3.1 : arms === 3 ? 2.2 : 1.7, r1 = r0 + gap * arms * turns, a0 = rng() * TAU, hue = rng();
      for (let k = 0; k < arms; k++) {
        const pts = P.spiral(0, 0, r0, r1, turns, a0 + k / arms * TAU, dir);
        const run = B.run(pts, { spacing: 0.5, t: u => hue + k / arms * 0.5 + u * 0.55 });
        B.starter(run[0]);
        // a little tail flourish: growing dominoes at the end of each arm
        const e = pts[pts.length - 1], p = pts[pts.length - 2], h = Math.atan2(e[1] - p[1], e[0] - p[0]);
        let x = e[0], z = e[1], s = 1;
        for (let i = 0; i < 4; i++) { const ns = s * 1.28; x += Math.cos(h) * 0.56 * (s + ns) / 2; z += Math.sin(h) * 0.56 * (s + ns) / 2; s = ns; B.domino(x, z, h, { s, t: hue + k / arms * 0.5 + 0.6 }); }
      }
    },
  },
  {
    id: 'waves', mode: 'spectacle', name: 'Rainbow Waves', env: 'candy', style: 'candy',
    blurb: 'One push fans out into eight rippling lanes of colour.',
    cam: { pitch: 0.7, yaw: -2.2, follow: 19 },
    build(B, G, rng) {
      const lanes = 8, sp = 1.55, len = 31 + rng.int(0, 4), amp = 0.42, cyc = rng.int(2, 4), phase = rng() * TAU;
      const lead = B.run(P.line(-6, 0, -3.5, 0), { t0: 0.08, t1: 0.1, starter: true });
      // binary fork tree to the lanes
      const grow = (pose, lo, hi, depth) => {
        if (hi - lo === 1) {
          const z = (lo - (lanes - 1) / 2) * sp, x0 = pose.x + 2.6 + depth * 0.2, t = lo / lanes;
          const pts = P.concat(P.bezier(pose, P.pose(x0, z, 0), 0.45), P.wave(x0, z, x0 + len, z, amp, cyc, phase + lo * 0.5));
          B.run(pts, { skipFirst: false, t0: t, t1: t + 0.06 });
          let x = x0 + len, s = 1;
          for (let i = 0; i < 3; i++) { const ns = s * 1.28; x += 0.56 * (s + ns) / 2; s = ns; B.domino(x, z, 0, { s, t: t + 0.06 }); }
          return;
        }
        const mid = (lo + hi) / 2, [a, b] = P.fork(pose.x, pose.z, pose.h);
        for (const [br, l, h] of [[a, lo, mid], [b, mid, hi]]) {
          const zc = ((l + h - 1) / 2 - (lanes - 1) / 2) * sp, span = Math.abs(zc - br.z);
          const end = P.pose(br.x + Math.max(2.2, span * 1.9), zc, 0);
          const run = B.run(P.bezier(br, end, 0.42), { t0: (l + h) / 2 / lanes, t1: (l + h) / 2 / lanes });
          const last = run[run.length - 1];
          grow(P.pose(last.x, last.z, 0), l, h, depth + 1);
        }
      };
      const l = lead[lead.length - 1];
      grow(P.pose(l.x, l.z, 0), 0, lanes, 0);
    },
  },
  {
    id: 'lotus', mode: 'spectacle', name: 'Lotus Bloom', env: 'garden', style: 'glass',
    blurb: 'Petal outlines open ring by ring from a single hub.',
    cam: { pitch: 0.85, follow: 20, finish: 'top', spin: 1.2 },
    build(B, G, rng) {
      const n = rng.pick([7, 8, 9]), hue = rng(), rot = rng() * TAU;
      const petal = (pose, len, wid, t0, t1, tipS) => {
        // two edges from a fork that meet again at the tip
        const [a, b] = P.fork(pose.x, pose.z, pose.h, 0.72), tip = P.ahead(pose, len);
        const nx = -Math.sin(pose.h), nz = Math.cos(pose.h);
        for (const [br, sg] of [[a, -1], [b, 1]]) {
          const mid = P.ahead(pose, len * 0.5);
          const ctrl = [[br.x, br.z], [mid.x + nx * sg * wid, mid.z + nz * sg * wid], [tip.x - Math.cos(pose.h) * 0.42 + nx * sg * 0.3, tip.z - Math.sin(pose.h) * 0.42 + nz * sg * 0.3]];
          const lead = [[2 * ctrl[0][0] - ctrl[1][0], 2 * ctrl[0][1] - ctrl[1][1]]];
          const pts = P.smooth([...lead, ...ctrl], 14).slice(14);
          B.run(pts, { t0, t1, fit: true });
        }
        return B.domino(tip.x + Math.cos(pose.h) * 0.12, tip.z + Math.sin(pose.h) * 0.12, pose.h, { t: t1, s: tipS });
      };
      for (let k = 0; k < n; k++) {
        const a = rot + k / n * TAU, hub = 0.95 + n * 0.06;
        const s0 = B.domino(Math.cos(a) * hub, Math.sin(a) * hub, a, { t: hue });
        B.starter(s0);
        const s1 = B.domino(Math.cos(a) * (hub + 0.5), Math.sin(a) * (hub + 0.5), a, { t: hue + 0.02 });
        const tip1 = petal(P.pose(s1.x, s1.z, a), 4.6, 1.05, hue + 0.03, hue + 0.22, 1);
        const l2 = B.run(P.line(tip1.x + Math.cos(a) * 0.5, tip1.z + Math.sin(a) * 0.5, tip1.x + Math.cos(a) * 1.5, tip1.z + Math.sin(a) * 1.5), { t0: hue + 0.24, t1: hue + 0.26 });
        const e = l2[l2.length - 1];
        const tip2 = petal(P.pose(e.x, e.z, a), 7.2, 2.3, hue + 0.28, hue + 0.62, 1.3);
        let x = tip2.x, z = tip2.z, s = 1.3;
        for (let i = 0; i < 2; i++) { const ns = s * 1.28; x += Math.cos(a) * 0.56 * (s + ns) / 2; z += Math.sin(a) * 0.56 * (s + ns) / 2; s = ns; B.domino(x, z, a, { s, t: hue + 0.66 }); }
      }
    },
  },
  {
    id: 'terraces', mode: 'spectacle', name: 'Cascade Mountain', env: 'island', style: 'ceramic',
    blurb: 'A chain winds down sixty steps of a spiral mountain.',
    cam: { pitch: 0.62, follow: 16, y: 1.6 },
    build(B, G, rng) {
      const dir = rng() < 0.5 ? 1 : -1, a0 = rng() * TAU, hue = rng(), top = 4.4, pitch = 2.15, r0 = 1.7, turns = 3.1, r1 = r0 + pitch * turns;
      const steps = P.resample(P.spiral(0, 0, r0, r1, turns, a0, dir), 1.5, { fit: true }), n = steps.length;
      const c0 = new G.THREE.Color(this.step0 || '#f4efe6'), c1 = new G.THREE.Color(this.step1 || '#9ec9c4');
      let last = null;
      steps.forEach((st, i) => {
        const u = i / (n - 1), y = top * (1 - u) + 0.12;
        B.slab(st.x, y / 2, st.z, 1.62, y, pitch + 0.04, { h: st.h, color: c0.clone().lerp(c1, u) });
        for (const o of [-0.5, 0, 0.5]) last = B.domino(st.x + Math.cos(st.h) * o, st.z + Math.sin(st.h) * o, st.h, { y, t: hue + u * 0.7, starter: i === 0 && o === -0.5 });
      });
      // off the last step and across the ground to a tower
      const e = steps[n - 1], hx = Math.cos(e.h), hz = Math.sin(e.h);
      B.run(P.line(e.x + hx * 1.05, e.z + hz * 1.05, e.x + hx * 5, e.z + hz * 5), { t0: hue + 0.72, t1: hue + 0.8 });
      let x = e.x + hx * 5, z = e.z + hz * 5, s = 1;
      for (let i = 0; i < 4; i++) { const ns = s * 1.28; x += hx * 0.56 * (s + ns) / 2; z += hz * 0.56 * (s + ns) / 2; s = ns; B.domino(x, z, e.h, { s, t: hue + 0.85 }); }
      B.tower(x + hx * 2.9, z + hz * 2.9, { levels: 10, w: 1.6, h: e.h, density: 0.3 });
    },
  },
  {
    id: 'tree', mode: 'spectacle', name: 'Blossom Tree', env: 'garden', style: 'wood',
    blurb: 'A trunk splits again and again until every tip blooms.',
    cam: { pitch: 0.95, yaw: Math.PI / 2, follow: 17, finish: 'top' },
    tips: [],
    build(B, G, rng) {
      const depth = 5, tips = this.tips = [];
      const blossom = ['#ffb7c9', '#ff9db8', '#ffd1dc', '#fff0f4', '#f78fb0'];
      // lay the tree out first and retry until no two branches crowd each other
      let branches = null;
      for (let attempt = 0; attempt < 40 && !branches; attempt++) {
        const out = [], wob = Math.max(0.05, 0.42 - attempt * 0.012), lean = rng.range(-0.06, 0.06);
        const grow = (pose, len, d, side = 0) => {
          len = Math.max(1.02, len);
          const bend = (rng() - 0.5) * wob + lean + side * 0.34, end = P.pose(pose.x + Math.cos(pose.h + bend * 0.5) * len, pose.z + Math.sin(pose.h + bend * 0.5) * len, pose.h + bend);
          const sam = P.resample(P.bezier(pose, end, 0.4), 0.5);
          out.push({ sam, d });
          const last = sam[sam.length - 1];
          if (d === depth) return;
          const [a, b] = P.fork(last.x, last.z, last.h, 0.62, 0.47);
          grow(a, len * 0.6, d + 1, -1); grow(b, len * 0.6, d + 1, 1);
        };
        grow(P.pose(0, 12, -Math.PI / 2), 9, 0);
        const grid = new Map(); let ok = true;
        out.forEach((br, bi) => br.sam.forEach((p, i) => {
          for (let dx = -1; dx <= 1 && ok; dx++) for (let dz = -1; dz <= 1 && ok; dz++) {
            const cell = grid.get((Math.floor(p.x / 0.6) + dx) * 4096 + Math.floor(p.z / 0.6) + dz);
            if (cell) for (const q of cell) if (q.bi !== bi && Math.hypot(q.x - p.x, q.z - p.z) < (q.i < 2 || i < 2 ? 0.3 : 0.62)) ok = false;
          }
          const k = Math.floor(p.x / 0.6) * 4096 + Math.floor(p.z / 0.6);
          if (!grid.has(k)) grid.set(k, []); grid.get(k).push({ x: p.x, z: p.z, bi, i });
        }));
        if (ok || attempt === 39) { branches = out; if (!ok) console.warn('tree: crowded layout'); }
      }
      branches.forEach((br, bi) => {
        const t = 0.42 - br.d * 0.045;
        br.sam.forEach((p, i) => {
          const e = B.domino(p.x, p.z, p.h, { t, starter: bi === 0 && i === 0 });
          if (br.d === depth && i === br.sam.length - 1) { e.tip = true; e.bloom = blossom[(rng() * blossom.length) | 0]; tips.push(e); }
        });
      });
    },
    onHit(e, G) { this.onFall(e, G); },
    onFall(e, G) {
      if (!e.tip || e.bloomed) return;
      e.bloomed = true;
      for (let i = 0; i < 5; i++) {
        const a = Math.random() * 6.28, r = 0.3 + Math.random() * 1.1;
        G.after(i * 0.07, () => G.fx.flower(e.x + Math.cos(a) * r + Math.cos(e.h) * 0.9, 0, e.z + Math.sin(a) * r + Math.sin(e.h) * 0.9, e.bloom, 1.5));
      }
      G.fx.burst(e.x, 0.6, e.z, { n: 10, colors: ['#ffd1dc', '#ffffff', '#ff9db8'], speed: 2.5, up: 2.5, size: 0.11, life: 1.6, grav: 2.5 });
      G.audio.note(72 + [0, 2, 4, 7, 9, 12][(Math.random() * 6) | 0], 'kalimba', 0.35, e.x, e.y, e.z);
    },
  },
];
