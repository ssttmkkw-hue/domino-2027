// Mode D: Hidden Picture Reveal. The back of every domino carries one pixel of an image.
const BG = '#1d2547';

function drawing(w, h, fn) {
  const S = 10, big = document.createElement('canvas'); big.width = w * S; big.height = h * S;
  const g = big.getContext('2d'); g.scale(S, S); fn(g, w, h);
  const sm = document.createElement('canvas'); sm.width = w; sm.height = h;
  const g2 = sm.getContext('2d', { willReadFrequently: true }); g2.imageSmoothingEnabled = true; g2.imageSmoothingQuality = 'high';
  g2.drawImage(big, 0, 0, w, h);
  return g2.getImageData(0, 0, w, h).data;
}
const circ = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

const PICS = [
  { name: 'a heart', bg: '#1d2547', draw(g, w, h) {
    g.fillStyle = '#1d2547'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) circ(g, (i * 37 % w) + 0.5, (i * 53 % h) + 0.5, 0.45, i % 3 ? '#4a5ab0' : '#ffe9a8');
    const cx = w / 2, s = Math.min(w, h) / 30;
    const heart = (k, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx, h * 0.3 + 2 * s); g.bezierCurveTo(cx + 2 * s * k, h * 0.08, cx + 15 * s * k, h * 0.12, cx + 12.5 * s * k, h * 0.45); g.bezierCurveTo(cx + 10 * s * k, h * 0.68, cx + 3 * s * k, h * 0.78, cx, h * 0.9); g.bezierCurveTo(cx - 3 * s * k, h * 0.78, cx - 10 * s * k, h * 0.68, cx - 12.5 * s * k, h * 0.45); g.bezierCurveTo(cx - 15 * s * k, h * 0.12, cx - 2 * s * k, h * 0.08, cx, h * 0.3 + 2 * s); g.fill(); };
    heart(1, '#ff4f7b'); heart(0.78, '#ff7a9c');
    circ(g, cx - 5.5 * s, h * 0.33, 2.1 * s, '#ffd0dc');
  } },
  { name: 'a sunflower', draw(g, w, h) {
    g.fillStyle = '#8fd3ff'; g.fillRect(0, 0, w, h); g.fillStyle = '#6cc070'; g.fillRect(0, h * 0.8, w, h);
    g.strokeStyle = '#3f9a4e'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(w / 2, h * 0.5); g.lineTo(w / 2, h); g.stroke();
    g.fillStyle = '#3f9a4e'; g.beginPath(); g.ellipse(w / 2 + 4, h * 0.82, 4, 1.6, -0.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(w / 2 - 4, h * 0.88, 4, 1.6, 0.5, 0, 7); g.fill();
    const cx = w / 2, cy = h * 0.4, r = Math.min(w, h) * 0.3;
    for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; g.fillStyle = i % 2 ? '#ffc93c' : '#ffb000'; g.beginPath(); g.ellipse(cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.8, r * 0.48, r * 0.2, a, 0, 7); g.fill(); }
    circ(g, cx, cy, r * 0.55, '#7a4a21'); circ(g, cx, cy, r * 0.33, '#5a3415');
    circ(g, w * 0.13, h * 0.16, 2.6, '#ffffff'); circ(g, w * 0.2, h * 0.14, 3.2, '#ffffff'); circ(g, w * 0.27, h * 0.17, 2.4, '#ffffff');
  } },
  { name: 'a cat', draw(g, w, h) {
    g.fillStyle = '#ffe1a8'; g.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h * 0.55, r = Math.min(w, h) * 0.36;
    g.fillStyle = '#f08a3c';
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(cx + k * r * 0.95, cy - r * 0.3); g.lineTo(cx + k * r * 0.85, cy - r * 1.35); g.lineTo(cx + k * r * 0.2, cy - r * 0.85); g.fill(); }
    g.beginPath(); g.ellipse(cx, cy, r * 1.08, r * 0.95, 0, 0, 7); g.fill();
    g.fillStyle = '#ffd7b0'; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(cx + k * r * 0.8, cy - r * 0.55); g.lineTo(cx + k * r * 0.78, cy - r * 1.1); g.lineTo(cx + k * r * 0.42, cy - r * 0.8); g.fill(); }
    g.fillStyle = '#fff3e0'; g.beginPath(); g.ellipse(cx, cy + r * 0.38, r * 0.5, r * 0.36, 0, 0, 7); g.fill();
    for (const k of [-1, 1]) { circ(g, cx + k * r * 0.45, cy - r * 0.12, r * 0.2, '#2e7d5b'); circ(g, cx + k * r * 0.45, cy - r * 0.12, r * 0.09, '#141a14'); }
    g.fillStyle = '#e25a6e'; g.beginPath(); g.moveTo(cx - r * 0.1, cy + r * 0.2); g.lineTo(cx + r * 0.1, cy + r * 0.2); g.lineTo(cx, cy + r * 0.33); g.fill();
    g.strokeStyle = '#7a4a21'; g.lineWidth = 0.5; for (const k of [-1, 1]) for (const d of [-0.1, 0.12]) { g.beginPath(); g.moveTo(cx + k * r * 0.3, cy + r * 0.38); g.lineTo(cx + k * r * 1.2, cy + r * (0.38 + d)); g.stroke(); }
    g.fillStyle = '#c9661f'; for (const dx of [-0.25, 0, 0.25]) { g.beginPath(); g.ellipse(cx + dx * r, cy - r * 0.72, r * 0.06, r * 0.2, 0, 0, 7); g.fill(); }
  } },
  { name: 'a rainbow', draw(g, w, h) {
    g.fillStyle = '#9fdcff'; g.fillRect(0, 0, w, h);
    const cols = ['#ff5a5f', '#ff9f43', '#ffe14d', '#5fd16f', '#3fa7ff', '#8f6bff'], cx = w / 2, cy = h * 0.92, r0 = Math.min(w * 0.46, h * 0.8);
    cols.forEach((c, i) => circ(g, cx, cy, r0 - i * r0 * 0.105, c)); circ(g, cx, cy, r0 - 6 * r0 * 0.105, '#9fdcff');
    g.fillStyle = '#9fdcff'; g.fillRect(0, cy, w, h);
    for (const [x, y, s] of [[w * 0.16, h * 0.86, 1], [w * 0.84, h * 0.86, 1], [w * 0.8, h * 0.18, 0.7]]) for (const [dx, dy, r] of [[-3, 0.5, 2.6], [0, -1, 3.4], [3.2, 0.4, 2.8], [0, 1.2, 3]]) circ(g, x + dx * s, y + dy * s, r * s, '#ffffff');
    circ(g, w * 0.14, h * 0.17, 3, '#ffe14d');
  } },
  { name: 'a mountain lake', draw(g, w, h) {
    const sky = g.createLinearGradient(0, 0, 0, h * 0.7); sky.addColorStop(0, '#3b2a6b'); sky.addColorStop(0.6, '#f0738a'); sky.addColorStop(1, '#ffc47d');
    g.fillStyle = sky; g.fillRect(0, 0, w, h); circ(g, w * 0.68, h * 0.4, 4.2, '#fff1b8');
    const mt = (pts, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h * 0.7); for (const [x, y] of pts) g.lineTo(w * x, h * y); g.lineTo(w, h * 0.7); g.fill(); };
    mt([[0, 0.5], [0.2, 0.3], [0.36, 0.52], [0.52, 0.22], [0.75, 0.56], [0.9, 0.42], [1, 0.5]], '#5b3f8c');
    mt([[0, 0.62], [0.15, 0.48], [0.33, 0.62], [0.6, 0.44], [0.82, 0.62], [1, 0.52]], '#3a2a66');
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.52, h * 0.22); g.lineTo(w * 0.47, h * 0.31); g.lineTo(w * 0.53, h * 0.29); g.lineTo(w * 0.58, h * 0.32); g.fill();
    const lake = g.createLinearGradient(0, h * 0.7, 0, h); lake.addColorStop(0, '#f39a8f'); lake.addColorStop(1, '#2b2f77'); g.fillStyle = lake; g.fillRect(0, h * 0.7, w, h);
    g.fillStyle = 'rgba(255,241,184,0.7)'; for (let i = 0; i < 5; i++) g.fillRect(w * 0.68 - 3 + i * 0.4, h * (0.74 + i * 0.05), 6 - i * 0.8, 0.7);
    g.fillStyle = '#17203f'; for (const x of [0.06, 0.12, 0.93]) { g.beginPath(); g.moveTo(w * x, h * 0.56); g.lineTo(w * x - 1.8, h * 0.74); g.lineTo(w * x + 1.8, h * 0.74); g.fill(); }
  } },
  { name: 'a ringed planet', draw(g, w, h) {
    g.fillStyle = '#0d1030'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) circ(g, (i * 29 % w) + 0.5, (i * 47 % h) + 0.5, i % 5 ? 0.35 : 0.6, i % 4 ? '#8fa3ff' : '#ffffff');
    const cx = w / 2, cy = h / 2, r = Math.min(w, h) * 0.3;
    g.strokeStyle = '#f6d7a0'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, cy, r * 1.8, r * 0.5, -0.35, Math.PI, Math.PI * 2); g.stroke();
    const gr = g.createLinearGradient(cx - r, cy - r, cx + r, cy + r); gr.addColorStop(0, '#ffb86b'); gr.addColorStop(0.5, '#ff7f7f'); gr.addColorStop(1, '#a34fb8');
    circ(g, cx, cy, r, gr); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(cx - r, cy - r * 0.35, r * 2, r * 0.16); g.fillRect(cx - r, cy + r * 0.2, r * 2, r * 0.1);
    g.strokeStyle = '#f6d7a0'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(cx, cy, r * 1.8, r * 0.5, -0.35, 0, Math.PI); g.stroke();
    circ(g, w * 0.86, h * 0.2, 2, '#9be7d8');
  } },
];

export const pictures = [
  {
    id: 'reveal', mode: 'picture', name: 'Pixel Reveal', env: 'workshop', style: 'ceramic',
    blurb: 'A plain field falls away to show a picture. Randomize for another.',
    cam: { pitch: 0.42, yaw: 0, follow: false, runPitch: 1.05, finish: 'top', zoom: 0.92 }, hint: 'Tap the glowing domino to reveal the picture',
    build(B, G, rng) {
      const big = !G.lowQ, w = big ? 38 : 28, h = big ? 28 : 21, pic = PICS[(G.seed + (this.off ??= Math.floor(Math.random() * PICS.length))) % PICS.length];
      this.pic = pic;
      const px = drawing(w, h, pic.draw.bind(pic)), dz = 0.56, dx = 0.5, x0 = -h * dx / 2, z0 = (w - 1) * dz / 2;
      const ivory = '#efe9dc', c = new G.THREE.Color();
      for (let col = 0; col < w; col++) for (let row = 0; row < h; row++) {
        const o = (row * w + col) * 4;
        c.setRGB(px[o] / 255, px[o + 1] / 255, px[o + 2] / 255, G.THREE.SRGBColorSpace);
        B.domino(x0 + row * dx, z0 - col * dz, 0, { style: 'pastel', color: ivory, color2: c.clone() }).field = true;
      }
      // an echelon of diagonal dominoes feeds every lane, so the reveal sweeps across as a slanted wave
      const fx = x0 - 0.52;
      for (let col = 0; col < w; col++) B.domino(fx, z0 - col * dz, -Math.PI / 4, { color: '#ffcf6b', starter: col === 0 });
    },
    counter(G) { return G.state === 'done' ? 'It was ' + this.pic.name : null; },
  },
];

// 把四块字模拼成两行。外围留两格，字间留三格。
export function tiles(a, b, c, d) {
  const blank = '0'.repeat(2 * a[0].length + 7);
  const pair = (l, r) => l.map((row, i) => '00' + row + '000' + r[i] + '00');
  return [blank, blank, ...pair(a, b), blank, blank, blank, ...pair(c, d), blank, blank];
}

// 每列只推第一张，后续完全由碰撞传播。延迟采用模拟时钟，随暂停和慢放同步。
export function postcard(id, name, zh, env, rows, delay, ink, paper, accent, score) {
  const valid = accent ? /^[012]+$/ : /^[01]+$/;
  if (rows.length < 2 || rows.some(row => row.length !== rows[0].length || !valid.test(row))) {
    throw new Error(zh + '：贺卡行宽或色号无效');
  }
  return {
    id, name, zh, env, style: 'ceramic', melody: false, hint: 'tap', quiet: 0.32,
    cam: { pitch: 0.95, yaw: 0, follow: false, spin: 0, runPitch: 1.45, finish: 'top' },
    build(B, G) {
      const w = rows[0].length, h = rows.length, x = -h * 0.26;
      const lead = B.run([[x - 6, 0], [x - 1.6, 0]], { starter: true, color: '#ffbf51' });
      // 同一行按色号复用背色，整张贺卡共用一种正色。
      const face = new G.THREE.Color('#f3ecda');
      const gradient = ([a, b]) => {
        const start = new G.THREE.Color(a), end = new G.THREE.Color(b);
        return rows.map((_, r) => start.clone().lerp(end, r / (h - 1)));
      };
      const palette = [gradient(paper), score ? null : gradient(ink)];
      if (accent) palette.push(gradient(accent));
      const keyColors = score?.map(key => new G.THREE.Color(key.color));
      const heads = [];
      for (let c = 0; c < w; c++) {
        const z = ((w - 1) / 2 - c) * 0.56;
        rows.forEach((row, r) => {
          const color2 = row[c] === '1' && score ? keyColors[c] : palette[row[c]][r];
          const e = B.domino(x + r * 0.52, z, 0, { style: 'pastel', color: face, color2 });
          e.field = true;
          if (!r) heads.push(e);
        });
      }
      lead[lead.length - 1].launch = () => {
        G.mark(id);
        heads.forEach((e, c) => G.after(delay(c, w), () => {
          if (e.fallen || e.hit) return;
          G.pushEnt(e, G.forwardOf(e));
          if (score) {
            if (score[c].pitch != null) G.audio.note(score[c].pitch, 'piano', 0.52);
          } else if (c % 4 === 1) {
            // 宽贺卡超过七组时继续按五声音阶升八度。
            const group = Math.floor(c / 4);
            const pitch = 60 + 12 * Math.floor(group / 5) + [0, 2, 4, 7, 9][group % 5];
            G.audio.note(pitch, 'kalimba', 0.46);
          }
        }));
      };
    },
    onFall(e) { e.launch?.(); },
  };
}


// 七根彩色琴条随音高逐渐缩短。每根琴条中列负责发声，间隔列只揭示背景。
export function rainbowKeys() {
  const colors = ['#ff415b', '#ff882e', '#ffda36', '#58e483', '#31d9ff', '#587aff', '#c473ff'];
  const pitches = [60, 62, 64, 65, 67, 69, 71];
  const columns = Array.from({ length: 27 }, (_, c) => {
    const key = Math.floor(c / 4);
    return { key, color: colors[key], pitch: c % 4 === 1 ? pitches[key] : null };
  });
  const rows = Array.from({ length: 33 }, (_, r) => columns.map(({ key }, c) => {
    const edge = Math.min(r, 32 - r);
    if (c % 4 === 3 || edge < 2 + key) return '0';
    return c % 4 === 1 && edge === 4 + key ? '2' : '1';
  }).join(''));
  return postcard('rainbowKeys', 'Rainbow Keys', '七色琴键', 'night', rows,
    c => columns[c].key * 0.32, null, ['#101735', '#241438'], ['#fffdeb', '#fffdeb'], columns);
}
