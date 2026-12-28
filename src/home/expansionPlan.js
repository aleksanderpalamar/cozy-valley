import { expandHome, planExpansion } from '../domain/home/expansion.js';
import { PROPERTY_ID } from '../domain/property.js';

export const createExpansionPlan = ({ store, regionId, player }) => {
  const playerTiles = () => (regionId === PROPERTY_ID ? player.tiles : []);
  return {
    plan: () => planExpansion(store.state, playerTiles()),
    apply: () => expandHome(store.state, playerTiles()),
  };
};
