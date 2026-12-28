const SIDE = 8;
const BELOW = 58;
const GRID = 16;

const roundUp = (value) => Math.ceil(value / GRID) * GRID;

export const frameView = ({ x, y, width, height }) => {
  const [left, top] = [Math.floor(x) - SIDE, Math.floor(y) - SIDE];
  const size = {
    width: roundUp(width + 2 * SIDE + 1),
    height: roundUp(height + SIDE + BELOW + 1),
  };
  return {
    size,
    rectangle: { left, top, right: left + size.width, bottom: top + size.height },
    area: [left, top, size.width, size.height],
  };
};

export const screenArea = ({ a: zoom, tx, ty }, canvas) => [
  -Math.round(tx) / zoom,
  -Math.round(ty) / zoom,
  canvas.width / zoom,
  canvas.height / zoom,
];
