// Experiments: dominoes that change the world around them.
import * as P from '../paths.js';

const TAU = Math.PI * 2;
const hexOf = c => '#' + c.getHexString();

export const wonders = [
  {
    id: 'spring', mode: 'wonder', name: 'Spring Awakening', env: 'winter', style: 'ceramic', key: 62,
    blurb: 'A winter garden thaws and flowers wherever the chain has passed.',
    cam: { pitch: 0.7, follow: 16, spin: 1.3, finish: 'top' }, hint: 'Tap the glowing domino to end the winter',
    build(B, G, rng) {
      const turns = 2.7, r0 = 1.6, r1 = 13.2, a0 = rng() * TAU, dir = rng() < 0.5 ? 1 : -1, n = 54, ctrl = [];
      for (let i = 0; i <= n; i++) {
        const u = i / n, th = a0 + dir * u * turns * TAU, r = r0 + (r1 - r0) * u + (i > 2 && i < n ? rng.range(-0.42, 0.42) : 0);
        ctrl.push([Math.cos(th) * r, Math.sin(th) * r]);
      }
      const hue = rng();
      B.run(P.smooth(ctrl), { t: u => hue + u * 0.5, starter: true });
      G.fx.makePaint(0, 0, 17, { rough: 0.95 });
      this.cols = ['#ff8fb1', '#ffd166', '#ffffff', '#c9a7ff', '#ff9f6b', '#ffe3ee'];
      this.n = 0;
      // a ring of bare bushes that leaf out when the chain ends
      this.bushes = [];
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.3, r = 15.2 + rng() * 1.5; this.bushes.push([Math.cos(a) * r, Math.sin(a) * r]); B.deco(B.mesh('cyl', 0.09, 1.3, 0.09, '#6b4a35', { p: [Math.cos(a) * r, 0.65, Math.sin(a) * r] })); }
      return { bounds: { cx: 0, cz: 0, r: 15.5 } };
    },
    onStart(G) { G.env.fadeRate = 0.09; G.env.set('garden', { keepGround: true }); },
    onFall(e, G) {
      const fx = G.fx, k = ++this.n;
      fx.splat(e.x, e.z, 0.8, k % 3 ? '#9ccf86' : '#b7dd95', 0.5, 4);
      if (k % 2 === 0) return;
      const side = k % 4 === 1 ? 1 : -1, d = 0.75 + Math.random() * 0.5, x = e.x - Math.sin(e.h) * side * d, z = e.z + Math.cos(e.h) * side * d;
      G.after(0.25 + Math.random() * 0.5, () => fx.flower(x, 0, z, this.cols[(Math.random() * this.cols.length) | 0], 0.8 + Math.random() * 0.6));
      if (k === G.total) for (const [bx, bz] of this.bushes) for (let i = 0; i < 6; i++) G.after(0.4 + i * 0.12 + Math.random() * 0.4, () => fx.flower(bx + (Math.random() - 0.5) * 1.2, 1.1 + Math.random() * 0.5, bz + (Math.random() - 0.5) * 1.2, i % 2 ? '#f7a8c4' : '#ffd9e6', 1.9));
    },
    counter(G) { return G.state === 'done' ? 'Spring has arrived' : null; },
  },
  {
    id: 'citylights', mode: 'wonder', name: 'City Lights', env: 'city', style: 'neon', key: 57,
    blurb: 'The chain runs through the streets and the town wakes up block by block.',
    cam: { pitch: 0.72, yaw: 2.2, follow: 17, spin: 0.8 }, doneDelay: 3, hint: 'Tap the glowing domino to switch the town on',
    build(B, G, rng) {
      const nx = 5, nz = 4, bw = 3.2, st = 1.7, pitch = bw + st, x0 = -(nx * pitch) / 2, z0 = -(nz * pitch) / 2;
      const WARM = ['#f2b65a', '#ee9a4d', '#f5cf78', '#6fc4f2', '#f283b4', '#8fe0a8'];
      this.blds = []; this.lit = 0;
      // serpentine street path: along each east-west street, turning at the ends
      let pts = [];
      for (let j = 0; j <= nz; j++) {
        const z = z0 + j * pitch - st / 2, L = x0 - st / 2 - 0.2, R = x0 + nx * pitch - st / 2 + 0.2, even = j % 2 === 0;
        if (j === 0) pts = P.line(L - 2.5, z, R - 1, z);
        else pts = P.concat(pts, P.line(even ? L + 1 : R - 1, z, even ? R - 1 : L + 1, z));
        if (j < nz) { const cx = even ? R - 1 : L + 1, r = pitch / 2; pts = P.concat(pts, P.arc(cx, z + r, r, -Math.PI / 2, even ? Math.PI / 2 : -Math.PI * 1.5)); }
      }
      const hue = rng();
      B.run(pts, { t: u => hue + u * 0.9, starter: true });
      // the buildings: unlit until the chain passes
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const cx = x0 + i * pitch + bw / 2, cz = z0 + j * pitch + bw / 2;
        const k = rng.int(1, 3);
        for (let n = 0; n < k; n++) {
          const w = k === 1 ? bw * 0.8 : bw * (0.36 + rng() * 0.12), h = 1.2 + rng() * rng() * 5.5 + (k === 1 ? 1.5 : 0);
          const ox = k === 1 ? 0 : (n === 0 ? -0.8 : n === 1 ? 0.8 : 0) + rng.range(-0.1, 0.1), oz = k === 1 ? 0 : (n === 2 ? 0.8 : n === 0 ? -0.7 : -0.2) + rng.range(-0.1, 0.1);
          const e = B.slab(cx + ox, h / 2, cz + oz, w, h, w, { color: '#23263a', batch: 'block' });
          B.slab(cx + ox, h + 0.06, cz + oz, w + 0.12, 0.12, w + 0.12, { color: '#14162a', ghost: true, noBounds: true });
          e.warm = rng.pick(WARM); e.hgt = h; this.blds.push(e);
        }
      }
      this.total = this.blds.length;
      return { bounds: { cx: -0.6, cz: -0.4, r: Math.hypot(nx, nz) * pitch / 2 + 2.5, ymax: 6 } };
    },
    onFall(e, G) {
      for (const b of this.blds) {
        if (b.on || Math.abs(b.x - e.x) > 3.3 || Math.abs(b.z - e.z) > 3.3) continue;
        b.on = true; this.lit++;
        b.batch.setColor(b.slot, new G.THREE.Color(b.warm)); G.glow(b, 1.1, 0.3, 2.5);
        G.audio.note(57 + [0, 3, 5, 7, 10, 12, 15][this.lit % 7], 'pad', 0.35, b.x, b.hgt, b.z);
        if (G.frameMs < 30) G.fx.burst(b.x, b.hgt + 0.2, b.z, { n: 10, color: b.warm, speed: 1.6, up: 2.5, size: 0.11, life: 1.1, grav: 0.5 });
      }
      if (e.order === G.total - 1) {
        const bd = G.bounds;
        for (let i = 0; i < 10; i++) G.after(0.5 + i * 0.38, () => G.fx.firework(bd.cx + (Math.random() - 0.5) * 22, 9 + Math.random() * 6, bd.cz + (Math.random() - 0.5) * 18));
        G.focus(bd.cx, 5, bd.cz, 5, 40);
      }
    },
    counter(G) { return G.state === 'running' || G.state === 'done' ? `${this.lit} / ${this.total} buildings lit` : null; },
  },
  {
    id: 'paint', mode: 'wonder', name: 'Paint Trails', env: 'garden', style: 'candy', key: 64,
    blurb: 'Every falling domino leaves its colour on the floor. The result is a painting.',
    cam: { pitch: 0.95, follow: 18, spin: 0.6, finish: 'top' }, hint: 'Tap the glowing domino to start painting',
    build(B, G, rng) {
      const lobes = rng.pick([5, 6, 7, 8]), turns = 3, gap = 2.9, r0 = 2.2, amp = 0.62, a0 = rng() * TAU, dir = rng() < 0.5 ? 1 : -1, pts = [];
      const N = 420;
      for (let i = 0; i <= N; i++) {
        const u = i / N, th = u * turns * TAU, r = r0 + gap * turns * u + amp * Math.min(1, u * 5) * Math.sin(th * lobes);
        pts.push([Math.cos(a0 + dir * th) * r, Math.sin(a0 + dir * th) * r]);
      }
      const hue = rng(), cyc = rng.pick([1, 1.5, 2]);
      B.run(pts, { t: u => hue + u * cyc, starter: true });
      const R = r0 + gap * turns + 2.2;
      G.fx.makePaint(0, 0, R, { rough: 0.5 });
      // marbles waiting at the rim; the last domino sets them rolling across the canvas
      this.balls = [];
      const e = pts[N], h = Math.atan2(e[1] - pts[N - 3][1], e[0] - pts[N - 3][0]);
      for (let i = 0; i < 5; i++) {
        const b = B.ball(e[0] + Math.cos(h) * (0.75 + i * 0.5), 0.26, e[1] + Math.sin(h) * (0.75 + i * 0.5), 0.24, { color: G.styles.candy.pal(hue + i * 0.17), linDamp: 0.5, angDamp: 0.5, freeze: true, mover: false });
        b.paint = hexOf(G.styles.candy.pal(hue + i * 0.17)); this.balls.push(b);
      }
      B.onStep(() => { for (const b of this.balls) { if (b.dead || b.frozen || !b.rb || b.rb.isSleeping()) continue; if (Math.hypot(b.x - (b.px ?? b.x0), b.z - (b.pz ?? b.z0)) > 0.16) { b.px = b.x; b.pz = b.z; G.fx.splat(b.x, b.z, 0.17, b.paint, 0.9, 0); } } });
      return { bounds: { cx: 0, cz: 0, r: R } };
    },
    onFall(e, G) {
      G.fx.splat(e.x + Math.cos(e.h) * 0.3, e.z + Math.sin(e.h) * 0.3, 0.36 + Math.random() * 0.16, hexOf(e.color || G.styleOf(e).pal(e.t)), 0.88, 4);
      if (e.order === G.total - 1) {
        // fling the marbles back across the painting
        this.balls.forEach((b, i) => G.after(0.15 + i * 0.22, () => { if (b.dead) return; const a = Math.atan2(-b.z, -b.x) + (i - 2) * 0.42, v = 15 + i; b.rb.wakeUp(); b.rb.setLinvel({ x: Math.cos(a) * v, y: 0, z: Math.sin(a) * v }, true); G.audio.one('pop', 0.3, 1.4 + i * 0.1, b.x, b.y, b.z); }));
        G.busy++; G.after(4.5, () => G.busy--);
      }
    },
    counter(G) { return G.state === 'done' ? 'Painting finished' : null; },
  },
];
