// Check catalogue integrity and New Year melody data. Does not boot WebGL.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as P from '../js/paths.js';
import { NEWYEAR_META, newyear } from '../js/scenes/newyear.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = fs.readFileSync(path.join(root, 'js/scenes/levels.js'), 'utf8');
const catsBlock = src.match(/export const CATS = \[([\s\S]*?)\];/);
const orderBlock = src.match(/const ORDER = \{([\s\S]*?)\n\};/);
if (!catsBlock || !orderBlock) { console.error('CATS or ORDER not found'); process.exit(1); }
const cats = [...catsBlock[1].matchAll(/id:\s*'([^']+)'/g)].map(m => m[1]);
const ORDER = {};
for (const m of orderBlock[1].matchAll(/(\w+):\s*\[([^\]]*)\]/g)) ORDER[m[1]] = [...m[2].matchAll(/'([^']+)'/g)].map(x => x[1]);

const catSet = new Set(cats);
const known = new Set();
const sceneDir = path.join(root, 'js/scenes');
for (const f of fs.readdirSync(sceneDir).filter(n => n.endsWith('.js'))) {
  const text = fs.readFileSync(path.join(sceneDir, f), 'utf8');
  for (const m of text.matchAll(/\bid:\s*'([^']+)'/g)) if (!catSet.has(m[1])) known.add(m[1]);
}
for (const m of src.matchAll(/\bid:\s*'([^']+)'/g)) known.add(m[1]);

let bad = 0;
const ordered = cats.flatMap(c => {
  if (!ORDER[c]) { console.error('missing ORDER for', c); bad++; }
  return ORDER[c] || [];
});
const missing = ordered.filter(id => !known.has(id));
const newyearIds = newyear.map(l => l.id);

console.log('CATS', cats.join(', '));
console.log('ORDER', ordered.length, 'levels');
if (missing.length) { console.error('ORDER ids missing from catalogue', missing); bad++; }
if (ordered.length !== new Set(ordered).size) { console.error('ORDER has duplicate ids'); bad++; }
if (cats.join() !== 'classic,music,newyear,machine,picture') { console.error('unexpected CATS', cats); bad++; }
if (newyearIds.length !== new Set(newyearIds).size) { console.error('duplicate newyear ids'); bad++; }
if (newyearIds.some(id => !ORDER.newyear.includes(id))) { console.error('newyear ids missing from ORDER'); bad++; }

const steps = notes => notes.reduce((s, q) => s + q[1], 0);
for (const mel of NEWYEAR_META) {
  const n = steps(mel.notes);
  const lv = newyear.find(l => l.id === mel.id);
  if (!lv) { console.error('NEWYEAR_META id missing', mel.id); bad++; continue; }
  const bar = lv.bar || 8, need = Math.ceil((n - (lv.off || 0)) / bar);
  const L = (n * lv.per - 1) * 0.6;
  let pathLen = 0;
  try { pathLen = P.length(lv.shape(L + (lv.slack || 0))); } catch (e) { console.error(mel.id, 'shape failed', e.message); bad++; }
  console.log(mel.id.padEnd(10), 'notes', String(mel.notes.length).padStart(3), 'steps', String(n).padStart(3), 'chords', mel.chords.length, 'need~', need, 'dominoes', n * lv.per, 'path', pathLen.toFixed(1), '/', L.toFixed(1));
  if (!mel.notes.length || n < 16) { console.error(mel.id, 'melody too short'); bad++; }
  if (mel.notes.some(q => q[1] <= 0 || (q[0] !== 0 && (q[0] < 48 || q[0] > 84)))) { console.error(mel.id, 'bad note'); bad++; }
  if (mel.chords.length < need) { console.error(mel.id, 'too few chords', mel.chords.length, 'need', need); bad++; }
  if (pathLen + 0.3 < L) { console.error(mel.id, 'path shorter than song', pathLen, L); bad++; }
}

if (newyear.length < 3) { console.error('need at least 3 New Year levels'); bad++; }
if (!ORDER.newyear || ORDER.newyear.length !== newyear.length) { console.error('ORDER.newyear mismatch'); bad++; }

if (bad) { console.error('FAILED', bad); process.exit(1); }
console.log('OK');
