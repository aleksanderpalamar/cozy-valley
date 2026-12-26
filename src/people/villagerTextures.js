import { paintGrid, placeFrame } from './paintPeople.js';
import { createSheetTexture } from './sheetTexture.js';
import { VILLAGERS, VILLAGER_SHEET, drawVillager, villagerPalette } from './villagerSheets.js';

export const paintFigures = (textures, key, sheet, frames) => {
  const texture = createSheetTexture(textures, key, sheet);
  if (texture === null) return;
  frames.forEach(({ grid, palette }, index) =>
    paintGrid(texture.context, grid, palette, placeFrame(sheet, index)),
  );
  texture.refresh();
};

export const paintVillagers = (textures, key) =>
  paintFigures(
    textures,
    key,
    VILLAGER_SHEET,
    Object.keys(VILLAGERS).flatMap((npcId) =>
      drawVillager(npcId).map((grid) => ({ grid, palette: villagerPalette(npcId) })),
    ),
  );
