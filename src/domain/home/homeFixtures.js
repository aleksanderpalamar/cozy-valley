import { FixtureId } from '../fixtureIds.js';
import { describeArea } from '../placeArea.js';
import { FURNITURE, Use } from './furniture.js';
import { HeirloomId } from './heirlooms.js';

const OFFERS = Object.freeze({
  [Use.SIT]: Object.freeze({ fixtureId: FixtureId.SEAT, label: 'Sentar um pouco' }),
  [Use.STUDY]: Object.freeze({ fixtureId: FixtureId.STUDY, label: 'Consultar os conhecimentos' }),
});

const offerOf = ({ type, furnitureId }) =>
  furnitureId === undefined || furnitureId === HeirloomId.BOOKSHELF
    ? undefined
    : OFFERS[FURNITURE[type].use];

export const findSeatsAndShelves = ({ props }) =>
  props
    .filter((prop) => offerOf(prop) !== undefined)
    .map((prop) => {
      const { column, row, furnitureId, type, size } = prop;
      const area = describeArea({ column, row }, { width: size.width, height: size.depth });
      const x = (area.left + area.right) / 2;
      return { ...offerOf(prop), furnitureId, furnitureKind: type, column, row, x, y: area.bottom, area };
    });
