import { TextureKey } from '../../assets.js';
import { listWorn } from '../../domain/sea/gear.js';
import { paintGrid, placeFrame } from '../../people/paintPeople.js';
import { createSheetTexture } from '../../people/sheetTexture.js';
import { resolvePalette } from '../../people/wardrobe.js';
import { GEAR_INKS } from './gearParts.js';
import { wetPalette } from './swimmer/wetInks.js';
import { SWIMMER_SHEET, drawSwimmer } from './swimmerSheet.js';

const paintSwimmer = (texture, protagonist, gear) => {
  const palette = wetPalette({ ...resolvePalette(protagonist.look), ...GEAR_INKS });
  drawSwimmer(protagonist, gear).forEach((grid, index) =>
    paintGrid(texture.context, grid, palette, placeFrame(SWIMMER_SHEET, index)),
  );
  texture.refresh();
};

export const dressSwimmer = (textures, store) => {
  const texture = createSheetTexture(textures, TextureKey.SWIMMER, SWIMMER_SHEET);
  if (texture === null) return () => {};
  let shown = '';

  const dress = (state) => {
    const gear = listWorn(state);
    const wanted = gear.join();
    if (wanted === shown) return;
    shown = wanted;
    paintSwimmer(texture, state.protagonist, gear);
  };

  paintSwimmer(texture, store.state.protagonist, []);
  dress(store.state);
  return store.subscribe((state, previous) => {
    if (state.protagonist !== previous.protagonist) shown = null;
    if (shown === null || state.inventory !== previous.inventory) dress(state);
  });
};
