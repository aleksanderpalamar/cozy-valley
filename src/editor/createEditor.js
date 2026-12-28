import Phaser from 'phaser';
import { EffectFrame, TextureKey } from '../assets.js';
import { PROPERTY_ID } from '../domain/property.js';
import { RegionId } from '../domain/regionIds.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { createExpansionPlan } from '../home/expansionPlan.js';
import { createFacadePicture, createPlanPicture } from '../home/homePictures.js';
import { describeFailure } from '../library/lessonGuide.js';
import { Depth } from '../scenes/depth.js';
import { notifyWear } from '../tools/notifyWear.js';
import { createCursorPace } from './cursorPace.js';
import { describeEditor } from './describeEditor.js';
import { bindEditorPointer } from './editorPointer.js';
import { createEditorCamera } from './editorCamera.js';
import { createEditorSession } from './editorSession.js';
import { createEditorView } from './editorView.js';
import { EditorAction, EditorMode } from './editRequests.js';
import { createFurnitureRoom } from './furnitureRoom.js';
import { createPieceLook, lookOfStructure } from './itemLooks.js';
import { createStructureYard } from './structureYard.js';

const MESSAGE_DURATION_MS = 3000;
const DUST_PER_TILE = 6;
const DUST = Object.freeze({
  frame: EffectFrame.SMOKE,
  lifespan: 600,
  speed: { min: 8, max: 30 },
  scale: { start: 0.9, end: 0.2 },
  alpha: { start: 0.9, end: 0 },
  emitting: false,
});

const PANEL_ROWS = 4;

const chooseFocus = ({ mode, cursor, plan }, canShowAnnex) => {
  if (!canShowAnnex || mode !== EditorMode.EXPAND || plan.residence === null) return cursor;
  const { column, row } = plan.residence.annex;
  return { column: column + 1, row: row + PANEL_ROWS };
};

const adaptTo = (context) =>
  context.regionId === RegionId.HOME
    ? { yard: createFurnitureRoom(context), lookOf: createPieceLook(context.store) }
    : { yard: createStructureYard(context), lookOf: lookOfStructure };

export const createEditor = (scene, context) => {
  const { regionId, store, player, announcer, hud, attire, openCatalog, onExpand } = context;
  const { yard, lookOf } = adaptTo(context);
  const canShowAnnex = regionId === PROPERTY_ID;
  const view = createEditorView(scene, { ...context, yard, lookOf, canShowAnnex });
  const camera = createEditorCamera(scene, player);
  const pace = createCursorPace();
  const dust = scene.add.particles(0, 0, TextureKey.PROPS, DUST).setDepth(Depth.AIR);
  const announce = (text) => announcer.announce(text, MESSAGE_DURATION_MS);

  const drawExpansion = () => {
    const { home } = store.state;
    const levels = [home.level, home.level + 1];
    return [
      ...levels.map((level) => createFacadePicture(scene.textures, attire, home, level)),
      ...levels.map((level) => createPlanPicture(home, level)),
    ];
  };

  const raiseDust = (tiles) =>
    tiles.forEach(({ column, row }) =>
      dust.explode(DUST_PER_TILE, (column + 0.5) * TILE_SIZE, (row + 0.8) * TILE_SIZE),
    );

  const render = (content) => {
    view.render(content);
    hud.editor.render(describeEditor(content, { yard, state: store.state, drawExpansion }));
    if (content === null) camera.release();
    else camera.look(chooseFocus(content, canShowAnnex));
  };

  const session = createEditorSession({
    store,
    yard,
    player,
    expansion: createExpansionPlan({ store, regionId, player }),
    presenter: {
      render,
      showFailure: (problem) => announce(describeFailure(store.state, problem)),
      showPlaced(item, wear) {
        raiseDust(yard.tilesOf(item));
        announce(`${yard.nameOf(item)} no lugar!`);
        notifyWear(announcer, wear);
      },
      showStowed: (item) => announce(`Você guardou na mochila: ${yard.nameOf(item)}.`),
      showExpanded({ residence, wear }) {
        announce(`Obra pronta: ${residence.name}!`);
        notifyWear(announcer, wear ?? null);
        onExpand(residence);
      },
    },
  });

  const add = () => {
    session.close();
    openCatalog();
  };

  const ACTIONS = Object.freeze({
    [EditorAction.CONFIRM]: session.confirm,
    [EditorAction.TURN]: session.turn,
    [EditorAction.STOW]: session.stow,
    [EditorAction.CANCEL]: session.cancel,
    [EditorAction.EXPAND]: session.openExpansion,
    [EditorAction.ADD]: add,
  });
  const perform = (action) => {
    if (session.isOpen()) ACTIONS[action]();
  };

  hud.editor.onAction(perform);
  bindEditorPointer(scene, session);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, session.close);

  return {
    isOpen: session.isOpen,
    open(request) {
      announcer.clear();
      session.open(request);
    },
    perform,
    update(intent, elapsedMs) {
      if (!session.isOpen()) return;
      view.refreshGrid();
      const step = pace.advance(intent, elapsedMs);
      if (step !== null) session.move(step);
    },
  };
};
