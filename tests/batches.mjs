import assert from 'node:assert/strict';
import * as THREE from 'three';
import { WebGLAttributes } from 'three/src/renderers/webgl/WebGLAttributes.js';
import { InstBatch } from '../js/batches.js';

const batch = new InstBatch(new THREE.Scene(), new THREE.BoxGeometry(), new THREE.MeshBasicMaterial(), 2048);
const move = i => batch.setTRS(i, i, 0, 0, 0, 0, 0, 1, 1, 1, 1);
for (let i = 0; i < 2048; i++) move(batch.add());
batch.flush();
const matrix = batch.mesh.instanceMatrix;
const transfers = [];
const attrs = WebGLAttributes({
  createBuffer() { return {}; }, bindBuffer() {},
  bufferData(type, data) { transfers.push(data.byteLength); },
  bufferSubData(type, offset, data, start, count) {
    assert.equal(offset, start * data.BYTES_PER_ELEMENT);
    transfers.push(count * data.BYTES_PER_ELEMENT);
  },
});
attrs.update(matrix, 34962);
assert.deepEqual(transfers, [131072]);
move(1200);
batch.flush();
assert.deepEqual(matrix.updateRanges, [{ start: 19200, count: 16 }]);
const version = matrix.version;
batch.flush();
assert.equal(matrix.version, version);
batch.remove(7);
move(3);
batch.flush();
assert.deepEqual(matrix.updateRanges, [{ start: 19200, count: 16 }, { start: 48, count: 80 }]);
attrs.update(matrix, 34962);
assert.deepEqual(transfers, [131072, 320, 64]);
assert.ok(matrix.array.slice(112, 128).every(v => v === 0));
assert.equal(batch.add(), 7);
move(7);
move(batch.add());
batch.flush();
assert.equal(batch.mesh.instanceMatrix.array[7 * 16 + 12], 7);
assert.deepEqual(batch.mesh.instanceMatrix.updateRanges, [{ start: 32768, count: 16 }]);
batch.dispose();
console.log('矩阵局部更新、连续提交、隐藏复用与扩容通过');
