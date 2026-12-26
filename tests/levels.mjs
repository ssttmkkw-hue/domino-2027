import assert from 'node:assert/strict';
import { Game, THREE, RAPIER, K } from '../js/engine.js';
import { makeBuilder } from '../js/build.js';
import { addGadgets } from '../js/gadgets.js';
import { LEVELS } from '../js/scenes/levels.js';

await RAPIER.init();
assert.equal(new Set(LEVELS.map(l => l.id)).size, LEVELS.length);
assert.equal(LEVELS.at(-1).id, 'hello');
for (const l of LEVELS) assert.ok(l.zh && l.build && l.id);
const noop = () => {};
const stub = new Proxy({}, { get: () => noop });
for (const level of LEVELS) {
  if (level.cat !== 'music' && !['machine', 'freight', 'drawbridge', 'junction', 'express', 'chimes', 'slide', 'ram', 'lantern', 'midnight', 'orbit', 'hourglass', 'tulip', 'butterfly', 'beacon', 'heartbeat', 'liftoff', 'balloon', 'rainbowKeys', 'snowflake', 'moonSail', 'wishes', 'window', 'fu', 'hello'].includes(level.id)) continue;
  for (const hz of [60, 120, 240]) {
    const lowQ = hz === 60;
    const g = Object.assign(new Game(), { THREE, RAPIER, K, lowQ, headless: true,
      cam: { cfg: {}, over: { t: new THREE.Vector3() }, yaw: 0 }, sceneGroup: new THREE.Group(), batch: () => stub, audio: stub, fx: stub,
      styles: new Proxy({}, { get: () => ({ pal: t => new THREE.Color(t, 0, 0) }) }) });
    const pitches = [], noteTimes = [];
    g.audio = Object.create(stub);
    g.audio.note = midi => {
      assert.ok(Number.isFinite(midi), level.zh + ' 出现无效音高');
      pitches.push(midi);
      noteTimes.push(g.simT);
    };
    g.B = makeBuilder(g);
    addGadgets(g.B, g);
    // 检查车头单步位移，防止退回按最近采样点跳动的走法。
    const train = g.B.train;
    g.B.train = (path, options) => {
      const result = train(path, options);
      const head = result.units[0];
      let { x, z } = head;
      g.B.onStep(h => {
        assert.ok(Math.hypot(head.x - x, head.z - z) <= (options.speed ?? 4.5) * h + 1e-6);
        ({ x, z } = head);
      });
      return result;
    };
    // 从暂停中的上一关直接选关，新关第一次点击就应能推进。
    g.paused = true;
    g.load(level);
    assert.equal(g.paused, false);
    assert.ok(g.starters.length);
    const notes = g.ents.filter(e => e.note);
    if (level.mel) assert.deepEqual(notes.map(e => e.note), level.mel.notes.filter(([n]) => n).map(([n]) => n + (level.tr || 0)));
    const played = [];
    g.on('hit', e => { if (e.note) played.push(e.order); });
    g.start();
    g.recording = false;
    while (g.simT < 90 && (g.simT - g.lastAct < 3 || g.timers.length) && g.fallen < g.total) g.stepOnce(1 / hz);
    console.log(level.zh, hz, g.fallen, '/', g.total, '音符', notes.length, '标记', g.marks);
    if (g.fallen !== g.total || notes.some(e => !e.hit)) process.exitCode = 1;
    if (level.id === 'wishes') assert.deepEqual(pitches, [60, 74, 62, 72, 64, 69, 67]);
    if (level.id === 'rainbowKeys') {
      const pixels = g.ents.filter(e => e.field);
      assert.equal(pixels.length, 27 * 33);
      const back = (c, r) => pixels[c * 33 + r].color2;
      assert.equal(new Set(Array.from({ length: 7 }, (_, k) => back(k * 4, 16).getHex())).size, 7);
      for (let k = 0; k < 7; k++) {
        assert.equal(back(k * 4, k + 1), back(3, k + 1));
        assert.equal(back(k * 4, k + 2), back(k * 4, 30 - k));
      }
      assert.deepEqual(pitches, [60, 62, 64, 65, 67, 69, 71]);
      noteTimes.forEach((t, i) => assert.ok(Math.abs(t - noteTimes[0] - i * 0.32) <= 1 / hz + 1e-8));
    }
    if (level.id === 'moonSail') {
      const pixels = g.ents.filter(e => e.field);
      assert.equal(pixels.length, 23 * 27);
      const back = (c, r) => pixels[c * 27 + r].color2.getHex();
      assert.equal(new Set([back(0, 14), back(7, 14), back(10, 14)]).size, 3);
      assert.deepEqual(pitches, [72, 69, 67, 64, 62, 60]);
      noteTimes.forEach((t, i) => assert.ok(Math.abs(t - noteTimes[0] - i * 0.22) <= 1 / hz + 1e-8));
    }
    if (level.id === 'snowflake') {
      const pixels = g.ents.filter(e => e.field);
      assert.equal(pixels.length, 23 * 25);
      for (let c = 0; c < 11; c++) {
        for (let r = 0; r < 25; r++) assert.equal(pixels[c * 25 + r].color2, pixels[(22 - c) * 25 + r].color2);
      }
      assert.deepEqual(pitches, [64, 67, 62, 69, 60, 72]);
      for (let i = 0; i < 6; i += 2) assert.equal(noteTimes[i], noteTimes[i + 1]);
    }
    if (level.id === 'balloon') {
      const pixels = g.ents.filter(e => e.field);
      assert.equal(pixels.length, 21 * 25);
      for (let c = 0; c < 10; c++) {
        for (let r = 0; r < 25; r++) assert.equal(pixels[c * 25 + r].color2, pixels[(20 - c) * 25 + r].color2);
      }
      assert.deepEqual(pitches, [60, 62, 69, 67, 64]);
    }
    if (level.id === 'liftoff') {
      const pixels = g.ents.filter(e => e.field);
      assert.equal(pixels.length, 21 * 27);
      const back = (c, r) => pixels[c * 27 + r].color2;
      for (let c = 0; c < 10; c++) {
        for (let r = 0; r < 27; r++) assert.equal(back(c, r), back(20 - c, r));
      }
      assert.equal(new Set([0, 6, 10].map(c => back(c, 8))).size, 3);
      assert.deepEqual(pitches, [64, 67, 60, 69, 62]);
    }
    if (level.id === 'heartbeat') {
      assert.equal(g.ents.filter(e => e.field).length, 23 * 22);
      assert.deepEqual(pitches, [62, 69, 60, 72, 64, 67]);
    }
    if (level.id === 'beacon') {
      assert.equal(g.ents.filter(e => e.field).length, 21 * 30);
      assert.deepEqual(pitches, [64, 67, 60, 62, 69]);
    }
    if (level.id === 'butterfly') {
      const pixels = g.ents.filter(e => e.field);
      assert.equal(pixels.length, 25 * 21);
      for (let c = 0; c < 12; c++) {
        for (let r = 0; r < 21; r++) {
          assert.equal(pixels[c * 21 + r].color2, pixels[(24 - c) * 21 + r].color2);
        }
      }
      assert.deepEqual(pitches, [60, 72, 62, 69, 64, 67]);
    }
    if (level.id === 'tulip') {
      const pixels = g.ents.filter(e => e.field);
      assert.equal(pixels.length, 21 * 27);
      const back = (c, r) => pixels[c * 27 + r].color2;
      assert.ok(back(10, 1).r > back(10, 1).g);
      assert.ok(back(10, 24).g > back(10, 24).r);
      assert.ok(back(0, 24).b > back(0, 24).g);
      assert.deepEqual(pitches, [64, 67, 62, 69, 60]);
    }
    if (level.id === 'hourglass') {
      assert.equal(g.ents.filter(e => e.field).length, 19 * 24);
      assert.deepEqual(pitches, [64, 67, 62, 60, 69]);
    }
    if (level.id === 'orbit') {
      assert.equal(g.ents.filter(e => e.field).length, 31 * 36);
      assert.deepEqual(pitches, [67, 69, 64, 72, 62, 74, 60, 76]);
    }
    if (level.id === 'lantern') {
      assert.equal(g.ents.filter(e => e.field).length, 21 * 26);
      assert.deepEqual(pitches, [60, 69, 62, 64, 67]);
    }
    if (level.id === 'freight') {
      assert.deepEqual(g.marks.map(([name]) => name), ['freight', 'inbound', 'swing']);
      const [[, start], [, back], [, swing]] = g.marks;
      assert.ok(back - start > 2 && swing - back > 2);
    }
    if (['drawbridge', 'freight'].includes(level.id)) {
      // 两关均以撞倒积木塔收尾。
      if (level.id === 'drawbridge') {
        assert.deepEqual(g.marks.map(([name]) => name), ['drawbridge', 'return']);
        const [[, start], [, turn]] = g.marks;
        assert.ok(turn - start > 3 && g.simT - turn > 1);
      }
      // 末牌刚倒时塔应仍直立，再给积木两秒落地。
      const top = g.ents.filter(e => e.kind === K.BLOCK).at(-1);
      assert.ok(top.rb.translation().y > 1.6);
      for (let i = 0; i < 2 * hz; i++) g.stepOnce(1 / hz);
      assert.ok(top.rb.translation().y < 0.9);
    }
    if (level.id === 'junction') {
      assert.deepEqual(g.marks.map(([name]) => name), ['junction', 'blue', 'red', 'hammer']);
      const [, [, blue], [, red], [, hammer]] = g.marks;
      assert.ok(red - blue > 0.25);
      assert.equal(hammer, red);
    }
    if (level.mel) assert.deepEqual(played, notes.map(e => e.order));
    g.clear();
  }
}
