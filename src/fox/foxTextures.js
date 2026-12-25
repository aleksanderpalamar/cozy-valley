import { FOX_SHEETS, FoxSheet } from './foxSheets.js';
import { measureSheet, paintSheet, placeFrame } from './paintFox.js';

const GAME_SHEETS = Object.freeze([FoxSheet.PLAYER, FoxSheet.CARE, FoxSheet.REST]);

const createTexture = (textures, sheetId) => {
  const sheet = FOX_SHEETS[sheetId];
  const { width, height } = measureSheet(sheet);
  const texture = textures.createCanvas(sheetId, width, height);
  if (texture === null) return;
  for (let index = 0; index < sheet.count; index += 1) {
    const { x, y } = placeFrame(sheet, index);
    texture.add(index, 0, x, y, sheet.frame.width, sheet.frame.height);
  }
};

const paintTextures = (textures, look) =>
  GAME_SHEETS.filter((sheetId) => textures.exists(sheetId)).forEach((sheetId) => {
    const texture = textures.get(sheetId);
    paintSheet(texture.context, sheetId, look);
    texture.refresh();
  });

export const dressFox = (textures, store) => {
  GAME_SHEETS.forEach((sheetId) => createTexture(textures, sheetId));
  paintTextures(textures, store.state.protagonist.look);
  return store.subscribe(({ protagonist }, previous) => {
    if (protagonist !== previous.protagonist) paintTextures(textures, protagonist.look);
  });
};
