import assert from 'node:assert/strict';
import { Game, THREE, RAPIER } from '../js/engine.js';

// 模拟交替出现的快帧和慢帧。每两帧共 58 毫秒，第二帧会跑满六步。
for (const timeScale of [1, 0.5]) {
  const game = Object.assign(new Game(), {
    state: 'running', lowQ: false, baseH: 1 / 120, timeScale,
  });
  let elapsed = 0, steps = 0;
  game.stepOnce = h => { elapsed += h; steps++; };
  for (let i = 0; i < 100; i++) {
    for (const dt of [0.009, 0.049]) {
      steps = 0;
      game.advance(dt);
      assert.ok(steps <= 6);
    }
  }
  assert.ok(Math.abs(elapsed - 5.8 * timeScale) < 1e-8);
  console.log('播放倍率', timeScale, '模拟秒数', elapsed.toFixed(3));
}

// 同一个游戏实例从暂停状态切关，旧关的定时器和地面不能留在新世界。
await RAPIER.init();
const game = Object.assign(new Game(), { headless: true, sceneGroup: new THREE.Group() });
const build = () => ({ bounds: { cx: 0, cz: 0, r: 2 } });
game.load({ build });
game.start();
game.paused = true;
game.after(0, () => assert.fail('旧关定时器被触发'));
game.advance(1 / 60);
assert.equal(game.simT, 0);
game.load({ build, ground: 'none' });
assert.equal(game.groundEnt, null);
assert.ok(game.start());
game.advance(1 / 60);
assert.ok(game.simT > 0);
const fired = [];
game.after(0.02, () => fired.push('末'));
game.after(0, () => {
  fired.push('甲');
  game.after(0, () => fired.push('丙'));
});
game.after(0, () => fired.push('乙'));
game.after(0.01, () => fired.push('中'));
game.advance(0.05);
assert.deepEqual(fired, ['甲', '乙', '丙', '中', '末']);
console.log('乱序注册、同刻触发和回调追加事件通过');
game.clear();
console.log('暂停后切关首次播放通过');

// 用十秒时间轴上的两秒轨迹覆盖两个静止区间，逐帧核对实际写入的姿态。
const replay = Object.assign(new Game(), { state: 'done', simT: 10 });
const tile = { trk: [4, 0, 0, 0, 0, 0, 0, 1, 6, 2, 0, 0, 0, 0, 0, 1] };
replay.ents = [tile];
let writes = 0, rendered;
replay.writeEnt = e => { rendered = e.x; writes++; };
replay.on('rewind', t => assert.ok(Math.abs(rendered - Math.max(0, Math.min(2, t - 4))) < 1e-9));
replay.rewind();
for (let i = 0; i < 128; i++) replay.rewindFrame(replay.rwDur / 128);
assert.equal(replay.state, 'idle');
assert.equal(rendered, 0);
assert.ok(writes < 20);
console.log('倒放 128 帧实际写入次数', writes);
