import { TILE_SIZE } from '../domain/terrain.js';
import { Depth } from '../scenes/depth.js';

const LINE = Object.freeze({ width: 1, color: 0xfff8e2, alpha: 0.16 });
const BORDER = Object.freeze({ width: 2, color: 0xfde7a0, alpha: 0.75 });
const TAKEN = Object.freeze({ width: 1, color: 0x3a2a3d, alpha: 0.45 });
const TAKEN_FILL = Object.freeze({ color: 0xcf9d62, alpha: 0.22 });
const GRID_DEPTH = Depth.AIR - 3;

const strokeWith = (graphics, { width, color, alpha }) => graphics.lineStyle(width, color, alpha);

const markTaken = (graphics) => ({ column, row }) => {
  const [x, y] = [column * TILE_SIZE, row * TILE_SIZE];
  graphics.fillRect(x, y, TILE_SIZE, TILE_SIZE);
  graphics.lineBetween(x + 2, y + TILE_SIZE - 2, x + TILE_SIZE - 2, y + 2);
};

const listTiles = ({ left, right, top, bottom }) =>
  Array.from({ length: (right - left + 1) * (bottom - top + 1) }, (_, index) => ({
    column: left + (index % (right - left + 1)),
    row: top + Math.floor(index / (right - left + 1)),
  }));

const drawLimit = (graphics, yard) => {
  strokeWith(graphics, BORDER);
  const sides = [
    { column: 0, row: -1, line: [0, 0, 1, 0] },
    { column: 0, row: 1, line: [0, 1, 1, 1] },
    { column: -1, row: 0, line: [0, 0, 0, 1] },
    { column: 1, row: 0, line: [1, 0, 1, 1] },
  ];
  const { left, right, top, bottom } = yard.area;
  const isInside = ({ column, row }) =>
    column >= left && column <= right && row >= top && row <= bottom && yard.isEditable({ column, row });
  listTiles(yard.area)
    .filter(isInside)
    .forEach(({ column, row }) =>
      sides
        .filter((side) => !isInside({ column: column + side.column, row: row + side.row }))
        .forEach(({ line: [fromX, fromY, toX, toY] }) =>
          graphics.lineBetween(
            (column + fromX) * TILE_SIZE,
            (row + fromY) * TILE_SIZE,
            (column + toX) * TILE_SIZE,
            (row + toY) * TILE_SIZE,
          ),
        ),
    );
};

export const createEditorGrid = (scene, yard) => {
  const graphics = scene.add.graphics().setDepth(GRID_DEPTH).setVisible(false);
  let drawnFrom = null;

  const draw = (map) => {
    graphics.clear();
    strokeWith(graphics, LINE);
    const editable = listTiles(yard.area).filter(yard.isEditable);
    editable.forEach(({ column, row }) =>
      graphics.strokeRect(column * TILE_SIZE, row * TILE_SIZE, TILE_SIZE, TILE_SIZE),
    );
    strokeWith(graphics, TAKEN);
    graphics.fillStyle(TAKEN_FILL.color, TAKEN_FILL.alpha);
    editable.filter((tile) => yard.isTaken(map, tile)).forEach(markTaken(graphics));
    drawLimit(graphics, yard);
  };

  return {
    show(map) {
      graphics.setVisible(true);
      if (map === drawnFrom) return;
      drawnFrom = map;
      draw(map);
    },
    hide: () => graphics.setVisible(false),
  };
};
