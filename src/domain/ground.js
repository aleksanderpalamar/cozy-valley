import { listEntrances } from './entrances.js';
import { annexTiles, listAnnexes } from './home/residences.js';
import { isWet, parsePlotKey, plotKey } from './plots.js';
import { coveredTiles } from './structures.js';
import { tileKey } from './tiles.js';
import { isTended, wildStageAt } from './wilds.js';

export const GroundState = Object.freeze({
  NATURAL: 'natural',
  CLEARED: 'cleared',
  TILLED: 'tilled',
  WATERED: 'watered',
  PLANTED: 'planted',
  REGROWING: 'regrowing',
});

const listSheltered = (map, { homestead: { buildings }, home }) =>
  new Set(
    [
      ...buildings.flatMap(coveredTiles),
      ...listAnnexes(home).flatMap(annexTiles),
      ...listEntrances(map, buildings),
    ].map(tileKey),
  );

const plotStateOf = (plot) => (isWet(plot) ? GroundState.WATERED : GroundState.TILLED);

const createStageReader = (state, map) => {
  const sheltered = listSheltered(map, state);
  return (tile) => {
    const isGrowing = Boolean(state.plots.get(plotKey(tile))?.crop);
    return isGrowing || sheltered.has(tileKey(tile)) ? null : wildStageAt(state, tile);
  };
};

export const readGround = (state, map) => {
  const stageAt = createStageReader(state, map);
  return (tile) => {
    const plot = state.plots.get(plotKey(tile)) ?? null;
    if (plot?.crop) return GroundState.PLANTED;
    if (stageAt(tile) !== null) return GroundState.REGROWING;
    if (plot !== null) return plotStateOf(plot);
    return isTended(state, tile) ? GroundState.CLEARED : GroundState.NATURAL;
  };
};

export const listWeeds = (state, map) => {
  const stageAt = createStageReader(state, map);
  return Object.keys(state.wilds.tended)
    .map(parsePlotKey)
    .map((tile) => ({ ...tile, stage: stageAt(tile) }))
    .filter(({ stage }) => stage !== null);
};

export const settleGround = (state, map) => {
  const lost = listWeeds(state, map).filter(
    (weed) => weed.stage.breaksSoil && state.plots.has(plotKey(weed)),
  );
  if (lost.length === 0) return state;
  const plots = new Map(state.plots);
  lost.forEach((weed) => plots.delete(plotKey(weed)));
  return { ...state, plots };
};
