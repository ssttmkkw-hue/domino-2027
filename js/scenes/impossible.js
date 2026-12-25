// Mode G: Impossible Physics. Same rigid bodies, different rules.
import * as P from '../paths.js';

const TAU = Math.PI * 2;
const TOY = ['#7df9ff', '#b08bff', '#ff9df0', '#7dffb0', '#ffd86b', '#ff8a6b'];

function progression(B, x, z, h, s, steps, ratio, o = {}) {
  let last = null;
  for (let i = 0; i < steps; i++) {
    const ns = s * ratio;
    x += Math.cos(h) * 0.56 * (s + ns) / 2; z += Math.sin(h) * 0.56 * (s + ns) / 2; s = ns;
    last = B.domino(x, z, h, { s, t: (o.t0 || 0) + i * 0.03, ...(o.opt || {}) });
  }
  return { x, z, s, last };
}

// quaternion from an orthonormal basis (columns x, y, z)
function basisQ(THREE, x, y, z) {
  const m = new THREE.Matrix4().makeBasis(x, y, z), q = new THREE.Quaternion().setFromRotationMatrix(m);
  return [q.x, q.y, q.z, q.w];
}

export const impossible = [
  {
    id: 'planet', mode: 'impossible', name: 'Tiny Planet', env: 'space', style: 'candy', gravity: 0, ground: 'none', noGround: true, noMarkers: true,
    blurb: 'Gravity points at the middle of a small world. The chain runs all the way round it.',
    hint: 'Tap the glowing domino at the pole',
    build(B, G, rng) {
      const T = G.THREE, R = 7, C = [0, 9, 0], cv = new T.Vector3(...C);
      G.customGravity = { c: C, mag: 40 };
      // the planet
      const tex = new T.CanvasTexture((() => {
        const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
        g.fillStyle = '#5fb7d9'; g.fillRect(0, 0, 512, 256);
        for (let i = 0; i < 46; i++) { g.fillStyle = ['#8fd694', '#a8e0a0', '#7cc98a', '#f3e2a9'][i % 4]; g.globalAlpha = 0.9; g.beginPath(); const x = rng() * 512, y = 30 + rng() * 196, r = 10 + rng() * 34; g.ellipse(x, y, r * 1.6, r, rng() * 3, 0, 7); g.fill(); if (x < 60) { g.beginPath(); g.ellipse(x + 512, y, r * 1.6, r, 0, 0, 7); g.fill(); } }
        g.globalAlpha = 1; g.fillStyle = '#f4fbff'; g.fillRect(0, 0, 512, 16); g.fillRect(0, 240, 512, 16);
        return c;
      })());
      tex.colorSpace = T.SRGBColorSpace;
      const globe = new T.Mesh(new T.SphereGeometry(R, 64, 40), new T.MeshStandardMaterial({ map: tex, roughness: 0.85 })); globe.receiveShadow = true;
      const halo = new T.Mesh(new T.SphereGeometry(R * 1.06, 40, 24), new T.MeshBasicMaterial({ color: '#8fd3ff', transparent: true, opacity: 0.09, side: T.BackSide, depthWrite: false }));
      const planet = B.part(C[0], C[1], C[2], { type: 'fixed', obj: B.group(globe, halo), shapes: [{ ball: R, friction: 0.9, restitution: 0 }], sound: 'floor', mover: false, rad: R });
      planet.kind = G.K.STATIC;
      // a spiral from pole to pole
      const turns = 4 + rng.int(0, 1), lat0 = 1.18, dir = rng() < 0.5 ? 1 : -1, a0 = rng() * TAU, hue = rng();
      const pos = u => { const lat = lat0 - u * 2 * lat0, lon = a0 + dir * u * turns * TAU; return new T.Vector3(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)); };
      // sample by arc length
      const N = 4000, pts = []; let acc = 0, prev = pos(0), next = 0;
      for (let i = 0; i <= N; i++) { const p = pos(i / N); acc += p.distanceTo(prev) * R; prev = p; if (acc >= next) { pts.push(i / N); next += 0.5; } }
      let first = null;
      pts.forEach((u, i) => {
        const n = pos(u), t = pos(Math.min(1, u + 1e-4)).sub(pos(Math.max(0, u - 1e-4))).normalize();
        t.addScaledVector(n, -t.dot(n)).normalize();
        const z = new T.Vector3().crossVectors(t, n), p = cv.clone().addScaledVector(n, R + 0.502);
        const e = B.domino(0, 0, 0, { p: [p.x, p.y, p.z], q: basisQ(T, t, n, z), up: [n.x, n.y, n.z], t: hue + i / pts.length * 1.5 });
        if (!first) first = e;
      });
      B.starter(first);
      // little trees and a moon
      for (let i = 0; i < 26; i++) {
        const u = rng(), n = pos(u), side = new T.Vector3().crossVectors(n, new T.Vector3(0, 1, 0)).normalize(), nn = n.clone().applyAxisAngle(side, (rng() < 0.5 ? 1 : -1) * 0.105).normalize();
        const g = B.group(B.mesh('cyl', 0.05, 0.3, 0.05, '#7a563c', { p: [0, 0.15, 0] }), B.mesh('cone', 0.2, 0.5, 0.2, rng.pick(['#3f9b5a', '#58b46c', '#f29fc0']), { p: [0, 0.5, 0] }));
        g.position.copy(cv).addScaledVector(nn, R - 0.02); g.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), nn); B.deco(g);
      }
      const moon = B.mesh('ball', 0.7, 0.7, 0.7, '#e8e4d8', { rough: 0.9 }); B.deco(moon);
      B.onFrame(() => { const a = performance.now() / 5200; moon.position.set(C[0] + Math.cos(a) * 12, C[1] + Math.sin(a * 0.7) * 3, C[2] + Math.sin(a) * 12); });
      return { bounds: { cx: 0, cz: 0, r: R + 2, ymax: C[1] + R }, cam: { orbit: { c: C, r: R + 1.5 }, low: true, pitch: 0.5 } };
    },
  },
  {
    id: 'ceiling', mode: 'impossible', name: 'Falling Upward', env: 'neon', style: 'crystal',
    blurb: 'A marble takes a portal to the ceiling, where the dominoes fall up.',
    cam: { pitch: 0.2, yaw: 1.35, follow: 15, followPitch: 0.16, low: true, y: 3.2 }, doneDelay: 4, hint: 'Tap the glowing domino',
    build(B, G, rng) {
      const hue = rng(), CY = 6.4, top = CY - 0.15, K = G.K;
      const boost = (e, h, v) => { e.rb.setLinvel({ x: Math.cos(h) * v, y: 0, z: Math.sin(h) * v }, true); e.rb.setLinearDamping(0.9); e.rb.setAngularDamping(0.9); };
      // floor run A, growing at the end to shove a marble into the first portal
      const a = B.run(P.concat(P.arc(-9, -3, 3, Math.PI, Math.PI / 2), P.line(-9, 0, -4.4, 0)), { t0: hue, t1: hue + 0.2, starter: true });
      const al = a[a.length - 1], g1 = progression(B, al.x, al.z, 0, 1, 2, 1.27, { t0: hue + 0.2 });
      B.ball(g1.x + 0.56 * g1.s * 0.5 + 0.55, 0.3, 0, 0.3, { color: '#7df9ff', density: 0.8, linDamp: 0.05, track: true, glow: 0.5 });
      // ceiling: a translucent slab with a gravity-flip zone beneath it
      B.slab(1.5, CY, 0, 19, 0.3, 11, { batch: 'glass', color: '#b08bff', sound: 'glass' });
      B.gravZone(1.5, CY - 1.35, 0, 9.5, 1.2, 5.5, { g: -1 });
      B.portal(-1.6, 0.9, 0, 0, -6.4, top - 0.9, 0, 0, { r: 0.9, onPass: e => boost(e, 0, 6) });
      // ceiling run (hanging dominoes)
      const up = [0, -1, 0], opt = { gscale: -1, up };
      const hang = (pts, o) => {
        const sam = P.resample(pts, 0.5, { fit: true }), out = [];
        sam.forEach((p, i) => out.push(B.domino(0, 0, 0, { p: [p.x, top - 0.502 * (o.s || 1), p.z], q: [0, Math.sin(-p.h / 2), 0, Math.cos(-p.h / 2)], ...opt, s: o.s, t: o.t0 + (o.t1 - o.t0) * i / sam.length })));
        return out;
      };
      const c = hang(P.concat(P.line(-5.2, 0, -1, 0), P.arc(-1, 2.2, 2.2, -Math.PI / 2, 0), P.arc(3.4, 2.2, 2.2, Math.PI, 0, 0.08), P.line(5.6, 2.2, 5.6, -1.5)), { t0: hue + 0.3, t1: hue + 0.6 });
      const cl = c[c.length - 1];
      // two bigger hanging dominoes, then a ceiling marble and the portal home
      let z = cl.z, s = 1;
      for (let i = 0; i < 2; i++) { const ns = s * 1.27; z -= 0.56 * (s + ns) / 2; s = ns; B.domino(0, 0, 0, { p: [5.6, top - 0.502 * s, z], q: [0, Math.sin(Math.PI / 4), 0, Math.cos(Math.PI / 4)], ...opt, s, t: hue + 0.62 }); }
      B.ball(5.6, top - 0.3, z - 0.56 * s * 0.5 - 0.55, 0.3, { color: '#ff9df0', density: 0.8, linDamp: 0.05, gscale: -1, track: true, glow: 0.5 });
      B.portal(5.6, top - 0.9, -4.3, -Math.PI / 2, 9.2, 0.9, -4.6, Math.PI / 2, { r: 0.9, color: '#ff9df0', color2: '#7dffb0', onPass: e => { e.rb.setGravityScale(1, true); e.gscale = 1; boost(e, Math.PI / 2, 6); } });
      // floor run B to a finale of growing dominoes and a wall of light blocks
      const b = B.run(P.concat(P.line(9.2, -3.3, 9.2, 1), P.arc(6.7, 1, 2.5, 0, Math.PI / 2), P.line(6.7, 3.5, 1, 3.5)), { t0: hue + 0.65, t1: hue + 0.9 });
      const bl = b[b.length - 1], g2 = progression(B, bl.x, bl.z, Math.PI, 1, 4, 1.28, { t0: hue + 0.9 });
      B.wall(g2.x - g2.s * 0.62, 3.5, { cols: 5, rows: 7, h: Math.PI / 2, bw: 0.7, colors: TOY });
      for (let i = 0; i < 14; i++) B.balloon(g2.x - g2.s * 0.62 - 1.2 - (i % 4) * 0.8, 0.45, 2.2 + Math.floor(i / 4) * 0.85, { color: TOY[i % 6], r: 0.34, lift: -0.16, sleeping: true });
      void K;
      return { bounds: { cx: 1.5, cz: 0, r: 12.5, ymax: CY } };
    },
  },
  {
    id: 'moon', mode: 'impossible', name: 'One-Sixth Gravity', env: 'space', style: 'metal', gravity: 9,
    blurb: 'On the moon everything topples in slow, wide arcs and marbles take their time coming down.',
    cam: { pitch: 0.5, follow: 15, spin: 1.2 }, doneDelay: 7, hint: 'Tap the glowing domino',
    build(B, G, rng) {
      const hue = rng(), dir = rng() < 0.5 ? 1 : -1, a0 = rng() * TAU;
      // an outward spiral whose dominoes swell and shrink in waves
      const pts = P.spiral(0, 0, 2.2, 11.5, 2.2, a0, dir), sam = P.resample(pts, 0.25, { fit: true });
      let s = 0.6, ls = 0.6, d = 0, k = 0, tgt = 0.6, first = null, last = null;
      while (true) {
        const i = Math.min(sam.length - 1, Math.round(d / 0.25)); if (i >= sam.length - 1) break;
        const p = sam[i], e = B.domino(p.x, p.z, p.h, { s, t: hue + d / 60 });
        if (!first) first = e; last = e; ls = s; k++;
        if (k % 9 === 0) tgt = tgt < 1 ? 1.75 : 0.6;
        const ns = tgt > s ? Math.min(tgt, s * 1.22) : Math.max(tgt, s / 1.22);
        d += 0.56 * (s + ns) / 2; s = ns;
      }
      B.starter(first);
      // the last domino tips a tray of bouncy marbles off a ledge
      const h = last.h, cx = last.x + Math.cos(h) * 2.6, cz = last.z + Math.sin(h) * 2.6;
      s = ls;
      for (let i = 0; i < 4; i++) { const ns = s * 1.25, st = 0.56 * (s + ns) / 2; last = B.domino(last.x + Math.cos(h) * st, last.z + Math.sin(h) * st, h, { s: ns, t: hue + 0.5 }); s = ns; }
      const ex = last.x + Math.cos(h) * s * 0.75, ez = last.z + Math.sin(h) * s * 0.75;
      for (let i = 0; i < 40; i++) B.ball(ex + Math.cos(h) * (0.4 + (i % 5) * 0.62) - Math.sin(h) * ((Math.floor(i / 5) % 4) - 1.5) * 0.62, 0.3 + Math.floor(i / 20) * 0.6, ez + Math.sin(h) * (0.4 + (i % 5) * 0.62) + Math.cos(h) * ((Math.floor(i / 5) % 4) - 1.5) * 0.62, 0.28, { color: TOY[i % 6], restitution: 0.82, linDamp: 0.12, angDamp: 0.2, freeze: true, mover: false, glow: 0.25 });
      void cx; void cz;
    },
  },
];
