import { FishingPhase } from '../fishing.js';
import { SoundCue } from './soundCues.js';

const { CASTING, WAITING, BITE, REELING } = FishingPhase;

const PHASE_CUES = Object.freeze({
  [CASTING]: SoundCue.CAST,
  [WAITING]: SoundCue.SPLASH,
  [BITE]: SoundCue.BITE,
  [REELING]: SoundCue.REEL,
});

export const cueOfLine = (line, previous) => {
  if (line === previous) return null;
  if (line === null) return SoundCue.REEL;
  if (line.phase !== previous?.phase) return PHASE_CUES[line.phase] ?? null;
  return line.hits > previous.hits ? SoundCue.REEL : null;
};
