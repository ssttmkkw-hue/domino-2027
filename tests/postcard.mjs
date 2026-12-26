import assert from 'node:assert/strict';
import { THREE } from '../js/engine.js';
import { LEVELS } from '../js/scenes/levels.js';
import { postcard } from '../js/scenes/pictures.js';

for (const rows of [['00', '0'], ['00', '02'], ['00', '0x']]) {
  assert.throws(() => postcard('test', '', '测试', '', rows), /行宽或色号无效/);
}

// 记录实际注册的启动时间，每列只能推首牌一次。
function columnTimes(id, height) {
  const lead = {}, pixels = [], starts = new Map();
  const builder = {
    run: () => [lead],
    domino(x, z, h, options) {
      pixels.push(options);
      return options;
    },
  };
  let delay;
  const game = {
    THREE, audio: { note() {} }, mark() {}, forwardOf() {},
    after(t, callback) { delay = t; callback(); },
    pushEnt(e) {
      const c = pixels.indexOf(e) / height;
      assert.ok(Number.isInteger(c) && !starts.has(c));
      starts.set(c, Math.round(delay * 1000));
    },
  };
  LEVELS.find(l => l.id === id).build(builder, game);
  lead.launch();
  return starts;
}

const starts = columnTimes('tulip', 27);
assert.equal(starts.size, 21);
assert.deepEqual(Array.from({ length: 21 }, (_, c) => starts.get(c)), [
  2520, 2380, 2240, 2100, 960, 800, 640, 480, 320, 160, 0,
  160, 320, 480, 640, 800, 960, 1400, 1540, 1680, 1820,
]);
console.log('字模校验与郁金香全部 21 列启动时序通过');

const wings = columnTimes('butterfly', 21);
assert.equal(wings.size, 25);
// 按启动先后检查两翼同步，先隔列展开，再由外向内填满。
[0, 2, 4, 6, 8, 10, 12, 11, 9, 7, 5, 3, 1].forEach((d, i) => {
  assert.equal(wings.get(12 - d), i * 200);
  assert.equal(wings.get(12 + d), i * 200);
});
console.log('蝶舞全部 25 列双向启动时序通过');
