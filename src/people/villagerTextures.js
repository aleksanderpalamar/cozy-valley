import { paintGrid, placeFrame } from './paintPeople.js';
import { createSheetTexture } from './sheetTexture.js';
import { VILLAGERS, VILLAGER_SHEET, drawVillager, villagerPalette } from './villagerSheets.js';

export const paintVillagers = (textures, key) => {
  const texture = createSheetTexture(textures, key, VILLAGER_SHEET);
  if (texture === null) return;
  const frames = Object.keys(VILLAGERS).flatMap((npcId) =>
    drawVillager(npcId).map((grid) => ({ grid, palette: villagerPalette(npcId) })),
  );
  frames.forEach(({ grid, palette }, index) =>
    paintGrid(texture.context, grid, palette, placeFrame(VILLAGER_SHEET, index)),
  );
  texture.refresh();
};
