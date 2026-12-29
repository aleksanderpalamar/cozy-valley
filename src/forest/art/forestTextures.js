import { SEASON_ATTIRE } from '../../assets.js';
import { Prop } from '../../domain/props.js';
import { paintGrid, placeFrame } from '../../people/paintPeople.js';
import { createSheetTexture } from '../../people/sheetTexture.js';
import { eachIn } from './sketch.js';
import { forestInks } from './forestInks.js';
import { FOREST_SHEET, drawForest } from './forestSheet.js';

const SHADE = 'rgba(30, 48, 62, 0.34)';
const FLOOR = 96;
const SHADOWS = Object.freeze({
  [Prop.ARAUCARIA]: 15,
  [Prop.CANOPY_TREE]: 16,
  [Prop.IMBUIA]: 20,
  [Prop.GREAT_IMBUIA]: 34,
  [Prop.TREE_FERN]: 12,
  [Prop.YERBA_MATE]: 8,
  [Prop.REST_STONE]: 9,
  [Prop.RING_STONE]: 10,
  [Prop.LEANING_STONE]: 11,
  [Prop.GRINDING_STONE]: 11,
  [Prop.CAIRN]: 10,
  [Prop.LOG_SEAT]: 17,
});

const paintShadow = (context, type, place) => {
  const reach = SHADOWS[type];
  if (reach === undefined) return;
  context.globalCompositeOperation = 'destination-over';
  context.fillStyle = SHADE;
  eachIn({ x: FOREST_SHEET.frame.width / 2, y: FLOOR, rx: reach, ry: Math.min(3, reach / 4) }, (column, row) =>
    context.fillRect(place.x + column, place.y + row, 1, 1),
  );
  context.globalCompositeOperation = 'source-over';
};

const paintSeason = (textures, key, season, drawings) => {
  const texture = createSheetTexture(textures, key, FOREST_SHEET);
  if (texture === null) return;
  const { width, height } = FOREST_SHEET.frame;
  drawings.forEach(({ type, name, grid }, index) => {
    const place = placeFrame(FOREST_SHEET, index);
    texture.add(name, 0, place.x, place.y, width, height);
    paintGrid(texture.context, grid, forestInks(type, season), place);
    paintShadow(texture.context, type, place);
  });
  texture.refresh();
};

export const paintForest = (textures) => {
  const drawings = drawForest();
  Object.entries(SEASON_ATTIRE).forEach(([season, { forest }]) =>
    paintSeason(textures, forest, season, drawings),
  );
};
