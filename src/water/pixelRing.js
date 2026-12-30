const TURN = Math.PI * 2;
const DENSITY = 0.85;

export const listRingPixels = ({ x, y, rx, ry, gap = 0 }) => {
  const count = Math.max(8, Math.ceil(TURN * rx * DENSITY));
  const seen = new Map();
  for (let index = 0; index < count; index += 1) {
    if (gap > 0 && index % 7 < gap) continue;
    const angle = (index / count) * TURN;
    const place = { x: Math.round(x + Math.cos(angle) * rx), y: Math.round(y + Math.sin(angle) * ry) };
    seen.set(`${place.x},${place.y}`, place);
  }
  return [...seen.values()];
};
