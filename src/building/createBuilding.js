import { EffectFrame, TextureKey } from '../assets.js';
import { STRUCTURES } from '../domain/structures.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { FAILURE_MESSAGES } from '../failureMessages.js';
import { Depth } from '../scenes/depth.js';
import { notifyWear } from '../tools/notifyWear.js';
import { createBuildingPreview } from './buildingPreview.js';
import { createBuildingSession } from './buildingSession.js';
import { STRUCTURE_CATALOG } from './structureCatalog.js';

const MESSAGE_DURATION_MS = 2600;
const CANCEL_HINT = '(Esc desiste)';
const DUST_PER_TILE = 6;
const DUST = Object.freeze({
  frame: EffectFrame.SMOKE,
  lifespan: 600,
  speed: { min: 8, max: 30 },
  scale: { start: 0.9, end: 0.2 },
  alpha: { start: 0.9, end: 0 },
  emitting: false,
});

export const createBuilding = (scene, { map, store, player, announcer }) => {
  const view = createBuildingPreview(scene);
  const dust = scene.add.particles(0, 0, TextureKey.PROPS, DUST).setDepth(Depth.AIR);
  const announce = (text) => announcer.announce(text, MESSAGE_DURATION_MS);
  const raiseDust = ({ kind, column, row }) => {
    const { width } = STRUCTURES[kind];
    const y = (row + 0.8) * TILE_SIZE;
    for (let tile = 0; tile < width; tile += 1) {
      dust.explode(DUST_PER_TILE, (column + tile + 0.5) * TILE_SIZE, y);
    }
  };
  const session = createBuildingSession({
    map,
    store,
    player,
    presenter: {
      renderPreview: view.render,
      showFailure: (reason) => announce(FAILURE_MESSAGES[reason]),
      showBuilt(building, wear) {
        raiseDust(building);
        announce(`${STRUCTURE_CATALOG[building.kind].name} no lugar!`);
        notifyWear(announcer, wear);
      },
    },
  });

  return {
    ...session,
    hint: CANCEL_HINT,
    get preview() {
      return session.preview;
    },
    get prompt() {
      const { preview } = session;
      if (!preview) return null;
      return preview.ok ? 'Construir aqui' : FAILURE_MESSAGES[preview.reason];
    },
  };
};
