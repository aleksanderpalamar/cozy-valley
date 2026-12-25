import { EffectFrame, TextureKey } from '../assets.js';
import { SpeciesId } from '../domain/livestock.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { Depth } from '../scenes/depth.js';

const FRAMES_PER_SPECIES = 4;
const SPECIES_ROWS = Object.freeze({ [SpeciesId.HEN]: 0 });
const SEQUENCES = Object.freeze({
  walk: Object.freeze({ frames: [1, 0, 2, 0], frameRate: 7, repeat: -1 }),
  peck: Object.freeze({ frames: [0, 3, 0, 3, 3, 0], frameRate: 4, repeat: 0 }),
});
const STEP_MS = 60;
const MIN_REST_MS = 900;
const EXTRA_REST_MS = 2600;
const HEART_MS = 1100;
const HEART_HEIGHT = 20;

const pick = (values) => values[Math.floor(Math.random() * values.length)];

const listFloor = ({ solid, props }) =>
  solid.flatMap((cells, row) =>
    cells.flatMap((isSolid, column) =>
      isSolid || props.some((prop) => prop.row === row && prop.column === column)
        ? []
        : [{ column, row }],
    ),
  );

const registerAnimation = (animations, speciesId, name) => {
  const key = `${speciesId}-${name}`;
  if (animations.exists(key)) return key;
  const first = SPECIES_ROWS[speciesId] * FRAMES_PER_SPECIES;
  const { frames, ...timing } = SEQUENCES[name];
  animations.create({
    key,
    frames: animations.generateFrameNumbers(TextureKey.ANIMALS, {
      frames: frames.map((frame) => first + frame),
    }),
    ...timing,
  });
  return key;
};

export const createAnimalsView = (scene, map, { isSleepy }) => {
  const floor = listFloor(map);
  const figures = new Map();

  const rest = (figure) => {
    figure.sprite.play(registerAnimation(scene.anims, figure.speciesId, 'peck'));
    figure.timer = scene.time.delayedCall(MIN_REST_MS + Math.random() * EXTRA_REST_MS, () =>
      wander(figure),
    );
  };

  const settleDown = (figure) => {
    figure.sprite.setFrame(SPECIES_ROWS[figure.speciesId] * FRAMES_PER_SPECIES);
    figure.timer = scene.time.delayedCall(MIN_REST_MS, () => wander(figure));
  };

  const wander = (figure) => {
    if (isSleepy()) {
      settleDown(figure);
      return;
    }
    const { sprite, speciesId } = figure;
    const { column, row } = pick(floor);
    const target = { x: (column + 0.5) * TILE_SIZE, y: (row + 0.9) * TILE_SIZE };
    const steps = Math.abs(target.x - sprite.x) + Math.abs(target.y - sprite.y);
    const legs = [
      { x: target.x, duration: Math.abs(target.x - sprite.x) * STEP_MS },
      { y: target.y, duration: Math.abs(target.y - sprite.y) * STEP_MS },
    ].filter(({ duration }) => duration > 0);
    if (steps === 0) {
      rest(figure);
      return;
    }
    if (target.x !== sprite.x) sprite.setFlipX(target.x < sprite.x);
    sprite.play(registerAnimation(scene.anims, speciesId, 'walk'));
    scene.tweens.chain({ targets: sprite, tweens: legs, onComplete: () => rest(figure) });
  };

  const addFigure = ({ animalId, speciesId }) => {
    const { column, row } = pick(floor);
    const x = (column + 0.5) * TILE_SIZE;
    const y = (row + 0.9) * TILE_SIZE;
    const first = SPECIES_ROWS[speciesId] * FRAMES_PER_SPECIES;
    const shadow = scene.add
      .image(x, y, TextureKey.PROPS, EffectFrame.SHADOW)
      .setAlpha(0.7)
      .setDepth(Depth.GROUND_DECORATION);
    const sprite = scene.add.sprite(x, y, TextureKey.ANIMALS, first).setOrigin(0.5, 1);
    const figure = { speciesId, sprite, shadow, timer: null };
    figures.set(animalId, figure);
    rest(figure);
  };

  return {
    render(animals) {
      animals.filter(({ animalId }) => !figures.has(animalId)).forEach(addFigure);
      figures.forEach(({ sprite, shadow }) => {
        sprite.setDepth(sprite.y);
        shadow.setPosition(sprite.x, sprite.y - 1);
      });
    },
    positionOf: (animalId) => {
      const { x, y } = figures.get(animalId).sprite;
      return { x, y: y - TILE_SIZE / 4 };
    },
    cuddle(animalId) {
      const { sprite } = figures.get(animalId);
      const heart = scene.add
        .image(sprite.x, sprite.y - HEART_HEIGHT, TextureKey.PROPS, EffectFrame.MARK_CHAT)
        .setOrigin(0.5, 1)
        .setDepth(Depth.AIR);
      scene.tweens.add({
        targets: heart,
        y: heart.y - 8,
        alpha: { value: 0, delay: HEART_MS / 2 },
        duration: HEART_MS,
        onComplete: () => heart.destroy(),
      });
    },
  };
};
