import { OUTLINE_INK } from '../../library/art/inks.js';
import { compose, outline } from '../../people/pixelGrid.js';
import { centerIn } from './boardFrame.js';
import { LANTERN_SHAPES, PRODUCE_SHAPES, SHELL_SHAPES } from './pieceShapes.js';
import { PLANT_SHAPES } from './plantShapes.js';
import { GameId } from '../../domain/minigames/gameIds.js';

const MARGIN = 2;
const SHAPES = Object.freeze({
  [GameId.BOUQUET]: PLANT_SHAPES,
  [GameId.MOSAIC]: SHELL_SHAPES,
  [GameId.BASKETS]: PRODUCE_SHAPES,
  [GameId.LANTERNS]: LANTERN_SHAPES,
});

const measure = (shapes) => {
  const all = Object.values(shapes);
  return {
    width: Math.max(...all.map(([row]) => row.length)) + MARGIN,
    height: Math.max(...all.map((rows) => rows.length)) + MARGIN,
  };
};

export const drawPieceIcon = (gameId, pieceId) => {
  const size = measure(SHAPES[gameId]);
  return outline(compose(size, [centerIn({ x: 0, y: 0, ...size }, SHAPES[gameId][pieceId])]), OUTLINE_INK);
};
