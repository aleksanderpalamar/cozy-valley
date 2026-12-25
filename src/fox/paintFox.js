import { FOX_SHEETS, composeSheet } from './foxSheets.js';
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

const paintGrid = (context, grid, palette, { x, y }) =>
  context.putImageData(
    new ImageData(toPixels(grid, palette), grid.width, grid.height),
    x,
    y,
  );

export const paintFrame = (context, sheetId, look, index) =>
  paintGrid(context, composeSheet(sheetId, look)[index], resolvePalette(look), { x: 0, y: 0 });

export const paintSheet = (context, sheetId, look) => {
  const palette = resolvePalette(look);
  composeSheet(sheetId, look).forEach((grid, index) =>
    paintGrid(context, grid, palette, placeFrame(FOX_SHEETS[sheetId], index)),
  );
};
