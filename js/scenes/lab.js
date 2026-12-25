// Mode F: Destruction Lab. Toy-box chaos: everything is blocks, marbles and stylised glass.
import * as P from '../paths.js';

const V = (x, y, z) => ({ x, y, z });
const TOY = ['#f25f5c', '#ffb347', '#ffe066', '#70c1b3', '#4f9dde', '#9b7ede'];

// grow (or shrink) a line of dominoes by a fixed ratio; returns the last pose and scale
function progression(B, x, z, h, s, steps, ratio, o = {}) {
  let last = null;
  for (let i = 0; i < steps; i++) {
    const ns = s * ratio;
    x += Math.cos(h) * 0.56 * (s + ns) / 2; z += Math.sin(h) * 0.56 * (s + ns) / 2; s = ns;
    last = B.domino(x, z, h, { s, t: (o.t0 || 0) + i * (o.dt || 0.02), color: o.color });
  }
  return { x, z, s, last };
}

export const lab = [
  {
    id: 'giant', mode: 'lab', name: 'Giant Steps', env: 'workshop', style: 'wood',
    blurb: 'Each domino is a little bigger than the last. The final one is the size of a house.',
    cam: { pitch: 0.5, yaw: 1.9, follow: 17 }, doneDelay: 4.5, hint: 'Tap the tiny domino',
    build(B, G, rng) {
      const hue = rng(), s0 = 0.34;
      const lead = B.run(P.wave(-17, 0, -11.6, 0, 0.5, 1.5, rng() * 6), { s: s0, spacing: 0.5, t0: hue, t1: hue + 0.2, starter: true });
      const l = lead[lead.length - 1];
      const g = progression(B, l.x, 0, 0, s0, 12, 1.262, { t0: hue + 0.2, dt: 0.035 });
      const big = g.s, x1 = g.x;
      // a toy-block town in the landing zone
      const bx = x1 + big * 0.5;
      for (let i = 0; i < 3; i++) B.tower(bx + 0.4 + i * 1.9, (i - 1) * 2.1, { levels: 5 + rng.int(0, 3), w: 1.3, density: 0.3, colors: TOY.slice(i).concat(TOY.slice(0, i)) });
      B.pyramid(bx + 2.2, -4.6, { n: 5, bs: 0.62, h: Math.PI / 2 });
      B.pyramid(bx + 2.2, 4.6, { n: 5, bs: 0.62, h: Math.PI / 2 });
      B.wall(bx + big * 1.02, 0, { cols: 9, rows: 6, h: Math.PI / 2, bw: 0.8 });
      for (let i = 0; i < 26; i++) B.ball(bx + big * 1.02 + 1.2 + rng() * 2.4, 0.3, rng.range(-4, 4), 0.3, { color: rng.pick(TOY), freeze: true, linDamp: 0.5, angDamp: 0.6, mover: false });
      for (const z of [-2.6, 2.6]) B.tower(bx + big * 1.02 + 2.4, z * 1.4, { levels: 7, w: 1.2, density: 0.3 });
      return { cam: { follow: 15 } };
    },
    onFall(e, G) {
      if (e.s > 2.4) { G.fx.burst(e.x, 0.15, e.z, { n: Math.round(8 * e.s), color: '#f6e6cc', speed: 2 + e.s, flat: true, size: 0.16, life: 0.9, grav: 1 }); G.focus(e.x + e.s, e.s * 0.4, e.z, 1.6, 10 + e.s * 4.2); }
    },
  },
  {
    id: 'avalanche', mode: 'lab', name: 'Marble Avalanche', env: 'candy', style: 'candy',
    blurb: 'One domino opens the hopper. Two hundred marbles do the rest.',
    cam: { pitch: 0.55, yaw: 2.1, follow: 20 }, doneDelay: 6, hint: 'Tap the glowing domino to open the hopper',
    build(B, G, rng) {
      const K = G.K, hue = rng(), W = 7.5, lowQ = G.lowQ;
      // hopper: a tilted tray behind a gate, feeding a pegboard ramp
      const hx0 = -13, hy0 = 9.6, hx1 = -8.2, hy1 = 8.2, rx1 = 2.6, ry1 = 0.45;
      B.ramp(hx0, hy0, 0, hx1, hy1, 0, { w: W, railH: 1.3, color: '#ffd0e0', railColor: '#ff8fb3' });
      B.slab(hx0 - 0.1, hy0 + 0.5, 0, 0.16, 1.9, W + 0.3, { color: '#ff8fb3' });
      B.ramp(hx1, hy1, 0, rx1, ry1, 0, { w: W, railH: 0.8, color: '#fff3d6', railColor: '#ffb347', friction: 0.35 });
      for (const [x, y] of [[hx0, hy0], [hx1, hy1], [-3, 4.2]]) for (const z of [-W / 2, W / 2]) B.deco(B.mesh('cyl', 0.12, y, 0.12, '#ff8fb3', { p: [x, y / 2 - 0.1, z] }));
      // pegs on the ramp
      const dx = rx1 - hx1, dy = ry1 - hy1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, q = [0, 0, Math.sin(Math.atan2(dy, dx) / 2), Math.cos(Math.atan2(dy, dx) / 2)];
      for (let r = 0; r < 5; r++) for (let c = 0; c < 6; c++) {
        const d = 2.2 + r * 2.1, z = (c - 2.5 + (r % 2 ? 0.5 : 0)) * 1.2;
        if (Math.abs(z) > W / 2 - 0.4) continue;
        B.slab(hx1 + ux * d - uy * 0.22, hy1 + uy * d + ux * 0.22, z, 0.26, 0.5, 0.26, { q, color: TOY[(r + c) % 6], friction: 0.2, restitution: 0.35, sound: 'plastic' });
      }
      const gate = B.gate(hx1 + 0.05, hy1 + 0.85, 0, 0.16, 1.7, W - 0.1, { color: '#ef476f', move: [0, 2.2, 0], dur: 0.5 });
      const balls = [], nb = lowQ ? 120 : 210;
      for (let i = 0; i < nb; i++) {
        const lx = i % 6, lz = Math.floor(i / 6) % 11, ly = Math.floor(i / 66), u = 0.25 + lx * 0.66, r = 0.2 + rng() * 0.1;
        balls.push(B.ball(hx1 - 0.45 - u * 0.965, hy1 + 0.5 + u * 0.26 + ly * 0.66, (lz - 5) * 0.64 + (ly % 2) * 0.2, r, { color: rng.pick(TOY), freeze: true, linDamp: 0.07, angDamp: 0.12, restitution: 0.35, mover: false, ccd: false, batch: 'ball' }));
      }
      // the trigger: a short chain that climbs nothing and simply presses the button
      B.run(P.concat(P.line(-4, 9.5, -9, 9.5), P.arc(-9, 7.5, 2, Math.PI / 2, Math.PI), P.line(-11, 7.5, -11, 5.6)), { t0: hue, t1: hue + 0.3, starter: true });
      B.domino(-11, 5.0, -Math.PI / 2, { s: 1.3, t: hue + 0.32 });
      B.button(-11, 0, 3.95, { r: 0.5, filter: e => e.kind === K.DOMINO, onPress: () => {
        G.mark('gate'); gate.open(); for (const b of balls) if (!b.dead) b.rb.wakeUp();
        G.focus(0, 2.5, 0, 5, 27); G.busy++; G.after(8, () => G.busy--);
      } });
      // the playfield: clusters of dominoes, towers and pyramids waiting for the flood
      for (let j = 0; j < 7; j++) {
        const z = (j - 3) * 1.36;
        let x = rx1 + 1.3 + rng() * 0.6;
        while (x < rx1 + 13) {
          const k = rng();
          if (k < 0.1 && x > rx1 + 3 && x < rx1 + 11.5) { B.tower(x + 0.6, z, { levels: 3 + rng.int(0, 2), w: 0.9, bh: 0.32, density: 0.2 }); x += 1.9; }
          else if (k < 0.17 && x < rx1 + 11.5) { B.pyramid(x + 0.5, z, { n: 3, bs: 0.42, h: Math.PI / 2 }); x += 1.7; }
          else { const n = 3 + rng.int(0, 5); for (let i = 0; i < n && x < rx1 + 13; i++, x += 0.52) B.domino(x, z + Math.sin(x * 1.3 + j) * 0.12, 0, { t: hue + (x - rx1) / 26 + j * 0.02 }); x += 0.25; }
        }
      }
      for (const z of [-5.2, 5.2]) B.slab(rx1 + 7, 0.3, z, 14, 0.6, 0.2, { color: '#ffd0e0' });
      B.slab(rx1 + 14.2, 0.3, 0, 0.2, 0.6, 10.6, { color: '#ffd0e0' });
    },
  },
  {
    id: 'gallery', mode: 'lab', name: 'Glass Gallery', env: 'neon', style: 'glass',
    blurb: 'Coloured panes, a wrecking ball and a rack of marbles. Nothing here is precious.',
    cam: { pitch: 0.5, yaw: 1.2, follow: 16 }, doneDelay: 5, hint: 'Tap the glowing domino',
    build(B, G, rng) {
      const K = G.K, hue = rng(), GL = ['#7df9ff', '#ff7ad9', '#b08bff', '#7dffb0', '#ffd86b', '#ff8a6b'];
      // act 1: a line with side branches that each topple a growing run through a pane
      const main = B.run(P.line(-16, 0, -1.2, 0), { t0: hue, t1: hue + 0.4, starter: true });
      let n = 0;
      for (const e of main) {
        if (e.order < 5 || (e.order - 5) % 7 !== 0 || n >= 4) continue;
        const sg = n % 2 ? 1 : -1, h = sg * 0.66, c = Math.cos(h), s = Math.sin(h);
        const br = B.run(P.line(e.x + c * 0.5, e.z + s * 0.5, e.x + c * 2.4, e.z + s * 2.4), { t0: hue + 0.5 + n * 0.08 });
        const b = br[br.length - 1], g = progression(B, b.x, b.z, h, 1, 3, 1.28, { t0: hue + 0.55 + n * 0.08 });
        B.pane(g.x + c * (0.4 * g.s + 0.25), g.z + s * (0.4 * g.s + 0.25), h, { w: 2.6, hgt: 3, color: GL[n % 6], nx: 3, ny: 4 });
        n++;
      }
      // act 2: wrecking ball through three panes in a row
      B.button(-0.5, 0, 0, { r: 0.45, filter: e => e.kind === K.DOMINO, onPress: () => { G.mark('ball'); pend.release(); G.focus(3.4, 2, 0, 3, 17); } });
      const pend = B.pendulum(4.2, 6.4, 0, { len: 5.3, h: Math.PI, angle: 1.25, r: 0.7, density: 6, frameW: 2.3, color: '#ff7ad9' });
      for (let i = 0; i < 3; i++) B.pane(5.4 + i * 1.5, 0, 0, { w: 2.4, hgt: 2.6 + i * 0.3, color: GL[(i + 1) % 6], nx: 3, ny: 4, strength: 0.6 });
      // the ball then knocks a second line into motion
      const second = B.run(P.concat(P.line(10.4, 0, 12.5, 0), P.arc(12.5, 2.5, 2.5, -Math.PI / 2, 0), P.line(15, 2.5, 15, 6.4)), { t0: hue + 0.6, t1: hue + 0.8 });
      B.domino(15, 7.0, Math.PI / 2, { s: 1.3, t: hue + 0.82 });
      // act 3: a rack of marbles rolls into a wall of glass
      const ry = 3.4, rz0 = 13.5, rz1 = 6.2, W = 6.4;
      B.ramp(5, ry + 0.9, rz0 + 3.2, 5, ry, rz0, { w: W, railH: 0.9, color: '#2a2350', railColor: '#7df9ff' });
      B.ramp(5, ry, rz0, 5, 0.12, rz1, { w: W, railH: 0.5, color: '#2a2350', railColor: '#b08bff', friction: 0.5 });
      for (const [x, z, y] of [[5 - W / 2, rz0, ry], [5 + W / 2, rz0, ry], [5 - W / 2, rz0 + 3.2, ry + 0.9], [5 + W / 2, rz0 + 3.2, ry + 0.9]]) B.deco(B.mesh('cyl', 0.1, y, 0.1, '#7df9ff', { p: [x, y / 2 - 0.1, z], extra: { emissive: '#7df9ff', emissiveIntensity: 0.8 } }));
      const gate = B.gate(5, ry + 0.75, rz0, W - 0.1, 1.5, 0.14, { color: '#ff7ad9', move: [0, 2, 0], dur: 0.45 });
      const balls = [];
      for (let i = 0; i < (G.lowQ ? 30 : 48); i++) balls.push(B.ball(5 + ((i % 8) - 3.5) * 0.74, ry + 0.6 + Math.floor(i / 24) * 0.7 + (Math.floor(i / 8) % 3) * 0.2, rz0 + 0.5 + (Math.floor(i / 8) % 3) * 0.72, 0.3, { color: GL[i % 6], batch: 'glassball', freeze: true, linDamp: 0.2, angDamp: 0.3, mover: false, ccd: false, sound: 'glass', density: 2.6 }));
      B.button(15, 0, 8.05, { r: 0.5, filter: e => e.kind === K.DOMINO, onPress: () => { G.mark('rack'); gate.open(); for (const b of balls) if (!b.dead) b.rb.wakeUp(); G.focus(5, 1.5, 5, 5, 22); G.busy++; G.after(5, () => G.busy--); } });
      for (let i = 0; i < 5; i++) B.pane(5 + (i - 2) * 1.32, 3.6 - (i % 2) * 0.9, Math.PI / 2, { w: 1.26, hgt: 2.2 + (i % 3) * 0.5, color: GL[i % 6], nx: 2, ny: 4, strength: 0.5 });
      void second;
    },
  },
];
