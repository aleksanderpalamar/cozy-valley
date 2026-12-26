export const Tone = Object.freeze({ SEPIA: 'sepia', WARMING: 'warming', COLOR: 'color' });

export const Role = Object.freeze({
  GRANDFATHER: 'grandfather',
  VILLAGER: 'villager',
  PROTAGONIST: 'protagonist',
});

export const Business = Object.freeze({ WATERING: 'watering', LANTERN: 'lantern' });

export const at = (column, row) => Object.freeze({ column, row });

export const wateredTile = ({ column, row }) => at(column + 1, row + 2);

export const pan = (from, to) => Object.freeze({ from, to });

const createActor = (
  role,
  path,
  facing,
  { turn = null, business = null, npcId = null, restMs = 0 } = {},
) => Object.freeze({ role, npcId, path: Object.freeze(path), facing, turn, business, restMs });

export const grandfather = (path, facing, details) =>
  createActor(Role.GRANDFATHER, path, facing, details);

export const protagonist = (path, facing, details) =>
  createActor(Role.PROTAGONIST, path, facing, details);

export const villager = (npcId, spot, facing) =>
  createActor(Role.VILLAGER, [spot], facing, { npcId });

export const createShot = ({
  cast = [],
  crops = [],
  absentProps = [],
  isHearthCold = false,
  brightness = 1,
  ...shot
}) =>
  Object.freeze({
    ...shot,
    cast: Object.freeze(cast),
    crops: Object.freeze(crops),
    absentProps: Object.freeze(absentProps),
    isHearthCold,
    brightness,
    lines: Object.freeze(shot.lines),
  });
