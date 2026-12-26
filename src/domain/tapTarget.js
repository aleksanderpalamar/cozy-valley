import { Direction } from './direction.js';
import { resolveInteraction } from './interaction.js';
import { Prop } from './props.js';
import { TILE_SIZE } from './terrain.js';

export const TapKind = Object.freeze({
  INTERACT: 'interact',
  TILE: 'tile',
  TOO_FAR: 'too-far',
});

const PLACE_REACH = Object.freeze({ side: 14, above: 30, below: 10 });
const CROWN = Object.freeze({ side: 1, height: 2 });
const NEIGHBORS = Object.freeze({
  '0,-1': Direction.UP,
  '0,1': Direction.DOWN,
  '-1,0': Direction.LEFT,
  '1,0': Direction.RIGHT,
  '0,0': null,
});

const isInside = ({ x, y }, { left, right, top, bottom }) =>
  x >= left && x <= right && y >= top && y <= bottom;

const isNear = (point, place) =>
  Math.abs(point.x - place.x) <= PLACE_REACH.side &&
  point.y >= place.y - PLACE_REACH.above &&
  point.y <= place.y + PLACE_REACH.below;

const isOnPlace = (point) => (place) =>
  place.area ? isInside(point, place.area) : isNear(point, place);

const findTapped = (point, places) => {
  const tapped = Object.entries(places).flatMap(([group, list]) =>
    list
      .filter(isOnPlace(point))
      .map((place) => ({ group, place, distance: Math.hypot(point.x - place.x, point.y - place.y) })),
  );
  return tapped.sort((first, second) => first.distance - second.distance);
};

const reachTapped = (position, tapped) => {
  const interactions = tapped.map(({ group, place }) =>
    resolveInteraction(position, { [group]: [place] }),
  );
  return interactions.find((interaction) => interaction !== null) ?? null;
};

const offsetTo = (tile, { column, row }) => `${tile.column - column},${tile.row - row}`;

const findTrunk = (tile, playerTile, props) =>
  props.find(
    ({ type, column, row }) =>
      type === Prop.TREE &&
      offsetTo({ column, row }, playerTile) in NEIGHBORS &&
      Math.abs(tile.column - column) <= CROWN.side &&
      tile.row < row &&
      tile.row >= row - CROWN.height,
  ) ?? null;

export const toTile = ({ x, y }) => ({
  column: Math.floor(x / TILE_SIZE),
  row: Math.floor(y / TILE_SIZE),
});

export const resolveTap = ({ point, position, tile: playerTile, places, props }) => {
  const tapped = findTapped(point, places);
  const interaction = reachTapped(position, tapped);
  if (interaction) return { kind: TapKind.INTERACT, interaction };

  const tile = toTile(point);
  const target = offsetTo(tile, playerTile) in NEIGHBORS ? tile : findTrunk(tile, playerTile, props);
  if (target) return { kind: TapKind.TILE, direction: NEIGHBORS[offsetTo(target, playerTile)] };
  return tapped.length > 0 ? { kind: TapKind.TOO_FAR } : null;
};
