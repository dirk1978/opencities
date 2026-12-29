// Draws the Palau Nacional, the Palau Sant Jordi and the castle on Montjuïc, and puts them on the map.
//   node site/scripts/art/montjuic.mjs palau USERNAME     (or jordi, castle)
// Plans and heights are measured in the laser scans of the Institut Cartogràfic i Geològic de Catalunya (ICGC, CC BY 4.0), in meters above the sea. Colors come from its aerial photo of 2025. What a scan from above can't see, such as windows and columns, is estimated.
import { mkdirSync, writeFileSync } from "node:fs";
import { ShapeUtils, Vector2 } from "three";
import { addLandmark } from "../../../packages/opencities/src/builder/landmark.mjs";
import { glb, round, shape } from "./tools.mjs";

const { PI, cos, sin, abs, sign, hypot, max } = Math, [, , which, by] = process.argv, s = shape();
/** Plans are drawn in a building's own directions: x along its front, z toward its back. `ring` runs counterclockwise seen from above. */
const area = (p) => p.reduce((t, [x, z], i) => { const [a, b] = p[(i + 1) % p.length]; return t + x * b - a * z; }, 0), ring = (p) => (area(p) > 0 ? [...p].reverse() : p), at = (p, y) => p.map(([x, z]) => [x, y, z]);
const box = (x0, x1, z0, z1) => ring([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
const lid = (m, out, holes, y) => { const v = (p) => p.map(([x, z]) => new Vector2(x, -z)), h = holes.map((q) => [...ring(q)].reverse()), all = [...ring(out), ...h.flat()]; for (const f of ShapeUtils.triangulateShape(v(ring(out)), h.map(v))) { const [a, b, c] = f.map((i) => [all[i][0], y, all[i][1]]); if ((b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) < 0) s.tri(m, a, b, c); else s.tri(m, a, c, b); } };
const walls = (m, out, y0, y1, inward = false) => { const o = inward ? [...ring(out)].reverse() : ring(out); s.skin(m, [at(o, y0), at(o, y1)], { cap: false }); };
/** Walls with a roof behind a low parapet. */
const block = (m, roof, out, y0, y1, holes = [], floor = y0) => { walls(m, out, y0, y1); for (const h of holes) walls(m, h, floor, y1, true); lid(roof, out, holes, y1); };
/** Runs along each side of a plan longer than `least`, with a spot every `step` meters: the spot, the way along the wall and the way out. */
const sides = (out, step, least, each) => { const o = ring(out); o.forEach(([x, z], i) => { const [a, b] = o[(i + 1) % o.length], l = hypot(a - x, b - z); if (l < least) return; const d = [(a - x) / l, (b - z) / l], n = Math.floor((l - 1.5) / step); for (let k = 0; k < n; k++) { const t = l / 2 + (k - (n - 1) / 2) * step; each([x + d[0] * t, z + d[1] * t], d, [-d[1], d[0]], i, k, n); } }); };
/** A flat pane in front of a wall, with a half round top when `arch` is set. */
const pane = (m, [x, z], d, o, w, y0, y1, off = 0.12, arch = false) => { const p = (q, y) => [x + d[0] * q + o[0] * off, y, z + d[1] * q + o[1] * off], h = w / 2, top = arch ? y1 - h : y1; s.quad(m, p(-h, y0), p(h, y0), p(h, top), p(-h, top)); if (arch) for (let i = 0; i < 6; i++) { const a = (i / 6) * PI, b = ((i + 1) / 6) * PI; s.tri(m, p(0, top), p(h * cos(a), top + h * sin(a)), p(h * cos(b), top + h * sin(b))); } };
const grown = (out, d) => { const o = ring(out), n = o.length; return o.map((p, i) => { const a = o[(i + n - 1) % n], b = o[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = hypot(...u), lv = hypot(...v), nu = [-u[1] / lu, u[0] / lu], nv = [-v[1] / lv, v[0] / lv], k = 1 + nu[0] * nv[0] + nu[1] * nv[1]; return [p[0] + ((nu[0] + nv[0]) / max(k, 0.3)) * d, p[1] + ((nu[1] + nv[1]) / max(k, 0.3)) * d]; }); };
const ledge = (m, out, y, h, d) => { const g = grown(out, d); s.skin(m, [at(ring(out), y), at(g, y + h * 0.4), at(g, y + h)], { cap: false }); lid(m, g, [], y + h); };
const turned = (m, x, z, list, n = 24) => s.skin(m, list.map(([y, r]) => round(max(r, 0.03), y, n, x, z)));

const draw = {
  // The palace of 1929: long wings with slate roofs, a great dome, and an oval hall between four towers.
  palau() {
    const STONE = "ashlar #d9c7a3", PALE = "stone #e4d6b8", SLATE = "slate #7f95a6", TERRACE = "brick #cf8f73", ROOF = "metal #b9b5a8", DOME = "stone #c8b690", GLASS = "glass #4f5b62", G = 74, wing = (k, x0, x1, z0, z1) => box(k * x0, k * x1, z0, z1);
    const fronts = (out, top, { step = 5.2, least = 8, from = G + 6 } = {}) => {
      ledge(PALE, out, top - 1.6, 0.9, 0.7); ledge(PALE, out, from - 1.2, 0.6, 0.35);
      const high = top - 2.4 - from;
      sides(out, step, least, (p, d, o) => { pane(GLASS, p, d, o, 2, from + high * 0.42, from + high * 0.94, 0.1, true); pane(GLASS, p, d, o, 1.8, from + 0.9, from + high * 0.33, 0.1); });
      sides(out, step, least, (p, d, o) => { const q = [p[0] + (d[0] * step) / 2, p[1] + (d[1] * step) / 2]; s.bar(PALE, [q[0] + o[0] * 0.2, from, q[1] + o[1] * 0.2], [q[0] + o[0] * 0.2, top - 1.6, q[1] + o[1] * 0.2], 0.8); });
    };
    for (const k of [-1, 1]) {
      const main = wing(k, 20, 65, -25.5, 22), court = wing(k, 28, 58, -4, 4), end = wing(k, 64, 80, -31, 30), bow = wing(k, 80, 84.5, -9, 10);
      block(STONE, SLATE, main, G, 97.5, [court], 90); lid(TERRACE, court, [], 90); fronts(main, 97.5);
      // Two sloping roofs of slate along the wing, one on each side of the court.
      for (const [z0, z1, y] of [[-24.5, -5, 100.4], [5, 21, 100]]) { const m = (z0 + z1) / 2, p = (x, h, z) => [x, h, z]; const [a, b] = k > 0 ? [21, 64] : [-64, -21]; s.quad(SLATE, p(a, 97.5, z1), p(b, 97.5, z1), p(b, y, m), p(a, y, m)); s.quad(SLATE, p(b, 97.5, z0), p(a, 97.5, z0), p(a, y, m), p(b, y, m)); s.tri(STONE, p(b, 97.5, z1), p(b, 97.5, z0), p(b, y, m)); s.tri(STONE, p(a, 97.5, z0), p(a, 97.5, z1), p(a, y, m)); }
      block(STONE, SLATE, end, G, 99, []); fronts(end, 99); block(STONE, TERRACE, bow, G, 98.5); fronts(bow, 98.5);
      s.box(STONE, k * 72, 0, 15, 15, 99, 101.6);
      turned(PALE, k * 72, 0, [[101.6, 6.2], [106.4, 6], [106.8, 6.5], [107.4, 6]]); turned(DOME, k * 72, 0, [[107.4, 5.8], [110, 5.2], [112.4, 3.8], [114, 1.6], [114.2, 0.9], [116.4, 0.7], [117.6, 0.05]]);
      for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * 2 * PI, o = [cos(a), sin(a)]; pane(GLASS, [k * 72 + o[0] * 6.05, o[1] * 6.05], [o[1], -o[0]], o, 1.5, 102.4, 106, 0.08, true); }
      // The towers at the corners of the hall, after those of the cathedral in Santiago.
      for (const z of [16.5, 87]) {
        const x = k * 43.5, sq = box(x - 6.3, x + 6.3, z - 6.3, z + 6.3); block(STONE, PALE, sq, G, 113); ledge(PALE, sq, 99.5, 0.7, 0.4); ledge(PALE, sq, 112, 1, 0.7);
        sides(sq, 4.2, 6, (p, d, o) => pane(GLASS, p, d, o, 1.8, 102, 110.6, 0.1, true)); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) turned(PALE, x + a * 5.4, z + b * 5.4, [[113, 0.8], [115.5, 0.6], [116, 0.9], [118, 0.05]], 8);
        const drum = (r0, y0, y1) => { turned(PALE, x, z, [[y0, r0], [y1 - 0.8, r0 * 0.96], [y1 - 0.5, r0 * 1.1], [y1, r0 * 1.1]], 8); for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * 2 * PI, o = [cos(a), sin(a)], r = r0 * 0.985 * cos(PI / 8); pane(GLASS, [x + o[0] * r, z + o[1] * r], [o[1], -o[0]], o, r0 * 0.36, y0 + 0.8, y1 - 1.4, 0.1, true); } };
        drum(4.9, 113, 121.5); drum(3.3, 121.5, 128.5); turned(DOME, x, z, [[128.5, 3.1], [130.6, 2.7], [132.2, 1.6], [132.8, 0.9], [135.6, 0.8], [137.8, 0.05]], 16);
      }
    }
    // The middle of the front, with its tall columns, and the great dome on a square base.
    const mid = box(-21, 21, -32.5, -12); block(STONE, SLATE, mid, G, 102); fronts(mid, 102, { step: 6 }); for (const k of [-1, 1]) block(STONE, SLATE, box(k * 12, k * 20, -31.5, -13), 102, 104.4);
    for (let i = 0; i < 8; i++) { const x = -15.75 + i * 4.5; turned(PALE, x, -34.2, [[G + 5, 1], [G + 5.6, 0.85], [97.4, 0.72], [98.4, 1.1]], 12); } block(PALE, PALE, box(-18, 18, -35.4, -32.4), 98.4, 100.6); block(PALE, PALE, box(-19, 19, -36.4, -32.4), G, G + 5);
    s.skin(STONE, [at(box(-13.5, 13.5, -14, 14), G), at(box(-13.5, 13.5, -14, 14), 110)], { cap: false }); lid(TERRACE, box(-13.5, 13.5, -14, 14), [], 110); ledge(PALE, box(-13.5, 13.5, -14, 14), 108.8, 1.2, 0.6);
    turned(PALE, 0, 0, [[110, 11.6], [119, 11.3], [119.4, 12.1], [120.6, 12.1], [120.7, 11.2]], 48); turned(DOME, 0, 0, [[120.7, 11.2], [124, 10.9], [127.5, 9.9], [131, 8], [134, 5.6], [136, 3.4], [136.6, 2.9]], 48);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI, o = [cos(a), sin(a)], b = a + PI / 16; pane(GLASS, [o[0] * 11.5, o[1] * 11.5], [o[1], -o[0]], o, 2.1, 111.6, 118.2, 0.06, true); turned(PALE, 12 * cos(b), 12 * sin(b), [[110, 0.55], [119.4, 0.5]], 8); const rib = [[120.7, 11.3], [124, 11], [127.5, 10], [131, 8.1], [134, 5.7], [136.4, 3.2]]; for (let j = 0; j + 1 < rib.length; j++) s.bar(PALE, [cos(b) * rib[j][1], rib[j][0], sin(b) * rib[j][1]], [cos(b) * rib[j + 1][1], rib[j + 1][0], sin(b) * rib[j + 1][1]], 0.5); }
    turned(PALE, 0, 0, [[136.4, 3], [137, 2.2], [142, 2], [142.4, 2.6], [143, 2.2]], 12); turned(DOME, 0, 0, [[143, 2], [144.6, 1.5], [145.6, 0.4], [147.4, 0.05]], 12); for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI, o = [cos(a), sin(a)]; pane(GLASS, [o[0] * 2.05, o[1] * 2.05], [o[1], -o[0]], o, 0.9, 137.8, 141.4, 0.12, true); }
    // The hall for 20,000 people, under an oval roof of pale metal.
    const hall = ring([[-50, 22], [50, 22], [50, 42], [54, 42], [54, 62], [50, 62], [50, 93], [17, 93], [17, 117], [-16.5, 117], [-16.5, 93], [-50, 93], [-50, 62], [-54, 62], [-54, 42], [-50, 42]]); block(STONE, TERRACE, hall, G, 98.4); fronts(hall, 98.4, { step: 6 }); block(STONE, SLATE, box(-19, 19, 14, 22), G, 96);
    const oval = (hx, hz, y, n = 96) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI, c = cos(a), d = sin(a), e = 2 / 2.7; return [sign(c) * abs(c) ** e * hx, y, 51 - sign(d) * abs(d) ** e * hz]; });
    s.skin(PALE, [oval(43.5, 30.5, 98.4), oval(43.5, 30.5, 104.4), oval(44, 31, 104.6), oval(44, 31, 105.4)], { cap: false }); s.skin(ROOF, [oval(43.4, 30.4, 105.4), oval(38, 25, 108), oval(32, 17, 111.2), oval(26, 10, 113.8), oval(22, 5.4, 115)], { cap: true }); s.skin(GLASS, [oval(21.5, 5, 115), oval(21, 4.6, 116)], { cap: false }); s.skin(PALE, [oval(21.8, 5.3, 116), oval(19, 3, 117.2)]);
    for (let i = 0; i < 40; i++) { const a = oval(43.7, 30.7, 99.4, 40)[i], l = hypot(a[0] / 43.7, (a[2] - 51) / 30.7), o = [a[0] / 43.7 ** 2, (a[2] - 51) / 30.7 ** 2], q = hypot(...o) || l; o[0] /= q; o[1] /= q; pane(GLASS, [a[0], a[2]], [o[1], -o[0]], o, 2.6, 99.6, 103.8, 0.1, true); }
    turned(PALE, 0, 89, [[98.4, 7.5], [103, 7.3], [103.4, 7.8], [104, 7.2]], 24); turned(DOME, 0, 89, [[104, 7], [105.8, 5], [107, 2], [107.4, 0.1]], 24);
    return { id: "palau-nacional", building: "r21195792", name: "Palau Nacional", at: [41.368594, 2.153466], turn: 26.8, base: 79.5, notes: "Plans and heights are measured in the laser scan of 2022. Windows, columns, moldings and the shape of the towers' tops are estimated." };
  },

  // The arena of 1990: a shallow dome of dark panels between pale ribs, around a flat middle full of small skylights.
  jordi() {
    const WALL = "concrete #cfc9bd", DARK = "slate #474c57", RIB = "paint #e6dfc9", MID = "metal #a9adad", EDGE = "paint #eeeeea", GLASS = "glass #3f4a52", G = 73, n = 96;
    // Half the width, half the depth, the middle and the roundness of the roof at each height.
    const LEVELS = [[95, 54.5, 66.5, 1.5, 4.2], [98, 52.5, 64, 1, 4.4], [100, 50.5, 62, 1, 4.6], [102, 48.5, 59.8, 1, 4.6], [104, 45.5, 57, 1, 4.7], [106, 42, 53, 1, 4.9], [108, 37.5, 49, 1, 5], [109, 35, 47, 1, 5], [110.2, 30.5, 42.4, 1, 5.2]];
    const TOP = [[111.6, 29.5, 41, 1, 5.4], [112.4, 27, 36, -1, 4], [113, 24.5, 33.5, -1, 3], [114, 21.7, 30.5, -1.5, 2.8], [115, 19.5, 27.5, -2.5, 2.5], [116, 17, 23.6, -3.4, 2.4], [117, 14, 19.5, -4.5, 2.3], [118, 10.5, 14.4, -5.6, 2.1], [118.8, 5, 7, -6.4, 2], [119, 0.1, 0.1, -6.4, 2]];
    const spot = ([y, hx, hz, mz, e], a, up = 0) => { const c = cos(a), d = sin(a); return [sign(c) * abs(c) ** (2 / e) * hx, y + up, mz - sign(d) * abs(d) ** (2 / e) * hz]; }, oval = (l) => Array.from({ length: n }, (_, i) => spot(l, (i / n) * 2 * PI));
    block(WALL, WALL, box(-62, 65, -73, 81), G, 87.6); block(WALL, WALL, box(-57, 58, -73, 71), 87.6, 94);
    sides(box(-62, 65, -73, 81), 7.5, 20, (p, d, o) => { pane(GLASS, p, d, o, 5.6, 82.4, 85.6, 0.12); pane(GLASS, p, d, o, 4.4, 75, 79.6, 0.12); });
    sides(box(-57, 58, -73, 71), 5, 20, (p, d, o) => pane(GLASS, p, d, o, 4, 89.2, 92.4, 0.12));
    s.skin(WALL, [oval([94, 55.5, 67.5, 1.5, 4.2]), oval([95, 55.5, 67.5, 1.5, 4.2])]); s.skin(DARK, LEVELS.map(oval), { cap: false });
    s.skin(EDGE, [oval(LEVELS.at(-1)), oval(TOP[0])], { cap: false }); s.skin(EDGE, [oval(TOP[0]), oval([111.8, 28, 38.5, 0.2, 5])], { cap: false }); s.skin(MID, [oval([111.8, 28, 38.5, 0.2, 5]), ...TOP.slice(1).map(oval)]);
    // Four pale ribs run up the corners, and thin seams between them.
    for (let q = 0; q < 4; q++) { const a = PI / 4 + (q * PI) / 2, line = LEVELS.map((l) => spot(l, a, 0.5)), [f, g] = [line[0], line.at(-1)], l = hypot(g[0] - f[0], g[2] - f[2]), o = [(-(g[2] - f[2]) / l) * 1.5, ((g[0] - f[0]) / l) * 1.5], p = ([x, y, z], k) => [x + o[0] * k, y, z + o[1] * k]; for (let j = 0; j + 1 < line.length; j++) s.quad(RIB, p(line[j], -1), p(line[j], 1), p(line[j + 1], 1), p(line[j + 1], -1)); }
    for (let i = 0; i < 48; i++) if (i % 12 !== 6) for (let j = 0; j + 1 < LEVELS.length; j += 2) s.bar("slate #30343c", spot(LEVELS[j], (i / 48) * 2 * PI, 0.05), spot(LEVELS[Math.min(j + 2, 8)], (i / 48) * 2 * PI, 0.05), 0.22);
    const up = (x, z) => { for (let i = 1; i < TOP.length; i++) { const [y, hx, hz, mz, e] = TOP[i], [y0, a, b, c, f] = TOP[i - 1], r = (h, k, m, g) => (abs(x) / h) ** g + (abs(z - m) / k) ** g; if (r(hx, hz, mz, e) > 1) { const o = r(a, b, c, f) ** (1 / f), v = r(hx, hz, mz, e) ** (1 / e); return y0 + ((y - y0) * (1 - o)) / max(1 - o + v - 1, 0.01); } } return 119; };
    for (let i = -4; i <= 4; i++) for (let j = -7; j <= 7; j++) if ((i + j) % 2 === 0) { const x = i * 5.4, z = j * 4.9; if (abs(x) > 24 || abs(z) > 34) continue; const y = up(x, z); s.box(GLASS, x, z, 1.8, 1.8, y - 0.6, y + 0.7); }
    return { id: "palau-sant-jordi", building: "w35793637", name: "Palau Sant Jordi", at: [41.363444, 2.152559], turn: 0.6, base: 80.1, notes: "The roof follows the laser scan of 2022 at 18 heights, and its colors come from the aerial photo of 2025. Windows and seams are estimated." };
  },

  // Four pointed bastions around a square stronghold with a courtyard, and its watchtower over the sea.
  castle() {
    const WALL = "ashlar #b9a27c", TRIM = "stone #cbb893", FLOOR = "concrete #d2c0a4", PAVE = "concrete #b5ab9b", DARK = "wood #3f3830", GLASS = "glass #48505a", G = 169;
    const fort = ring([[-121, -97], [10, -63], [25, -78], [8, -93], [102, -90], [90, -42], [67, -42], [64, 28], [84, 31], [97, 77], [30, 62], [28, 53], [-125, 53], [-106, 3], [-92, 3], [-92, -50], [-108, -52]]), foot = grown(fort, 1.6), inside = grown(fort, -1.4);
    // Walls lean back as they rise, up to a rounded string and an upright parapet.
    s.skin(WALL, [at(foot, G), at(ring(fort), 183)], { cap: false }); s.skin(TRIM, [at(ring(fort), 183), at(grown(fort, 0.35), 183.2), at(grown(fort, 0.35), 183.6), at(ring(fort), 183.8)], { cap: false }); walls(WALL, fort, 183.8, 185.6); lid(TRIM, fort, [inside], 185.6); walls(WALL, inside, 184.2, 185.6, true);
    const keep = ring([[-40, -54], [46, -42], [42, 37], [-45, 41]]), yard = ring([[-16, -33], [20, -28], [18, 21], [-18, 22]]); lid(PAVE, inside, [keep], 184.3);
    walls(WALL, keep, 184, 191); walls(TRIM, yard, 184.3, 191, true); lid(PAVE, yard, [], 184.4); lid(FLOOR, keep, [yard], 191); const low = grown(keep, -0.8); walls(WALL, keep, 191, 192); walls(WALL, low, 191, 192, true); lid(TRIM, keep, [low], 192);
    sides(keep, 6.4, 20, (p, d, o) => pane(GLASS, p, d, o, 1.1, 187, 189, 0.1)); { const y = [...yard].reverse(); y.forEach(([x, z], i) => { const [a, b] = y[(i + 1) % 4], l = hypot(a - x, b - z), d = [(a - x) / l, (b - z) / l], c = 7; for (let k = 0; k < c; k++) { const t = ((k + 0.5) / c) * l; pane(DARK, [x + d[0] * t, z + d[1] * t], d, [-d[1], d[0]], l / c - 1.5, 184.4, 189.4, 0.1, true); } }); }
    // Sentry boxes hang on the corners of the stronghold and on the points of the bastions.
    for (const [x, z] of keep) { const y = 189.4; turned(TRIM, x, z, [[y - 1.6, 0.2], [y, 1.3], [193.6, 1.2], [193.9, 1.5], [195, 0.05]], 8); } for (const [x, z] of [[-121, -97], [8, -93], [102, -90], [97, 77], [30, 62], [-125, 53]]) turned(TRIM, x, z, [[181.6, 0.2], [183.4, 1.4], [187.4, 1.3], [187.7, 1.6], [189, 0.05]], 8);
    const tower = box(34.5, 43.5, -7.5, 2.5); block(WALL, FLOOR, tower, 191, 201.4); ledge(TRIM, tower, 200.6, 0.8, 0.5); block(WALL, FLOOR, box(36.5, 41.5, -5.5, 0.5), 201.4, 203.4); sides(tower, 3.6, 5, (p, d, o) => pane(GLASS, p, d, o, 1.1, 195, 198, 0.1, true));
    // The gate, reached over a bridge across the dry moat.
    s.box(TRIM, 66.8, -7, 3.4, 11, 176.6, 184.8); { const p = [68.5, -7], d = [0, -1], o = [1, 0]; pane(DARK, p, d, o, 3.6, 177.4, 181.8, 0.1, true); for (const k of [-4.4, -2.9, 2.9, 4.4]) s.box(WALL, 68.8, -7 + k, 0.7, 0.9, 177, 183.6); }
    s.box(TRIM, 87, -7, 38, 6, 176.2, 177.2); for (const z of [-9.8, -4.2]) s.box(WALL, 87, z, 38, 0.5, 177.2, 178.2); for (const x of [76, 85, 94, 103]) s.box(WALL, x, -7, 2, 5.4, G, 176.2);
    return { id: "montjuic-castle", building: "r1574427", replaces: ["w646482521", "w646482911", "w243594655", "r5739196"], name: "Montjuïc Castle", at: [41.3633, 2.1662], turn: 33.6, base: 174.1, notes: "Plans and heights are measured in the laser scan of 2022. The gate, windows, arches and sentry boxes are estimated." };
  },
};
// The ground at the model's own spot is `base`. Its walls go on below that, down the slope.
const { turn, base, ...about } = draw[which]();
for (const p of s.sets.values()) for (let i = 1; i < p.length; i += 3) p[i] -= base;
s.turn(turn); mkdirSync(".cache", { recursive: true });
const file = `.cache/${about.id}.glb`; writeFileSync(file, glb(s));
let n = 0, high = 0; for (const p of s.sets.values()) { n += p.length / 9; for (let i = 1; i < p.length; i += 3) high = max(high, p[i]); }
console.log(`${about.id}: ${n} triangles, ${high.toFixed(1)} m tall`);
if (by) await addLandmark("places/es/barcelona", file, { ...about, terrainFit: true, by, source: "https://github.com/william-wei-zhu/opencities/blob/main/site/scripts/art/montjuic.mjs", license: "MIT" }, console.log);
