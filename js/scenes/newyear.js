// New Year music levels: original pentatonic tunes, lantern / firecracker / dragon / gong layouts.
import * as P from '../paths.js';
import { assign, playChord } from './music.js';

const PI = Math.PI, TAU = PI * 2;
const C = [48, 55], F = [41, 48], Gs = [43, 50], Am = [45, 52];
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const steps = mel => mel.notes.reduce((s, q) => s + q[1], 0);
const portrait = pts => pts.map(([x, z]) => [z, -x]);

// Original festive tunes in the pentatonic "greeting song" style. Notes are [midi, eighth-note steps].
const GX_A = [[67, 2], [69, 2], [72, 2], [69, 2], [67, 2], [64, 2], [67, 4]];
const GX_B = [[69, 2], [72, 2], [74, 2], [72, 2], [69, 2], [67, 2], [69, 4]];
const GX_C = [[72, 2], [74, 2], [76, 2], [74, 2], [72, 2], [69, 2], [67, 4]];
const GX_D = [[64, 2], [67, 2], [69, 2], [67, 2], [64, 2], [62, 2], [60, 4]];
const GONGXI = { notes: [...GX_A, ...GX_B, ...GX_C, ...GX_D, ...GX_A, ...GX_B, [64, 2], [67, 2], [69, 2], [67, 2], [64, 2], [62, 2], [60, 8]], chords: [C, C, F, C, Gs, C, F, Gs, C, C, F, C, Gs, C, C] };

const BN_A = [[60, 2], [64, 2], [67, 2], [64, 2], [69, 2], [67, 2], [64, 4]];
const BN_B = [[62, 2], [64, 2], [67, 2], [69, 2], [67, 2], [64, 2], [62, 4]];
const BN_C = [[67, 2], [69, 2], [72, 2], [69, 2], [67, 2], [64, 2], [67, 4]];
const BAINIAN = { notes: [...BN_A, ...BN_B, ...BN_C, ...BN_A, [64, 2], [67, 2], [69, 2], [72, 2], [69, 2], [67, 2], [64, 4], [62, 2], [64, 2], [62, 2], [60, 2], [62, 2], [64, 2], [60, 8]], chords: [C, C, Gs, C, F, C, C, Gs, F, Gs, C, C, C] };

const CR_A = [[72, 1], [72, 1], [74, 1], [72, 1], [69, 2], [67, 2]];
const CR_B = [[67, 1], [69, 1], [72, 1], [69, 1], [67, 2], [64, 2]];
const CR_C = [[64, 1], [67, 1], [69, 1], [72, 1], [74, 2], [72, 2]];
const CRACK = { notes: [...CR_A, ...CR_B, ...CR_C, ...CR_A, ...CR_B, [67, 1], [69, 1], [67, 1], [64, 1], [62, 2], [60, 2], [64, 2], [62, 2], [60, 4]], chords: [C, C, Gs, C, F, C, Gs, C, F, Gs, C] };

const DR_A = [[64, 2], [67, 2], [69, 3], [67, 1], [64, 2], [62, 2], [60, 4]];
const DR_B = [[67, 2], [69, 2], [72, 3], [69, 1], [67, 2], [64, 2], [67, 4]];
const DR_C = [[69, 2], [72, 2], [74, 2], [72, 2], [69, 2], [67, 2], [64, 4]];
const DRAGON = { notes: [...DR_A, ...DR_B, ...DR_C, ...DR_A, ...DR_B, [72, 2], [69, 2], [67, 2], [64, 2], [62, 2], [64, 2], [60, 8]], chords: [C, Gs, C, F, C, Gs, C, F, Gs, C, Gs, C, C] };

const LG_A = [[60, 1], [60, 1], [67, 2], [64, 1], [64, 1], [67, 2]];
const LG_B = [[69, 1], [67, 1], [64, 1], [62, 1], [60, 2], [67, 2]];
const LG_C = [[72, 1], [72, 1], [69, 2], [67, 1], [67, 1], [64, 2]];
const LUOGU = { notes: [...LG_A, ...LG_B, ...LG_C, ...LG_A, ...LG_B, [67, 1], [69, 1], [72, 2], [69, 1], [67, 1], [64, 2], [62, 2], [60, 2], [60, 4]], chords: [C, C, Gs, C, F, C, Gs, C, F, Gs, C] };

const CH_A = [[76, 2], [74, 2], [72, 2], [69, 2], [72, 4], [67, 4]];
const CH_B = [[69, 2], [72, 2], [74, 2], [76, 2], [74, 4], [72, 4]];
const CHIME = { notes: [...CH_A, ...CH_B, ...CH_A, [74, 2], [72, 2], [69, 2], [67, 2], [64, 2], [67, 2], [72, 8]], chords: [C, F, C, Gs, Am, F, C, Gs, C] };

const PC_A = [[64, 2], [67, 2], [69, 2], [72, 2], [69, 2], [67, 2], [64, 4]];
const PC_B = [[67, 2], [69, 2], [72, 2], [74, 2], [72, 2], [69, 2], [67, 4]];
const PC_C = [[72, 2], [69, 2], [67, 2], [64, 2], [67, 2], [69, 2], [72, 4]];
const PC_D = [[69, 2], [67, 2], [64, 2], [62, 2], [64, 2], [67, 2], [60, 4]];
const PAPER = { notes: [...PC_A, ...PC_B, ...PC_C, ...PC_D, ...PC_A, ...PC_B, [67, 2], [64, 2], [62, 2], [64, 2], [62, 2], [60, 2], [60, 8]], chords: [C, C, F, C, Gs, C, F, Gs, C, C, F, C, Gs, C, C] };

const LN_A = [[60, 1], [67, 1], [60, 1], [67, 1], [64, 2], [60, 2]];
const LN_B = [[62, 1], [64, 1], [67, 1], [69, 1], [67, 2], [64, 2]];
const LN_C = [[72, 1], [69, 1], [67, 1], [64, 1], [67, 2], [72, 2]];
const LION = { notes: [...LN_A, ...LN_B, ...LN_C, ...LN_A, ...LN_B, [67, 1], [69, 1], [72, 2], [69, 1], [67, 1], [64, 2], [62, 2], [60, 2], [60, 4]], chords: [C, C, Gs, C, F, C, Gs, C, F, Gs, C] };

const CL_A = [[60, 2], [64, 2], [67, 2], [69, 2], [67, 2], [64, 2], [67, 4]];
const CL_B = [[69, 2], [67, 2], [64, 2], [62, 2], [64, 2], [67, 2], [64, 4]];
const CL_C = [[72, 2], [69, 2], [67, 2], [69, 2], [72, 2], [74, 2], [72, 4]];
const CL_D = [[67, 2], [64, 2], [62, 2], [64, 2], [62, 2], [60, 2], [60, 4]];
const CHUNLIAN = { notes: [...CL_A, ...CL_B, ...CL_C, ...CL_D, ...CL_A, ...CL_C, [67, 2], [64, 2], [62, 2], [64, 2], [62, 2], [60, 2], [60, 8]], chords: [C, C, F, C, Gs, C, F, Gs, C, C, F, C, Gs, C, C] };

const YB_A = [[67, 1], [69, 1], [72, 2], [69, 1], [67, 1], [64, 2]];
const YB_B = [[64, 1], [67, 1], [69, 2], [67, 1], [64, 1], [62, 2]];
const YB_C = [[72, 1], [74, 1], [72, 1], [69, 1], [67, 2], [72, 2]];
const YB_D = [[62, 1], [64, 1], [67, 2], [64, 1], [62, 1], [60, 2]];
const YUANBAO = { notes: [...YB_A, ...YB_B, ...YB_C, ...YB_A, ...YB_D, ...YB_B, [67, 1], [69, 1], [72, 2], [69, 2], [67, 2], [64, 2], [62, 2], [60, 4]], chords: [C, Gs, C, F, C, Gs, C, F, Gs, C, C] };

const FD_A = [[60, 2], [64, 2], [67, 2], [64, 2], [69, 2], [67, 2], [64, 4]];
const FD_B = [[67, 2], [69, 2], [72, 2], [69, 2], [67, 2], [64, 2], [67, 4]];
const FD_C = [[72, 2], [69, 2], [67, 2], [69, 2], [72, 2], [74, 2], [72, 4]];
const FD_D = [[64, 2], [67, 2], [64, 2], [62, 2], [64, 2], [62, 2], [60, 4]];
const FUDAI = { notes: [...FD_A, ...FD_B, ...FD_C, ...FD_D, ...FD_A, ...FD_B, [67, 2], [64, 2], [62, 2], [64, 2], [62, 2], [60, 2], [60, 8]], chords: [C, C, F, C, Gs, C, F, Gs, C, C, F, C, Gs, C, C] };

const NY_A = [[64, 2], [67, 2], [69, 2], [67, 2], [64, 2], [62, 2], [60, 4]];
const NY_B = [[67, 2], [69, 2], [72, 2], [69, 2], [67, 2], [64, 2], [67, 4]];
const NY_C = [[69, 1], [72, 1], [74, 2], [72, 2], [69, 2], [67, 2], [64, 4]];
const NIANYU = { notes: [...NY_A, ...NY_B, ...NY_C, ...NY_A, [72, 2], [69, 2], [67, 2], [64, 2], [62, 2], [60, 2], [60, 8]], chords: [C, Gs, C, F, C, Gs, F, C, Gs, C, C] };

const ZJ_A = [[60, 2], [67, 2], [69, 2], [67, 2], [64, 2], [67, 2], [72, 4]];
const ZJ_B = [[69, 2], [72, 2], [74, 2], [72, 2], [69, 2], [67, 2], [64, 4]];
const ZJ_C = [[72, 2], [74, 2], [76, 2], [74, 2], [72, 2], [69, 2], [67, 4]];
const ZJ_D = [[64, 2], [62, 2], [64, 2], [67, 2], [64, 2], [62, 2], [60, 4]];
const ZHONGJIE = { notes: [...ZJ_A, ...ZJ_B, ...ZJ_C, ...ZJ_D, ...ZJ_A, ...ZJ_C, [67, 2], [64, 2], [62, 2], [64, 2], [62, 2], [60, 2], [60, 8]], chords: [C, C, F, C, Gs, C, F, Gs, C, C, F, C, Gs, C, C] };

const TY_A = [[64, 2], [67, 2], [69, 4], [67, 2], [64, 2], [60, 4]];
const TY_B = [[67, 2], [69, 2], [72, 4], [69, 2], [67, 2], [64, 4]];
const TY_C = [[72, 2], [69, 2], [67, 4], [69, 2], [72, 2], [74, 4]];
const TY_D = [[64, 2], [67, 2], [64, 2], [62, 2], [60, 4], [60, 4]];
const TANGYUAN = { notes: [...TY_A, ...TY_B, ...TY_C, ...TY_A, ...TY_B, ...TY_D, [67, 2], [64, 2], [62, 2], [60, 2], [60, 8]], chords: [C, F, C, Gs, C, F, C, Gs, F, C, Gs, C, C, C] };

const MH_A = [[64, 2], [67, 2], [69, 2], [72, 2], [74, 2], [72, 2], [69, 4]];
const MH_B = [[67, 2], [69, 2], [72, 2], [69, 2], [67, 2], [64, 2], [67, 4]];
const MH_C = [[72, 2], [69, 2], [67, 2], [69, 2], [72, 2], [74, 2], [76, 4]];
const MH_D = [[64, 2], [62, 2], [64, 2], [67, 2], [64, 2], [62, 2], [60, 4]];
const MEIHUA = { notes: [...MH_A, ...MH_B, ...MH_C, ...MH_D, ...MH_A, ...MH_C, [67, 2], [64, 2], [62, 2], [64, 2], [62, 2], [60, 2], [60, 8]], chords: [C, C, F, C, Gs, C, F, Gs, C, C, F, C, Gs, C, C] };

const TG_A = [[60, 2], [64, 2], [67, 4], [64, 2], [62, 2], [60, 4]];
const TG_B = [[67, 2], [69, 2], [72, 4], [69, 2], [67, 2], [64, 4]];
const TG_C = [[72, 2], [74, 2], [72, 2], [69, 2], [67, 2], [69, 2], [72, 4]];
const TG_D = [[64, 2], [67, 2], [64, 2], [62, 2], [60, 4], [60, 4]];
const TANGGUA = { notes: [...TG_A, ...TG_B, ...TG_C, ...TG_A, ...TG_B, ...TG_D, [67, 2], [64, 2], [62, 2], [60, 2], [60, 8]], chords: [C, F, C, Gs, C, F, C, Gs, F, C, Gs, C, C, C] };

const HD_A = [[67, 2], [72, 2], [74, 2], [72, 2], [69, 2], [67, 2], [72, 4]];
const HD_B = [[69, 2], [72, 2], [76, 2], [74, 2], [72, 2], [69, 2], [67, 4]];
const HD_C = [[72, 2], [74, 2], [76, 2], [74, 2], [72, 2], [69, 2], [72, 4]];
const HD_D = [[64, 2], [67, 2], [69, 2], [67, 2], [64, 2], [62, 2], [60, 4]];
const HUADENG = { notes: [...HD_A, ...HD_B, ...HD_C, ...HD_D, ...HD_A, ...HD_B, [67, 2], [64, 2], [62, 2], [64, 2], [62, 2], [60, 2], [60, 8]], chords: [C, C, F, C, Gs, C, F, Gs, C, C, F, C, Gs, C, C] };

const NG_A = [[60, 2], [62, 2], [64, 2], [67, 2], [69, 4], [67, 4]];
const NG_B = [[64, 2], [67, 2], [69, 2], [72, 2], [74, 4], [72, 4]];
const NG_C = [[72, 2], [69, 2], [67, 2], [69, 2], [72, 2], [74, 2], [76, 4]];
const NG_D = [[64, 2], [67, 2], [64, 2], [62, 2], [60, 4], [60, 4]];
const NIANGAO = { notes: [...NG_A, ...NG_B, ...NG_C, ...NG_A, ...NG_B, ...NG_D, [67, 2], [64, 2], [62, 2], [60, 2], [60, 8]], chords: [C, F, C, Gs, C, F, C, Gs, F, C, Gs, C, C, C] };

const HL_A = [[64, 1], [67, 1], [69, 2], [72, 2], [69, 1], [67, 1], [64, 2], [67, 2]];
const HL_B = [[67, 1], [69, 1], [72, 2], [74, 2], [72, 1], [69, 1], [67, 2], [64, 2]];
const HL_C = [[72, 2], [69, 2], [67, 2], [69, 2], [72, 2], [74, 2], [76, 4]];
const HL_D = [[64, 2], [62, 2], [64, 2], [67, 2], [64, 2], [62, 2], [60, 4]];
const TANGHULU = { notes: [...HL_A, ...HL_B, ...HL_C, ...HL_D, ...HL_A, ...HL_B, [67, 2], [64, 2], [62, 2], [64, 2], [62, 2], [60, 2], [60, 8]], chords: [C, C, Gs, C, F, C, Gs, C, F, Gs, C, C, F, C, C] };

const YQ_A = [[72, 1], [72, 1], [69, 2], [67, 1], [69, 1], [72, 2], [67, 2]];
const YQ_B = [[64, 1], [67, 1], [69, 2], [67, 1], [64, 1], [62, 2], [64, 2]];
const YQ_C = [[72, 1], [74, 1], [76, 2], [74, 1], [72, 1], [69, 2], [72, 2]];
const YQ_D = [[67, 1], [64, 1], [62, 2], [64, 1], [62, 1], [60, 2], [60, 2]];
const YASUIQIAN = { notes: [...YQ_A, ...YQ_B, ...YQ_C, ...YQ_A, ...YQ_D, ...YQ_B, [67, 1], [69, 1], [72, 2], [69, 2], [67, 2], [64, 2], [62, 2], [60, 4]], chords: [C, Gs, C, F, C, Gs, C, F, Gs, C, C] };

const TRN_A = [[67, 2], [69, 1], [72, 1], [74, 2], [72, 2], [69, 2], [67, 2], [64, 4]];
const TRN_B = [[64, 2], [67, 2], [69, 2], [67, 1], [64, 1], [62, 2], [64, 2], [67, 4]];
const TRN_C = [[72, 2], [74, 2], [76, 2], [74, 2], [72, 2], [69, 2], [72, 4]];
const TRN_D = [[69, 2], [67, 2], [64, 2], [62, 2], [64, 2], [62, 2], [60, 4]];
const TANGREN = { notes: [...TRN_A, ...TRN_B, ...TRN_C, ...TRN_D, ...TRN_A, ...TRN_B, [67, 2], [64, 2], [62, 2], [64, 2], [62, 2], [60, 2], [60, 8]], chords: [C, C, F, C, Gs, C, F, Gs, C, C, F, C, Gs, C, C] };

const ZW_A = [[60, 2], [64, 2], [67, 4], [69, 2], [67, 2], [64, 4]];
const ZW_B = [[67, 2], [69, 2], [72, 4], [74, 2], [72, 2], [69, 4]];
const ZW_C = [[72, 2], [69, 2], [67, 2], [69, 2], [72, 2], [74, 2], [76, 4]];
const ZW_D = [[64, 2], [67, 2], [64, 2], [62, 2], [60, 4], [60, 4]];
const ZAOWANG = { notes: [...ZW_A, ...ZW_B, ...ZW_C, ...ZW_D, ...ZW_A, ...ZW_B, [67, 2], [64, 2], [62, 2], [60, 2], [60, 8]], chords: [C, F, C, Gs, C, F, C, Gs, F, C, Gs, C, C, C] };

function fitLen(make, len, lo, hi) {
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (P.length(make(mid)) < len) lo = mid; else hi = mid; }
  return make((lo + hi) / 2);
}
function boundsOf(pts, pad = 1.2) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  x0 -= pad; x1 += pad; z0 -= pad; z1 += pad;
  return { cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, r: Math.hypot(x1 - x0, z1 - z0) / 2, x0, x1, z0, z1, ymax: 1.3 };
}
function rounded(v, rc) {
  const out = [v[0]];
  for (let i = 1; i < v.length - 1; i++) {
    const p = v[i], a = v[i - 1], b = v[i + 1], la = Math.hypot(p[0] - a[0], p[1] - a[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const ax = (p[0] - a[0]) / la, az = (p[1] - a[1]) / la, bx = (b[0] - p[0]) / lb, bz = (b[1] - p[1]) / lb;
    const cx = p[0] - ax * rc + bx * rc, cz = p[1] - az * rc + bz * rc;
    const a0 = Math.atan2(-bz, -bx), d = wrap(Math.atan2(az, ax) - a0);
    if (Math.abs(ax * bz - az * bx) < 0.02 && ax * bx + az * bz > 0) { out.push(p); continue; }
    for (let k = 0; k <= 12; k++) { const t = a0 + d * k / 12; out.push([cx + Math.cos(t) * rc, cz + Math.sin(t) * rc]); }
  }
  out.push(v[v.length - 1]);
  return out;
}
function tail(pts, len) {
  let acc = 0;
  for (let i = pts.length - 1; i > 0; i--) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (acc + d >= len) { const u = (len - acc) / d; return [[pts[i][0] + (pts[i - 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i - 1][1] - pts[i][1]) * u], ...pts.slice(i)]; }
    acc += d;
  }
  return pts;
}
function meander(a, { p = 1.8, ratio = 0.66, rc = 1 } = {}) {
  let x0 = -a, x1 = a, z0 = -a * ratio, z1 = a * ratio; const m = 2 * rc + 0.4, v = [[x0, z1], [x0, z0], [x1, z0], [x1, z1]];
  for (;;) {
    x0 += p; if (x1 - x0 < m) break; v.push([x0, z1]);
    z0 += p; if (z1 - z0 < m) break; v.push([x0, z0]);
    x1 -= p; if (x1 - x0 < m) break; v.push([x1, z0]);
    z1 -= p; if (z1 - z0 < m) break; v.push([x1, z1]);
  }
  return rounded(v, rc);
}

// Barrel lantern spiral: taller than wide, pinched at the caps, with a fixed radial gap.
function lanternBarrel(a) {
  const rMax = a, rMin = Math.max(3.05, a * 0.29), gap = 1.88;
  const turns = Math.max(2.3, (rMax - rMin) / gap), pts = [], n = Math.ceil(turns * 220);
  for (let i = 0; i <= n; i++) {
    const u = i / n, ang = -PI / 2 + u * turns * TAU, r = rMax + (rMin - rMax) * u;
    const zHat = Math.sin(ang), pinch = 0.66 + 0.34 * (1 - zHat * zHat);
    pts.push([Math.cos(ang) * r * pinch, Math.sin(ang) * r * 1.18]);
  }
  return portrait(pts);
}
// Window meander: same reliable spiral, a little squarer, dressed later as a paper-cut lattice.
function windowMeander(a) {
  return portrait(meander(a, { p: 1.8, ratio: 1.14, rc: 1.06 }));
}
function pathBox(pts) {
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  return { x0, x1, z0, z1, cx: (x0 + x1) / 2, cz: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0 };
}
// Coiled firecracker fuse: winds inward so a portrait overview can hold the whole string.
function coiledCracker(a) {
  const rMax = a, rMin = Math.max(3.45, a * 0.31), gap = 2.02;
  const turns = Math.max(2.15, (rMax - rMin) / gap), pts = [], n = Math.ceil(turns * 240);
  for (let i = 0; i <= n; i++) {
    const u = i / n, ang = -PI / 2 + u * turns * TAU, r = rMax + (rMin - rMax) * u;
    const fuse = 1 + 0.04 * Math.sin(4 * ang);
    pts.push([Math.cos(ang) * r * fuse, Math.sin(ang) * r * 1.18]);
  }
  return portrait(pts);
}
// Coiled dragon: opens outward so the pearl finish can leave from the tail.
function coiledDragon(a) {
  const rMax = a, rMin = Math.max(3.45, a * 0.30), gap = 1.98;
  const turns = Math.max(2.25, (rMax - rMin) / gap), pts = [], n = Math.ceil(turns * 240);
  for (let i = 0; i <= n; i++) {
    const u = i / n, ang = -PI / 2 + u * turns * TAU, r = rMin + (rMax - rMin) * u;
    const wave = 1 + 0.07 * Math.sin(3 * ang);
    const zHat = Math.sin(ang), body = 0.78 + 0.22 * (1 - zHat * zHat);
    pts.push([Math.cos(ang) * r * wave * body, Math.sin(ang) * r * 1.24]);
  }
  return portrait(pts);
}
// Coiled lion: opens outward with gentle hops so the pearl finish can leave from the tail.
function coiledLion(a) {
  const rMax = a, rMin = Math.max(3.6, a * 0.32), gap = 2.10;
  const turns = Math.max(2.15, (rMax - rMin) / gap), pts = [], n = Math.ceil(turns * 240);
  for (let i = 0; i <= n; i++) {
    const u = i / n, ang = -PI / 2 + u * turns * TAU, r = rMin + (rMax - rMin) * u;
    const hop = 1 + 0.08 * Math.sin(5 * ang);
    pts.push([Math.cos(ang) * r * hop, Math.sin(ang) * r * 1.18]);
  }
  return portrait(pts);
}
// Concentric rings: stay on each circle, then ease inward. Turns follow rMax so the inner ring never overlaps.
function gongRings(rMax, { gap = 1.78, rMin = 3.55 } = {}) {
  const turns = Math.max(1.25, (rMax - rMin) / gap), pts = [], n = Math.ceil(turns * 150);
  for (let i = 0; i <= n; i++) {
    const u = i / n, a = -PI / 2 + u * turns * TAU, ring = Math.min(turns - 1e-6, u * turns), k0 = ring - Math.floor(ring);
    const r0 = rMax - Math.floor(ring) * gap, r1 = Math.max(rMin, r0 - gap), k = k0 < 0.78 ? 0 : (k0 - 0.78) / 0.22, e = k * k * (3 - 2 * k);
    pts.push([Math.cos(a) * (r0 + (r1 - r0) * e), Math.sin(a) * (r0 + (r1 - r0) * e)]);
  }
  return pts;
}
// Two tall couplet banners with a doorway gap, joined under a lintel.
function coupletPath(a) {
  const h = a * 1.2, rc = 1.08, col = 2.42, door = 2.7;
  const leftC = -(door / 2 + col + 0.18), rightC = -leftC;
  const L0 = leftC - col, L1 = leftC, L2 = leftC + col, R0 = rightC - col, R1 = rightC, R2 = rightC + col;
  return portrait(rounded([
    [L0, h], [L0, -h], [L1, -h], [L1, h], [L2, h], [L2, -h - 2.25],
    [R0, -h - 2.25], [R0, h], [R1, h], [R1, -h], [R2, -h], [R2, h],
  ], rc));
}
// Nested ingot spirals: wider at the two lobes, pinched at the waist.
// Long axis stays on X so a yaw-0 portrait camera sees the ingot standing up the screen.
function ingotSpiral(a) {
  const rMax = a, rMin = Math.max(3.55, a * 0.32), gap = 3.30;
  const turns = Math.max(2.0, (rMax - rMin) / gap), pts = [], n = Math.ceil(turns * 230);
  for (let i = 0; i <= n; i++) {
    const u = i / n, ang = PI / 2 + u * turns * TAU, r = rMin + (rMax - rMin) * u, lobe = 1 + 0.36 * Math.cos(2 * ang);
    pts.push([Math.cos(ang) * r * 1.15 * lobe, Math.sin(ang) * r * 0.88 * lobe]);
  }
  return pts;
}
// Lucky-bag spiral: wide belly, cinched neck, long axis up the portrait screen.
function luckyBag(a) {
  const rMax = a, rMin = Math.max(3.45, a * 0.32), gap = 1.98;
  const turns = Math.max(2.2, (rMax - rMin) / gap), pts = [], n = Math.ceil(turns * 220);
  for (let i = 0; i <= n; i++) {
    const u = i / n, ang = -PI / 2 + u * turns * TAU, r = rMax + (rMin - rMax) * u;
    const zHat = Math.sin(ang), belly = 0.78 + 0.22 * (1 - zHat);
    const neck = zHat > 0.12 ? 1 - 0.32 * ((zHat - 0.12) / 0.88) : 1;
    pts.push([Math.cos(ang) * r * belly * neck, Math.sin(ang) * r * 1.22]);
  }
  // Flip so the cinched neck and bow sit at the top of a yaw-0 portrait view.
  return portrait(pts).map(([x, z]) => [-x, z]);
}
function bagNeck(pts) {
  // yaw-0 portrait: smaller X sits at the top of the screen, where the cinched neck belongs.
  const b = pathBox(pts);
  return { b, neckX: b.x0, sign: -1 };
}
// Carp body: an elongated spiral, fuller at the belly, pinched at head and tail.
function fishBody(a) {
  const rMax = a, rMin = Math.max(3.35, a * 0.30), gap = 1.92;
  const turns = Math.max(2.25, (rMax - rMin) / gap), pts = [], n = Math.ceil(turns * 230);
  for (let i = 0; i <= n; i++) {
    const u = i / n, ang = -PI / 2 + u * turns * TAU, r = rMin + (rMax - rMin) * u;
    const zHat = Math.sin(ang);
    const belly = 0.70 + 0.30 * (1 - zHat * zHat);
    const head = zHat > 0.28 ? 1 - 0.26 * ((zHat - 0.28) / 0.72) : 1;
    const tail = zHat < -0.42 ? 1 - 0.20 * ((-zHat - 0.42) / 0.58) : 1;
    pts.push([Math.cos(ang) * r * belly * head * tail, Math.sin(ang) * r * 1.30]);
  }
  return portrait(pts);
}
function topEnd(sam) { return sam.reduce((a, p) => p.x < a.x ? p : a, sam[0]); }
function botEnd(sam) { return sam.reduce((a, p) => p.x > a.x ? p : a, sam[0]); }
// Pan Chang knot: a square meander turned 45 degrees, then reversed so the pearl finish leaves the outer tip.
function knotPanChang(a) {
  return P.xform(meander(a, { p: 1.82, ratio: 1.0, rc: 1.12 }), { rot: PI / 4 }).reverse();
}
// Tangyuan bowl: a round spiral, slightly wider than tall after the portrait turn.
function tangyuanBowl(a) {
  const rMax = a, rMin = Math.max(3.4, a * 0.31), gap = 1.90;
  const turns = Math.max(2.2, (rMax - rMin) / gap), pts = [], n = Math.ceil(turns * 220);
  for (let i = 0; i <= n; i++) {
    const u = i / n, ang = -PI / 2 + u * turns * TAU, r = rMax + (rMin - rMax) * u;
    const zHat = Math.sin(ang), bowl = 0.92 + 0.08 * (1 - zHat * zHat);
    pts.push([Math.cos(ang) * r * bowl, Math.sin(ang) * r * 1.08]);
  }
  return portrait(pts);
}
function chimeSpiral(turns) { return P.spiral(0, 0, 2.4, 2.4 + turns * 1.9, turns, -PI / 2, 1); }
function fuMeander(a) { return portrait(meander(a, { p: 1.78, ratio: 1.08, rc: 1.02 })); }
// Five-petal plum spiral, opening outward so a pearl can leave from the last petal.
function plumBlossom(a) {
  const rMax = a, rMin = Math.max(3.5, a * 0.32), gap = 2.08;
  const turns = Math.max(2.2, (rMax - rMin) / gap), pts = [], n = Math.ceil(turns * 240);
  for (let i = 0; i <= n; i++) {
    const u = i / n, ang = -PI / 2 + u * turns * TAU, r = rMin + (rMax - rMin) * u;
    const petal = 1 + 0.12 * Math.cos(5 * ang);
    pts.push([Math.cos(ang) * r * petal, Math.sin(ang) * r * petal * 1.1]);
  }
  return portrait(pts);
}
// Sugar-melon spiral: fuller belly, pinched tips, long axis up the portrait screen.
function sugarMelon(a) {
  const rMax = a, rMin = Math.max(3.45, a * 0.32), gap = 1.94;
  const turns = Math.max(2.2, (rMax - rMin) / gap), pts = [], n = Math.ceil(turns * 230);
  for (let i = 0; i <= n; i++) {
    const u = i / n, ang = -PI / 2 + u * turns * TAU, r = rMin + (rMax - rMin) * u;
    const zHat = Math.sin(ang);
    const belly = 0.72 + 0.28 * (1 - zHat * zHat);
    const tip = Math.abs(zHat) > 0.55 ? 1 - 0.16 * ((Math.abs(zHat) - 0.55) / 0.45) : 1;
    pts.push([Math.cos(ang) * r * belly * tip, Math.sin(ang) * r * 1.26]);
  }
  return portrait(pts);
}
// Lantern-fair spiral: a round court with a light six-fold lantern swell.
function lanternFair(a) {
  const rMax = a, rMin = Math.max(3.5, a * 0.32), gap = 2.02;
  const turns = Math.max(2.2, (rMax - rMin) / gap), pts = [], n = Math.ceil(turns * 230);
  for (let i = 0; i <= n; i++) {
    const u = i / n, ang = -PI / 2 + u * turns * TAU, r = rMin + (rMax - rMin) * u;
    const hex = 1 + 0.08 * Math.cos(6 * ang);
    pts.push([Math.cos(ang) * r * hex, Math.sin(ang) * r * hex * 1.12]);
  }
  return portrait(pts);
}
// Nian gao: a rounded-square stack, taller than wide after the portrait turn.
function nianGaoStack(a) {
  const rMax = a, rMin = Math.max(3.4, a * 0.31), gap = 1.96;
  const turns = Math.max(2.2, (rMax - rMin) / gap), pts = [], n = Math.ceil(turns * 240);
  for (let i = 0; i <= n; i++) {
    const u = i / n, ang = -PI / 2 + u * turns * TAU, r = rMin + (rMax - rMin) * u;
    const c = Math.cos(ang), s = Math.sin(ang), p = 0.62;
    const nx = Math.sign(c) * Math.pow(Math.abs(c), p), nz = Math.sign(s) * Math.pow(Math.abs(s), p);
    pts.push([nx * r * 0.92, nz * r * 1.18]);
  }
  return portrait(pts);
}
// Tanghulu skewer: a tall berry spiral, pinched along the stick, opening outward for the pearl finish.
function tanghuluStick(a) {
  const rMax = a, rMin = Math.max(3.45, a * 0.32), gap = 2.06;
  const turns = Math.max(2.2, (rMax - rMin) / gap), pts = [], n = Math.ceil(turns * 250);
  for (let i = 0; i <= n; i++) {
    const u = i / n, ang = -PI / 2 + u * turns * TAU, r = rMin + (rMax - rMin) * u;
    const berry = 1 + 0.08 * Math.cos(5 * ang);
    const zHat = Math.sin(ang), stick = 0.80 + 0.20 * (1 - zHat * zHat);
    pts.push([Math.cos(ang) * r * berry * stick, Math.sin(ang) * r * 1.30]);
  }
  return portrait(pts);
}
// Lucky coin: a rounded square after the portrait turn, like a cash coin with a square court.
function luckyCoin(a) {
  const rMax = a, rMin = Math.max(3.55, a * 0.33), gap = 2.00;
  const turns = Math.max(2.2, (rMax - rMin) / gap), pts = [], n = Math.ceil(turns * 240);
  for (let i = 0; i <= n; i++) {
    const u = i / n, ang = -PI / 2 + u * turns * TAU, r = rMin + (rMax - rMin) * u;
    const c = Math.cos(ang), s = Math.sin(ang), p = 0.55;
    const nx = Math.sign(c) * Math.pow(Math.abs(c), p), nz = Math.sign(s) * Math.pow(Math.abs(s), p);
    pts.push([nx * r * 1.02, nz * r * 1.02]);
  }
  return portrait(pts);
}
// Sugar figurine: fuller robe, milder neck, long axis up the portrait screen.
function sugarFigure(a) {
  const rMax = a, rMin = Math.max(3.5, a * 0.32), gap = 2.06;
  const turns = Math.max(2.2, (rMax - rMin) / gap), pts = [], n = Math.ceil(turns * 240);
  for (let i = 0; i <= n; i++) {
    const u = i / n, ang = -PI / 2 + u * turns * TAU, r = rMin + (rMax - rMin) * u;
    const zHat = Math.sin(ang);
    const body = 0.84 + 0.16 * (1 - zHat * zHat);
    const head = zHat > 0.25 ? 1 - 0.10 * ((zHat - 0.25) / 0.75) : 1;
    const feet = zHat < -0.62 ? 1 - 0.08 * ((-zHat - 0.62) / 0.38) : 1;
    pts.push([Math.cos(ang) * r * body * head * feet, Math.sin(ang) * r * 1.30]);
  }
  return portrait(pts);
}
// Kitchen-god shrine: a rounded tablet with a peaked roof, long axis up the portrait screen.
function kitchenShrine(a) {
  const rMax = a, rMin = Math.max(3.5, a * 0.32), gap = 2.04;
  const turns = Math.max(2.2, (rMax - rMin) / gap), pts = [], n = Math.ceil(turns * 240);
  for (let i = 0; i <= n; i++) {
    const u = i / n, ang = -PI / 2 + u * turns * TAU, r = rMin + (rMax - rMin) * u;
    const c = Math.cos(ang), s = Math.sin(ang), p = 0.64;
    let nx = Math.sign(c) * Math.pow(Math.abs(c), p), nz = Math.sign(s) * Math.pow(Math.abs(s), p);
    if (s > 0.22) nx *= 1 - 0.36 * ((s - 0.22) / 0.78);
    pts.push([nx * r * 0.98, nz * r * 1.20]);
  }
  return portrait(pts);
}

function lanternMesh(B, x, z, s = 1, lit = 0.55) {
  const g = B.group(
    B.mesh('cyl', 0.07 * s, 1.15 * s, 0.07 * s, '#6b2a1c', { p: [0, 1.85 * s, 0] }),
    B.mesh('cyl', 0.42 * s, 0.12 * s, 0.42 * s, '#ffcf6b', { p: [0, 1.28 * s, 0], metal: 0.45, rough: 0.35 }),
    B.mesh('cyl', 0.58 * s, 0.92 * s, 0.58 * s, '#d8334a', { p: [0, 0.78 * s, 0], extra: { emissive: '#ff6a3a', emissiveIntensity: lit } }),
    B.mesh('cyl', 0.42 * s, 0.12 * s, 0.42 * s, '#ffcf6b', { p: [0, 0.28 * s, 0], metal: 0.45, rough: 0.35 }),
    B.mesh('cyl', 0.035 * s, 0.55 * s, 0.035 * s, '#ffcf6b', { p: [0, 0.02 * s, 0] }),
  );
  g.position.set(x, 0, z); B.deco(g);
  g.userData.lamp = g.children[2];
  return g;
}
function couplet(B, x, z, ry = 0) {
  const g = B.group(
    B.mesh('box', 0.72, 2.6, 0.08, '#c2304a', { p: [0, 1.4, 0] }),
    B.mesh('box', 0.78, 0.1, 0.1, '#ffcf6b', { p: [0, 2.72, 0], metal: 0.4, rough: 0.4 }),
    B.mesh('box', 0.78, 0.1, 0.1, '#ffcf6b', { p: [0, 0.12, 0], metal: 0.4, rough: 0.4 }),
  );
  g.position.set(x, 0, z); g.rotation.y = ry; B.deco(g); return g;
}
function fuPlaque(B, x, z, ry = 0) {
  const g = B.group(
    B.mesh('box', 1.15, 1.15, 0.08, '#c2304a', { p: [0, 1.15, 0], rot: [0, 0, PI / 4] }),
    B.mesh('box', 0.42, 0.42, 0.1, '#ffcf6b', { p: [0, 1.15, 0.02], rot: [0, 0, PI / 4], metal: 0.35, rough: 0.4 }),
  );
  g.position.set(x, 0, z); g.rotation.y = ry; B.deco(g); return g;
}
function drumPad(B, x, z) {
  B.deco(B.mesh('cyl', 1.05, 0.42, 1.05, '#8f1a2e', { p: [x, 0.22, z] }));
  B.deco(B.mesh('cyl', 1.12, 0.08, 1.12, '#ffcf6b', { p: [x, 0.46, z], metal: 0.4, rough: 0.35 }));
  B.deco(B.mesh('cyl', 0.92, 0.06, 0.92, '#f3d7a0', { p: [x, 0.52, z] }));
}
function lanternFrame(B, pts) {
  const b = pathBox(pts);
  const top = b.x1 + 1.15, bot = b.x0 - 1.05;
  const gold = (sx, sz, x, z, y = 0.1) => B.deco(B.mesh('box', sx, 0.12, sz, '#ffcf6b', { p: [x, y, z], metal: 0.48, rough: 0.3, extra: { emissive: '#ffb347', emissiveIntensity: 0.28 } }));
  gold(0.22, Math.min(6.4, b.d * 0.38), top, b.cz);
  gold(0.18, Math.min(5.2, b.d * 0.3), top - 0.55, b.cz, 0.08);
  gold(0.22, Math.min(6.4, b.d * 0.38), bot, b.cz);
  gold(0.18, Math.min(5.2, b.d * 0.3), bot + 0.55, b.cz, 0.08);
  B.deco(B.mesh('cyl', 0.05, 1.55, 0.05, '#ffcf6b', { p: [top + 0.85, 0.82, b.cz], metal: 0.42, rough: 0.34 }));
  B.deco(B.mesh('cyl', 0.24, 0.1, 0.24, '#ffcf6b', { p: [top + 1.58, 0.12, b.cz], metal: 0.4, rough: 0.35 }));
  B.deco(B.mesh('cyl', 0.34, 0.08, 0.34, '#d8334a', { p: [top + 1.58, 0.2, b.cz], extra: { emissive: '#ff6a3a', emissiveIntensity: 0.35 } }));
  for (let i = 0; i < 7; i++) B.deco(B.mesh('cyl', 0.04, 0.55, 0.04, i % 2 ? '#d8334a' : '#ffcf6b', { p: [bot - 0.32 - i * 0.22, 0.26, b.cz], metal: 0.35, rough: 0.35 }));
  // Outer palace-lantern ribs: a pinched oval cage sitting just outside the spiral.
  const rx = b.w * 0.52 + 1.2, rz = b.d * 0.5 + 1.05, segs = 20;
  const cage = a => {
    const pinch = 0.6 + 0.4 * (1 - Math.cos(a) * Math.cos(a));
    return [b.cx + Math.cos(a) * rx, b.cz + Math.sin(a) * rz * pinch];
  };
  for (let i = 0; i < segs; i++) {
    const p0 = cage(i / segs * TAU), p1 = cage((i + 1) / segs * TAU);
    const dx = p1[0] - p0[0], dz = p1[1] - p0[1], len = Math.hypot(dx, dz), h = Math.atan2(dz, dx);
    B.deco(B.mesh('box', len * 0.92, 0.09, 0.12, i % 2 ? '#ffcf6b' : '#e24b4b', {
      p: [(p0[0] + p1[0]) / 2, 0.11, (p0[1] + p1[1]) / 2], rot: [0, -h, 0], metal: 0.42, rough: 0.32,
      extra: { emissive: '#ffb347', emissiveIntensity: 0.2 },
    }));
  }
  for (const s of [-1, 1]) {
    B.deco(B.mesh('box', b.w * 0.7, 0.08, 0.11, '#ffcf6b', { p: [b.cx, 0.12, b.cz + s * (b.d * 0.48 + 0.85)], metal: 0.42, rough: 0.32 }));
  }
}
function coupletBanner(B, x, z, tall = 5.6) {
  const g = B.group(
    B.mesh('box', 1.05, tall, 0.08, '#c2304a', { p: [0, tall / 2 + 0.1, 0] }),
    B.mesh('box', 1.14, 0.1, 0.1, '#ffcf6b', { p: [0, tall + 0.12, 0], metal: 0.4, rough: 0.4 }),
    B.mesh('box', 1.14, 0.1, 0.1, '#ffcf6b', { p: [0, 0.12, 0], metal: 0.4, rough: 0.4 }),
    B.mesh('box', 0.18, tall * 0.62, 0.1, '#ffcf6b', { p: [0, tall / 2 + 0.1, 0.02], metal: 0.32, rough: 0.4 }),
  );
  g.position.set(x, 0, z); B.deco(g); return g;
}
function lintelPlaque(B, x, z) {
  const g = B.group(
    B.mesh('box', 0.1, 0.72, 3.4, '#c2304a', { p: [0, 1.55, 0] }),
    B.mesh('box', 0.12, 0.1, 3.55, '#ffcf6b', { p: [0, 1.94, 0], metal: 0.4, rough: 0.4 }),
    B.mesh('box', 0.12, 0.1, 3.55, '#ffcf6b', { p: [0, 1.16, 0], metal: 0.4, rough: 0.4 }),
  );
  g.position.set(x, 0, z); B.deco(g); return g;
}
function ingotMesh(B, x, z, s = 1, ry = 0) {
  const g = B.group(
    B.mesh('cyl', 0.72 * s, 0.22 * s, 0.42 * s, '#ffcf6b', { p: [0, 0.16 * s, 0], metal: 0.72, rough: 0.28, extra: { emissive: '#ffb347', emissiveIntensity: 0.28 } }),
    B.mesh('ball', 0.28 * s, 0.22 * s, 0.28 * s, '#ffe9a8', { p: [-0.42 * s, 0.28 * s, 0], metal: 0.65, rough: 0.3 }),
    B.mesh('ball', 0.28 * s, 0.22 * s, 0.28 * s, '#ffe9a8', { p: [0.42 * s, 0.28 * s, 0], metal: 0.65, rough: 0.3 }),
  );
  g.position.set(x, 0, z); g.rotation.y = ry; B.deco(g); return g;
}
function windowLattice(B, pts) {
  const b = pathBox(pts), pad = 1.55;
  const x0 = b.x0 - pad, x1 = b.x1 + pad, z0 = b.z0 - pad, z1 = b.z1 + pad;
  const bar = (sx, sy, sz, x, z, color = '#c2304a') => B.deco(B.mesh('box', sx, sy, sz, color, { p: [x, 0.08, z], metal: color === '#ffcf6b' ? 0.42 : 0, rough: 0.38 }));
  bar(0.22, 0.12, b.d + pad * 2, x0, b.cz);
  bar(0.22, 0.12, b.d + pad * 2, x1, b.cz);
  bar(b.w + pad * 2, 0.12, 0.22, b.cx, z0);
  bar(b.w + pad * 2, 0.12, 0.22, b.cx, z1);
  bar(0.1, 0.07, Math.min(6.2, b.d * 0.48), b.cx, b.cz, '#ffcf6b');
  bar(Math.min(5.2, b.w * 0.48), 0.07, 0.1, b.cx, b.cz, '#ffcf6b');
  bar(0.08, 0.06, Math.min(4.2, b.d * 0.32), b.cx - 1.7, b.cz, '#ffcf6b');
  bar(0.08, 0.06, Math.min(4.2, b.d * 0.32), b.cx + 1.7, b.cz, '#ffcf6b');
  bar(Math.min(3.6, b.w * 0.3), 0.06, 0.08, b.cx, b.cz - 1.7, '#ffcf6b');
  bar(Math.min(3.6, b.w * 0.3), 0.06, 0.08, b.cx, b.cz + 1.7, '#ffcf6b');
  for (const [x, z] of [[x0, z0], [x0, z1], [x1, z0], [x1, z1]]) {
    B.deco(B.mesh('box', 0.42, 0.08, 0.42, '#ffcf6b', { p: [x, 0.1, z], rot: [0, PI / 4, 0], metal: 0.4, rough: 0.35 }));
  }
}
function coinMesh(B, x, z, s = 1) {
  B.deco(B.mesh('cyl', 0.28 * s, 0.06 * s, 0.28 * s, '#ffcf6b', { p: [x, 0.05 * s, z], metal: 0.7, rough: 0.28, extra: { emissive: '#ffb347', emissiveIntensity: 0.3 } }));
  B.deco(B.mesh('cyl', 0.1 * s, 0.07 * s, 0.1 * s, '#8a6230', { p: [x, 0.06 * s, z] }));
}
function bagBow(B, x, z, sign = 1) {
  B.deco(B.mesh('cyl', 0.05, 1.35, 0.05, '#ffcf6b', { p: [x + sign * 0.85, 0.72, z], metal: 0.42, rough: 0.34 }));
  B.deco(B.mesh('cyl', 0.22, 0.28, 0.22, '#ffcf6b', { p: [x, 0.22, z], metal: 0.45, rough: 0.32 }));
  B.deco(B.mesh('ball', 0.62, 0.22, 0.38, '#d8334a', { p: [x, 0.28, z - 0.62], extra: { emissive: '#ff6a3a', emissiveIntensity: 0.32 } }));
  B.deco(B.mesh('ball', 0.62, 0.22, 0.38, '#d8334a', { p: [x, 0.28, z + 0.62], extra: { emissive: '#ff6a3a', emissiveIntensity: 0.32 } }));
  B.deco(B.mesh('box', 0.14, 0.1, 0.95, '#ffcf6b', { p: [x - sign * 0.15, 0.14, z], metal: 0.4, rough: 0.34 }));
}
function fishHead(B, head) {
  const hx = head.x, hz = head.z, c = Math.cos(head.h), s = Math.sin(head.h);
  B.deco(B.mesh('ball', 2.15, 0.92, 1.45, '#ffcf6b', { p: [hx + c * 0.85, 0.46, hz + s * 0.85], extra: { emissive: '#ffb347', emissiveIntensity: 0.42 } }));
  B.deco(B.mesh('ball', 0.28, 0.28, 0.28, '#1a0a10', { p: [hx + c * 1.35 - s * 0.46, 0.7, hz + s * 1.35 + c * 0.46] }));
  B.deco(B.mesh('ball', 0.28, 0.28, 0.28, '#1a0a10', { p: [hx + c * 1.35 + s * 0.46, 0.7, hz + s * 1.35 - c * 0.46] }));
  B.deco(B.mesh('ball', 0.7, 0.16, 0.95, '#d8334a', { p: [hx - s * 1.35, 0.24, hz + c * 1.35] }));
  B.deco(B.mesh('ball', 0.7, 0.16, 0.95, '#d8334a', { p: [hx + s * 1.35, 0.24, hz - c * 1.35] }));
}
function fishTail(B, tail) {
  const c = Math.cos(tail.h), s = Math.sin(tail.h);
  B.deco(B.mesh('ball', 0.5, 0.18, 1.7, '#d8334a', { p: [tail.x - c * 1.55 - s * 1.45, 0.22, tail.z - s * 1.55 + c * 1.45], extra: { emissive: '#ff6a3a', emissiveIntensity: 0.32 } }));
  B.deco(B.mesh('ball', 0.5, 0.18, 1.7, '#d8334a', { p: [tail.x - c * 1.55 + s * 1.45, 0.22, tail.z - s * 1.55 - c * 1.45], extra: { emissive: '#ff6a3a', emissiveIntensity: 0.32 } }));
}
function fishFins(B, pts) {
  const b = pathBox(pts);
  B.deco(B.mesh('ball', 1.15, 0.16, 0.72, '#d8334a', { p: [b.cx, 0.2, b.cz - b.d * 0.28], extra: { emissive: '#ff6a3a', emissiveIntensity: 0.28 } }));
  B.deco(B.mesh('ball', 1.15, 0.16, 0.72, '#d8334a', { p: [b.cx, 0.2, b.cz + b.d * 0.28], extra: { emissive: '#ff6a3a', emissiveIntensity: 0.28 } }));
  B.deco(B.mesh('ball', 0.7, 0.14, 1.15, '#ffcf6b', { p: [b.cx + b.w * 0.08, 0.18, b.cz], extra: { emissive: '#ffb347', emissiveIntensity: 0.22 } }));
}
function knotLoop(B, x, z, rx, rz) {
  const segs = 14;
  for (let i = 0; i < segs; i++) {
    const a0 = i / segs * TAU, a1 = (i + 1) / segs * TAU;
    const p0 = [x + Math.cos(a0) * rx, z + Math.sin(a0) * rz], p1 = [x + Math.cos(a1) * rx, z + Math.sin(a1) * rz];
    const dx = p1[0] - p0[0], dz = p1[1] - p0[1], len = Math.hypot(dx, dz), h = Math.atan2(dz, dx);
    B.deco(B.mesh('box', len * 0.92, 0.08, 0.11, i % 2 ? '#d8334a' : '#ffcf6b', {
      p: [(p0[0] + p1[0]) / 2, 0.1, (p0[1] + p1[1]) / 2], rot: [0, -h, 0], metal: 0.38, rough: 0.34,
      extra: { emissive: '#ffb347', emissiveIntensity: 0.18 },
    }));
  }
}
function knotTassel(B, x, z) {
  B.deco(B.mesh('cyl', 0.16, 0.22, 0.16, '#ffcf6b', { p: [x, 0.18, z], metal: 0.42, rough: 0.32 }));
  for (let i = 0; i < 7; i++) B.deco(B.mesh('cyl', 0.035, 0.72, 0.035, i % 2 ? '#d8334a' : '#ffcf6b', { p: [x + 0.95, 0.28, z + (i - 3) * 0.16], metal: 0.28, rough: 0.38 }));
}
function dumpling(B, x, z, s = 1) {
  B.deco(B.mesh('ball', 0.46 * s, 0.32 * s, 0.46 * s, '#fff6de', { p: [x, 0.28 * s, z], extra: { emissive: '#ffe9a8', emissiveIntensity: 0.24 } }));
  B.deco(B.mesh('ball', 0.16 * s, 0.08 * s, 0.16 * s, '#ffcf6b', { p: [x, 0.5 * s, z], metal: 0.25, rough: 0.4 }));
}
function plumFlower(B, x, z, s = 1) {
  for (let i = 0; i < 5; i++) {
    const a = -PI / 2 + i / 5 * TAU;
    B.deco(B.mesh('ball', 0.34 * s, 0.1 * s, 0.2 * s, i % 2 ? '#ffd0dc' : '#ffb7c8', {
      p: [x + Math.cos(a) * 0.28 * s, 0.16 * s, z + Math.sin(a) * 0.28 * s],
      extra: { emissive: '#ff8aa0', emissiveIntensity: 0.28 },
    }));
  }
  B.deco(B.mesh('ball', 0.12 * s, 0.08 * s, 0.12 * s, '#ffcf6b', { p: [x, 0.2 * s, z], metal: 0.3, rough: 0.35 }));
}
function lanternTower(B, x, z) {
  const tiers = [[0.72, 0.42, 0.55], [0.58, 0.38, 1.12], [0.44, 0.34, 1.64]];
  B.deco(B.mesh('cyl', 0.08, 2.15, 0.08, '#6b2a1c', { p: [x, 1.15, z] }));
  for (const [r, h, y] of tiers) {
    B.deco(B.mesh('cyl', r, h, r, '#d8334a', { p: [x, y, z], extra: { emissive: '#ff6a3a', emissiveIntensity: 0.55 } }));
    B.deco(B.mesh('cyl', r * 0.78, 0.08, r * 0.78, '#ffcf6b', { p: [x, y + h * 0.52, z], metal: 0.45, rough: 0.32 }));
  }
  B.deco(B.mesh('cyl', 0.05, 0.42, 0.05, '#ffcf6b', { p: [x, 2.05, z], metal: 0.4, rough: 0.34 }));
}
function nianGaoCake(B, x, z, s = 1) {
  B.deco(B.mesh('cyl', 1.15 * s, 0.22 * s, 1.15 * s, '#f3e0b0', { p: [x, 0.14 * s, z], extra: { emissive: '#ffe9a8', emissiveIntensity: 0.18 } }));
  B.deco(B.mesh('cyl', 0.92 * s, 0.2 * s, 0.92 * s, '#ffe9a8', { p: [x, 0.36 * s, z], extra: { emissive: '#ffd27a', emissiveIntensity: 0.2 } }));
  B.deco(B.mesh('cyl', 0.68 * s, 0.18 * s, 0.68 * s, '#fff6de', { p: [x, 0.56 * s, z], extra: { emissive: '#ffe9a8', emissiveIntensity: 0.22 } }));
  B.deco(B.mesh('cyl', 0.22 * s, 0.08 * s, 0.22 * s, '#d8334a', { p: [x, 0.7 * s, z], extra: { emissive: '#ff6a3a', emissiveIntensity: 0.28 } }));
}
function hawthorn(B, x, z, s = 1) {
  B.deco(B.mesh('ball', 0.48 * s, 0.44 * s, 0.48 * s, '#d8334a', { p: [x, 0.4 * s, z], extra: { emissive: '#ff6a3a', emissiveIntensity: 0.38 } }));
  B.deco(B.mesh('ball', 0.14 * s, 0.1 * s, 0.14 * s, '#ffe9a8', { p: [x + 0.14 * s, 0.68 * s, z], extra: { emissive: '#ffd27a', emissiveIntensity: 0.3 } }));
}
function hongbao(B, x, z, ry = 0) {
  const g = B.group(
    B.mesh('box', 1.55, 0.1, 2.15, '#e23a4a', { p: [0, 0.08, 0], extra: { emissive: '#ff6a3a', emissiveIntensity: 0.4 } }),
    B.mesh('box', 1.68, 0.08, 0.12, '#ffcf6b', { p: [0, 0.12, -1.08], metal: 0.45, rough: 0.32 }),
    B.mesh('box', 1.68, 0.08, 0.12, '#ffcf6b', { p: [0, 0.12, 1.08], metal: 0.45, rough: 0.32 }),
    B.mesh('box', 0.12, 0.08, 2.15, '#ffcf6b', { p: [-0.78, 0.12, 0], metal: 0.45, rough: 0.32 }),
    B.mesh('box', 0.12, 0.08, 2.15, '#ffcf6b', { p: [0.78, 0.12, 0], metal: 0.45, rough: 0.32 }),
    B.mesh('cyl', 0.32, 0.08, 0.32, '#ffcf6b', { p: [0, 0.14, 0], metal: 0.55, rough: 0.3, extra: { emissive: '#ffb347', emissiveIntensity: 0.42 } }),
  );
  g.position.set(x, 0, z); g.rotation.y = ry; B.deco(g); return g;
}
function coinHole(B, x, z) {
  const s = 1.55;
  B.deco(B.mesh('box', s, 0.1, 0.12, '#ffcf6b', { p: [x, 0.1, z - s / 2], metal: 0.5, rough: 0.3 }));
  B.deco(B.mesh('box', s, 0.1, 0.12, '#ffcf6b', { p: [x, 0.1, z + s / 2], metal: 0.5, rough: 0.3 }));
  B.deco(B.mesh('box', 0.12, 0.1, s, '#ffcf6b', { p: [x - s / 2, 0.1, z], metal: 0.5, rough: 0.3 }));
  B.deco(B.mesh('box', 0.12, 0.1, s, '#ffcf6b', { p: [x + s / 2, 0.1, z], metal: 0.5, rough: 0.3 }));
}
function sugarPerson(B, pts) {
  const b = pathBox(pts);
  // Portrait: smaller X is the top of the screen, where the sugar-figure head belongs.
  const hx = b.x0 - 0.15, hz = b.cz;
  B.deco(B.mesh('ball', 1.72, 0.55, 1.72, '#ffe9a8', { p: [hx, 0.42, hz], extra: { emissive: '#ffd27a', emissiveIntensity: 0.42 } }));
  B.deco(B.mesh('ball', 0.22, 0.16, 0.22, '#1a0a10', { p: [hx - 0.15, 0.72, hz - 0.42] }));
  B.deco(B.mesh('ball', 0.22, 0.16, 0.22, '#1a0a10', { p: [hx - 0.15, 0.72, hz + 0.42] }));
  B.deco(B.mesh('ball', 0.55, 0.16, 0.28, '#d8334a', { p: [hx - 0.55, 0.58, hz], extra: { emissive: '#ff6a3a', emissiveIntensity: 0.32 } }));
  B.deco(B.mesh('cyl', 0.62, 0.22, 0.62, '#d8334a', { p: [hx + 0.15, 0.78, hz], extra: { emissive: '#ff6a3a', emissiveIntensity: 0.3 } }));
  B.deco(B.mesh('ball', 1.15, 0.18, 1.85, '#f0c27a', { p: [b.cx + 0.4, 0.16, b.cz], extra: { emissive: '#ffb347', emissiveIntensity: 0.22 } }));
  B.deco(B.mesh('ball', 0.42, 0.14, 1.35, '#f0c27a', { p: [b.cx + 0.2, 0.16, b.cz - 2.15], extra: { emissive: '#ffb347', emissiveIntensity: 0.2 } }));
  B.deco(B.mesh('ball', 0.42, 0.14, 1.35, '#f0c27a', { p: [b.cx + 0.2, 0.16, b.cz + 2.15], extra: { emissive: '#ffb347', emissiveIntensity: 0.2 } }));
  B.deco(B.mesh('cyl', 0.09, 2.8, 0.09, '#c9a36a', { p: [b.x1 + 1.15, 0.12, b.cz], rot: [0, 0, PI / 2], metal: 0.18, rough: 0.46 }));
}
function shrinePlaque(B, x, z) {
  const g = B.group(
    B.mesh('box', 2.35, 0.12, 3.15, '#c2304a', { p: [0, 0.1, 0], extra: { emissive: '#ff6a3a', emissiveIntensity: 0.38 } }),
    B.mesh('box', 2.55, 0.08, 0.16, '#ffcf6b', { p: [0, 0.16, -1.58], metal: 0.45, rough: 0.32 }),
    B.mesh('box', 2.55, 0.08, 0.16, '#ffcf6b', { p: [0, 0.16, 1.58], metal: 0.45, rough: 0.32 }),
    B.mesh('box', 0.16, 0.08, 3.15, '#ffcf6b', { p: [-1.18, 0.16, 0], metal: 0.45, rough: 0.32 }),
    B.mesh('box', 0.16, 0.08, 3.15, '#ffcf6b', { p: [1.18, 0.16, 0], metal: 0.45, rough: 0.32 }),
    B.mesh('box', 0.62, 0.1, 0.62, '#ffcf6b', { p: [0, 0.18, 0], rot: [0, PI / 4, 0], metal: 0.4, rough: 0.34 }),
    B.mesh('box', 1.15, 0.1, 0.18, '#ffcf6b', { p: [-1.35, 0.14, -1.15], rot: [0, 0.55, 0], metal: 0.4, rough: 0.34 }),
    B.mesh('box', 1.15, 0.1, 0.18, '#ffcf6b', { p: [-1.35, 0.14, 1.15], rot: [0, -0.55, 0], metal: 0.4, rough: 0.34 }),
  );
  g.position.set(x, 0, z); B.deco(g); return g;
}
function kitchenStove(B, x, z) {
  B.deco(B.mesh('box', 2.9, 0.28, 1.9, '#8f1a2e', { p: [x, 0.16, z], extra: { emissive: '#ff6a3a', emissiveIntensity: 0.28 } }));
  B.deco(B.mesh('box', 3.1, 0.08, 2.1, '#ffcf6b', { p: [x, 0.32, z], metal: 0.42, rough: 0.32 }));
  B.deco(B.mesh('cyl', 0.48, 0.1, 0.48, '#3a2418', { p: [x, 0.38, z - 0.48] }));
  B.deco(B.mesh('cyl', 0.48, 0.1, 0.48, '#3a2418', { p: [x, 0.38, z + 0.48] }));
  B.deco(B.mesh('cyl', 0.28, 0.08, 0.28, '#ff8a4a', { p: [x, 0.44, z - 0.48], extra: { emissive: '#ff6a3a', emissiveIntensity: 0.7 } }));
  B.deco(B.mesh('cyl', 0.28, 0.08, 0.28, '#ff8a4a', { p: [x, 0.44, z + 0.48], extra: { emissive: '#ff6a3a', emissiveIntensity: 0.7 } }));
}
function incenseSticks(B, x, z) {
  B.deco(B.mesh('cyl', 0.34, 0.16, 0.34, '#c9a36a', { p: [x, 0.1, z], metal: 0.35, rough: 0.4 }));
  for (let i = 0; i < 3; i++) {
    B.deco(B.mesh('cyl', 0.035, 1.25, 0.035, '#d8b070', { p: [x, 0.72, z + (i - 1) * 0.14], metal: 0.12, rough: 0.5 }));
    B.deco(B.mesh('ball', 0.07, 0.07, 0.07, '#ff8a4a', { p: [x, 1.38, z + (i - 1) * 0.14], extra: { emissive: '#ff6a3a', emissiveIntensity: 0.75 } }));
  }
}
function ingotOutline(B, pts) {
  const b = pathBox(pts), rx = b.w * 0.5 + 0.85, rz = b.d * 0.5 + 0.7, segs = 28;
  const lobe = a => 1 + 0.10 * Math.cos(2 * a);
  for (let i = 0; i < segs; i++) {
    const a0 = i / segs * TAU, a1 = (i + 1) / segs * TAU;
    const p0 = [b.cx + Math.cos(a0) * rx * lobe(a0), b.cz + Math.sin(a0) * rz * lobe(a0)];
    const p1 = [b.cx + Math.cos(a1) * rx * lobe(a1), b.cz + Math.sin(a1) * rz * lobe(a1)];
    const dx = p1[0] - p0[0], dz = p1[1] - p0[1], len = Math.hypot(dx, dz), h = Math.atan2(dz, dx);
    B.deco(B.mesh('box', len * 0.92, 0.09, 0.13, i % 2 ? '#ffcf6b' : '#e2b34a', {
      p: [(p0[0] + p1[0]) / 2, 0.1, (p0[1] + p1[1]) / 2], rot: [0, -h, 0], metal: 0.5, rough: 0.3,
      extra: { emissive: '#ffb347', emissiveIntensity: 0.22 },
    }));
  }
}
function candyMelon(B, x, z, s = 1, ry = 0) {
  const g = B.group(
    B.mesh('ball', 0.78 * s, 0.42 * s, 0.52 * s, '#f0c27a', { p: [0, 0.32 * s, 0], extra: { emissive: '#ffb347', emissiveIntensity: 0.28 } }),
    B.mesh('ball', 0.22 * s, 0.16 * s, 0.22 * s, '#ffe9a8', { p: [0.62 * s, 0.34 * s, 0] }),
    B.mesh('ball', 0.22 * s, 0.16 * s, 0.22 * s, '#ffe9a8', { p: [-0.62 * s, 0.34 * s, 0] }),
    B.mesh('cyl', 0.05 * s, 0.7 * s, 0.05 * s, '#c9a36a', { p: [0.95 * s, 0.42 * s, 0], rot: [0, 0, PI / 2] }),
  );
  g.position.set(x, 0, z); g.rotation.y = ry; B.deco(g); return g;
}
function bowlRim(B, pts) {
  const b = pathBox(pts), rx = b.w * 0.52 + 1.15, rz = b.d * 0.52 + 1.15, segs = 22;
  for (let i = 0; i < segs; i++) {
    const a0 = i / segs * TAU, a1 = (i + 1) / segs * TAU;
    const p0 = [b.cx + Math.cos(a0) * rx, b.cz + Math.sin(a0) * rz], p1 = [b.cx + Math.cos(a1) * rx, b.cz + Math.sin(a1) * rz];
    const dx = p1[0] - p0[0], dz = p1[1] - p0[1], len = Math.hypot(dx, dz), h = Math.atan2(dz, dx);
    B.deco(B.mesh('box', len * 0.92, 0.1, 0.16, i % 2 ? '#ffcf6b' : '#c2304a', {
      p: [(p0[0] + p1[0]) / 2, 0.1, (p0[1] + p1[1]) / 2], rot: [0, -h, 0], metal: 0.36, rough: 0.34,
    }));
  }
}
function lionHead(B, head) {
  const hx = head.x, hz = head.z, c = Math.cos(head.h), s = Math.sin(head.h);
  B.deco(B.mesh('ball', 0.86, 0.64, 0.86, '#d8334a', { p: [hx, 0.42, hz], extra: { emissive: '#ff6a3a', emissiveIntensity: 0.48 } }));
  B.deco(B.mesh('ball', 0.3, 0.24, 0.3, '#ffcf6b', { p: [hx + c * 0.5, 0.5, hz + s * 0.5], metal: 0.28, rough: 0.35 }));
  B.deco(B.mesh('ball', 0.22, 0.28, 0.12, '#8f1a2e', { p: [hx - s * 0.56, 0.66, hz + c * 0.56] }));
  B.deco(B.mesh('ball', 0.22, 0.28, 0.12, '#8f1a2e', { p: [hx + s * 0.56, 0.66, hz - c * 0.56] }));
  B.deco(B.mesh('ball', 0.1, 0.1, 0.1, '#1a0a10', { p: [hx + c * 0.3 - s * 0.24, 0.6, hz + s * 0.3 + c * 0.24] }));
  B.deco(B.mesh('ball', 0.1, 0.1, 0.1, '#1a0a10', { p: [hx + c * 0.3 + s * 0.24, 0.6, hz + s * 0.3 - c * 0.24] }));
}
function dressCourt(B, bounds, lamps) {
  const { cx, cz, r } = bounds, n = 6;
  for (let i = 0; i < n; i++) {
    const a = -PI / 2 + i / n * TAU, rr = r + 2.4;
    lamps.push(lanternMesh(B, cx + Math.cos(a) * rr, cz + Math.sin(a) * rr, 0.92 + (i % 2) * 0.12, 0.35));
  }
  couplet(B, cx - r - 1.6, cz + r * 0.15, 0.4);
  couplet(B, cx + r + 1.6, cz + r * 0.15, -0.4);
  fuPlaque(B, cx, cz + r + 2.1, PI);
}

function lightLamps(lamps, v) {
  for (const g of lamps) if (g.userData.lamp) g.userData.lamp.material.emissiveIntensity = v;
}

function celebrateNY(lv, G) {
  if (lv.fin) return;
  lv.fin = true; G.mark('celebrate');
  lightLamps(lv.lamps || [], 1.7);
  const b = G.bounds, R = Math.random, key = lv.key || 62;
  const cols = ['#ffd27a', '#ff8fa3', '#fff3d0', '#ffb347', '#ff6b81'];
  for (let i = 0; i < 8; i++) G.after(0.18 + i * 0.36, () => G.fx.firework(b.cx + (R() - 0.5) * b.r * 1.5, 4.4 + R() * 3.6, b.cz + (R() - 0.5) * b.r * 1.5, [0.02, 0.08, 0.12, 0.0, 0.95][i % 5]));
  for (let i = 0; i < 50; i++) G.after(R() * 2.8, () => G.fx.emit(b.cx + (R() - 0.5) * b.r * 1.8, 7 + R() * 3, b.cz + (R() - 0.5) * b.r * 1.8, (R() - 0.5) * 1.1, -0.55, (R() - 0.5) * 1.1, cols[(R() * cols.length) | 0], 0.12, 3.6, 1.1, 0.5));
  G.audio.one('gong', 0.28, 0.78, b.cx, 1, b.cz);
  [0, 4, 7, 12, 16, 19].forEach((s, i) => G.after(0.1 + i * 0.12, () => G.audio.note(key + s, 'bell', 0.32 - i * 0.025)));
  G.emit('greet');
}

function songNY(o) {
  const lv = {
    quiet: 0.35, melody: false, hint: 'tap', key: 60 + (o.tr || 0), doneDelay: 2.6,
    greet: ['Happy New Year 2027', '新年快乐 · 2027'], ...o,
    build(B, G) {
      const T = G.THREE, n = steps(o.mel) * o.per, L = (n - 1) * 0.6; let pts = o.shape(L + (o.slack || 0));
      if (P.length(pts) > L + 0.2) pts = tail(pts, L);
      const sam = P.resample(pts, 0.6, { fit: true }), [n0, n1] = o.notes || ['#ffd76a', '#fff0c2'], c0 = new T.Color(n0), c1 = new T.Color(n1);
      const ents = assign(G, B, sam, o.mel, { per: o.per, bar: o.bar || 8, off: o.off || 0, tr: o.tr || 0, timbre: o.timbre, mute: o.mute, pal: o.pal ? o.pal(G) : t => c0.clone().lerp(c1, (t * 3) % 1) });
      lv.fin = false; lv.lamps = []; lv.sam = sam; lv.ents = ents;
      const bounds = boundsOf(pts, o.pad || 1.6);
      dressCourt(B, bounds, lv.lamps);
      if (o.dress) o.dress(B, G, sam, pts, lv);
      if (o.after) o.after(B, G, sam, lv);
      return { bounds };
    },
    onHit(e, G) {
      playChord(e, G);
      if (o.hit) o.hit(e, G, lv);
    },
    onDone(G) { celebrateNY(lv, G); if (o.done) o.done(G, lv); },
  };
  return lv;
}

function pearlFinish(B, G, sam, lv, { tint = '#ffcf6b', reach = 2.3, density = 2.3 } = {}) {
  const last = sam[sam.length - 1], h = last.h, c = Math.cos(h), s = Math.sin(h);
  for (let i = 1; i <= 6; i++) B.domino(last.x + c * i * 0.58, last.z + s * i * 0.58, h, { color: i % 2 ? '#d8334a' : '#ffcf6b' });
  const tipX = last.x + c * 6 * 0.58, tipZ = last.z + s * 6 * 0.58;
  const ball = B.ball(tipX + c * 0.95, 0.37, tipZ + s * 0.95, 0.35, { color: tint, density, linDamp: 0.22, track: true });
  lv.pearl = ball;
  for (let i = 0; i < 7; i++) {
    const e = B.domino(tipX + c * (reach + i * 0.58), tipZ + s * (reach + i * 0.58), h, { color: i % 2 ? '#ffcf6b' : '#d8334a' });
    if (i === 6) { e.gong = true; e.note = (lv.key || 62) + 12; e.timbre = 'bell'; }
  }
}
// After the couplet banners finish, a rounded corner tips a gold lintel across the gate.
function lintelFinish(B, G, sam, lv) {
  const last = sam[sam.length - 1], b = pathBox(sam.map(p => [p.x, p.z]));
  const r = 1.18, xL = last.x + 1.35, zL = last.z;
  for (let i = 1; i <= 3; i++) B.domino(last.x + i * 0.45, last.z, 0, { color: i % 2 ? '#d8334a' : '#ffcf6b' });
  const corner = P.resample(P.arc(xL, zL + r, r, -PI / 2, 0), 0.56, { fit: true });
  corner.slice(1).forEach((p, i) => B.domino(p.x, p.z, p.h, { color: i % 2 ? '#ffcf6b' : '#d8334a' }));
  const x = xL + r, zStart = zL + r, zEnd = b.z1 - 0.15, n = Math.max(10, Math.round((zEnd - zStart) / 0.58));
  for (let i = 0; i <= n; i++) {
    const z = zStart + (zEnd - zStart) * i / n;
    const e = B.domino(x, z, PI / 2, { color: i % 2 ? '#d8334a' : '#ffcf6b', s: i === 0 || i === n ? 1.12 : 1 });
    if (i === n) { e.gong = true; e.note = (lv.key || 62) + 12; e.timbre = 'sheng'; }
  }
}

export const NEWYEAR_META = [
  { id: 'gongxi', notes: GONGXI.notes, chords: GONGXI.chords },
  { id: 'bainian', notes: BAINIAN.notes, chords: BAINIAN.chords },
  { id: 'cracker', notes: CRACK.notes, chords: CRACK.chords },
  { id: 'dragon', notes: DRAGON.notes, chords: DRAGON.chords },
  { id: 'luogu', notes: LUOGU.notes, chords: LUOGU.chords },
  { id: 'chimes', notes: CHIME.notes, chords: CHIME.chords },
  { id: 'papercut', notes: PAPER.notes, chords: PAPER.chords },
  { id: 'liondance', notes: LION.notes, chords: LION.chords },
  { id: 'chunlian', notes: CHUNLIAN.notes, chords: CHUNLIAN.chords },
  { id: 'yuanbao', notes: YUANBAO.notes, chords: YUANBAO.chords },
  { id: 'fudai', notes: FUDAI.notes, chords: FUDAI.chords },
  { id: 'nianyu', notes: NIANYU.notes, chords: NIANYU.chords },
  { id: 'zhongjie', notes: ZHONGJIE.notes, chords: ZHONGJIE.chords },
  { id: 'tangyuan', notes: TANGYUAN.notes, chords: TANGYUAN.chords },
  { id: 'meihua', notes: MEIHUA.notes, chords: MEIHUA.chords },
  { id: 'tanggua', notes: TANGGUA.notes, chords: TANGGUA.chords },
  { id: 'huadeng', notes: HUADENG.notes, chords: HUADENG.chords },
  { id: 'niangao', notes: NIANGAO.notes, chords: NIANGAO.chords },
  { id: 'tanghulu', notes: TANGHULU.notes, chords: TANGHULU.chords },
  { id: 'yasuiqian', notes: YASUIQIAN.notes, chords: YASUIQIAN.chords },
  { id: 'tangren', notes: TANGREN.notes, chords: TANGREN.chords },
  { id: 'zaowang', notes: ZAOWANG.notes, chords: ZAOWANG.chords },
];

export const newyear = [
  songNY({
    id: 'gongxi', name: 'Lantern Song', zh: '灯笼·恭喜', env: 'lunar', style: 'ceramic',
    mel: GONGXI, per: 3, bar: 8, tr: 0, timbre: 'kalimba', mute: '#c2304a', notes: ['#ffd76a', '#fff0c2'],
    blurb: 'A lantern court of red and gold dominoes.',
    slack: 5, shape: len => fitLen(lanternBarrel, len, 7, 16),
    cam: { pitch: 0.9, yaw: 0, follow: 13, followPitch: 0.72, radial: [0, 0], zoom: 0.88 },
    pad: 3.2,
    dress(B, G, sam, pts, lv) {
      lv.lamps.push(lanternMesh(B, 0, 0, 1.62, 0.78));
      lanternFrame(B, pts);
      lanternMesh(B, 0, -3.6, 0.9, 0.52);
      lanternMesh(B, 0, 3.6, 0.9, 0.52);
      lanternMesh(B, -4.4, 0, 0.78, 0.46);
      lanternMesh(B, 4.4, 0, 0.78, 0.46);
    },
    hit(e, G) { if (e.chord) G.audio.note(e.note + 12, 'chime', 0.1, e.x, e.y, e.z); },
  }),
  songNY({
    id: 'bainian', name: 'New Year Visit', zh: '拜年调', env: 'lunar', style: 'ceramic',
    mel: BAINIAN, per: 3, bar: 8, tr: 2, timbre: 'bell', mute: '#a01b2e', notes: ['#ffe9a8', '#ffbf4a'],
    slack: 5, shape: len => fitLen(fuMeander, len, 5, 16),
    cam: { pitch: 0.88, yaw: 0, follow: 14, followPitch: 0.7, radial: [0, 0] },
    dress(B, G, sam, pts, lv) { fuPlaque(B, 0, 0, 0); lv.lamps.push(lanternMesh(B, 0, -1.8, 1.2, 0.55)); },
    hit(e, G) { if (e.chord) G.audio.one('fengling', 0.14, 1.0, e.x, e.y, e.z); },
  }),
  songNY({
    id: 'cracker', name: 'Firecrackers', zh: '鞭炮串', env: 'eve', style: 'ceramic',
    mel: CRACK, per: 3, bar: 8, tr: 0, timbre: 'marimba', mute: '#8f1a3a', notes: ['#ff6b4a', '#ffd27a'],
    slack: 3, shape: len => fitLen(coiledCracker, len, 6, 16),
    cam: { pitch: 0.92, yaw: 0, follow: 14, followPitch: 0.72, radial: [0, 0], zoom: 0.9 },
    pad: 3.2,
    dress(B, G, sam) {
      sam.forEach((p, i) => {
        if (i % 4 !== 2) return;
        const nx = Math.cos(p.h + PI / 2), nz = Math.sin(p.h + PI / 2), side = (i % 8 < 4 ? 1 : -1) * 0.78;
        B.deco(B.mesh('cyl', 0.16, 0.72, 0.16, i % 8 < 4 ? '#d8334a' : '#ffcf6b', { p: [p.x + nx * side, 0.36, p.z + nz * side] }));
      });
    },
    hit(e, G) {
      if (e.note == null) return;
      G.audio.one('cracker', 0.22, 0.92 + Math.random() * 0.22, e.x, e.y, e.z);
      G.fx.burst(e.x, 0.35, e.z, { n: 7, colors: ['#ffd27a', '#ff6b4a', '#fff3d0'], speed: 2.2, up: 2.0, size: 0.09, life: 0.5, grav: 3 });
    },
  }),
  songNY({
    id: 'dragon', name: 'Dragon Dance', zh: '舞龙', env: 'lunar', style: 'ceramic',
    mel: DRAGON, per: 3, bar: 8, tr: 0, timbre: 'pluck', mute: '#c2304a', notes: ['#ffcf6b', '#ff8a4a'],
    slack: 5, shape: len => fitLen(coiledDragon, len, 7, 16),
    cam: { pitch: 0.9, yaw: 0, follow: 13, followPitch: 0.72, radial: [0, 0], zoom: 0.88 },
    pad: 3.5,
    dress(B, G, sam) {
      const head = sam[0], tailP = sam[sam.length - 1];
      B.deco(B.mesh('ball', 0.72, 0.5, 0.64, '#ffcf6b', { p: [head.x, 0.36, head.z], extra: { emissive: '#ff8a3a', emissiveIntensity: 0.45 } }));
      B.deco(B.mesh('ball', 0.18, 0.26, 0.12, '#d8334a', { p: [head.x - Math.sin(head.h) * 0.44, 0.56, head.z + Math.cos(head.h) * 0.44] }));
      B.deco(B.mesh('ball', 0.18, 0.26, 0.12, '#d8334a', { p: [head.x + Math.sin(head.h) * 0.44, 0.56, head.z - Math.cos(head.h) * 0.44] }));
      B.deco(B.mesh('ball', 0.12, 0.12, 0.12, '#1a0a10', { p: [head.x + Math.cos(head.h) * 0.28 - Math.sin(head.h) * 0.22, 0.5, head.z + Math.sin(head.h) * 0.28 + Math.cos(head.h) * 0.22] }));
      B.deco(B.mesh('ball', 0.12, 0.12, 0.12, '#1a0a10', { p: [head.x + Math.cos(head.h) * 0.28 + Math.sin(head.h) * 0.22, 0.5, head.z + Math.sin(head.h) * 0.28 - Math.cos(head.h) * 0.22] }));
      B.deco(B.mesh('ball', 0.42, 0.16, 0.85, '#d8334a', { p: [tailP.x - Math.cos(tailP.h) * 0.7, 0.2, tailP.z - Math.sin(tailP.h) * 0.7], extra: { emissive: '#ff6a3a', emissiveIntensity: 0.3 } }));
      sam.forEach((p, i) => {
        if (i % 8 !== 0) return;
        const s = 0.3 + (i % 24 === 0 ? 0.12 : 0);
        B.deco(B.mesh('ball', s, s * 0.85, s, i % 16 === 0 ? '#ffcf6b' : '#d8334a', { p: [p.x, 0.22, p.z], extra: { emissive: '#ff8a3a', emissiveIntensity: 0.25 } }));
      });
    },
    after(B, G, sam, lv) { pearlFinish(B, G, sam, lv, { tint: '#ffe27a' }); },
    hit(e, G) { if (e.gong) { G.audio.one('gong', 0.32, 0.82, e.x, e.y, e.z); G.fx.firework(e.x, 4.2, e.z, 0.08); } },
    doneDelay: 3.4,
  }),
  songNY({
    id: 'luogu', name: 'Drums and Gongs', zh: '锣鼓喧天', env: 'eve', style: 'metal',
    mel: LUOGU, per: 3, bar: 8, tr: 0, timbre: 'marimba', mute: '#8a6230', notes: ['#f0cf7a', '#e39b6b'],
    slack: 3, shape: len => fitLen(r => gongRings(r, { gap: 1.78, rMin: 3.55 }), len, 6.2, 12),
    cam: { pitch: 0.92, follow: 13, followPitch: 0.72, radial: [0, 0], zoom: 0.92 },
    dress(B) {
      B.deco(B.mesh('cyl', 1.2, 0.12, 1.2, '#c9a36a', { p: [0, 0.08, 0], metal: 0.7, rough: 0.3 }));
      B.deco(B.mesh('cyl', 0.98, 0.08, 0.98, '#ffcf6b', { p: [0, 0.16, 0], metal: 0.85, rough: 0.22, extra: { emissive: '#ffb347', emissiveIntensity: 0.35 } }));
    },
    hit(e, G) {
      if (e.chord) G.audio.one('gong', 0.18, 0.88, e.x, e.y, e.z);
      else if (e.note != null && e.order % 6 === 0) G.audio.one('drum', 0.16, 0.95, e.x, e.y, e.z);
    },
  }),
  songNY({
    id: 'chimes', name: 'Wind Chimes', zh: '风铃迎春', env: 'lunar', style: 'crystal',
    mel: CHIME, per: 4, bar: 8, tr: 0, timbre: 'chime', mute: '#c2304a', notes: ['#ffe9a8', '#fff6de'], quiet: 0.28,
    slack: 4, shape: len => fitLen(chimeSpiral, len, 2.2, 8),
    cam: { pitch: 0.8, follow: 14, followPitch: 0.7, radial: [0, 0] },
    dress(B, G, sam) {
      sam.forEach((p, i) => {
        if (i % 12 !== 0) return;
        const h = 1.85 + (i % 36) * 0.018;
        B.deco(B.mesh('cyl', 0.03, h, 0.03, '#ffcf6b', { p: [p.x, h / 2 + 0.95, p.z], metal: 0.6, rough: 0.3 }));
        B.deco(B.mesh('cyl', 0.12, 0.36, 0.12, '#fff6de', { p: [p.x, 0.92, p.z], metal: 0.75, rough: 0.2, extra: { emissive: '#ffe9a8', emissiveIntensity: 0.45 } }));
      });
    },
    hit(e, G) { if (e.note != null && e.order % 8 === 0) G.audio.one('fengling', 0.12, 0.98 + (e.note % 5) * 0.03, e.x, e.y, e.z); },
  }),
  songNY({
    id: 'papercut', name: 'Paper-cut Spring', zh: '窗花·迎春', env: 'lunar', style: 'ceramic',
    mel: PAPER, per: 3, bar: 8, tr: 0, timbre: 'piano', mute: '#b4233a', notes: ['#ffe9a8', '#ffd27a'],
    slack: 5, shape: len => fitLen(windowMeander, len, 5, 16),
    cam: { pitch: 0.9, yaw: 0, follow: 14, followPitch: 0.72, radial: [0, 0], zoom: 0.86 },
    pad: 3.0,
    dress(B, G, sam, pts) {
      fuPlaque(B, 0, 0, 0);
      windowLattice(B, pts);
      couplet(B, -2.6, 0, 0.2); couplet(B, 2.6, 0, -0.2);
    },
    hit(e, G) { if (e.chord) G.audio.note((e.note || 64) + 7, 'kalimba', 0.16, e.x, e.y, e.z); },
  }),
  songNY({
    id: 'liondance', name: 'Lion Drums', zh: '醒狮擂鼓', env: 'eve', style: 'ceramic',
    mel: LION, per: 3, bar: 8, tr: 0, timbre: 'marimba', mute: '#8f1a3a', notes: ['#ffcf6b', '#ff8a4a'],
    slack: 4, shape: len => fitLen(coiledLion, len, 6, 16),
    cam: { pitch: 0.9, yaw: 0, follow: 13, followPitch: 0.72, radial: [0, 0], zoom: 0.88 },
    pad: 3.4,
    dress(B, G, sam) {
      const head = sam[0], tailP = sam[sam.length - 1];
      lionHead(B, head);
      drumPad(B, tailP.x + Math.cos(tailP.h) * 2.1 - Math.sin(tailP.h) * 2.0, tailP.z + Math.sin(tailP.h) * 2.1 + Math.cos(tailP.h) * 2.0);
      sam.forEach((p, i) => {
        if (i % 10 !== 4) return;
        B.deco(B.mesh('cyl', 0.1, 0.46, 0.1, i % 20 < 10 ? '#d8334a' : '#ffcf6b', { p: [p.x, 0.24, p.z] }));
      });
    },
    after(B, G, sam, lv) { pearlFinish(B, G, sam, lv, { tint: '#ffcf6b' }); },
    hit(e, G) {
      if (e.chord) G.audio.one('drum', 0.18, 0.94, e.x, e.y, e.z);
      else if (e.note != null && e.order % 6 === 0) G.audio.one('drum', 0.1, 0.96 + (e.note % 4) * 0.03, e.x, e.y, e.z);
      if (e.gong) { G.audio.one('gong', 0.3, 0.8, e.x, e.y, e.z); G.fx.firework(e.x, 4.0, e.z, 0.1); }
    },
    doneDelay: 3.4,
  }),
  songNY({
    id: 'chunlian', name: 'Couplet Gate', zh: '春联迎门', env: 'lunar', style: 'ceramic',
    mel: CHUNLIAN, per: 3, bar: 8, tr: 0, timbre: 'sheng', mute: '#a01b2e', notes: ['#ffe9a8', '#ffd27a'],
    slack: 5, shape: len => fitLen(coupletPath, len, 6, 18),
    cam: { pitch: 0.9, yaw: 0, follow: 14, followPitch: 0.72, radial: [0, 0], zoom: 1.02 },
    pad: 4.4,
    dress(B, G, sam, pts) {
      const b = pathBox(pts);
      coupletBanner(B, b.cx, b.z0 - 1.7, Math.min(8.4, b.w * 0.3));
      coupletBanner(B, b.cx, b.z1 + 1.7, Math.min(8.4, b.w * 0.3));
      lintelPlaque(B, b.x1 + 3.15, b.cz);
      lintelPlaque(B, b.x0 - 1.2, b.cz);
      fuPlaque(B, b.cx, 0, 0);
    },
    after(B, G, sam, lv) { lintelFinish(B, G, sam, lv); },
    hit(e, G) {
      if (e.chord) G.audio.one('fengling', 0.12, 1.02, e.x, e.y, e.z);
      if (e.gong) { G.audio.one('gong', 0.26, 0.84, e.x, e.y, e.z); G.fx.firework(e.x, 4.0, e.z, 0.08); }
    },
    doneDelay: 3.4,
  }),
  songNY({
    id: 'yuanbao', name: 'Gold Ingots', zh: '金元宝', env: 'eve', style: 'ceramic',
    mel: YUANBAO, per: 3, bar: 8, tr: 0, timbre: 'bell', mute: '#8a6230', notes: ['#ffe27a', '#ffcf6b'],
    slack: 4, shape: len => fitLen(ingotSpiral, len, 7, 16),
    cam: { pitch: 0.9, yaw: 0, follow: 14, followPitch: 0.72, radial: [0, 0], zoom: 0.94 },
    pad: 4.4,
    dress(B, G, sam, pts, lv) {
      const b = pathBox(pts);
      ingotOutline(B, pts);
      ingotMesh(B, 0, 0, 1.55, PI / 2);
      ingotMesh(B, b.x0 - 1.7, b.cz, 1.28, PI / 2);
      ingotMesh(B, b.x1 + 1.7, b.cz, 1.28, PI / 2);
      lv.lamps.push(lanternMesh(B, b.cx, b.z0 - 1.7, 0.82, 0.48));
      lv.lamps.push(lanternMesh(B, b.cx, b.z1 + 1.7, 0.82, 0.48));
    },
    after(B, G, sam, lv) { pearlFinish(B, G, sam, lv, { tint: '#ffe27a' }); },
    hit(e, G) {
      if (e.note != null && e.order % 6 === 0) G.fx.burst(e.x, 0.4, e.z, { n: 5, colors: ['#ffe27a', '#ffcf6b', '#fff3d0'], speed: 1.6, up: 1.8, size: 0.08, life: 0.55, grav: 2.2 });
      if (e.gong) { G.audio.one('gong', 0.26, 0.86, e.x, e.y, e.z); G.fx.firework(e.x, 4.1, e.z, 0.09); }
    },
    doneDelay: 3.4,
  }),
  songNY({
    id: 'fudai', name: 'Lucky Bags', zh: '福袋迎春', env: 'lunar', style: 'ceramic',
    mel: FUDAI, per: 3, bar: 8, tr: 0, timbre: 'kalimba', mute: '#a01b2e', notes: ['#ffe9a8', '#ffd27a'],
    slack: 5, shape: len => fitLen(luckyBag, len, 7, 16),
    cam: { pitch: 0.9, yaw: 0, follow: 13, followPitch: 0.72, radial: [0, 0], zoom: 0.88 },
    pad: 3.2,
    dress(B, G, sam, pts, lv) {
      const { b, neckX, sign } = bagNeck(pts);
      bagBow(B, neckX + sign * 1.25, b.cz, sign);
      fuPlaque(B, 0, 0, 0);
      coinMesh(B, b.cx - 1.4, b.cz - 1.1, 1.05);
      coinMesh(B, b.cx + 1.3, b.cz + 0.9, 0.95);
      coinMesh(B, b.cx, b.cz + 1.6, 0.88);
      lv.lamps.push(lanternMesh(B, b.x1 + 1.5, b.cz, 0.86, 0.5));
    },
    hit(e, G) {
      if (e.note != null && e.order % 6 === 0) {
        G.fx.burst(e.x, 0.38, e.z, { n: 5, colors: ['#ffe27a', '#ffcf6b', '#fff3d0'], speed: 1.5, up: 1.7, size: 0.08, life: 0.5, grav: 2.1 });
        G.audio.note((e.note || 64) + 12, 'bell', 0.1, e.x, e.y, e.z);
      }
    },
  }),
  songNY({
    id: 'nianyu', name: 'Year of Fish', zh: '年年有余', env: 'eve', style: 'ceramic',
    mel: NIANYU, per: 3, bar: 8, tr: 0, timbre: 'xiao', mute: '#8f1a3a', notes: ['#ffcf6b', '#ff8a4a'],
    slack: 5, shape: len => fitLen(fishBody, len, 7, 16),
    cam: { pitch: 0.9, yaw: 0, follow: 13, followPitch: 0.72, radial: [0, 0], zoom: 0.88 },
    pad: 3.4,
    dress(B, G, sam, pts) {
      fishHead(B, topEnd(sam));
      fishTail(B, botEnd(sam));
      fishFins(B, pts);
      sam.forEach((p, i) => {
        if (i % 9 !== 3) return;
        const s = 0.42 + (i % 18 === 3 ? 0.12 : 0);
        B.deco(B.mesh('ball', s, s * 0.42, s * 0.8, i % 18 === 3 ? '#ffcf6b' : '#d8334a', { p: [p.x, 0.2, p.z], extra: { emissive: '#ff8a3a', emissiveIntensity: 0.24 } }));
      });
    },
    after(B, G, sam, lv) { pearlFinish(B, G, sam, lv, { tint: '#ffe27a' }); },
    hit(e, G) { if (e.gong) { G.audio.one('gong', 0.28, 0.84, e.x, e.y, e.z); G.fx.firework(e.x, 4.1, e.z, 0.09); } },
    doneDelay: 3.4,
  }),
  songNY({
    id: 'zhongjie', name: 'Lucky Knot', zh: '吉祥结', env: 'lunar', style: 'ceramic',
    mel: ZHONGJIE, per: 3, bar: 8, tr: 0, timbre: 'pipa', mute: '#a01b2e', notes: ['#ffe9a8', '#ffd27a'],
    slack: 5, shape: len => fitLen(knotPanChang, len, 6, 16),
    cam: { pitch: 0.9, yaw: 0, follow: 14, followPitch: 0.72, radial: [0, 0], zoom: 0.88 },
    pad: 3.4,
    dress(B, G, sam, pts, lv) {
      const b = pathBox(pts);
      knotLoop(B, b.cx, b.z0 - 1.7, 1.45, 1.12);
      knotLoop(B, b.cx, b.z1 + 1.7, 1.45, 1.12);
      knotLoop(B, b.x0 - 1.6, b.cz, 1.12, 1.45);
      knotLoop(B, b.x1 + 1.6, b.cz, 1.12, 1.45);
      fuPlaque(B, 0, 0, PI / 4);
      knotTassel(B, b.x1 + 0.45, b.cz);
      lv.lamps.push(lanternMesh(B, b.x0 - 1.85, b.cz, 0.84, 0.5));
    },
    after(B, G, sam, lv) { pearlFinish(B, G, sam, lv, { tint: '#ffcf6b', reach: 1.72, density: 2.8 }); },
    hit(e, G) {
      if (e.chord) G.audio.note((e.note || 64) + 12, 'chime', 0.1, e.x, e.y, e.z);
      if (e.gong) { G.audio.one('gong', 0.26, 0.84, e.x, e.y, e.z); G.fx.firework(e.x, 4.0, e.z, 0.08); }
    },
    doneDelay: 3.4,
  }),
  songNY({
    id: 'tangyuan', name: 'Sweet Dumplings', zh: '汤圆元宵', env: 'eve', style: 'ceramic',
    mel: TANGYUAN, per: 3, bar: 8, tr: 0, timbre: 'piano', mute: '#8f1a3a', notes: ['#fff6de', '#ffe9a8'],
    slack: 5, shape: len => fitLen(tangyuanBowl, len, 7, 16),
    cam: { pitch: 0.9, yaw: 0, follow: 13, followPitch: 0.72, radial: [0, 0], zoom: 0.88 },
    pad: 3.3,
    dress(B, G, sam, pts, lv) {
      const b = pathBox(pts);
      bowlRim(B, pts);
      dumpling(B, 0, 0, 1.35);
      dumpling(B, b.cx - 1.5, b.cz - 1.2, 1.05);
      dumpling(B, b.cx + 1.4, b.cz + 1.1, 1.0);
      dumpling(B, b.cx + 0.2, b.cz + 1.8, 0.92);
      dumpling(B, b.cx - 0.4, b.cz - 1.9, 0.9);
      lv.lamps.push(lanternMesh(B, b.x0 - 1.55, b.cz, 0.84, 0.5));
      lv.lamps.push(lanternMesh(B, b.x1 + 1.55, b.cz, 0.84, 0.5));
    },
    hit(e, G) {
      if (e.note != null && e.order % 6 === 0) {
        G.fx.burst(e.x, 0.36, e.z, { n: 4, colors: ['#fff6de', '#ffe9a8', '#ffd27a'], speed: 1.3, up: 1.5, size: 0.08, life: 0.5, grav: 1.8 });
      }
    },
  }),
  songNY({
    id: 'meihua', name: 'Plum Blossom', zh: '梅花迎春', env: 'lunar', style: 'ceramic',
    mel: MEIHUA, per: 3, bar: 8, tr: 0, timbre: 'guzheng', mute: '#a01b2e', notes: ['#ffd0dc', '#ffe9a8'],
    slack: 5, shape: len => fitLen(plumBlossom, len, 7, 16),
    cam: { pitch: 0.9, yaw: 0, follow: 13, followPitch: 0.72, radial: [0, 0], zoom: 0.88 },
    pad: 3.4,
    dress(B, G, sam, pts, lv) {
      const b = pathBox(pts);
      plumFlower(B, 0, 0, 1.55);
      for (let i = 0; i < 5; i++) {
        const a = -PI / 2 + i / 5 * TAU;
        plumFlower(B, b.cx + Math.cos(a) * (b.w * 0.28), b.cz + Math.sin(a) * (b.d * 0.28), 1.05);
      }
      lv.lamps.push(lanternMesh(B, b.x0 - 1.55, b.cz, 0.84, 0.5));
      lv.lamps.push(lanternMesh(B, b.x1 + 1.55, b.cz, 0.84, 0.5));
    },
    after(B, G, sam, lv) { pearlFinish(B, G, sam, lv, { tint: '#ffd0dc' }); },
    hit(e, G) {
      if (e.note != null && e.order % 6 === 0) {
        G.fx.burst(e.x, 0.38, e.z, { n: 5, colors: ['#ffd0dc', '#ffb7c8', '#ffe9a8'], speed: 1.5, up: 1.7, size: 0.08, life: 0.55, grav: 2.0 });
      }
      if (e.gong) { G.audio.one('gong', 0.26, 0.84, e.x, e.y, e.z); G.fx.firework(e.x, 4.0, e.z, 0.08); }
    },
    doneDelay: 3.4,
  }),
  songNY({
    id: 'tanggua', name: 'Sugar Melon', zh: '糖瓜祭灶', env: 'eve', style: 'ceramic',
    mel: TANGGUA, per: 3, bar: 8, tr: 0, timbre: 'dizi', mute: '#8f1a3a', notes: ['#ffe9a8', '#f0c27a'],
    slack: 5, shape: len => fitLen(sugarMelon, len, 7, 16),
    cam: { pitch: 0.9, yaw: 0, follow: 13, followPitch: 0.72, radial: [0, 0], zoom: 0.88 },
    pad: 3.3,
    dress(B, G, sam, pts, lv) {
      const b = pathBox(pts);
      candyMelon(B, 0, 0, 1.35, PI / 2);
      candyMelon(B, b.cx - 1.6, b.cz - 1.3, 0.95, PI / 2);
      candyMelon(B, b.cx + 1.5, b.cz + 1.2, 0.9, PI / 2);
      coinMesh(B, b.cx, b.cz + 1.9, 0.9);
      lv.lamps.push(lanternMesh(B, b.x0 - 1.55, b.cz, 0.84, 0.5));
      lv.lamps.push(lanternMesh(B, b.x1 + 1.55, b.cz, 0.84, 0.5));
    },
    after(B, G, sam, lv) { pearlFinish(B, G, sam, lv, { tint: '#f0c27a' }); },
    hit(e, G) {
      if (e.note != null && e.order % 6 === 0) {
        G.fx.burst(e.x, 0.36, e.z, { n: 4, colors: ['#ffe9a8', '#f0c27a', '#fff6de'], speed: 1.4, up: 1.6, size: 0.08, life: 0.5, grav: 1.9 });
      }
      if (e.gong) { G.audio.one('gong', 0.26, 0.84, e.x, e.y, e.z); G.fx.firework(e.x, 4.0, e.z, 0.08); }
    },
    doneDelay: 3.4,
  }),
  songNY({
    id: 'huadeng', name: 'Lantern Fair', zh: '花灯会', env: 'lunar', style: 'ceramic',
    mel: HUADENG, per: 3, bar: 8, tr: 0, timbre: 'yangqin', mute: '#a01b2e', notes: ['#ffe9a8', '#ffd27a'],
    slack: 5, shape: len => fitLen(lanternFair, len, 7, 16),
    cam: { pitch: 0.9, yaw: 0, follow: 13, followPitch: 0.72, radial: [0, 0], zoom: 0.88 },
    pad: 3.5,
    dress(B, G, sam, pts, lv) {
      const b = pathBox(pts);
      lanternTower(B, 0, 0);
      for (let i = 0; i < 8; i++) {
        const a = -PI / 2 + i / 8 * TAU, rr = Math.max(b.w, b.d) * 0.28;
        lv.lamps.push(lanternMesh(B, b.cx + Math.cos(a) * rr, b.cz + Math.sin(a) * rr, 0.78 + (i % 2) * 0.1, 0.42));
      }
      lv.lamps.push(lanternMesh(B, b.x0 - 1.55, b.cz, 0.9, 0.5));
      lv.lamps.push(lanternMesh(B, b.x1 + 1.55, b.cz, 0.9, 0.5));
    },
    after(B, G, sam, lv) { pearlFinish(B, G, sam, lv, { tint: '#ffe27a' }); },
    hit(e, G, lv) {
      if (e.note != null && e.order % 6 === 0) {
        G.fx.burst(e.x, 0.4, e.z, { n: 5, colors: ['#ffd27a', '#ff8a4a', '#fff3d0'], speed: 1.5, up: 1.8, size: 0.08, life: 0.55, grav: 2.0 });
        G.audio.one('fengling', 0.1, 1.0 + (e.note % 4) * 0.03, e.x, e.y, e.z);
      }
      if (e.chord) lightLamps(lv.lamps || [], 1.15);
      if (e.gong) { G.audio.one('gong', 0.26, 0.84, e.x, e.y, e.z); G.fx.firework(e.x, 4.0, e.z, 0.08); }
    },
    doneDelay: 3.4,
  }),
  songNY({
    id: 'niangao', name: 'Nian Gao', zh: '年糕步步高', env: 'eve', style: 'ceramic',
    mel: NIANGAO, per: 3, bar: 8, tr: 0, timbre: 'erhu', mute: '#8f1a3a', notes: ['#ffe9a8', '#f3e0b0'],
    slack: 5, shape: len => fitLen(nianGaoStack, len, 7, 16),
    cam: { pitch: 0.9, yaw: 0, follow: 13, followPitch: 0.72, radial: [0, 0], zoom: 0.88 },
    pad: 3.4,
    dress(B, G, sam, pts, lv) {
      const b = pathBox(pts);
      nianGaoCake(B, 0, 0, 1.25);
      nianGaoCake(B, b.cx - 1.7, b.cz - 1.2, 0.72);
      nianGaoCake(B, b.cx + 1.6, b.cz + 1.15, 0.68);
      coinMesh(B, b.cx, b.cz + 1.95, 0.9);
      lv.lamps.push(lanternMesh(B, b.x0 - 1.55, b.cz, 0.84, 0.5));
      lv.lamps.push(lanternMesh(B, b.x1 + 1.55, b.cz, 0.84, 0.5));
    },
    after(B, G, sam, lv) { pearlFinish(B, G, sam, lv, { tint: '#f3e0b0' }); },
    hit(e, G) {
      if (e.note != null && e.order % 6 === 0) {
        G.fx.burst(e.x, 0.42, e.z, { n: 4, colors: ['#fff6de', '#ffe9a8', '#f3e0b0'], speed: 1.2, up: 1.9, size: 0.09, life: 0.6, grav: 1.4 });
      }
      if (e.gong) { G.audio.one('gong', 0.26, 0.84, e.x, e.y, e.z); G.fx.firework(e.x, 4.0, e.z, 0.08); }
    },
    doneDelay: 3.4,
  }),
  songNY({
    id: 'tanghulu', name: 'Candied Hawthorn', zh: '糖葫芦', env: 'lunar', style: 'ceramic',
    mel: TANGHULU, per: 3, bar: 8, tr: 0, timbre: 'suona', mute: '#a01b2e', notes: ['#ff8a4a', '#ffd27a'],
    slack: 5, shape: len => fitLen(tanghuluStick, len, 7, 16),
    cam: { pitch: 0.9, yaw: 0, follow: 13, followPitch: 0.72, radial: [0, 0], zoom: 0.88 },
    pad: 3.4,
    dress(B, G, sam, pts, lv) {
      const b = pathBox(pts);
      B.deco(B.mesh('cyl', 0.09, 3.4, 0.09, '#c9a36a', { p: [b.cx, 1.7, b.cz], metal: 0.2, rough: 0.45 }));
      hawthorn(B, b.cx, b.cz, 1.7);
      hawthorn(B, b.cx, b.cz - 1.15, 1.28);
      hawthorn(B, b.cx, b.cz + 1.15, 1.22);
      hawthorn(B, b.cx, b.cz - 2.2, 1.05);
      hawthorn(B, b.cx, b.cz + 2.15, 1.0);
      hawthorn(B, b.cx - 1.7, b.cz, 0.92);
      hawthorn(B, b.cx + 1.65, b.cz, 0.88);
      sam.forEach((p, i) => {
        if (i % 10 !== 4) return;
        const nx = Math.cos(p.h + PI / 2), nz = Math.sin(p.h + PI / 2), side = (i % 20 < 10 ? 1 : -1) * 0.82;
        hawthorn(B, p.x + nx * side, p.z + nz * side, 0.62);
      });
      lv.lamps.push(lanternMesh(B, b.x0 - 1.55, b.cz, 0.84, 0.5));
      lv.lamps.push(lanternMesh(B, b.x1 + 1.55, b.cz, 0.84, 0.5));
    },
    after(B, G, sam, lv) { pearlFinish(B, G, sam, lv, { tint: '#ff8a4a' }); },
    hit(e, G) {
      if (e.note != null && e.order % 6 === 0) {
        G.fx.burst(e.x, 0.38, e.z, { n: 5, colors: ['#ff8a4a', '#d8334a', '#ffe9a8'], speed: 1.5, up: 1.7, size: 0.08, life: 0.55, grav: 2.0 });
      }
      if (e.gong) { G.audio.one('gong', 0.26, 0.84, e.x, e.y, e.z); G.fx.firework(e.x, 4.0, e.z, 0.08); }
    },
    doneDelay: 3.4,
  }),
  songNY({
    id: 'yasuiqian', name: 'Lucky Money', zh: '压岁钱', env: 'eve', style: 'ceramic',
    mel: YASUIQIAN, per: 3, bar: 8, tr: 0, timbre: 'harp', mute: '#8a6230', notes: ['#ffe27a', '#ffcf6b'],
    slack: 4, shape: len => fitLen(luckyCoin, len, 7, 16),
    cam: { pitch: 0.9, yaw: 0, follow: 13, followPitch: 0.72, radial: [0, 0], zoom: 0.88 },
    pad: 3.3,
    dress(B, G, sam, pts, lv) {
      const b = pathBox(pts);
      coinHole(B, 0, 0);
      coinMesh(B, 0, 0, 1.7);
      coinMesh(B, b.cx - 1.7, b.cz - 1.25, 1.2);
      coinMesh(B, b.cx + 1.6, b.cz + 1.15, 1.12);
      coinMesh(B, b.cx + 0.15, b.cz + 1.95, 1.02);
      hongbao(B, b.x0 - 2.15, b.cz, 0);
      hongbao(B, b.x1 + 2.15, b.cz, 0);
      lv.lamps.push(lanternMesh(B, b.cx, b.z0 - 1.55, 0.84, 0.5));
      lv.lamps.push(lanternMesh(B, b.cx, b.z1 + 1.55, 0.84, 0.5));
    },
    after(B, G, sam, lv) { pearlFinish(B, G, sam, lv, { tint: '#ffe27a' }); },
    hit(e, G) {
      if (e.note != null && e.order % 6 === 0) {
        G.fx.burst(e.x, 0.4, e.z, { n: 5, colors: ['#ffe27a', '#ffcf6b', '#fff3d0'], speed: 1.6, up: 1.8, size: 0.08, life: 0.55, grav: 2.2 });
        G.audio.note((e.note || 64) + 12, 'bell', 0.1, e.x, e.y, e.z);
      }
      if (e.gong) { G.audio.one('gong', 0.26, 0.84, e.x, e.y, e.z); G.fx.firework(e.x, 4.0, e.z, 0.08); }
    },
    doneDelay: 3.4,
  }),
  songNY({
    id: 'tangren', name: 'Sugar Figure', zh: '糖人', env: 'lunar', style: 'ceramic',
    mel: TANGREN, per: 3, bar: 8, tr: 0, timbre: 'hulusi', mute: '#a01b2e', notes: ['#ffe9a8', '#f0c27a'],
    slack: 5, shape: len => fitLen(sugarFigure, len, 7, 16),
    cam: { pitch: 0.9, yaw: 0, follow: 13, followPitch: 0.72, radial: [0, 0], zoom: 0.84 },
    pad: 3.6,
    dress(B, G, sam, pts, lv) {
      const b = pathBox(pts);
      sugarPerson(B, pts);
      coinMesh(B, b.cx - 1.6, b.cz, 0.95);
      coinMesh(B, b.cx + 1.55, b.cz + 0.4, 0.88);
      lv.lamps.push(lanternMesh(B, b.cx, b.z0 - 1.7, 0.84, 0.5));
      lv.lamps.push(lanternMesh(B, b.cx, b.z1 + 1.7, 0.84, 0.5));
    },
    after(B, G, sam, lv) { pearlFinish(B, G, sam, lv, { tint: '#f0c27a' }); },
    hit(e, G) {
      if (e.note != null && e.order % 6 === 0) {
        G.fx.burst(e.x, 0.38, e.z, { n: 5, colors: ['#ffe9a8', '#f0c27a', '#fff6de'], speed: 1.45, up: 1.65, size: 0.08, life: 0.52, grav: 1.9 });
      }
      if (e.gong) { G.audio.one('gong', 0.26, 0.84, e.x, e.y, e.z); G.fx.firework(e.x, 4.0, e.z, 0.08); }
    },
    doneDelay: 3.4,
  }),
  songNY({
    id: 'zaowang', name: 'Kitchen God', zh: '灶王', env: 'eve', style: 'ceramic',
    mel: ZAOWANG, per: 3, bar: 8, tr: 0, timbre: 'xun', mute: '#8f1a3a', notes: ['#ffe9a8', '#f3e0b0'],
    slack: 5, shape: len => fitLen(kitchenShrine, len, 7, 16),
    cam: { pitch: 0.9, yaw: 0, follow: 13, followPitch: 0.72, radial: [0, 0], zoom: 0.84 },
    pad: 3.8,
    dress(B, G, sam, pts, lv) {
      const b = pathBox(pts);
      shrinePlaque(B, b.x0 - 2.15, b.cz);
      kitchenStove(B, b.x1 + 2.05, b.cz);
      incenseSticks(B, b.cx, b.z0 - 1.85);
      incenseSticks(B, b.cx, b.z1 + 1.85);
      lv.lamps.push(lanternMesh(B, b.cx, b.z0 - 1.7, 0.84, 0.5));
      lv.lamps.push(lanternMesh(B, b.cx, b.z1 + 1.7, 0.84, 0.5));
    },
    after(B, G, sam, lv) { pearlFinish(B, G, sam, lv, { tint: '#ffe27a' }); },
    hit(e, G) {
      if (e.note != null && e.order % 6 === 0) {
        G.fx.burst(e.x, 0.46, e.z, { n: 4, colors: ['#fff6de', '#d8c4a0', '#ffe9a8'], speed: 0.9, up: 2.1, size: 0.1, life: 0.7, grav: 0.8 });
      }
      if (e.chord) G.audio.one('fengling', 0.1, 0.96, e.x, e.y, e.z);
      if (e.gong) { G.audio.one('gong', 0.26, 0.84, e.x, e.y, e.z); G.fx.firework(e.x, 4.0, e.z, 0.08); }
    },
    doneDelay: 3.4,
  }),
];
