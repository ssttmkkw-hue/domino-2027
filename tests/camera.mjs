import assert from 'node:assert/strict';
import { Game, THREE } from '../js/engine.js';
import { CameraRig } from '../js/camera.js';

const events = {};
const dom = {
  addEventListener(type, fn) { events[type] = fn; },
  setPointerCapture() {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 320, height: 568 }),
};
const g = new Game();
g.camera = new THREE.PerspectiveCamera(38, 1, 0.3, 900);
const rig = new CameraRig(g, dom);
const send = (type, pointerId, clientX = 100) =>
  events[type]({ type, pointerId, clientX, clientY: 150, button: 0 });
let taps = 0;
rig.onTap = () => taps++;
send('pointerdown', 1);
send('pointercancel', 1);
send('pointerdown', 1);
send('pointerdown', 2);
send('pointerup', 2);
send('pointerup', 1);
assert.equal(taps, 0);
send('pointerdown', 1);
send('pointerup', 1);
assert.equal(taps, 1);

// 用终章两块像素区的外角，检查双指放大后通关和旋屏时的投影。
const pixels = [-10.5, -5, -2.5, 10].flatMap(x0 => [-7.84, 7.84].map(z0 => ({ x0, z0, h: 0 })));
rig.frame({ cx: 0, cz: 0, ymax: 1, r: 21 }, { finish: 'top' });
rig.reveal(pixels);
send('pointerdown', 1);
send('pointerdown', 2, 140);
send('pointermove', 2, 260);
g.state = 'done';
rig.finishPicture();
assert.equal(rig.mode, 'free');
assert.equal(rig.zoom, 0.25);
send('pointerup', 2);
send('pointerup', 1);
assert.equal(rig.mode, 'cine');
assert.equal(rig.zoom, 1);
for (const [w, h, top, bottom] of [[320, 568, 103, 353], [640, 360, 60, 245], [360, 800, 110, 560]]) {
  rig.cfg.vfrac = (bottom - top) / h;
  g.viewLift = (h - top - bottom) / (2 * h);
  g.applyLift(w, h);
  for (let i = 0; i < 240; i++) rig.update(1 / 60);
  for (const p of pixels) {
    const v = new THREE.Vector3(p.x0 + 0.5, 0.25, p.z0).project(g.camera);
    const y = (1 - v.y) * h / 2;
    assert.ok(Math.abs(v.x) < 1 && y > top && y < bottom);
  }
  const center = rig.over.t.clone().project(g.camera);
  assert.ok(Math.abs(center.x * w) < 1 && Math.abs((1 - center.y) * h - top - bottom) <= 1.01);
}
rig.pan(10, 10);
rig.update(1 / 60);
assert.equal(rig.mode, 'free');
console.log('触摸取消、多指防误点、终章归位和三种屏幕投影通过');

// 普通关卡保持用户取景，第三根手指离开后双指仍能连续缩放。
rig.frame({ cx: 0, cz: 0, ymax: 1, r: 12 });
send('pointerdown', 1);
send('pointerdown', 2, 140);
send('pointerdown', 3, 180);
send('pointercancel', 3);
send('pointermove', 2, 180);
send('pointerup', 1);
send('pointerup', 2);
rig.finishPicture();
assert.equal(rig.mode, 'free');
assert.equal(rig.zoom, 0.5);
let cancelled = false;
rig.draw = { active: () => true, start() {}, cancel() { cancelled = true; }, end: () => assert.fail('误提交绘制') };
send('pointerdown', 1);
send('pointercancel', 1);
assert.ok(cancelled);
console.log('普通关卡保留取景、三指转双指和取消绘制通过');
