import { HEROINE_SHEETS, HeroineSheet } from './heroineSheets.js';
import { paintSheet } from './paintPeople.js';
import { createSheetTexture } from './sheetTexture.js';

const GAME_SHEETS = Object.freeze([
  HeroineSheet.PLAYER,
  HeroineSheet.CARE,
  HeroineSheet.WORK,
  HeroineSheet.REST,
]);

const paintTextures = (textures, protagonist) =>
  GAME_SHEETS.filter((sheetId) => textures.exists(sheetId)).forEach((sheetId) => {
    const texture = textures.get(sheetId);
    paintSheet(texture.context, sheetId, protagonist);
    texture.refresh();
  });

export const dressHeroine = (textures, store) => {
  GAME_SHEETS.forEach((sheetId) =>
    createSheetTexture(textures, sheetId, HEROINE_SHEETS[sheetId]),
  );
  paintTextures(textures, store.state.protagonist);
  return store.subscribe(({ protagonist }, previous) => {
    if (protagonist !== previous.protagonist) paintTextures(textures, protagonist);
  });
};
