import {
  build,
  checkCosts,
  checkPlacement,
  moveBuilding,
  resolveAnchor,
} from '../domain/construction.js';
import { withEffort } from '../domain/stamina.js';
import { Effort } from '../domain/staminaConfig.js';
import { STRUCTURES } from '../domain/structures.js';

const effortOf = (kind) => (STRUCTURES[kind].interiorId === null ? Effort.ASSEMBLE : Effort.RAISE);

export const createBuildingSession = ({ map, store, player, presenter }) => {
  let plan = null;
  let preview = null;
  let checked = null;

  const placementOf = ({ kind, buildingId }) => ({
    map,
    kind,
    buildingId: buildingId ?? undefined,
    ...resolveAnchor(kind, player.target, player.facing),
    playerTiles: player.tiles,
  });

  const stop = () => {
    plan = null;
    preview = null;
    checked = null;
    presenter.renderPreview(null);
  };

  const isUnchanged = (key) => {
    const { homestead, land, plots, wilds } = store.state;
    const next = { key, homestead, land, plotCount: plots.size, tended: wilds.tended };
    const isSame = Object.keys(next).every((field) => checked?.[field] === next[field]);
    checked = next;
    return isSame;
  };

  const update = () => {
    if (!plan) return;
    const placement = placementOf(plan);
    const { column, row, playerTiles } = placement;
    if (isUnchanged(JSON.stringify([column, row, playerTiles]))) return;
    preview = { kind: plan.kind, column, row, ...checkPlacement(store.state, placement) };
    presenter.renderPreview(preview);
  };

  const canRepeat = ({ kind, buildingId }) =>
    buildingId === null &&
    STRUCTURES[kind].interiorId === null &&
    STRUCTURES[kind].storageSlots === 0 &&
    checkCosts(store.state, kind).ok;

  return {
    isActive: () => plan !== null,
    get preview() {
      return preview;
    },
    start(nextPlan) {
      plan = nextPlan;
      checked = null;
    },
    cancel: () => {
      if (plan) stop();
    },
    update,
    confirm() {
      const place = plan.buildingId === null ? build : moveBuilding;
      const placed = place(store.state, placementOf(plan));
      const result = withEffort(store.state, placed, effortOf(plan.kind));
      if (!result.ok) {
        presenter.showFailure(result.reason);
        return;
      }
      store.update(result.state);
      if (!canRepeat(plan)) stop();
      presenter.showBuilt(result.building, result.wear ?? null);
    },
  };
};
