const TILE = 16;
const FLOORS = 4;
const PLANK_JOINTS = Object.freeze([[5, 13], [10, 2], [2, 9], [13, 6]]);

const LIGHTHOUSE_COLORS = Object.freeze({
  floor: ['#c9a078', '#b98d66', '#a57953', '#8a6044'],
  top: ['#a93b45', '#c9565a', '#7d2c40'],
  base: ['#f8e8c4', '#fff8e2', '#dcc39c', '#a93b45', '#7d2c40'],
});
const LANTERN_COLORS = Object.freeze({
  floor: ['#8fa0ac', '#7e8f9d', '#6b7b8c', '#55637a'],
  top: ['#35527a', '#4d6d96', '#2b3a5c'],
  base: ['#83543f', '#a9744a', '#6b4636', '#6b4636', '#3a2a3d'],
});

const TENT_COLORS = Object.freeze({
  floor: ['#b99068', '#a87f5a', '#94694a', '#7c553f'],
  top: ['#d9a55c', '#efc682', '#b07a41'],
  base: ['#f0d6a0', '#fbe9c0', '#d6b078', '#d6b078', '#8a5f3c'],
  isCanvas: true,
});

export const ROOM_PALETTES = Object.freeze([LIGHTHOUSE_COLORS, LANTERN_COLORS, TENT_COLORS]);

const floorInk = ([light, body, shade, joint], variant) => (x, y) => {
  const board = Math.floor(y / 8);
  const line = y % 8;
  if (line === 7) return joint;
  if (x === PLANK_JOINTS[variant][board]) return joint;
  if (line === 0) return light;
  return (x + variant * 5 + board * 7) % 11 < 3 && line === 4 ? shade : body;
};

const topInk = ([body, light, shade]) => (x, y) => {
  if (y < 2) return light;
  if (y > 13) return shade;
  return (x + (y < 8 ? 0 : 8)) % 16 === 0 || y === 8 ? shade : body;
};

const baseInk = ([body, light, joint, band, dark]) => (x, y) => {
  if (y === 15) return dark;
  if (y > 10) return band;
  if (y === 10) return dark;
  const course = Math.floor(y / 5);
  if (y % 5 === 4 || (x + course * 8) % 16 === 0) return joint;
  return y % 5 === 0 ? light : body;
};

const canvasInk = ([body, light, fold, hem, dark]) => (x, y) => {
  if (y === 15) return dark;
  if (y > 12) return hem;
  if (x % 8 === 0) return fold;
  return x % 8 === 1 ? light : body;
};

export const drawRoomTiles = ({ floor, top, base, isCanvas = false }) => {
  const inks = [
    ...Array.from({ length: FLOORS }, (_, variant) => floorInk(floor, variant)),
    isCanvas ? canvasInk([...top.slice(0, 2), top[2], top[2], top[2]]) : topInk(top),
    isCanvas ? canvasInk(base) : baseInk(base),
  ];
  return inks.flatMap((inkAt, tile) =>
    Array.from({ length: TILE * TILE }, (_, index) => {
      const [x, y] = [index % TILE, Math.floor(index / TILE)];
      return { x: tile * TILE + x, y, color: inkAt(x, y) };
    }),
  );
};
