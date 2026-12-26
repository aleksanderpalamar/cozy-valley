import { COVER_SIZE, drawCover } from '../library/art/covers.js';
import { ART_PALETTE } from '../library/art/inks.js';
import { SCENE_SIZE, drawScene } from '../library/art/scenes.js';
import { createCanvas } from '../people/peopleCanvas.js';
import { paintGrid } from '../people/paintPeople.js';

const createArt = (className, size, draw) => {
  const { canvas, context } = createCanvas(className, size);
  canvas.setAttribute('aria-hidden', 'true');
  if (context !== null) paintGrid(context, draw(), ART_PALETTE);
  return canvas;
};

export const createCover = (bookId) =>
  createArt('book-cover', COVER_SIZE, () => drawCover(bookId));

export const createScene = (sceneId) =>
  createArt('reader-scene', SCENE_SIZE, () => drawScene(sceneId));
