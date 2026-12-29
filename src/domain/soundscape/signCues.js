import { Manifestation } from '../legends/legendIds.js';
import { TILE_SIZE } from '../terrain.js';
import { SoundCue } from './soundCues.js';

const NOTICE_TILES = 7;
const REPEAT_MS = 13_000;

const SIGN_CUES = Object.freeze({
  [Manifestation.PAPER]: SoundCue.PAPER_FLAP,
  [Manifestation.WHISTLE]: SoundCue.BIRD_WHISTLE,
  [Manifestation.WHIRL]: SoundCue.WHIRL,
  [Manifestation.GLOW]: SoundCue.LOW_GLOW,
  [Manifestation.RIPPLES]: SoundCue.RIVER_VOICE,
  [Manifestation.DUST]: SoundCue.FAR_HOOVES,
  [Manifestation.BARE_EARTH]: SoundCue.HUSH,
  [Manifestation.KNOCKS]: SoundCue.ROOT_KNOCK,
});

export const cueOfSign = ({ manifestation, caption }) =>
  caption === null ? null : (SIGN_CUES[manifestation] ?? null);

const isNear = (position) => ({ x, y }) =>
  Math.hypot(x - position.x, y - position.y) <= NOTICE_TILES * TILE_SIZE;

export const createSignNoticer = () => {
  const captioned = new Set();
  const heardAt = new Map();

  const isAudible = ({ signId }, now) => now - (heardAt.get(signId) ?? -Infinity) >= REPEAT_MS;

  return (signs, position, now) => {
    const near = signs.filter(({ caption }) => caption !== null).filter(isNear(position));
    const fresh = near.find(({ signId }) => !captioned.has(signId)) ?? null;
    if (fresh !== null) captioned.add(fresh.signId);
    const audible = near.find((sign) => cueOfSign(sign) !== null && isAudible(sign, now)) ?? null;
    if (audible !== null) heardAt.set(audible.signId, now);
    return { caption: fresh?.caption ?? null, cue: audible && cueOfSign(audible) };
  };
};
