import { EffectFrame, TextureKey } from '../assets.js';
import { annexTiles } from '../domain/home/residences.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { Depth } from '../scenes/depth.js';
import { createEditorGrid } from './editorGrid.js';
import { EditorMode } from './editRequests.js';

const VALID_TINT = 0xc8f5b0;
const INVALID_TINT = 0xe9705f;
const DOORSTEP_TINT = 0xfde7a0;
const CURSOR_TINT = 0xffffff;
const GHOST_ALPHA = 0.72;
const LIFTED_ALPHA = 0.35;
const TILE_ALPHA = 0.85;

export const createEditorView = (scene, { yard, landscape, props, attire, lookOf, canShowAnnex }) => {
  const grid = createEditorGrid(scene, yard);
  const ghost = scene.add
    .image(0, 0, TextureKey.PROPS, EffectFrame.TARGET)
    .setOrigin(0.5, 1)
    .setAlpha(GHOST_ALPHA)
    .setDepth(Depth.AIR - 1)
    .setVisible(false);
  let marks = [];
  let lifted = null;

  const mark = (tint) => ({ column, row }) =>
    marks.push(
      scene.add
        .image((column + 0.5) * TILE_SIZE, (row + 0.5) * TILE_SIZE, TextureKey.PROPS, EffectFrame.TARGET)
        .setTint(tint)
        .setAlpha(TILE_ALPHA)
        .setDepth(Depth.AIR),
    );

  const clear = () => {
    marks.forEach((image) => image.destroy());
    marks = [];
    ghost.setVisible(false);
    if (lifted?.active) lifted.setAlpha(1);
    lifted = null;
  };

  const dimOriginal = ({ id }) => {
    const original = id === null ? null : yard.findItem(id);
    if (original === null) return;
    lifted = props.find(yard.isIndoors ? { furnitureId: id } : original);
    lifted?.setAlpha(LIFTED_ALPHA);
  };

  const showGhost = (look, tint) =>
    ghost.setTexture(look.textureKey, look.frame).setPosition(look.x, look.y).setTint(tint).setVisible(true);

  const showCarried = ({ item, check }) => {
    const tint = check.ok ? VALID_TINT : INVALID_TINT;
    dimOriginal(item);
    showGhost(lookOf(item, attire), tint);
    yard.tilesOf(item).forEach(mark(tint));
    yard.doorstepsOf(item).forEach(mark(check.ok ? DOORSTEP_TINT : INVALID_TINT));
  };

  const showFound = ({ cursor, found }) =>
    (found === null ? [cursor] : yard.tilesOf(found)).forEach(mark(found === null ? CURSOR_TINT : DOORSTEP_TINT));

  const showAnnex = ({ plan: { residence, obstacles = [] } }) => {
    if (!canShowAnnex || residence === null) return;
    const { prop, column, row, width } = residence.annex;
    const x = (column + width / 2) * TILE_SIZE;
    showGhost({ textureKey: attire.annexes, frame: `${prop}-0`, x, y: (row + 1) * TILE_SIZE }, VALID_TINT);
    annexTiles(residence.annex).forEach(mark(VALID_TINT));
    obstacles.forEach(mark(INVALID_TINT));
  };

  return {
    refreshGrid: () => grid.show(landscape.current),
    render(view) {
      clear();
      if (view === null) {
        grid.hide();
        return;
      }
      grid.show(landscape.current);
      switch (view.mode) {
        case EditorMode.CARRY:
          return showCarried(view);
        case EditorMode.EXPAND:
          return showAnnex(view);
        default:
          return showFound(view);
      }
    },
  };
};
