// Visual effects: particles, flowers, ground paint, tap rings, start markers.
import * as THREE from 'three';
import { InstBatch, patchMaterial } from './batches.js';

const _c = new THREE.Color();

export class FX {
  constructor(G) {
    this.G = G;
    const N = this.N = G.lowQ ? 1400 : 3200;
    this.p = new Float32Array(N * 3); this.v = new Float32Array(N * 3); this.c = new Float32Array(N * 3);
    this.sz = new Float32Array(N); this.a = new Float32Array(N); this.life = new Float32Array(N); this.max = new Float32Array(N);
    this.grav = new Float32Array(N); this.drag = new Float32Array(N); this.head = 0; this.alive = 0;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(this.c, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aSize', new THREE.BufferAttribute(this.sz, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aAlpha', new THREE.BufferAttribute(this.a, 1).setUsage(THREE.DynamicDrawUsage));
    this.pmat = new THREE.ShaderMaterial({
      uniforms: { uPx: { value: 600 } },
      vertexShader: 'attribute float aSize, aAlpha; varying vec3 vC; varying float vA; uniform float uPx; void main(){ vC = color; vA = aAlpha; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = aSize * uPx / max(0.5, -mv.z); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying vec3 vC; varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float a = smoothstep(0.5, 0.12, length(d)) * vA; gl_FragColor = vec4(vC * a * 1.6, a * 0.85); }',
      vertexColors: true, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    });
    this.points = new THREE.Points(g, this.pmat); this.points.frustumCulled = false; this.points.renderOrder = 5;
    G.scene.add(this.points);

    // flowers
    const petal = new THREE.SphereGeometry(1, 8, 6), parts = [], cols = [];
    const merge = (geo, m, col) => { const gg = geo.clone().applyMatrix4(m).toNonIndexed(); parts.push(gg); const n = gg.attributes.position.count; for (let i = 0; i < n; i++) cols.push(col[0], col[1], col[2]); };
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; merge(petal, new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * 0.19, 0.02, Math.sin(a) * 0.19), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -a, 0.35)), new THREE.Vector3(0.16, 0.035, 0.1)), [1, 1, 1]); }
    merge(petal, new THREE.Matrix4().compose(new THREE.Vector3(0, 0.04, 0), new THREE.Quaternion(), new THREE.Vector3(0.09, 0.06, 0.09)), [1.7, 1.25, 0.25]);
    const fg = new THREE.BufferGeometry(); let total = 0; for (const p of parts) total += p.attributes.position.count;
    const fp = new Float32Array(total * 3), fn = new Float32Array(total * 3), fuv = new Float32Array(total * 2); let o = 0;
    for (const p of parts) { fp.set(p.attributes.position.array, o * 3); fn.set(p.attributes.normal.array, o * 3); o += p.attributes.position.count; }
    fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); fg.setAttribute('normal', new THREE.BufferAttribute(fn, 3)); fg.setAttribute('uv', new THREE.BufferAttribute(fuv, 2));
    fg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cols), 3));
    fg.setIndex([...Array(total).keys()]);
    this.flowerB = new InstBatch(G.scene, fg, patchMaterial(new THREE.MeshStandardMaterial({ roughness: 0.6, vertexColors: true, side: THREE.DoubleSide }), 'flower', { groove: 0, face2: false }), 256, { cast: true });
    const stemG = new THREE.CylinderGeometry(0.018, 0.026, 1, 5); stemG.translate(0, 0.5, 0);
    this.stemB = new InstBatch(G.scene, stemG, patchMaterial(new THREE.MeshStandardMaterial({ roughness: 0.8 }), 'stem', { groove: 0, face2: false }), 256, { cast: false });
    this.flowers = []; this.growing = [];

    // tap rings
    this.rings = [];
    const rg = new THREE.RingGeometry(0.82, 1, 48); rg.rotateX(-Math.PI / 2);
    for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); m.visible = false; m.renderOrder = 4; G.scene.add(m); this.rings.push({ m, t: 1 }); }

    // start markers
    this.markers = [];
    const mg = new THREE.OctahedronGeometry(0.16, 0), mm = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.9, 0.9) });
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(mg, mm); m.visible = false; m.scale.set(1, 1.5, 1); G.scene.add(m); this.markers.push(m); }
    this.markT = 0;

    this.paint = null; this.time = 0;
    G.on('clear', () => this.clear());
  }

  clear() {
    this.life.fill(0); this.a.fill(0); this.alive = 0; this.points.geometry.attributes.aAlpha.needsUpdate = true;
    this.flowerB.clear(); this.stemB.clear(); this.flowers.length = 0; this.growing.length = 0;
    for (const r of this.rings) { r.m.visible = false; r.t = 1; }
    for (const m of this.markers) m.visible = false;
    if (this.paint) { this.G.scene.remove(this.paint.mesh); this.paint.tex.dispose(); this.paint.mesh.geometry.dispose(); this.paint.mesh.material.dispose(); this.paint = null; }
  }

  emit(x, y, z, vx, vy, vz, color, size = 0.12, life = 1, grav = 6, drag = 1) {
    const i = this.head; this.head = (this.head + 1) % this.N;
    const j = i * 3; this.p[j] = x; this.p[j + 1] = y; this.p[j + 2] = z; this.v[j] = vx; this.v[j + 1] = vy; this.v[j + 2] = vz;
    _c.set(color); this.c[j] = _c.r; this.c[j + 1] = _c.g; this.c[j + 2] = _c.b;
    this.sz[i] = size; this.life[i] = life; this.max[i] = life; this.grav[i] = grav; this.drag[i] = drag; this.a[i] = 1;
    this.alive = Math.max(this.alive, 1);
  }

  burst(x, y, z, o = {}) {
    const n = Math.round((o.n || 20) * (this.G.lowQ ? 0.6 : 1)), sp = o.speed ?? 4, cols = o.colors || [o.color || '#ffffff'];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, u = o.flat ? (Math.random() * 0.5) : (Math.random() * 2 - 1), s = Math.sqrt(1 - u * u), k = sp * (0.35 + Math.random() * 0.65);
      this.emit(x, y, z, Math.cos(a) * s * k, u * k + (o.up || 0), Math.sin(a) * s * k, cols[(Math.random() * cols.length) | 0], (o.size || 0.12) * (0.6 + Math.random() * 0.8), (o.life || 1) * (0.6 + Math.random() * 0.6), o.grav ?? 6, o.drag ?? 1.2);
    }
  }

  firework(x, y, z, hue = Math.random()) {
    const c1 = new THREE.Color().setHSL(hue, 0.95, 0.62), c2 = new THREE.Color().setHSL((hue + 0.08) % 1, 0.9, 0.75);
    this.burst(x, y, z, { n: 90, speed: 9, colors: ['#' + c1.getHexString(), '#' + c2.getHexString(), '#ffffff'], size: 0.22, life: 1.5, grav: 4.5, drag: 1.6 });
    this.G.audio.one('pop', 0.5, 0.9 + Math.random() * 0.4, x, y, z);
    this.G.audio.one('sparkle', 0.22, 0.9 + Math.random() * 0.3, x, y, z);
  }

  ring(x, y, z, color = '#ffffff', size = 1.6) {
    let r = this.rings[0]; for (const q of this.rings) if (q.t > r.t) r = q;
    r.t = 0; r.size = size; r.m.position.set(x, y + 0.03, z); r.m.material.color.set(color); r.m.visible = true;
  }

  flower(x, y, z, color, s = 1) {
    const G = this.G, slot = this.flowerB.add(), st = this.stemB.add(), h = (0.35 + Math.random() * 0.4) * s, yaw = Math.random() * 6.28;
    _c.set(color); this.flowerB.setColor(slot, _c); this.flowerB.setColor2(slot, _c);
    _c.set('#4f9a4a'); this.stemB.setColor(st, _c); this.stemB.setColor2(st, _c);
    const f = { slot, st, x, y, z, h, s: s * (0.9 + Math.random() * 0.5), yaw, born: G.simT, k: -1 };
    this.flowers.push(f); this.growing.push(f); this.setFlower(f, 0);
    return f;
  }
  setFlower(f, k) {
    if (f.k === k) return; f.k = k;
    const e = k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2), sy = Math.sin(f.yaw / 2), cy = Math.cos(f.yaw / 2);
    this.stemB.setTRS(f.st, f.x, f.y, f.z, 0, 0, 0, 1, e, f.h * e, e);
    this.flowerB.setTRS(f.slot, f.x, f.y + f.h * e, f.z, 0, sy, 0, cy, f.s * e, f.s * e, f.s * e);
  }

  // Paintable ground overlay covering the square [cx-r, cx+r] x [cz-r, cz+r]
  makePaint(cx, cz, r, o = {}) {
    const res = this.G.lowQ ? 512 : 1024, cv = document.createElement('canvas'); cv.width = cv.height = res;
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: o.rough ?? 0.75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    mesh.rotation.x = -Math.PI / 2; mesh.position.set(cx, (o.y || 0) + 0.004, cz); mesh.receiveShadow = true; mesh.renderOrder = 1;
    this.G.scene.add(mesh);
    this.paint = { cv, g: cv.getContext('2d'), tex, mesh, cx, cz, r, res, dirty: false };
    return this.paint;
  }
  splat(x, z, rad, color, alpha = 0.9, blobs = 5) {
    const p = this.paint; if (!p) return;
    const k = p.res / (p.r * 2), px = (x - p.cx + p.r) * k, py = (z - p.cz + p.r) * k, g = p.g;
    g.globalAlpha = alpha; g.fillStyle = color;
    g.beginPath(); g.arc(px, py, rad * k, 0, 7); g.fill();
    for (let i = 0; i < blobs; i++) { const a = Math.random() * 6.28, d = rad * (0.5 + Math.random() * 0.8), r2 = rad * (0.15 + Math.random() * 0.4); g.beginPath(); g.arc(px + Math.cos(a) * d * k, py + Math.sin(a) * d * k, r2 * k, 0, 7); g.fill(); }
    g.globalAlpha = 1; p.dirty = true;
  }

  showMarkers(ents) { this.markEnts = ents; }

  update(dt, simDt) {
    const G = this.G; this.time += dt;
    this.pmat.uniforms.uPx.value = G.vh * G.pr * 1.1;
    if (this.alive) {
      const N = this.N, p = this.p, v = this.v, life = this.life; let any = 0;
      for (let i = 0; i < N; i++) {
        if (life[i] <= 0) continue;
        life[i] -= simDt; const j = i * 3;
        if (life[i] <= 0) { this.a[i] = 0; continue; }
        any = 1;
        const d = Math.exp(-this.drag[i] * simDt);
        v[j] *= d; v[j + 1] = v[j + 1] * d - this.grav[i] * simDt; v[j + 2] *= d;
        p[j] += v[j] * simDt; p[j + 1] += v[j + 1] * simDt; p[j + 2] += v[j + 2] * simDt;
        const u = life[i] / this.max[i]; this.a[i] = u < 0.4 ? u / 0.4 : 1;
      }
      this.alive = any;
      const at = this.points.geometry.attributes; at.position.needsUpdate = true; at.color.needsUpdate = true; at.aSize.needsUpdate = true; at.aAlpha.needsUpdate = true;
    }
    for (let i = this.growing.length - 1; i >= 0; i--) { const f = this.growing[i], k = (G.simT - f.born) / 0.9; this.setFlower(f, Math.min(1, k)); if (k >= 1) this.growing.splice(i, 1); }
    for (const r of this.rings) { if (r.t >= 1) continue; r.t += dt * 1.8; const s = r.size * (0.3 + r.t * 1.4); r.m.scale.set(s, 1, s); r.m.material.opacity = Math.max(0, 0.7 * (1 - r.t)); if (r.t >= 1) r.m.visible = false; }
    // start markers bob above starter dominoes while waiting
    const show = G.state === 'ready' && this.markEnts && !this.hideMarkers;
    for (let i = 0; i < this.markers.length; i++) {
      const m = this.markers[i], e = show ? this.markEnts[i] : null;
      if (!e || e.dead) { m.visible = false; continue; }
      const up = e.up || [0, 1, 0], hgt = e.sy * 0.5 + 0.5 + Math.sin(this.time * 3 + i) * 0.1;
      m.visible = true; m.position.set(e.x + up[0] * hgt, e.y + up[1] * hgt, e.z + up[2] * hgt); m.rotation.y = this.time * 1.6;
      if (e.batch) e.batch.setGlow(e.slot, 0.35 + 0.3 * Math.sin(this.time * 4));
    }
    if (this.paint && this.paint.dirty) { this.paint.tex.needsUpdate = true; this.paint.dirty = false; }
  }

  rewind(ts, u) {
    for (const f of this.flowers) this.setFlower(f, Math.max(0, Math.min(1, (ts - f.born) / 0.9)));
    if (this.paint) this.paint.mesh.material.opacity = 1 - u;
  }
}
