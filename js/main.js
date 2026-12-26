// Domino Wonderland, New Year Edition: boot, main loop and the level flow.
import * as THREE from 'three';
import { Game, K, RAPIER } from './engine.js';
import { makeBuilder } from './build.js';
import { addGadgets } from './gadgets.js';
import { Env } from './env.js';
import { CameraRig } from './camera.js';
import { FX } from './fx.js';
import { Audio } from './audio.js';
import { LEVELS, CATS } from './scenes/index.js';
import { initUI } from './ui.js';

const G = new Game();
const canvas = document.getElementById('view');
const params = new URLSearchParams(location.search);
G.headless = params.has('headless');

const app = {
  G, LEVELS, CATS, ix: 0, seed: 1, slow: false, busy: false, best: 0,
  level() { return LEVELS[this.ix]; },
  plays: {},
  seedOf(def) { return this.seed + (def.seedBase || 0) + (def.reseed ? this.plays[def.id] || 0 : 0); },
  speed() { return this.slow ? 0.5 : 1; },
  go(ix, { veil = true, intro = true } = {}) {
    if (ix < 0 || ix >= LEVELS.length || this.busy) return;
    const run = () => {
      this.ix = ix; this.best = Math.max(this.best, ix);
      G.load(LEVELS[ix], this.seedOf(LEVELS[ix]), { intro });
      this.busy = false;
      document.getElementById('veil').classList.remove('on');
    };
    if (veil && !G.headless && G.state !== 'boot') { this.busy = true; document.getElementById('veil').classList.add('on'); setTimeout(run, 320); } else run();
  },
  next() { if (this.ix + 1 < LEVELS.length) this.go(this.ix + 1); else this.restart(); },
  restart() { this.seed = this.seed === 1 ? 2 : 1; this.go(0); },
  playPause() {
    G.audio.unlock();
    if (G.state === 'ready') G.start();
    else if (G.state === 'running') { G.paused = !G.paused; G.emit('pause', G.paused); }
    else if (G.state === 'done') this.reset();
  },
  // rewind (time runs backwards), then set the level up again
  reset() {
    if (this.busy) return;
    G.paused = false;
    const reload = () => { this.busy = false; G.load(this.level(), this.seedOf(this.level()), { intro: false }); };
    if ((G.state === 'running' || G.state === 'done') && G.simT > 0.4) { this.busy = true; G.slowFx = 1; G.audio.one('whoosh', 0.35, 1.6 / G.rwDurGuess()); G.rewind(reload); }
    else if (G.state !== 'rewinding') reload();
  },
  toggleSlow() { this.slow = !this.slow; G.timeScale = this.speed(); G.audio.rate = this.slow ? 0.84 : 1; G.emit('speed', G.timeScale); },
  toggleSound() { const v = !G.audio.on.sfx; G.audio.setOn('sfx', v); G.audio.setOn('music', v); G.audio.setOn('haptic', v); if (v) G.audio.unlock(); return v; },
};
G.rwDurGuess = () => Math.max(1.1, Math.min(3.0, G.simT * 0.28));

async function boot() {
  try { await G.init(canvas); } catch (err) {
    document.getElementById('loadMsg').textContent = /^zh/i.test(navigator.language || '') ? '当前浏览器无法启动 3D 物理引擎，请换一个浏览器打开。' : 'This browser could not start the 3D physics engine. Please try another browser.';
    console.error(err); return;
  }
  G.RAPIER = RAPIER; G.THREE = THREE; G.K = K;
  const audio = G.audio = new Audio();
  const env = G.env = new Env(G);
  const cam = G.cam = new CameraRig(G, canvas);
  const fx = G.fx = new FX(G);
  G.B = makeBuilder(G); addGadgets(G.B, G);
  G.app = app;

  audio.listener = (x, y, z) => {
    const v = new THREE.Vector3(x, y, z), d = v.distanceTo(G.camera.position);
    v.project(G.camera);
    return { pan: Math.max(-1, Math.min(1, v.x)) * 0.6, gain: Math.max(0.3, Math.min(1.1, 1.45 - 0.5 * d / Math.max(6, cam.dist))) };
  };

  // --- events -> sound and effects ---
  const rank = e => (e.kind === K.DOMINO ? 4 : e.kind === K.BALL ? 3 : e.kind === K.BLOCK ? 2 : e.kind === K.PART ? 1 : 0);
  const fxOK = () => G.frameMs < 30;
  G.on('contact', (a, b, sp) => {
    const e = rank(a) >= rank(b) ? a : b, o = e === a ? b : a;
    if (!e.dynamic) return;
    if ((e.sndN || 0) > 4 || G.simT - (e.sndT ?? -1) < 0.06) return;
    e.sndT = G.simT; e.sndN = (e.sndN || 0) + 1;
    let kind, size = e.s || 1, vol = G.def.quiet || 1, tone = 0;
    if (e.kind === K.DOMINO) {
      kind = G.styleOf(e).sound;
      // neighbouring dominoes are tuned a little apart, so a run sounds like a stick drawn along a fence
      tone = Math.sin(e.order * 0.37) * 1.5 + Math.sin(e.order * 0.05) * 1.5;
      if (!o.dynamic) { vol *= 0.35; size *= 1.5; }
    } else kind = e.sound || 'block';
    audio.impact(kind, sp * vol, e.x, e.y, e.z, size, tone);
    if (size > 2.2 && sp > 3) { audio.buzz(12); if (fxOK()) fx.burst(e.x, Math.max(0.1, e.y - (e.sy || 1) * 0.4), e.z, { n: 6, color: '#fff6e0', speed: 2.2, flat: true, size: 0.13, life: 0.6, grav: 1 }); }
  });
  G.on('hit', (e, sp) => {
    if (e.note == null) return;
    const st = G.styleOf(e);
    audio.note(e.note, e.timbre || G.def.timbre || st.note, (e.soft ? 0.34 : 0.48) + Math.min(0.3, sp * 0.05), e.x, e.y, e.z, null, audio.hitTime);
    G.glow(e, e.soft ? 0.3 : 0.6, env.def.glowOnFall || 0.06, 2.6);
    if (!e.soft && fxOK()) fx.burst(e.x, e.y + 0.4, e.z, { n: 2, color: '#' + (e.color || st.pal(e.t)).getHexString(), speed: 1.2, up: 1.5, size: 0.09, life: 0.8, grav: 1.5 });
  });
  G.on('fall', e => {
    if (e.field && e.color2) {
      G.glow(e, 0.46, 0.085, 4);
      if (!cam.cfg.revealed) {
        cam.reveal(G.ents.filter(p => p.field && p.color2));
        ui.fitPicture();
      }
      return;
    }
    const g = env.def.glowOnFall; if (g && e.note == null && !e.field) G.glow(e, 0.5, g, 2.4); });
  G.on('push', e => {
    if (e.field) return;
    audio.unlock();
    // 首牌在推下时起音，后续碰撞由 hit 标记去重。
    if (G.def.cat === 'music' && !e.hit && (e.note || e.chord)) {
      e.hit = true;
      G.onHit(e, null, 4);
    } else audio.one('tick', 0.4, 1, e.x, e.y, e.z);
    audio.buzz(8);
    fx.ring(e.x, Math.max(0.02, e.y - (e.sy || 1) / 2), e.z, '#ffe2a0', 1.2 * (e.s || 1));
  });
  G.on('load', (def, res) => {
    env.set(def.env || 'workshop', { instant: true, bounds: G.bounds });
    env.fadeRate = 2.2;
    cam.setMode('cine');
    cam.frame(G.bounds, { ...(def.cam || {}), ...(res.cam || {}) }, true);
    fx.showMarkers(G.starters.slice(0, 4));
    audio.setScored(def.cat === 'music' || def.last);
    audio.setKey(def.key ?? 60, def.scale, def.melody !== false);
    G.timeScale = app.speed(); G.slowFx = 1; G.liftGoal = null;
  });
  G.on('start', () => { for (const e of G.starters) if (e.batch && !e.dead) G.glow(e, 0.4, 0, 3); });
  G.on('done', () => {
    cam.finishPicture();
    app.plays[G.def.id] = (app.plays[G.def.id] || 0) + 1;
    G.slowFx = 1;
    if (G.def.onDone) { G.def.onDone(G); return; }
    const world = G.world;
    const celebrating = () => G.world === world && G.state === 'done' && !app.busy && !document.hidden;
    const b = G.bounds, cols = ['#ffe2a0', '#ffffff', '#ffc9a0'];
    for (let i = 0; i < 3; i++) setTimeout(() => { if (celebrating()) fx.burst(b.cx + (Math.random() - 0.5) * b.r, 1 + Math.random() * 2, b.cz + (Math.random() - 0.5) * b.r, { n: 16, colors: cols, speed: 3, up: 3, size: 0.11, life: 1.5, grav: 2 }); }, i * 200);
    [0, 4, 7, 12].forEach((n, i) => setTimeout(() => celebrating() && audio.note((G.def.key ?? 60) + 12 + n, 'bell', 0.24 - i * 0.02), i * 130));
  });
  G.on('rewind', (ts, u) => fx.rewind(ts, u));

  cam.onTap = ([x, y]) => { audio.unlock(); G.tap(x, y); };

  // audio may only start after a touch; WeChat also signals when its bridge is ready
  const unlock = () => audio.unlock();
  for (const ev of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(ev, unlock, { capture: true, passive: true });
  document.addEventListener('WeixinJSBridgeReady', unlock, false);
  let last = null;
  document.addEventListener('visibilitychange', () => {
    // 切回前台后重新采样帧间隔，避免把后台时间算进倒放、镜头和画质判定。
    last = null;
    audio.background(document.hidden);
    if (document.hidden && G.state === 'running' && !G.paused) {
      G.paused = true;
      G.emit('pause', true);
    }
  });

  const ui = initUI(app, { audio });
  app.ui = ui;

  const want = params.get('level') || '1', byId = LEVELS.findIndex(l => l.id === want);   // ?level=7 or ?level=jasmine
  let start = byId >= 0 ? byId : +want - 1;
  if (params.get('seed')) app.seed = +params.get('seed');
  try { const hot = window.claude?.hot?.data; if (hot && hot.ix != null && !params.get('level')) start = hot.ix; window.claude?.hot?.snapshot?.(() => ({ ix: app.ix })); } catch (e) { /* no hot state */ }
  app.go(Math.max(0, Math.min(LEVELS.length - 1, start | 0)), { veil: false });

  document.getElementById('loading').classList.add('done');
  setTimeout(() => document.getElementById('loading').remove(), 900);

  // --- main loop ---
  let slowN = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    if (document.hidden) return;
    if (last === null) { last = now; return; }
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (dt <= 0) return;
    G.frameMs += (dt * 1000 - G.frameMs) * 0.05;
    G.frame(dt);
    const lg = G.liftGoal ?? G.liftBase ?? 0;
    if (Math.abs(lg - G.viewLift) > 0.0015) { G.viewLift += (lg - G.viewLift) * Math.min(1, dt * 1.8); G.applyLift(); }
    cam.update(dt);
    env.update(dt, cam.t, cam.dist);
    fx.update(dt, G.paused || G.state === 'rewinding' ? 0 : dt * G.timeScale * (G.slowFx || 1));
    audio.frame(dt);
    G.render();
    ui.frame(dt);
    // adaptive quality: step down if the device cannot keep up
    if (!G.headless && G.frameMs > 27) {
      if (++slowN > 80 && G.qLevel < 3) {
        slowN = 0; G.qLevel++;
        if (G.qLevel === 1) G.pr = Math.max(1, G.pr * 0.78);
        else if (G.qLevel === 2) G.pr = Math.max(0.85, G.pr * 0.85);
        else { G.sun.shadow.mapSize.set(1024, 1024); if (G.sun.shadow.map) { G.sun.shadow.map.dispose(); G.sun.shadow.map = null; } }
        G.resize(); env.apply(); G.frameMs = 18;
      }
    } else slowN = Math.max(0, slowN - 1);
  }
  requestAnimationFrame(tick);

  // --- test hooks (headless stepping without rendering) ---
  window.DW = {
    app, G, cam, env,
    sim(seconds = 60, push = true, hh = 0) {
      if (G.state === 'intro') { for (const e of G.ents) G.writeEnt(e, 1); G.state = 'ready'; }
      if (push && G.state === 'ready') G.start();
      const h = hh || G.baseH; let n = 0; const t0 = performance.now();
      while (G.simT < seconds && (G.state === 'running' || G.state === 'ready') && n < seconds * 260) {
        G.stepOnce(h); n++;
        if (G.busy > 0 || G.timers.length) G.lastAct = G.simT;
        if (G.state === 'running' && G.simT - G.lastAct > (G.def.doneDelay || 2.4)) { G.state = 'done'; break; }
      }
      const standing = G.ents.filter(e => e.kind === K.DOMINO && !e.dead && !e.fallen);
      return { scene: G.def.id, fallen: G.fallen, total: G.total, simT: +G.simT.toFixed(2), ms: Math.round(performance.now() - t0), state: G.state, marks: G.marks, standing: standing.slice(0, 10).map(e => [e.order, +e.x.toFixed(1), +e.y.toFixed(1), +e.z.toFixed(1)]) };
    },
  };
}
boot();
