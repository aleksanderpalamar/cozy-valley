import { LEGEND } from './mapLegend.js';
import { Ground } from './regionIds.js';

export const connection = (regionId, exitId) => Object.freeze({ regionId, exitId });

export const longWay = (regionId, exitId, journey) => Object.freeze({ regionId, exitId, journey });

export const outdoor = ({
  name,
  rows,
  connections,
  legend = LEGEND,
  buildings = {},
  welcome = '',
  ground = Ground.GRASS,
  isDark = false,
}) =>
  Object.freeze({
    name,
    rows,
    legend,
    welcome,
    ground,
    isDark,
    buildings: Object.freeze(buildings),
    connections: Object.freeze(connections),
    interior: null,
  });
