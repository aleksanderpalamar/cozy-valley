import { EffectFrame, TextureKey } from '../assets.js';
import { Direction } from '../domain/direction.js';
import { FISH } from '../domain/fish.js';
import { FishingPhase, resolveCursor } from '../domain/fishing.js';
import { ItemId } from '../domain/items.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { Depth } from '../scenes/depth.js';

const BAR = Object.freeze({ width: 56, height: 7, lift: 36, cursor: 2 });
const COLORS = Object.freeze({
  ink: 0x3a2a3d,
  frame: 0x83543f,
  water: 0x3d80b0,
  zone: 0x8abf57,
  cursor: 0xfff8e2,
  hit: 0xf3bb5d,
  empty: 0xcf9d62,
  line: 0xfff8e2,
});
const HANDS = Object.freeze({
  [Direction.UP]: Object.freeze({ x: 7, y: -8, flip: false }),
  [Direction.DOWN]: Object.freeze({ x: 8, y: 0, flip: false }),
  [Direction.LEFT]: Object.freeze({ x: -9, y: -2, flip: true }),
  [Direction.RIGHT]: Object.freeze({ x: 9, y: -2, flip: false }),
});
const ROD_TIP = Object.freeze({ x: 5, y: -13 });
const LINE_STEPS = 36;
const CAST_ARC = 22;
const CAST_MS = 450;
const DIP_PIXELS = 3;
const FLOAT_MS = 350;
const RIPPLE_MS = 900;
const SPLASH = Object.freeze({
  frame: EffectFrame.DROP,
  lifespan: 460,
  speed: { min: 20, max: 60 },
  angle: { min: 220, max: 320 },
  gravityY: 170,
  alpha: { start: 1, end: 0 },
  emitting: false,
});

export const createFishingView = (scene, player) => {
  const addImage = (texture, frame) =>
    scene.add.image(0, 0, texture, frame).setDepth(Depth.AIR).setVisible(false);
  const ripple = addImage(TextureKey.PROPS, EffectFrame.RIPPLE).setDepth(Depth.GROUND_DECORATION);
  const ink = scene.add.graphics().setDepth(Depth.AIR);
  const rod = addImage(TextureKey.ITEMS, ITEM_CATALOG[ItemId.FISHING_ROD].icon).setOrigin(0.2, 0.9);
  const bobber = addImage(TextureKey.PROPS, EffectFrame.BOBBER);
  const alert = addImage(TextureKey.PROPS, EffectFrame.MARK_OFFER).setOrigin(0.5, 1);
  const splash = scene.add.particles(0, 0, TextureKey.PROPS, SPLASH).setDepth(Depth.AIR);
  let shownPhase = null;

  const placeRod = () => {
    const { x, y, flip } = HANDS[player.facing];
    const hand = { x: player.position.x + x, y: player.position.y - 8 + y };
    rod.setPosition(hand.x, hand.y).setFlipX(flip).setVisible(true);
    return { x: hand.x + (flip ? -ROD_TIP.x : ROD_TIP.x), y: hand.y + ROD_TIP.y };
  };

  const resolveFloat = ({ phase, remainingMs }, tip, rest) => {
    if (phase === FishingPhase.CASTING) {
      const progress = 1 - remainingMs / CAST_MS;
      return {
        x: tip.x + (rest.x - tip.x) * progress,
        y: tip.y + (rest.y - tip.y) * progress - Math.sin(progress * Math.PI) * CAST_ARC,
      };
    }
    const isPulling = phase === FishingPhase.BITE || phase === FishingPhase.REELING;
    const sway = Math.sin(scene.time.now / (isPulling ? 60 : FLOAT_MS));
    return { x: rest.x + (isPulling ? sway : 0), y: rest.y + (isPulling ? DIP_PIXELS : sway) };
  };

  const drawLine = (from, to) => {
    const middle = { x: (from.x + to.x) / 2, y: Math.max(from.y, to.y) - 1 };
    const steps = LINE_STEPS;
    ink.fillStyle(COLORS.line, 1);
    for (let step = 0; step <= steps; step += 1) {
      const t = step / steps;
      const blend = (a, b, c) => (1 - t) ** 2 * a + 2 * (1 - t) * t * b + t ** 2 * c;
      ink.fillRect(blend(from.x, middle.x, to.x), blend(from.y, middle.y, to.y), 1, 1);
    }
  };

  const drawBar = (line) => {
    const { width, height, lift } = BAR;
    const left = Math.round(player.position.x - width / 2);
    const top = Math.round(player.position.y - lift - height);
    const fill = (color, x, y, w, h) => ink.fillStyle(color, 1).fillRect(x, y, w, h);
    fill(COLORS.ink, left - 3, top - 3, width + 6, height + 11);
    fill(COLORS.frame, left - 2, top - 2, width + 4, height + 9);
    fill(COLORS.water, left, top, width, height);
    fill(COLORS.zone, left + line.zone.start * width, top, line.zone.width * width, height);
    const cursor = left + resolveCursor(line) * (width - BAR.cursor);
    fill(COLORS.ink, cursor - 1, top - 1, BAR.cursor + 2, height + 2);
    fill(COLORS.cursor, cursor, top, BAR.cursor, height);
    for (let hit = 0; hit < FISH[line.fishId].hits; hit += 1) {
      fill(hit < line.hits ? COLORS.hit : COLORS.empty, left + hit * 6, top + height + 2, 4, 3);
    }
  };

  const enterPhase = (phase, { x, y }) => {
    if (phase === shownPhase) return;
    shownPhase = phase;
    if (phase !== FishingPhase.CASTING) splash.explode(phase === FishingPhase.WAITING ? 6 : 12, x, y);
  };

  const hide = () => {
    shownPhase = null;
    ink.clear();
    [rod, bobber, alert, ripple].forEach((image) => image.setVisible(false));
  };

  return {
    hide,
    render(line, { column, row }) {
      const rest = { x: (column + 0.5) * TILE_SIZE, y: (row + 0.5) * TILE_SIZE };
      const tip = placeRod();
      const float = resolveFloat(line, tip, rest);
      const pulse = (scene.time.now % RIPPLE_MS) / RIPPLE_MS;
      enterPhase(line.phase, rest);
      ink.clear();
      drawLine(tip, float);
      bobber.setPosition(float.x, float.y).setVisible(true);
      ripple
        .setPosition(rest.x, rest.y + 3)
        .setScale(0.6 + pulse * 0.7)
        .setAlpha(1 - pulse)
        .setVisible(line.phase !== FishingPhase.CASTING);
      alert
        .setPosition(player.position.x, player.position.y - 28)
        .setVisible(line.phase === FishingPhase.BITE);
      if (line.phase === FishingPhase.REELING) drawBar(line);
    },
  };
};
