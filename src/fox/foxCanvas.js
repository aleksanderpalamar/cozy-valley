import { createElement } from '../hud/elements.js';
import { FOX_SHEETS } from './foxSheets.js';
import { measureSheet, paintFrame, paintSheet } from './paintFox.js';

const createCanvas = (className, { width, height }) => {
  const canvas = createElement('canvas', className);
  Object.assign(canvas, { width, height });
  return { canvas, context: canvas.getContext('2d') };
};

export const createFrameCanvas = (sheetId, className) => {
  const { canvas, context } = createCanvas(className, FOX_SHEETS[sheetId].frame);
  return {
    canvas,
    draw(look, index) {
      if (context !== null) paintFrame(context, sheetId, look, index);
    },
  };
};

export const createSheetCanvas = (sheetId, className) => {
  const { canvas, context } = createCanvas(className, measureSheet(FOX_SHEETS[sheetId]));
  return {
    canvas,
    draw(look) {
      if (context !== null) paintSheet(context, sheetId, look);
    },
  };
};
