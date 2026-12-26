const FADE_CURVE = 1.4;
const PAN_TILES = 11;
const WIDEST_PAN = 0.65;

export const NOWHERE = Object.freeze({ level: 0, pan: 0 });

const distanceTo = (listener, { column, row }) =>
  Math.hypot(column - listener.column, row - listener.row);

const panOf = (tiles) =>
  Math.min(1, Math.max(-1, tiles / PAN_TILES)) * WIDEST_PAN;

export const hearAt = (listener, source, rangeTiles) => {
  const nearness = 1 - distanceTo(listener, source) / rangeTiles;
  if (nearness <= 0) return NOWHERE;
  return { level: nearness ** FADE_CURVE, pan: panOf(source.column - listener.column) };
};

export const hearNearest = (listener, sources, rangeTiles) => {
  if (sources.length === 0) return NOWHERE;
  const nearest = sources.reduce((best, source) =>
    distanceTo(listener, source) < distanceTo(listener, best) ? source : best,
  );
  return hearAt(listener, nearest, rangeTiles);
};

export const listWithin = (listener, sources, rangeTiles) =>
  sources.filter((source) => distanceTo(listener, source) < rangeTiles);
