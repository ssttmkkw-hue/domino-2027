// Mode C: Musical Dominoes. Every fourth domino carries a note; chord dominoes stand taller.
import * as P from '../paths.js';

const C = [48, 55], Am = [45, 52], F = [41, 48], Gs = [43, 50];
// melodies as [midi, beats]; 0 is a rest
const RIVER = {
  notes: [[64, 1], [67, 1], [69, 1], [67, 1], [64, 1], [62, 1], [60, 2], [62, 1], [64, 1], [67, 1], [64, 1], [62, 3], [0, 1],
    [67, 1], [69, 1], [72, 1], [69, 1], [67, 1], [64, 1], [62, 1], [64, 1], [72, 1], [69, 1], [67, 1], [64, 1], [62, 1], [64, 1], [60, 2],
    [69, 1], [72, 1], [74, 1], [72, 1], [69, 1], [67, 1], [64, 2], [67, 1], [69, 1], [67, 1], [64, 1], [62, 2], [60, 2],
    [64, 1], [67, 1], [69, 1], [72, 1], [74, 2], [72, 1], [69, 1], [67, 1], [64, 1], [62, 1], [64, 1], [60, 4]],
  chords: [C, Am, F, Gs, C, Am, F, Gs, Am, F, C, Gs, C, F, Gs, C],
};
const LANTERN = {
  notes: [[69, 1], [72, 1], [76, 2], [74, 1], [72, 1], [69, 2], [67, 1], [69, 1], [72, 1], [69, 1], [67, 2], [64, 2],
    [62, 1], [64, 1], [67, 1], [69, 1], [72, 2], [69, 2], [67, 1], [64, 1], [62, 1], [64, 1], [57, 4],
    [69, 1], [72, 1], [76, 2], [79, 1], [76, 1], [74, 2], [72, 1], [74, 1], [76, 1], [72, 1], [69, 2], [67, 2],
    [64, 1], [67, 1], [69, 1], [72, 1], [74, 1], [72, 1], [69, 1], [67, 1], [69, 4], [0, 2], [57, 2]],
  chords: [Am, F, C, Gs, F, C, Gs, Am, Am, F, C, Gs, F, Gs, Am, Am],
};

export function beats(mel) { const out = []; for (const [n, d] of mel.notes) { out.push(n || null); for (let i = 1; i < d; i++) out.push(null); } return out; }

export function assign(G, B, sam, mel, { per = 4, tr = 0, timbre, mute = '#2b3358', pal, bar = 4, off = 0, starter = true }) {
  const bt = beats(mel), ents = [];
  sam.forEach((p, i) => {
    const b = Math.floor(i / per), on = i % per === 0, note = on ? bt[b] : null, cb = b - off;
    const chord = on && cb >= 0 && cb % bar === 0 && b < bt.length && mel.chords.length ? mel.chords[(cb / bar) % mel.chords.length] : null;
    const e = B.domino(p.x, p.z, p.h, {
      s: chord ? 1.08 : note ? 1.04 : 1, note: note ? note + tr : undefined,
      color: note ? pal(((note % 12) / 12 + 0.02 * Math.floor(note / 12)) % 1) : mute, starter: starter && i === 0,
    });
    if (note && timbre) e.timbre = timbre;
    if (chord) e.chord = chord.map(n => n + tr);
    ents.push(e);
  });
  return ents;
}

export function playChord(e, G) {
  if (!e.chord) return;
  e.chord.forEach((n, i) => G.audio.note(n, 'piano', 0.32 - i * 0.06, e.x, e.y, e.z, null, G.audio.hitTime));
  G.fx.ring(e.x, 0.02, e.z, '#ffe2a0', 3.2);
}

export const music = [
  {
    id: 'musicbox', mode: 'music', name: 'Music Box Spiral', env: 'night', style: 'crystal', quiet: 0.3, melody: false,
    blurb: 'A melody winds inward; tall dominoes add the chords.',
    cam: { pitch: 0.8, follow: 15, spin: 1.3 }, hint: 'Tap the glowing domino to play',
    build(B, G, rng) {
      const mel = rng() < 0.5 ? RIVER : LANTERN, tr = rng.pick([0, 0, 2, -3, 5]), dir = rng() < 0.5 ? 1 : -1;
      this.key = 60 + tr; G.audio.setKey(60 + tr, null, false);
      const n = beats(mel).length * 4 + 3, pitch = 1.75, r1 = 2.4;
      // pick the outer radius so the spiral holds exactly the melody
      let r0 = 9, L = 0;
      for (let it = 0; it < 30; it++) { const turns = (r0 - r1) / pitch; L = Math.PI * (r0 + r1) * turns; r0 += (n * 0.6 - L) / (Math.PI * 2 * r0 / pitch) * 0.6; }
      const sam = P.resample(P.spiral(0, 0, r0, r1, (r0 - r1) / pitch, rng() * 6.28, dir), 0.6, { fit: true });
      assign(G, B, sam, mel, { tr, timbre: rng.pick(['bell', 'kalimba', 'piano']), pal: G.styles.crystal.pal, mute: this.mute });
      this.end = sam[sam.length - 1];
    },
    onHit: playChord,
    onStart(G) { this.t0 = G.simT; },
  },
  {
    id: 'callresponse', mode: 'music', name: 'Call and Response', env: 'workshop', style: 'wood', quiet: 0.3, melody: false,
    blurb: 'Wooden rows ask a question; glass rows answer it.',
    cam: { pitch: 0.78, yaw: Math.PI / 2, follow: 16 }, hint: 'Tap the glowing domino to play',
    build(B, G, rng) {
      const tr = rng.pick([0, 2, -2, 5]);
      this.key = 60 + tr;
      const calls = [[64, 67, 69, 67, 64, 62, 60, 0], [69, 72, 74, 72, 69, 67, 69, 0], [60, 62, 64, 67, 69, 67, 64, 62], [67, 67, 69, 72, 74, 0, 72, 0]];
      const resp = [[67, 69, 72, 69, 67, 64, 67, 0], [76, 74, 72, 69, 67, 69, 72, 0], [72, 69, 67, 64, 62, 64, 60, 0], [69, 67, 64, 62, 60, 0, 48, 0]];
      const chords = [C, Am, F, Gs, Am, F, C, C];
      const rowL = 8 * 4 * 0.6, x0 = -rowL / 2, gap = 3.2, R = gap / 2, rows = 8;
      let order = 0;
      for (let r = 0; r < rows; r++) {
        const z = (r - (rows - 1) / 2) * gap, call = r % 2 === 0, ph = (call ? calls : resp)[Math.floor(r / 2)], ltr = r % 2 === 0;
        const xa = ltr ? x0 : x0 + rowL, xb = ltr ? x0 + rowL : x0, sam = P.resample(P.line(xa, z, xb - (ltr ? 0.6 : -0.6), z), 0.6, { fit: true });
        const pal = G.styles[call ? 'wood' : 'glass'].pal;
        sam.forEach((p, i) => {
          const on = i % 4 === 0, note = on ? ph[i / 4] : 0, chord = i === 0;
          const e = B.domino(p.x, p.z, p.h, { style: call ? 'wood' : 'glass', s: chord ? 1.08 : note ? 1.04 : 1, note: note ? note + tr + (call ? 0 : 12) : undefined,
            color: note ? (call ? pal(0.05 + (note % 12) / 30) : pal((note % 12) / 12)) : (call ? '#6b4a35' : '#31406e'), starter: order === 0 });
          if (note) e.timbre = call ? 'marimba' : 'bell';
          if (chord) e.chord = chords[r].map(n => n + tr);
          order++;
        });
        if (r < rows - 1) {
          // U-turn to the next row: eight silent dominoes, a two-beat breath
          const cx = xb, a0 = -Math.PI / 2, pts = P.arc(cx, z + R, R, a0, a0 + (ltr ? 1 : -1) * Math.PI);
          B.run(pts, { style: r % 2 === 0 ? 'glass' : 'wood', s: 1, color: r % 2 === 0 ? '#31406e' : '#6b4a35', skipLast: true, spacing: Math.PI * R / 8.6 });
        }
      }
    },
    onHit: playChord,
  },
];
