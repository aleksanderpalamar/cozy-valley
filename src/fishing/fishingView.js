import { EffectFrame, TextureKey } from '../assets.js';
import { Direction } from '../domain/direction.js';
import { FishingPhase } from '../domain/fishing.js';
import { ItemId } from '../domain/items.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { Depth } from '../scenes/depth.js';
import { createRipples } from '../water/ripples.js';
import { createCatchView } from './catchView.js';
import { createFishShadow } from './fishShadow.js';
import { nibblesPassed, placeFloat, placeShadow } from './floatMotion.js';
import { drawReelBar } from './reelBar.js';
import { rodAngle, rodTip } from './rodMotion.js';

const HANDS = Object.freeze({
  [Direction.UP]: Object.freeze({ x: 7, y: -16, isFlipped: false }),
  [Direction.DOWN]: Object.freeze({ x: 8, y: -8, isFlipped: false }),
  [Direction.LEFT]: Object.freeze({ x: -9, y: -10, isFlipped: true }),
  [Direction.RIGHT]: Object.freeze({ x: 9, y: -10, isFlipped: false }),
});
const SIGNS = Object.freeze({ bar: Object.freeze({ x: 0, y: -43 }), alert: Object.freeze({ x: 0, y: -28 }) });
const SIGNS_FACING_UP = Object.freeze({ bar: Object.freeze({ x: 55, y: -30 }), alert: Object.freeze({ x: -20, y: -18 }) });
const LINE = Object.freeze({ color: 0xfff8e2, steps: 48, slack: 9 });
const BAIT = Object.freeze({ color: 0xe57a6a, drop: 4 });
const IDLE_RING = Object.freeze({ every: 1.5, size: 9 });
const FIGHT_RING = Object.freeze({ every: 0.28, size: 13 });
const SPLASH = Object.freeze({
  frame: EffectFrame.DROP,
  lifespan: 560,
  speed: { min: 28, max: 82 },
  angle: { min: 225, max: 315 },
  gravityY: 210,
  alpha: { start: 1, end: 0 },
  emitting: false,
});
const SPLASHES = Object.freeze({
  [FishingPhase.WAITING]: Object.freeze({ drops: 12, rings: [16, 24] }),
  [FishingPhase.BITE]: Object.freeze({ drops: 16, rings: [14, 20, 28] }),
  [FishingPhase.REELING]: Object.freeze({ drops: 12, rings: [18] }),
});
const LAST_SPLASH = Object.freeze({ drops: 24, rings: [18, 26, 34] });
const TAUT = Object.freeze([FishingPhase.BITE, FishingPhase.REELING]);

const centerOf = ({ column, row }) => ({ x: (column + 0.5) * TILE_SIZE, y: (row + 0.5) * TILE_SIZE });

export const createFishingView = (scene, { player, visualEffects }) => {
  const addImage = (texture, frame) => scene.add.image(0, 0, texture, frame).setDepth(Depth.AIR).setVisible(false);
  const ripples = createRipples(scene, Depth.WATER_EFFECTS);
  const shadow = createFishShadow(scene, Depth.WATER_EFFECTS);
  const ink = scene.add.graphics().setDepth(Depth.AIR);
  const rod = addImage(TextureKey.ITEMS, ITEM_CATALOG[ItemId.FISHING_ROD].icon).setOrigin(0.2, 0.9);
  const bobber = addImage(TextureKey.PROPS, EffectFrame.BOBBER);
  const alert = addImage(TextureKey.PROPS, EffectFrame.MARK_OFFER).setOrigin(0.5, 1);
  const drops = scene.add.particles(0, 0, TextureKey.PROPS, SPLASH).setDepth(Depth.AIR);
  const catches = createCatchView(scene, { player, visualEffects });
  let last = null;
  let water = null;
  let untilRing = 0;

  const splash = ({ drops: count, rings }, { x, y }) => {
    drops.explode(count, x, y);
    rings.forEach((size, index) => ripples.add({ x, y: y + 2, size, delay: index * 0.14 }));
  };

  const placeRod = (angle) => {
    const { x, y, isFlipped } = HANDS[player.facing];
    const hand = { x: player.position.x + x, y: player.position.y + y };
    rod.setPosition(hand.x, hand.y).setFlipX(isFlipped).setOrigin(isFlipped ? 0.8 : 0.2, 0.9);
    rod.setAngle(isFlipped ? -angle : angle).setVisible(true);
    return rodTip(hand, angle, isFlipped);
  };

  const drawLine = (from, to, slack) => {
    const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 + slack };
    ink.fillStyle(LINE.color, 0.9);
    for (let step = 0; step <= LINE.steps; step += 1) {
      const t = step / LINE.steps;
      const blend = (a, b, c) => Math.round((1 - t) ** 2 * a + 2 * (1 - t) * t * b + t ** 2 * c);
      ink.fillRect(blend(from.x, middle.x, to.x), blend(from.y, middle.y, to.y), 1, 1);
    }
  };

  const showSigns = (line) => {
    const { x, y } = player.position;
    const signs = player.facing === Direction.UP ? SIGNS_FACING_UP : SIGNS;
    alert.setPosition(x + signs.alert.x, y + signs.alert.y).setVisible(line.phase === FishingPhase.BITE);
    if (line.phase === FishingPhase.REELING) drawReelBar(ink, line, { x: x + signs.bar.x, y: y + signs.bar.y });
  };

  const drawBait = ({ x, y }) => ink.fillStyle(BAIT.color, 1).fillRect(Math.round(x), Math.round(y) + BAIT.drop, 2, 2);

  const react = (line, float) => {
    if (line.phase !== last?.phase && SPLASHES[line.phase]) splash(SPLASHES[line.phase], float);
    if (line.hits > last?.hits) splash(SPLASHES[FishingPhase.REELING], float);
    if (last !== null && nibblesPassed(line) > nibblesPassed(last)) ripples.add({ ...float, size: 10, seconds: 0.7 });
    last = line;
  };

  const ringAround = ({ phase }, float, seconds) => {
    if (phase === FishingPhase.CASTING || visualEffects.isReduced) return;
    untilRing -= seconds;
    if (untilRing > 0) return;
    const { every, size } = TAUT.includes(phase) ? FIGHT_RING : IDLE_RING;
    untilRing = every;
    ripples.add({ ...float, size });
  };

  const putAway = () => {
    last = null;
    untilRing = 0;
    ink.clear();
    [rod, bobber, alert].forEach((image) => image.setVisible(false));
  };

  return {
    hide() {
      putAway();
      shadow.hide();
    },
    startCast: catches.clear,
    showEscape() {
      putAway();
      shadow.escape();
      if (water !== null) splash(SPLASHES[FishingPhase.REELING], water);
    },
    showCatch(itemId) {
      splash(LAST_SPLASH, water);
      catches.show(itemId, water);
    },
    update(seconds) {
      ripples.update(seconds);
      shadow.update(seconds);
      catches.update(seconds);
    },
    render(line, { near, far }, seconds) {
      const time = visualEffects.isReduced ? 0 : scene.time.now;
      const tip = placeRod(rodAngle(line, time));
      const float = placeFloat(line, { tip, rest: centerOf(far), near: centerOf(near) }, time);
      water = float;
      react(line, float);
      ringAround(line, float, seconds);
      shadow.show(placeShadow(line, float), line.fishId);
      ink.clear();
      drawLine(tip, float, TAUT.includes(line.phase) ? 0 : LINE.slack);
      if (line.phase === FishingPhase.CASTING) drawBait(float);
      bobber.setPosition(Math.round(float.x), Math.round(float.y)).setAlpha(TAUT.includes(line.phase) ? 0.7 : 1).setVisible(true);
      showSigns(line);
    },
  };
};
