import { Prop } from '../props.js';
import { TILE_SIZE } from '../terrain.js';

const crown = (half, top, bottom, center = 0.5) => Object.freeze({ half, top, bottom, center });

const CROWNS = Object.freeze({
  [Prop.ARAUCARIA]: crown(30, 92, 44),
  [Prop.CANOPY_TREE]: crown(26, 88, 30),
  [Prop.IMBUIA]: crown(32, 86, 34),
  [Prop.GREAT_IMBUIA]: crown(46, 96, 38, 1.5),
  [Prop.TREE_FERN]: crown(16, 38, 10),
});

const BODY = Object.freeze({ half: 6, height: 22 });
const BUCKET = 4;

const boxOf = ({ type, column, row }) => {
  const { half, top, bottom, center } = CROWNS[type];
  const x = (column + center) * TILE_SIZE;
  const y = (row + 1) * TILE_SIZE;
  return { left: x - half, right: x + half, top: y - top, bottom: y - bottom, y };
};

const bucketOf = (x) => Math.floor(x / TILE_SIZE / BUCKET);

export const indexCrowns = ({ props }) => {
  const buckets = new Map();
  props
    .filter(({ type }) => type in CROWNS)
    .forEach((prop) => {
      const entry = { prop, box: boxOf(prop) };
      for (let bucket = bucketOf(entry.box.left); bucket <= bucketOf(entry.box.right); bucket += 1) {
        buckets.set(bucket, [...(buckets.get(bucket) ?? []), entry]);
      }
    });
  return buckets;
};

const hides = ({ left, right, top, bottom, y: ground }, { x, y }) =>
  ground > y && x + BODY.half > left && x - BODY.half < right && y > top && y - BODY.height < bottom;

export const listHiding = (buckets, feet) =>
  (buckets.get(bucketOf(feet.x)) ?? []).filter(({ box }) => hides(box, feet)).map(({ prop }) => prop);
