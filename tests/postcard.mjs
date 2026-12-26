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

const beacon = columnTimes('beacon', 30);
assert.equal(beacon.size, 21);
assert.deepEqual(Array.from({ length: 21 }, (_, c) => beacon.get(c)), [
  720, 860, 1000, 1140, 1280, 1420, 1560,
  360, 240, 120, 0, 120, 240, 360,
  1700, 1840, 1980, 2120, 2260, 2400, 2540,
]);
console.log('灯塔夜航塔身展开和两侧扫光时序通过');

const heart = columnTimes('heartbeat', 22);
assert.equal(heart.size, 23);
assert.deepEqual(Array.from({ length: 23 }, (_, c) => heart.get(c)), [
  800, 640, 480, 320, 160, 0, 1000, 1240, 1480, 1720, 1960,
  2480, 2200, 1960, 1720, 1480, 1240, 240, 400, 560, 720, 880, 1040,
]);
console.log('心跳两瓣起拍与心尖收尾时序通过');

const liftoff = columnTimes('liftoff', 27);
assert.equal(liftoff.size, 21);
assert.deepEqual(Array.from({ length: 21 }, (_, c) => liftoff.get(c)), [
  840, 1020, 1200, 1380, 1560, 1740, 560, 420, 280, 140, 0,
  140, 280, 420, 560, 1740, 1560, 1380, 1200, 1020, 840,
]);
console.log('星火升空机身展开与尾翼合拢时序通过');

const balloon = columnTimes('balloon', 25);
assert.equal(balloon.size, 21);
[0, 6, 1, 5, 2, 4, 3].forEach((band, i) => {
  for (let c = band * 3; c < band * 3 + 3; c++) assert.equal(balloon.get(c), i * 240);
});
console.log('晨曦热气球七束色带交替合拢时序通过');

const keys = columnTimes('rainbowKeys', 33);
assert.equal(keys.size, 27);
for (let c = 0; c < 27; c++) assert.equal(keys.get(c), Math.floor(c / 4) * 320);
console.log('七色琴键全部 27 列分组起拍通过');

const snow = columnTimes('snowflake', 25);
assert.equal(snow.size, 23);
[0, 270, 520, 750, 960, 1150, 1320, 1470, 1600, 1710, 1800, 1870].forEach((ms, d) => {
  assert.equal(snow.get(11 - d), ms);
  assert.equal(snow.get(11 + d), ms);
});
console.log('冰晶绽放左右同步加速时序通过');

const sail = columnTimes('moonSail', 27);
assert.equal(sail.size, 23);
[0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 21, 19, 17, 15, 13, 11, 9, 7, 5, 3, 1]
  .forEach((c, i) => assert.equal(sail.get(c), i * 110));
console.log('月下扬帆隔列折返时序通过');
