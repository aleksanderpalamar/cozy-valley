import { TextureKey } from '../../assets.js';
import { TILE_SIZE } from '../../domain/terrain.js';
import { ART_PALETTE } from '../../library/art/inks.js';
import { paintGrid, placeFrame } from '../../people/paintPeople.js';
import { createSheetTexture } from '../../people/sheetTexture.js';
import { CENTER, GROUND } from './canvasSize.js';
import { LIGHTHOUSE_LOOKS } from './lighthouseLooks.js';
import { LIGHTHOUSE_SHEET, drawLighthouse } from './lighthouseSheet.js';
import { ROOM_PALETTES, drawRoomTiles } from './roomTiles.js';

const SHADOW_COLOR = 'rgb(58 42 61 / 28%)';
const SHADOW_HEIGHT = 3;
const BEAM = Object.freeze({ width: 256, height: 64 });
const BEAM_STOPS = Object.freeze([
  [0, 'rgb(255 236 178 / 0%)'],
  [0.06, 'rgb(255 236 178 / 85%)'],
  [0.5, 'rgb(255 226 160 / 38%)'],
  [1, 'rgb(255 226 160 / 0%)'],
]);

const castShadow = (context, type, { x, y }) => {
  const look = LIGHTHOUSE_LOOKS[type];
  if (look === undefined || look.flat) return;
  context.save();
  context.globalCompositeOperation = 'destination-over';
  context.fillStyle = SHADOW_COLOR;
  context.beginPath();
  context.ellipse(x + CENTER, y + GROUND - 1, (look.columns * TILE_SIZE) / 2, SHADOW_HEIGHT, 0, 0, 2 * Math.PI);
  context.fill();
  context.restore();
};

const paintProps = (textures) => {
  const texture = createSheetTexture(textures, TextureKey.LIGHTHOUSE, LIGHTHOUSE_SHEET);
  if (texture === null) return;
  const { width, height } = LIGHTHOUSE_SHEET.frame;
  drawLighthouse().forEach(({ type, name, grid }, index) => {
    const place = placeFrame(LIGHTHOUSE_SHEET, index);
    texture.add(name, 0, place.x, place.y, width, height);
    paintGrid(texture.context, grid, ART_PALETTE, place);
    castShadow(texture.context, type, place);
  });
  texture.refresh();
};

const paintRooms = (textures) => {
  const source = textures.get(TextureKey.INTERIORS).getSourceImage();
  const height = ROOM_PALETTES.length * TILE_SIZE;
  const texture = textures.createCanvas(TextureKey.LIGHTHOUSE_ROOMS, source.width, height);
  if (texture === null) return;
  const { context } = texture;
  ROOM_PALETTES.forEach((palette, row) => {
    const top = row * TILE_SIZE;
    context.drawImage(source, 0, 0, source.width, TILE_SIZE, 0, top, source.width, TILE_SIZE);
    drawRoomTiles(palette).forEach(({ x, y, color }) => {
      context.fillStyle = color;
      context.fillRect(x, top + y, 1, 1);
    });
  });
  texture.refresh();
};

const paintBeam = (textures) => {
  const texture = textures.createCanvas(TextureKey.LIGHT_BEAM, BEAM.width, BEAM.height);
  if (texture === null) return;
  const { context } = texture;
  const fade = context.createLinearGradient(0, 0, BEAM.width, 0);
  BEAM_STOPS.forEach(([stop, color]) => fade.addColorStop(stop, color));
  context.fillStyle = fade;
  [1, 0.62, 0.3].forEach((spread) => {
    const half = (BEAM.height / 2) * spread;
    context.globalAlpha = 0.45;
    context.beginPath();
    context.moveTo(0, BEAM.height / 2);
    context.lineTo(BEAM.width, BEAM.height / 2 - half);
    context.lineTo(BEAM.width, BEAM.height / 2 + half);
    context.fill();
  });
  texture.refresh();
};

export const paintLighthouse = (textures) => {
  paintProps(textures);
  paintRooms(textures);
  paintBeam(textures);
};
