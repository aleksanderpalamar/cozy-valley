import { TextureKey } from '../../assets.js';
import { ART_PALETTE } from '../../library/art/inks.js';
import { paintGrid, placeFrame } from '../../people/paintPeople.js';
import { createSheetTexture } from '../../people/sheetTexture.js';
import { TILE_SIZE } from '../../domain/terrain.js';
import { CENTER, GROUND } from './festiveFrame.js';
import { FESTIVE_LOOKS } from './festiveLooks.js';
import { FESTIVE_SHEET, drawFestive, isHanging } from './festiveSheet.js';

const SHADOW_COLOR = 'rgb(58 42 61 / 28%)';
const SHADOW_HEIGHT = 3;

const castShadow = (context, type, { x, y }) => {
  const { columns, flat } = FESTIVE_LOOKS[type];
  if (flat || isHanging({ type })) return;
  context.save();
  context.globalCompositeOperation = 'destination-over';
  context.fillStyle = SHADOW_COLOR;
  context.beginPath();
  context.ellipse(x + CENTER, y + GROUND - 1, (columns * TILE_SIZE) / 2, SHADOW_HEIGHT, 0, 0, 2 * Math.PI);
  context.fill();
  context.restore();
};

export const paintFestive = (textures) => {
  const texture = createSheetTexture(textures, TextureKey.FESTIVE, FESTIVE_SHEET);
  if (texture === null) return;
  const { width, height } = FESTIVE_SHEET.frame;
  drawFestive().forEach(({ type, name, grid }, index) => {
    const place = placeFrame(FESTIVE_SHEET, index);
    texture.add(name, 0, place.x, place.y, width, height);
    paintGrid(texture.context, grid, ART_PALETTE, place);
    castShadow(texture.context, type, place);
  });
  texture.refresh();
};
