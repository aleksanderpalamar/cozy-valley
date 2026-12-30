import { FISH, chooseFish } from './fish.js';

export const FishingPhase = Object.freeze({
  CASTING: 'casting',
  WAITING: 'waiting',
  BITE: 'bite',
  REELING: 'reeling',
  CAUGHT: 'caught',
  ESCAPED: 'escaped',
  RETRIEVED: 'retrieved',
});

export const CAST_MS = 850;
export const BITE_WINDOW_MS = 1100;
export const MAX_MISSES = 3;

const MIN_WAIT_MS = 1400;
const EXTRA_WAIT_MS = 3200;
const { CASTING, WAITING, BITE, REELING, CAUGHT, ESCAPED, RETRIEVED } = FishingPhase;
const FINAL_PHASES = Object.freeze([CAUGHT, ESCAPED, RETRIEVED]);

export const isFishingOver = ({ phase }) => FINAL_PHASES.includes(phase);

export const hasFought = ({ phase, hits }) => hits !== undefined && phase !== RETRIEVED;

export const castLine = (habitat, moment, random) => ({
  phase: CASTING,
  fishId: chooseFish(habitat, moment, random),
  remainingMs: CAST_MS,
  waitMs: MIN_WAIT_MS + random() * EXTRA_WAIT_MS,
});

const enter = (line, phase, changes = {}) => ({ ...line, phase, ...changes });

const expire = (line) => {
  switch (line.phase) {
    case CASTING:
      return enter(line, WAITING, { remainingMs: line.waitMs });
    case WAITING:
      return enter(line, BITE, { remainingMs: BITE_WINDOW_MS });
    default:
      return enter(line, ESCAPED);
  }
};

export const advanceFishing = (line, elapsedMs) => {
  if (isFishingOver(line)) return line;
  if (line.phase === REELING) return { ...line, reelMs: line.reelMs + elapsedMs };
  const remainingMs = line.remainingMs - elapsedMs;
  return remainingMs > 0 ? { ...line, remainingMs } : expire(line);
};

const createZone = ({ zoneWidth }, random) => ({
  start: random() * (1 - zoneWidth),
  width: zoneWidth,
});

const hook = (line, random) =>
  enter(line, REELING, {
    reelMs: 0,
    hits: 0,
    misses: 0,
    zone: createZone(FISH[line.fishId], random),
  });

export const resolveCursor = ({ fishId, reelMs }) => {
  const progress = (reelMs / FISH[fishId].periodMs) % 1;
  return progress < 0.5 ? progress * 2 : 2 - progress * 2;
};

const reel = (line, random) => {
  const species = FISH[line.fishId];
  const { start, width } = line.zone;
  const cursor = resolveCursor(line);
  const isHit = cursor >= start && cursor <= start + width;
  if (!isHit) {
    const misses = line.misses + 1;
    return misses >= MAX_MISSES ? enter(line, ESCAPED, { misses }) : { ...line, misses };
  }
  const hits = line.hits + 1;
  return hits >= species.hits
    ? enter(line, CAUGHT, { hits })
    : { ...line, hits, zone: createZone(species, random) };
};

export const pullLine = (line, random) => {
  switch (line.phase) {
    case WAITING:
      return enter(line, RETRIEVED);
    case BITE:
      return hook(line, random);
    case REELING:
      return reel(line, random);
    default:
      return line;
  }
};
