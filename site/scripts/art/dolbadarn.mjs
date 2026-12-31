// Dolbadarn Castle above Llanberis: the round keep as it stands today, its stair and garderobe tower, and what is left of the walls around it.
// The keep's rim comes from the Welsh Government's laser scan of 2020 to 2023 (Open Government Licence v3.0), whose highest point, 14.8 m, agrees with the 14.5 m in Cadw's list. Cadw also gives its 2 m walls, the pointed doorway to the northwest and the narrow windows of the stair to the right of it.
// The lines of the low walls come from OpenStreetMap (dolbadarn.json), under the ODbL, and their heights from the scan. The sizes and heights of the windows and the doorway are estimates.
// The walls follow the map's ground, so run it again after the ground changes:
//   node site/scripts/art/dolbadarn.mjs dolbadarn.glb
//   npm run landmark -- places/gb/eryri-snowdonia dolbadarn.glb --building w886457626 --replaces w137426795 --at "53.116521,-4.114142" --name "Dolbadarn Castle" --by dirk1978 --source "https://github.com/william-wei-zhu/opencities/blob/main/site/scripts/art/dolbadarn.mjs" --license ODbL-1.0
import { readFileSync, writeFileSync } from "node:fs";
import { groundFrom } from "../../../packages/opencities/src/builder/bridges.mjs";
import { project } from "../../../packages/opencities/src/builder/geo.mjs";

const AT = [53.116521, -4.114142], read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), "utf8"));
const { walls } = read("dolbadarn.json"), folder = "../../../places/gb/eryri-snowdonia/", { center } = read(`${folder}place.json`), ground = groundFrom(read(`${folder}scene.json`).hills);
const { from } = project(center), kx = from([2, 0]).lon - center[1], ky = from([0, 2]).lat - center[0];
/** Meters east and north of the map's center. */
const spot = ([lat, lon]) => [(lon - center[1]) / kx, (lat - center[0]) / ky], middle = spot(AT), up = ([x, y]) => ground([x * 2, y * 2]), foot = up(middle);
/** The top of the keep in meters above its foot, every 15 degrees clockwise from north, as the laser saw it. */
const RIM = [14.0, 12.6, 12.4, 12.3, 11.7, 11.5, 12.6, 12.5, 12.9, 13.7, 13.8, 14.0, 14.2, 14.4, 14.8, 14.5, 14.4, 14.5, 14.5, 14.4, 14.3, 14.2, 14.2, 14.1];
const OUTER = 7.15, INNER = 5.15, STEPS = 96, DEEP = 2;
const STONE = [0.125, 0.125, 0.13, 1], CAP = [0.13, 0.14, 0.1, 1], DARK = [0.02, 0.02, 0.022, 1];
const soup = Object.fromEntries(["ashlar", "stone", "paint"].map((k) => [k, { at: [], normal: [] }]));

const face = (kind, a, b, c, d) => {
  const [u, v] = [b, d].map((p) => p.map((q, i) => q - a[i])), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1;
  for (const p of [a, b, c, a, c, d]) { soup[kind].at.push(...p); soup[kind].normal.push(...n.map((q) => q / l)); }
};
/** A spot by its bearing, how far it is from the middle of the keep, and its height above the foot. */
const on = (deg, r, h) => { const t = (deg * Math.PI) / 180; return [Math.sin(t) * r, h, -Math.cos(t) * r]; };
const rim = (deg) => { const q = (((deg % 360) + 360) % 360) / 15, i = Math.floor(q), f = q - i, rough = Math.sin((deg * Math.PI) / 30) * 0.18 + Math.sin((deg * Math.PI) / 13) * 0.12; return RIM[i % 24] * (1 - f) + RIM[(i + 1) % 24] * f + rough - 0.15; };
/** A piece of round wall between two bearings, from `low` to the heights at its two ends. `a` is less than `b`. */
function arc(a, b, inner, outer, low, ha, hb) {
  face("ashlar", on(b, outer, low), on(a, outer, low), on(a, outer, ha), on(b, outer, hb));
  if (inner < OUTER - 1) face("ashlar", on(a, inner, low), on(b, inner, low), on(b, inner, hb), on(a, inner, ha));
  face("stone", on(a, inner, ha), on(b, inner, hb), on(b, outer, hb), on(a, outer, ha));
}
/** The flat end of a piece of round wall, seen from the side with the lower bearing, or from the other. */
const end = (deg, inner, outer, low, high, before) => (before ? face("ashlar", on(deg, outer, low), on(deg, inner, low), on(deg, inner, high), on(deg, outer, high)) : face("ashlar", on(deg, inner, low), on(deg, outer, low), on(deg, outer, high), on(deg, inner, high)));
for (let i = 0; i < STEPS; i++) { const a = (i * 360) / STEPS, b = ((i + 1) * 360) / STEPS; arc(a, b, INNER, OUTER, -DEEP, rim(a), rim(b)); }

/** An opening, drawn as a dark shape just off the wall, outside and in. A pointed one narrows over its top part. */
function opening(deg, sill, wide, tall, point = 0) {
  for (const [r, side] of [[OUTER + 0.04, 1], [INNER - 0.04, -1]]) {
    const half = ((wide / 2 / r) * 180) / Math.PI, s = side * half, top = sill + tall - point;
    face("paint", on(deg + s, r, sill), on(deg - s, r, sill), on(deg - s, r, top), on(deg + s, r, top));
    if (point) for (const [w0, w1, h0, h1] of [[1, 0.72, 0, 0.45], [0.72, 0.38, 0.45, 0.78], [0.38, 0.02, 0.78, 1]]) face("paint", on(deg + s * w0, r, top + point * h0), on(deg - s * w0, r, top + point * h0), on(deg - s * w1, r, top + point * h1), on(deg + s * w1, r, top + point * h1));
  }
}
const DOOR = 328;
opening(DOOR, 4.6, 1.3, 2.9, 1.2);
// The stair inside the wall is lit by narrow slits to the right of the door.
for (const [turn, sill] of [[-20, 6.2], [-34, 7.9], [-48, 9.6]]) opening(DOOR + turn, sill, 0.3, 1.1);
// The larger windows of the two upper floors.
for (const [deg, sill, wide, tall] of [[60, 5.4, 0.8, 1.6], [150, 5.4, 0.8, 1.6], [235, 5.4, 0.8, 1.6], [35, 9.2, 0.9, 1.7], [130, 9.2, 0.9, 1.7], [215, 9.2, 0.9, 1.7]]) opening(deg, sill, wide, tall);
// The stone steps rise along the wall from the west to the door.
const FIRST = 262, LAST = DOOR + 6, COUNT = 22;
for (let i = 0; i < COUNT; i++) { const a = FIRST + ((LAST - FIRST) * i) / COUNT, b = FIRST + ((LAST - FIRST) * (i + 1)) / COUNT, step = (k) => Math.min(4.6, 0.4 + (4.2 * k) / (COUNT - 3)), h = step(i + 1); arc(a, b, OUTER - 0.1, OUTER + 1.7, -DEEP, h, h); end(a, OUTER - 0.1, OUTER + 1.7, i ? step(i) : -DEEP, h, true); }
// The garderobe tower leans against the keep to the left of the door.
for (let i = 0; i < 6; i++) { const a = LAST + i * 5, b = a + 5; arc(a, b, OUTER - 0.1, OUTER + 3.6, -DEEP, 5.1, 5.1); }
end(LAST, OUTER - 0.1, OUTER + 3.6, -DEEP, 5.1, true);
end(LAST + 30, OUTER - 0.1, OUTER + 3.6, -DEEP, 5.1, false);

/** One straight piece of low wall, sunk into the ground so no gap shows on a slope. */
function piece(p, q, tall, thick) {
  const long = Math.hypot(q[0] - p[0], q[1] - p[1]), side = [(-(q[1] - p[1]) / long) * (thick / 2), ((q[0] - p[0]) / long) * (thick / 2)];
  const corner = ([x, y], s, h) => [x + side[0] * s - middle[0], h - foot, -(y + side[1] * s - middle[1])];
  const [a, b] = [p, q].map((e) => [up(e) - 1.2, up(e) + tall]), [pl, pr, ql, qr] = [[p, 1], [p, -1], [q, 1], [q, -1]].map(([e, s]) => [0, 1].map((k) => corner(e, s, (e === p ? a : b)[k])));
  face("ashlar", ql[0], pl[0], pl[1], ql[1]);
  face("ashlar", pr[0], qr[0], qr[1], pr[1]);
  face("ashlar", pl[0], pr[0], pr[1], pl[1]);
  face("ashlar", qr[0], ql[0], ql[1], qr[1]);
  face("stone", pl[1], pr[1], qr[1], ql[1]);
}
/** The long building at the north end stands a little higher than the rest. */
const HIGH = { w330834454: 1.8, w330834452: 1.2, w330834453: 1.1 };
for (const [id, way] of Object.entries(walls)) {
  const line = way.map(spot);
  for (let i = 0; i + 1 < line.length; i++) {
    const [p, q] = [line[i], line[i + 1]], long = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (long < 0.05) continue;
    const n = Math.max(1, Math.round(long / 2.5)), e = [((q[0] - p[0]) / long) * 0.35, ((q[1] - p[1]) / long) * 0.35], a = [p[0] - e[0], p[1] - e[1]], b = [q[0] + e[0], q[1] + e[1]], at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let k = 0; k < n; k++) piece(at(k / n), at((k + 1) / n), HIGH[id] ?? 0.8, 1);
  }
}

// A plain glTF Binary file.
const parts = [], views = [], accessors = [];
let size = 0;
const add = (list, limits) => { const b = Buffer.from(new Float32Array(list).buffer), axis = (f) => [0, 1, 2].map((j) => list.reduce((m, v, i) => (i % 3 === j ? f(m, Math.fround(v)) : m), f === Math.min ? Infinity : -Infinity)); views.push({ buffer: 0, byteOffset: size, byteLength: b.length }); parts.push(b); size += b.length; return accessors.push({ bufferView: views.length - 1, componentType: 5126, count: list.length / 3, type: "VEC3", ...(limits && { min: axis(Math.min), max: axis(Math.max) }) }) - 1; };
const primitives = Object.values(soup).map((s, material) => ({ attributes: { POSITION: add(s.at, true), NORMAL: add(s.normal) }, material }));
const json = Buffer.from(JSON.stringify({ asset: { version: "2.0" }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }], meshes: [{ primitives }], materials: [["ashlar", STONE], ["stone", CAP], ["paint", DARK]].map(([name, baseColorFactor]) => ({ name, pbrMetallicRoughness: { baseColorFactor } })), accessors, bufferViews: views, buffers: [{ byteLength: size }] }));
const text = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 32)]), word = (...n) => { const b = Buffer.alloc(n.length * 4); n.forEach((v, i) => b.writeUInt32LE(v, i * 4)); return b; };
writeFileSync(process.argv[2] ?? "dolbadarn.glb", Buffer.concat([word(0x46546c67, 2, 28 + text.length + size, text.length, 0x4e4f534a), text, word(size, 0x004e4942), ...parts]));
console.log(`${Object.values(soup).reduce((n, s) => n + s.at.length / 9, 0)} triangles, on ground ${foot.toFixed(1)} m above the map's lowest.`);
