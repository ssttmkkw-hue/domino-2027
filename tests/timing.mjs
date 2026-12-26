import assert from 'node:assert/strict';
import { Game } from '../js/engine.js';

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
