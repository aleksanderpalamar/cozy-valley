import { HEROINE_SHEETS, composeSheet } from './heroineSheets.js';
import { toPixels } from './pixelGrid.js';
import { resolvePalette } from './wardrobe.js';

export const placeFrame = ({ frame, columns }, index) => ({
  x: (index % columns) * frame.width,
  y: Math.floor(index / columns) * frame.height,
});

export const measureSheet = ({ frame, columns, count }) => ({
  width: columns * frame.width,
  height: (count / columns) * frame.height,
});

export const paintGrid = (context, grid, palette, { x, y } = { x: 0, y: 0 }) =>
  context.putImageData(
    new ImageData(toPixels(grid, palette), grid.width, grid.height),
    x,
    y,
  );

export const paintFrame = (context, sheetId, person, index) =>
  paintGrid(context, composeSheet(sheetId, person)[index], resolvePalette(person.look));

export const paintSheet = (context, sheetId, person) => {
  const palette = resolvePalette(person.look);
  composeSheet(sheetId, person).forEach((grid, index) =>
    paintGrid(context, grid, palette, placeFrame(HEROINE_SHEETS[sheetId], index)),
  );
};
