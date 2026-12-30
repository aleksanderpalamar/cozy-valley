import { INTERIOR_LEGEND } from './interiorLegend.js';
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
  depth = null,
}) =>
  Object.freeze({
    name,
    rows,
    legend,
    welcome,
    ground,
    isDark,
    depth,
    buildings: Object.freeze(buildings),
    connections: Object.freeze(connections),
    interior: null,
  });

export const indoor = (
  name,
  rows,
  outsideId,
  theme,
  { legend = INTERIOR_LEGEND, stairs = {}, welcome = '' } = {},
) =>
  Object.freeze({
    name,
    rows,
    legend,
    welcome,
    ground: null,
    isDark: false,
    depth: null,
    buildings: Object.freeze({}),
    connections: Object.freeze({}),
    interior: Object.freeze({ outsideId, theme, stairs: Object.freeze(stairs) }),
  });
