import assert from 'node:assert/strict';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { Game, THREE } from '../js/engine.js';

// 使用真实后处理器，记录画布和通道每次调整的像素尺寸。
const buffers = [], passes = [];
let ratio = 2;
const renderer = {
  getPixelRatio: () => ratio,
  setDrawingBufferSize(w, h, pr) {
    ratio = pr;
    buffers.push([Math.floor(w * pr), Math.floor(h * pr)]);
  },
};
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4));
composer.addPass({ setSize: (w, h) => passes.push([Math.floor(w), Math.floor(h)]) });
passes.length = 0;
const canvas = { clientWidth: 360, clientHeight: 640 };
const game = Object.assign(new Game(), {
  renderer, composer, canvas, camera: new THREE.PerspectiveCamera(), pr: ratio,
});
game.resize();
game.resize();
assert.equal(game.camera.aspect, 360 / 640);
assert.ok(game.camera.fov > 38);
game.pr = 1.56;
game.resize();
canvas.clientWidth = 640;
canvas.clientHeight = 360;
game.resize();
assert.equal(game.camera.aspect, 640 / 360);
assert.equal(game.camera.fov, 38);
assert.deepEqual(buffers, [[720, 1280], [561, 998], [998, 561]]);
assert.deepEqual(passes, buffers);
composer.dispose();
console.log('竖屏初始化、重复通知、画质降档与旋屏通过');
