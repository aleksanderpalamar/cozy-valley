import { EffectFrame, TextureKey } from '../assets.js';
import { isGathered, isInspected } from '../domain/exploration.js';
import { InteractionKind } from '../domain/interaction.js';
import { Depth } from '../scenes/depth.js';
import { createLastRead } from '../world/lastRead.js';
import { SPARKLE_ANIMATION, registerSparkle } from '../scenes/sparkle.js';

const MARK_GAP = 4;
const MARK_BOB_PIXELS = 2;
const MARK_BOB_MS = 300;
const HINT_DEPTH = Depth.AIR - 1;
const BURST_COUNT = 8;
const BURST = Object.freeze({
  frame: EffectFrame.GLINT,
  lifespan: 500,
  speed: { min: 12, max: 38 },
  scale: { start: 1.2, end: 0.3 },
  emitting: false,
});
const MARK_FRAMES = Object.freeze({
  [InteractionKind.INSPECT]: EffectFrame.MARK_LOOK,
  [InteractionKind.GATHER]: EffectFrame.MARK_TAKE,
});

export const createDiscoveriesView = (scene, { listPoints, spots, props, store }) => {
  registerSparkle(scene.anims);
  const mark = scene.add
    .image(0, 0, TextureKey.PROPS, EffectFrame.MARK_LOOK)
    .setOrigin(0.5, 1)
    .setDepth(Depth.AIR)
    .setVisible(false);
  const burst = scene.add.particles(0, 0, TextureKey.PROPS, BURST).setDepth(Depth.AIR);
  const hints = new Map(
    listPoints().map(({ pointId }) => [
      pointId,
      scene.add
        .sprite(0, 0, TextureKey.PROPS, EffectFrame.SPARKLES.at(-1))
        .setDepth(HINT_DEPTH)
        .play(SPARKLE_ANIMATION),
    ]),
  );
  const placeHints = createLastRead((points) =>
    points.forEach((point) => {
      const { x, y } = props.find(point).getCenter();
      hints.get(point.pointId).setPosition(x, y);
    }),
  );

  const renderMark = (interaction) => {
    const frame = MARK_FRAMES[interaction?.kind];
    mark.setVisible(Boolean(frame));
    if (!frame) return;
    const { x, y } = props.find(interaction).getTopCenter();
    const bob = Math.round(Math.sin(scene.time.now / MARK_BOB_MS) * MARK_BOB_PIXELS);
    mark.setFrame(frame).setPosition(Math.round(x), Math.round(y) - MARK_GAP + bob);
  };

  return {
    render(interaction) {
      placeHints(listPoints());
      renderMark(interaction);
      hints.forEach((hint, pointId) => hint.setVisible(!isInspected(store.state, pointId)));
      spots.forEach((spot) => props.findOf(spot.prop, spot)?.setVisible(!isGathered(store.state, spot.spotId)));
    },
    celebrate: ({ x, y }) => burst.explode(BURST_COUNT, x, y),
  };
};
