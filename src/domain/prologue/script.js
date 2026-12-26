import { ARRIVAL_SHOTS } from './arrival.js';
import { MEMORY_SHOTS } from './memories.js';

export { Business, Role, Tone, wateredTile } from './shotParts.js';

export const SHOTS = Object.freeze([...MEMORY_SHOTS, ...ARRIVAL_SHOTS]);
