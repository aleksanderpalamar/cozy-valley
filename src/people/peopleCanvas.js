import { createElement } from '../hud/elements.js';
import { HEROINE_SHEETS } from './heroineSheets.js';
import { measureSheet, paintFrame, paintGrid, paintSheet } from './paintPeople.js';
import { PERSON_FRAME } from './poses.js';
import { drawPortrait, villagerPalette } from './villagerSheets.js';

export const createCanvas = (className, { width, height }) => {
  const canvas = createElement('canvas', className);
  Object.assign(canvas, { width, height });
  return { canvas, context: canvas.getContext('2d') };
};

export const createFrameCanvas = (sheetId, className) => {
  const { canvas, context } = createCanvas(className, HEROINE_SHEETS[sheetId].frame);
  return {
    canvas,
    draw(person, index) {
      if (context !== null) paintFrame(context, sheetId, person, index);
    },
  };
};

export const createSheetCanvas = (sheetId, className) => {
  const { canvas, context } = createCanvas(className, measureSheet(HEROINE_SHEETS[sheetId]));
  return {
    canvas,
    draw(person) {
      if (context !== null) paintSheet(context, sheetId, person);
    },
  };
};

export const createVillagerPortrait = (npcId, className) => {
  const { canvas, context } = createCanvas(className, PERSON_FRAME);
  if (context !== null) paintGrid(context, drawPortrait(npcId), villagerPalette(npcId));
  return canvas;
};
