export const LightQuality = Object.freeze({ LOW: 'low', MEDIUM: 'medium', HIGH: 'high' });

const level = (limits) => Object.freeze(limits);

const LEVELS = Object.freeze({
  [LightQuality.LOW]: level({ bufferScale: 0.5, lights: 10, rays: 24, softness: 1, occlusionDirections: 8, beamRays: 5, reach: 0.9 }),
  [LightQuality.MEDIUM]: level({ bufferScale: 1, lights: 20, rays: 36, softness: 2, occlusionDirections: 12, beamRays: 9, reach: 1 }),
  [LightQuality.HIGH]: level({ bufferScale: 1, lights: 36, rays: 56, softness: 4, occlusionDirections: 16, beamRays: 15, reach: 1.1 }),
});

const ORDER = Object.freeze(Object.values(LightQuality));

export const limitsOf = (quality) => LEVELS[quality];

export const lowerQuality = (quality) => ORDER[ORDER.indexOf(quality) - 1] ?? null;

export const lowestOf = (first, second) => ORDER[Math.min(ORDER.indexOf(first), ORDER.indexOf(second))];

export const suggestQuality = ({ isTouch, cores }) =>
  isTouch || cores <= 4 ? LightQuality.LOW : LightQuality.MEDIUM;
