import { indoor } from '../describeRegion.js';
import { Prop } from '../props.js';
import { InteriorTheme, RegionId } from '../regionIds.js';
import { LIGHTHOUSE_LEGEND } from './lighthouseLegend.js';
import { GROUND_FLOOR_ROWS, LANTERN_ROOM_ROWS, WORKS_ROWS } from './lighthouseRows.js';

const floor = (name, rows, stairs, welcome, theme = InteriorTheme.LIGHTHOUSE) =>
  indoor(name, rows, RegionId.BEACH, theme, { legend: LIGHTHOUSE_LEGEND, stairs, welcome });

export const LIGHTHOUSE_REGIONS = Object.freeze({
  [RegionId.LIGHTHOUSE]: floor(
    'Farol da Maré Mansa',
    GROUND_FLOOR_ROWS,
    { [Prop.SPIRAL_STAIRS]: RegionId.LIGHTHOUSE_WORKS },
    'O farol por dentro: cheiro de sal, duas camas arrumadas e uma chaleira ainda morna.',
  ),
  [RegionId.LIGHTHOUSE_WORKS]: floor(
    'Casa das máquinas',
    WORKS_ROWS,
    {
      [Prop.FLOOR_HATCH]: RegionId.LIGHTHOUSE,
      [Prop.SPIRAL_STAIRS]: RegionId.LANTERN_ROOM,
    },
    'Casa das máquinas: aqui em cima, o vento já fala mais alto que as ondas.',
  ),
  [RegionId.LANTERN_ROOM]: floor(
    'Sala da lanterna',
    LANTERN_ROOM_ROWS,
    { [Prop.FLOOR_HATCH]: RegionId.LIGHTHOUSE_WORKS },
    'Sala da lanterna: vidro por todo lado, e o mar inteiro do outro lado do vidro.',
    InteriorTheme.LANTERN_ROOM,
  ),
});
