export const MIN_DURATION_MS = 60_000;
export const MAX_DURATION_MS = 120_000;
export const DEFAULT_DURATION_MS = 100_000;
export const OPENING_MS = 1_000;
export const LEAVING_MS = 800;

const GLANCE_WEIGHT = 14;

const weigh = (line) => GLANCE_WEIGHT + line.length;

const sum = (values) => values.reduce((total, value) => total + value, 0);

const clampDuration = (targetMs) => Math.min(MAX_DURATION_MS, Math.max(MIN_DURATION_MS, targetMs));

export const createTimeline = (shots, targetMs = DEFAULT_DURATION_MS) => {
  const readingMs = clampDuration(targetMs) - shots.length * (OPENING_MS + LEAVING_MS);
  const msPerWeight = readingMs / sum(shots.flatMap(({ lines }) => lines).map(weigh));
  return shots.map(({ lines }) => ({ lineMs: lines.map((line) => weigh(line) * msPerWeight) }));
};

export const measureShot = ({ lineMs }) => OPENING_MS + sum(lineMs) + LEAVING_MS;

export const measureTimeline = (timeline) => sum(timeline.map(measureShot));
