import { loadRatioOf } from './load.js';
import { LOAD_PACE } from './loadConfig.js';
import { readRamp } from './ramp.js';
import { FATIGUE_PACE } from './staminaConfig.js';

export const resolvePace = (state) =>
  readRamp(LOAD_PACE, loadRatioOf(state)) * readRamp(FATIGUE_PACE, state.stamina);
