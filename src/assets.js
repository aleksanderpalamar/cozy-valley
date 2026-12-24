export const TextureKey = Object.freeze({
  TERRAIN: 'terrain',
  PROPS: 'props',
  PLAYER: 'player',
  CROPS: 'crops',
  ITEMS: 'items',
  VILLAGERS: 'villagers',
  INTERIORS: 'interiors',
});

export const EffectFrame = Object.freeze({
  SHADOW: 'shadow',
  SMOKE: 'smoke',
  TARGET: 'target',
  DIRT: 'dirt',
  DROP: 'drop',
  GLINT: 'glint',
  MARK_OFFER: 'mark-offer',
  MARK_READY: 'mark-ready',
  MARK_TALK: 'mark-talk',
  MARK_ENTER: 'mark-enter',
  MARK_LETTER: 'mark-letter',
  MARK_LOOK: 'mark-look',
  MARK_TAKE: 'mark-take',
  MARK_CHAT: 'mark-chat',
  GLOW: 'glow',
  FOAM: Object.freeze(['foam-0', 'foam-1', 'foam-2']),
  SPARKLES: Object.freeze(['sparkle-0', 'sparkle-1', 'sparkle-2', 'sparkle-3']),
});

export const ASSETS_PATH = `${import.meta.env.BASE_URL}assets`;
export const VILLAGER_FRAME = Object.freeze({ frameWidth: 28, frameHeight: 34 });
export const CROP_FRAME = Object.freeze({ frameWidth: 16, frameHeight: 24 });
export const ITEM_FRAME = Object.freeze({ frameWidth: 16, frameHeight: 16 });
export const PLAYER_FRAME = Object.freeze({ frameWidth: 28, frameHeight: 34 });
