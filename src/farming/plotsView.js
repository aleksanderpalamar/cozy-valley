import { TextureKey } from '../assets.js';
import { SHAPE_COUNT, resolveShape } from '../domain/autotile.js';
import { CropId, isDormantIn } from '../domain/crops.js';
import { isMature, isWet, parsePlotKey, plotKey, resolveStage } from '../domain/plots.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { createEmptyLayer } from '../scenes/terrainLayers.js';

const DRY_SHEET_ROW = 3;
const WET_SHEET_ROW = 6;
const STAGES_PER_CROP = 4;
const CROP_ROWS = Object.freeze({
  [CropId.TURNIP]: 0,
  [CropId.PUMPKIN]: 1,
  [CropId.RADISH]: 2,
  [CropId.STRAWBERRY]: 3,
  [CropId.TOMATO]: 4,
  [CropId.KALE]: 5,
});
const AWAKE_TINT = 0xffffff;
const DORMANT_TINT = 0xb4c4e4;
const GROWTH_POP = Object.freeze({ scaleX: 1.15, scaleY: 0.75, duration: 110, yoyo: true });

const cropTint = ({ crop }, season) =>
  !isMature({ crop }) && isDormantIn(crop.cropId, season) ? DORMANT_TINT : AWAKE_TINT;

const cropFrame = (crop) => CROP_ROWS[crop.cropId] * STAGES_PER_CROP + resolveStage(crop);

export const createPlotsView = (scene, { map, attire }) => {
  const layer = createEmptyLayer(scene, map, attire.terrain);
  const sprites = new Map();
  let shown = new Set();

  const drawSoil = (plots) => {
    const belongs = (column, row) => plots.has(plotKey({ column, row }));
    plots.forEach((plot, key) => {
      const { column, row } = parsePlotKey(key);
      const sheetRow = isWet(plot) ? WET_SHEET_ROW : DRY_SHEET_ROW;
      layer.putTileAt(sheetRow * SHAPE_COUNT + resolveShape(belongs, column, row), column, row);
    });
  };

  const clearMissing = (plots) => {
    [...shown].filter((key) => !plots.has(key)).forEach((key) => {
      const { column, row } = parsePlotKey(key);
      layer.removeTileAt(column, row);
      removeCrop(key);
    });
    shown = new Set(plots.keys());
  };

  const createCropSprite = (key) => {
    const { column, row } = parsePlotKey(key);
    const bottom = (row + 1) * TILE_SIZE;
    const sprite = scene.add
      .image((column + 0.5) * TILE_SIZE, bottom, TextureKey.CROPS)
      .setOrigin(0.5, 1)
      .setDepth(bottom);
    sprites.set(key, sprite);
    return sprite;
  };

  const drawCrop = (crop, key) => {
    const current = sprites.get(key);
    const frame = cropFrame(crop);
    if (current?.getData('frame') === frame) return;

    const sprite = current ?? createCropSprite(key);
    sprite.setFrame(frame).setData('frame', frame);
    scene.tweens.killTweensOf(sprite);
    sprite.setScale(1);
    scene.tweens.add({ targets: sprite, ...GROWTH_POP });
  };

  const removeCrop = (key) => {
    const sprite = sprites.get(key);
    if (!sprite) return;
    scene.tweens.killTweensOf(sprite);
    sprite.destroy();
    sprites.delete(key);
  };

  return {
    render(plots, season) {
      clearMissing(plots);
      drawSoil(plots);
      plots.forEach((plot, key) => {
        if (!plot.crop) return removeCrop(key);
        drawCrop(plot.crop, key);
        return sprites.get(key).setTint(cropTint(plot, season));
      });
    },
  };
};
