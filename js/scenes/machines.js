// Mode B: Rube Goldberg chain reaction machines
import * as P from '../paths.js';

const V = (x, y, z) => ({ x, y, z });

export const machines = [
  {
    id: 'longway', mode: 'machine', name: 'The Long Way Round', env: 'workshop', style: 'wood',
    blurb: 'Marble run, hammer, cannon, funnel, toy train, pendulum and balloons.',
    cam: { pitch: 0.62, yaw: 1.2, follow: 15 }, doneDelay: 4,
    build(B, G, rng) {
      const K = G.K, hue = rng();
      // A: a high shelf with the first dominoes and a waiting marble
      B.slab(-9.5, 3.1, -6, 5.9, 0.2, 1.5, { color: '#d9b38c' });
      for (const x of [-12, -7.2]) for (const z of [-6.55, -5.45]) B.deco(B.mesh('cyl', 0.09, 3, 0.09, '#8a6a4c', { p: [x, 1.5, z] }));
      B.run(P.line(-12, -6, -7.3, -6), { y: 3.2, t0: hue, t1: hue + 0.1, starter: true });
      const marble = B.ball(-6.42, 3.575, -6, 0.4, { color: '#3d8bbf', linDamp: 0.55, track: true, density: 2.4 });
      // B: a rail track winding down
      const tr = [[-6.72, 3.2, -6], [-1, 2.55, -6]];
      for (let i = 1; i <= 6; i++) { const a = -Math.PI / 2 + i / 6 * Math.PI / 2; tr.push([-1 + Math.cos(a) * 2.5, 2.55 - i * 0.05, -3.5 + Math.sin(a) * 2.5]); }
      tr.push([1.5, 1.6, 2]);
      for (let i = 1; i <= 6; i++) { const a = i / 6 * Math.PI / 2; tr.push([-1 + Math.cos(a) * 2.5, 1.6 - i * 0.05, 2 + Math.sin(a) * 2.5]); }
      tr.push([-5.2, 0.55, 4.5], [-6.6, 0.5, 4.5]);
      B.track(tr, { w: 1.0, railH: 0.62, color: '#e7c9a0' });
      for (const p of [tr[1], tr[7], tr[8], tr[14], tr[15]]) B.deco(B.mesh('cyl', 0.08, p[1], 0.08, '#8a6a4c', { p: [p[0], p[1] / 2 - 0.1, p[2]] }));
      // C: ground dominoes to the hammer
      B.run(P.line(-7.9, 4.5, -11.4, 4.5), { t0: hue + 0.15, t1: hue + 0.25 });
      B.hammer(-12.05, 4.5, Math.PI, { len: 2.5 });
      // D: the hammer hits a button that fires the cannon
      const shot = B.ball(-14.6, 0.75, 6.6, 0.36, { color: '#ef476f', linDamp: 0, track: true, density: 2 });
      const tube = B.mesh('cyl', 0.5, 1.0, 0.5, '#2f3440', { p: [-14.6, 0.42, 6.6], metal: 0.6, rough: 0.4 }); B.deco(tube);
      B.slab(-14.6, 0.2, 6.6, 0.8, 0.4, 0.8, { color: '#2f3440', invisible: true });
      B.button(-14.55, 0, 4.5, { r: 0.6, filter: e => e.kind === K.PART, onPress: () => {
        G.mark('cannon'); shot.rb.setLinvel(V(6.6, 22.2, 4.4), true);
        G.fx.burst(-14.6, 1.1, 6.6, { n: 18, color: '#ffe2a0', speed: 3, up: 5, size: 0.14, life: 0.7 }); G.audio.one('pop', 0.8, 0.8, -14.6, 1, 6.6); G.audio.buzz(16);
      } });
      // E: funnel onto a button that starts the train
      B.funnel(-8, 1.5, 11, { rTop: 2.2, rBot: 0.58, hgt: 1.15 });
      let train;
      B.button(-8, 0, 11, { r: 0.7, filter: e => e.kind === K.BALL, onPress: e => { G.mark('train'); train.go(); e.track = false; e.rb.setLinearDamping(2.5); e.rb.setAngularDamping(2.5); } });
      // F: toy train
      const rails = P.concat(P.line(-4.5, 11.6, 3, 11.6), P.arc(3, 8.6, 3, Math.PI / 2, 0), P.line(6, 8.6, 6, 6.95));
      train = B.train(rails, { speed: 4.2, cars: 2 });
      let z = 6.35, s = 1.5; B.domino(6, z, -Math.PI / 2, { s, t: hue + 0.35 });
      for (const ns of [1.25, 1.0]) { z -= 0.56 * (s + ns) / 2; s = ns; B.domino(6, z, -Math.PI / 2, { s, t: hue + 0.37 }); }
      // G: a run that ends by pressing the pendulum release
      const g = B.run(P.concat(P.line(6, z - 0.5, 6, 2.5), P.arc(8.5, 2.5, 2.5, Math.PI, Math.PI * 1.5), P.line(8.5, 0, 10.4, 0)), { t0: hue + 0.4, t1: hue + 0.6 });
      const pend = B.pendulum(13.2, 4.3, -1.8, { len: 3.35, h: -Math.PI / 2, angle: -1.15, r: 0.5 });
      B.button(11.1, 0, 0, { r: 0.45, filter: e => e.kind === K.DOMINO, onPress: () => { G.mark('pendulum'); pend.release(); G.focus(13.2, 1.5, -2.5, 2.2, 16); } });
      // H: the bob sweeps into a fork that circles the balloon crate
      const lane = B.run(P.line(13.2, -2.3, 13.2, -5.2), { t0: hue + 0.62, t1: hue + 0.68 });
      const end = lane[lane.length - 1], [fa, fb] = P.fork(end.x, end.z, -Math.PI / 2);
      const cx = 13.2, cz = -9.6, R = 2.7;
      for (const [f, sg] of [[fa, -1], [fb, 1]]) {
        const th = sg > 0 ? -Math.PI / 2 + 0.55 : Math.PI * 1.5 - 0.55;
        const ap = P.pose(cx + Math.cos(th) * R, cz + Math.sin(th) * R, sg > 0 ? Math.atan2(-Math.cos(th), Math.sin(th)) : Math.atan2(Math.cos(th), -Math.sin(th)));
        const pts = P.concat(P.bezier(f, P.pose(cx + sg * R, cz, -Math.PI / 2), 0.5), P.arc(cx, cz, R, sg > 0 ? 0 : Math.PI, th).slice(1), P.bezier(ap, P.pose(cx + sg * 0.3, cz - R - 1.0, -Math.PI / 2 - sg * 0.35), 0.4).slice(1));
        B.run(pts, { t0: hue + 0.7, t1: hue + 0.95 });
      }
      B.domino(cx, cz - R - 1.5, -Math.PI / 2, { s: 1.3, t: hue + 0.97 });
      // balloon crate with a sliding lid
      const cw = 1.5, ch = 1.5;
      for (const [dx, dz, sx, sz] of [[-cw, 0, 0.12, cw * 2], [cw, 0, 0.12, cw * 2], [0, -cw, cw * 2, 0.12], [0, cw, cw * 2, 0.12]]) B.slab(cx + dx, ch / 2, cz + dz, sx, ch, sz, { color: '#e7c9a0' });
      const lid = B.gate(cx, ch + 0.06, cz, cw * 2 + 0.2, 0.12, cw * 2 + 0.2, { color: '#c98a4b', move: [3.4, 0, 0], dur: 0.7 });
      const cols = ['#ff5d8f', '#ffd23f', '#7bdc4c', '#35c6ff', '#b57bff', '#ff9a3c'], balloons = [];
      for (let i = 0; i < 12; i++) balloons.push(B.balloon(cx - 0.75 + (i % 3) * 0.75, 0.45 + Math.floor(i / 9) * 0.8, cz - 0.9 + (Math.floor(i / 3) % 3) * 0.9 + (i > 8 ? 0.4 : 0), { color: cols[i % 6], r: 0.36 }));
      B.button(cx, 0, cz - R - 2.7, { r: 0.5, filter: e => e.kind === K.DOMINO, onPress: () => {
        G.mark('balloons'); lid.open(); for (const b of balloons) if (!b.dead) b.rb.wakeUp();
        G.focus(cx, 4, cz, 5, 20);
        for (let i = 0; i < 6; i++) G.after(0.8 + i * 0.45, () => G.fx.firework(cx + (Math.random() - 0.5) * 9, 6 + Math.random() * 4, cz + (Math.random() - 0.5) * 7));
      } });
    },
  },
];

// 同一枚红按钮，分别接通列车、摆锤和弹珠滑道。后半程由真实碰撞接力。
function relay(id, name, zh, env, style, setup) {
  return {
    id, name, zh, env, style, hint: 'tap',
    cam: { pitch: 0.78, yaw: 0.32, follow: 12, spin: 0 },
    build(B, G) {
      const start = setup(B, G);
      B.run(P.line(-15, 0, -8.7, 0), { starter: true, t0: 0.05, t1: 0.32 });
      B.button(-8, 0, 0, { filter: e => e.kind === G.K.DOMINO, onPress() {
        G.mark(id);
        start();
      } });
    },
  };
}

export const relays = [
  relay('freight', 'Freight Switchback', '折返货运', 'workshop', 'wood', (B, G) => {
    const outbound = B.train(P.line(-7, 0, 1, 0), { cars: 2, color: '#e96e38' });
    B.run(P.line(1.65, 0, 6.35, 0), { t0: 0, t1: 0.15 });
    const hammer = B.hammer(7, 0, 0, { len: 2.5 });
    const inbound = B.train(P.line(10, 3, 1, 3), { cars: 1, color: '#289ac4', speed: 5 });
    B.button(9.5, 0, 0, { color: '#289ac4', filter: e => e === hammer, onPress() {
      G.mark('inbound');
      inbound.go();
    } });
    const lane = B.run(P.line(0.35, 3, -6.3, 3), { t0: 0.5, t1: 0.68 });
    const bob = B.pendulum(-7, 4.3, 6, { len: 3.35, angle: -1.15, r: 0.5, color: '#ffc260' });
    B.button(-7, 0, 3, { color: '#ffc260', filter: e => e === lane.at(-1), onPress() {
      G.mark('swing');
      bob.release();
    } });
    B.run(P.line(-6.45, 6, 7, 6), { t0: 0.13, t1: 0.43 });
    B.pyramid(7.72, 6, { n: 5, bs: 0.38, depth: 0.16, h: Math.PI / 2 });
    return outbound.go;
  }),
  relay('drawbridge', 'Drawbridge Return', '吊桥折返', 'garden', 'ceramic', (B, G) => {
    const outward = B.bridge(-7, 0.12, 0, 0, { color: '#ef9954' });
    const back = B.bridge(2, 0.12, 5, Math.PI, { color: '#40bfb0' });
    const bend = B.run(P.concat(P.line(-3, 0, 9, 0), P.arc(9, 2.5, 2.5, -Math.PI / 2, Math.PI / 2),
      P.line(9, 5, 3.7, 5)), { t0: 0.04, t1: 0.48 });
    B.button(3, 0, 5, { color: '#40bfb0', filter: e => e === bend.at(-1), onPress() {
      G.mark('return');
      back.release();
    } });
    B.run(P.line(-2, 5, -13, 5), { t0: 0.48, t1: 0.85 });
    B.pyramid(-13.72, 5, { n: 5, bs: 0.38, depth: 0.16, h: Math.PI / 2 });
    return outward.release;
  }),
  relay('junction', 'Twin Rail Junction', '双轨会车', 'winter', 'ceramic', (B, G) => {
    const hammer = B.pendulum(6, 4.3, 0, { len: 3.35, angle: -1.15, r: 0.5, color: '#ffca52' });
    const arrived = new Set();
    const trains = [-1, 1].map(side => {
      const z = side * 2.4, color = side < 0 ? '#35a7ed' : '#f96748';
      const train = B.train(P.line(-7, z, -1, z), { cars: 1, speed: side < 0 ? 5 : 3, color });
      const lane = B.run(P.line(-0.35, z, 5.3, z), { t0: side < 0 ? 0.5 : 0, t1: side < 0 ? 0.7 : 0.18 });
      // 仅本轨尾牌能解锁，重复接触不能替代另一轨。
      B.button(6, 0, z, { color, filter: e => e === lane.at(-1), onPress() {
        if (arrived.has(side)) return;
        arrived.add(side);
        G.mark(side < 0 ? 'blue' : 'red');
        if (arrived.size === 2) {
          G.mark('hammer');
          hammer.release();
        }
      } });
      return train;
    });
    B.run(P.line(6.55, 0, 14, 0), { t0: 0.12, t1: 0.48 });
    B.pyramid(15.3, 0, { n: 5, h: Math.PI / 2 });
    return () => trains.forEach(train => train.go());
  }),
  relay('express', 'Snow Express', '雪国列车', 'winter', 'ceramic', B => {
    const train = B.train(P.smooth([[-7, 0], [-3, 0], [0, 2.5], [3, 2.5], [5, 2.5]]), { cars: 1 });
    B.run(P.concat(P.line(5.65, 2.5, 11, 2.5), P.arc(11, 0, 2.5, Math.PI / 2, -Math.PI / 2), P.line(11, -2.5, 1, -2.5)), { t0: 0.5, t1: 1 });
    return train.go;
  }),
  relay('chimes', 'Twin Chimes', '双摆报时', 'night', 'crystal', (B, G) => {
    const swings = [-1, 1].map(side => {
      const z = side * 2;
      const bob = B.pendulum(-4, 4.3, z, { len: 3.35, angle: -1.15, r: 0.5, color: side > 0 ? '#ffc260' : '#79d6ff' });
      const line = B.run(P.line(-3.45, z, 11, z), { t0: side > 0 ? 0 : 0.5, t1: side > 0 ? 0.4 : 0.9 });
      line.forEach((e, i) => { if (i % 5 === 0) e.note = 60 + (side > 0 ? 7 : 0) + [0, 2, 4, 7, 9, 12][i / 5]; });
      return bob;
    });
    return () => { swings[0].release(); G.after(0.48, swings[1].release); };
  }),
  relay('slide', 'Marble Slide', '弹珠滑梯', 'candy', 'candy', B => {
    B.ramp(-7, 3, 0, 3, 0, 0, { w: 1.1, railH: 0.7, color: '#ffe398', railColor: '#fc718e' });
    for (const x of [-7, -4, -1]) {
      const h = (3 - x) * 0.3;
      B.deco(B.mesh('cyl', 0.16, h, 0.16, '#76b8cf', { p: [x, h / 2, 0] }));
    }
    const ball = B.ball(-6.5, 3.32, 0, 0.44, { track: true, ccd: true, linDamp: 0.45 });
    B.run(P.line(3.7, 0, 14, 0), { t0: 0.4, t1: 1 });
    B.pyramid(15.3, 0, { n: 5, h: Math.PI / 2 });
    return () => ball.rb.wakeUp();
  }),
];
