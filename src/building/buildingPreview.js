import { EffectFrame, TextureKey } from '../assets.js';
import { STRUCTURES, StructureKind, coveredTiles, doorstepTiles } from '../domain/structures.js';
import { isStonework } from '../mining/art/stoneSheet.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { Depth } from '../scenes/depth.js';

const VALID_TINT = 0xc8f5b0;
const INVALID_TINT = 0xe9705f;
const DOORSTEP_TINT = 0xfde7a0;
const GHOST_ALPHA = 0.72;
const TILE_ALPHA = 0.85;
const GHOST_FRAMES = Object.freeze({ [StructureKind.FENCE]: 'fence-0' });

const sheetOf = (kind) =>
  isStonework({ type: STRUCTURES[kind].prop }) ? TextureKey.STONEWORK : TextureKey.PROPS;

const frameOf = (kind) => GHOST_FRAMES[kind] ?? `${STRUCTURES[kind].prop}-0`;

export const createBuildingPreview = (scene) => {
  const ghost = scene.add
    .image(0, 0, TextureKey.PROPS, EffectFrame.TARGET)
    .setOrigin(0.5, 1)
    .setAlpha(GHOST_ALPHA)
    .setDepth(Depth.AIR - 1)
    .setVisible(false);
  let marks = [];

  const mark = (tint) => ({ column, row }) =>
    scene.add
      .image((column + 0.5) * TILE_SIZE, (row + 0.5) * TILE_SIZE, TextureKey.PROPS, EffectFrame.TARGET)
      .setTint(tint)
      .setAlpha(TILE_ALPHA)
      .setDepth(Depth.AIR);

  return {
    render(preview) {
      marks.forEach((image) => image.destroy());
      marks = [];
      ghost.setVisible(preview !== null);
      if (preview === null) return;
      const { ok, kind, column, row } = preview;
      const tint = ok ? VALID_TINT : INVALID_TINT;
      ghost
        .setTexture(sheetOf(kind), frameOf(kind))
        .setPosition((column + STRUCTURES[kind].width / 2) * TILE_SIZE, (row + 1) * TILE_SIZE)
        .setTint(tint);
      marks = [
        ...coveredTiles(preview).map(mark(tint)),
        ...doorstepTiles(preview).map(mark(ok ? DOORSTEP_TINT : INVALID_TINT)),
      ];
    },
  };
};
