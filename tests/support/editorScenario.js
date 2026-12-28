import { createEditorSession } from '../../src/editor/editorSession.js';
import { createFurnitureRoom } from '../../src/editor/furnitureRoom.js';
import { createStructureYard } from '../../src/editor/structureYard.js';
import { createGameStore } from '../../src/gameStore.js';
import { createExpansionPlan } from '../../src/home/expansionPlan.js';
import { createStockedStore, farmMap } from './homesteadScenario.js';

const setUp = (store, createYard, player, regionId) => {
  const seen = { views: [], failures: [], placed: [], stowed: [], expanded: [] };
  const session = createEditorSession({
    store,
    player,
    yard: createYard({ store, map: farmMap, player }),
    expansion: createExpansionPlan({ store, regionId, player }),
    presenter: {
      render: (view) => seen.views.push(view),
      showFailure: ({ reason }) => seen.failures.push(reason),
      showPlaced: (item, wear) => seen.placed.push({ item, wear }),
      showStowed: (item) => seen.stowed.push(item),
      showExpanded: (result) => seen.expanded.push(result),
    },
  });
  return { store, session, seen, view: () => seen.views.at(-1) };
};

export const editFarmOf = (store, player = { tiles: [{ column: 24, row: 28 }] }) =>
  setUp(store, createStructureYard, player, 'farm');

export const editFarm = (stacks, changes) => editFarmOf(createStockedStore(stacks, changes));

export const editHome = (state) =>
  setUp(createGameStore(state), createFurnitureRoom, { tiles: [{ column: 23, row: 16 }] }, 'home');
