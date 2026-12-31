import { METERS } from "../geo.mjs";
import { WALES, walesGround, walesRoofs, walesTrees } from "../wales.mjs";

/** Nothing over this height in meters above the sea counts as a tree here. The highest woods, in Beddgelert Forest, thin out just above it. */
const HIGHEST = 450;
/** The steepest ground that a tree may stand on, in degrees, measured over 16 m. */
const STEEPEST = 42;

/** Every tree the laser saw. A ledge on a crag stands as far above the smoothed ground beside it as a tree does, so without these two limits Crib Goch, Tryfan and the quarry's terraces would be covered in trees. */
export const onSoil = (ground) => (lat, lon) => {
  const n = 8 / METERS, e = n / Math.cos((lat * Math.PI) / 180), up = ground(lat, lon);
  if (up == null || up > HIGHEST) return 0;
  const [a, b, c, d] = [ground(lat + n, lon), ground(lat - n, lon), ground(lat, lon + e), ground(lat, lon - e)];
  if ([a, b, c, d].some((h) => h == null)) return 0;
  return Math.atan(Math.hypot(a - b, c - d) / 16) * (180 / Math.PI) > STEEPEST ? 0 : 1;
};
const trees = async (box, options) => walesTrees(box, { ...options, most: 80000, worth: onSoil(await walesGround(box)) });

// The heart of Eryri, from Llanberis to Beddgelert and from Tryfan to Yr Wyddfa. The laser scan measures its bare ground, so its ridges and cliffs keep their shape, and its roofs and trees.
const source = { ...WALES, used: "Bare ground, heights and shapes of roofs, and positions and heights of trees" };
// The map has 2,000 streams here. Drawn within 2.5 m of their line, they hold fewer corners to work out when the place opens.
export default { streams: { loose: 5, long: 6 }, box: [52.997, -4.196, 53.159, -3.924], ground: walesGround, whole: true, roofs: walesRoofs, groundSource: source, source, trees: { source, read: trees, every: true } };
