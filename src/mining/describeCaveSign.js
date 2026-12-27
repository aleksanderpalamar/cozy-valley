import { WayKind, describeCaveLevel } from '../domain/cave/caveGuide.js';
import { DEPOSITS } from '../domain/cave/deposits.js';
import { isSameTile } from '../domain/tiles.js';
import { describeMissingLesson } from '../library/lessonGuide.js';
import { DEPOSIT_CATALOG, describeDeposit } from './depositCatalog.js';

const WAY_LABELS = Object.freeze({
  [WayKind.UP]: '↑ Subida',
  [WayKind.DOWN]: '↓ Descida',
  [WayKind.ACROSS]: '→ Passagem',
});

const describeAhead = (state, prop) =>
  prop === null
    ? null
    : {
        name: describeDeposit(state, prop.type),
        hint: describeMissingLesson(state, DEPOSITS[prop.type]?.lessonId ?? null),
      };

export const findDepositAt = ({ props }, tile) =>
  props.find((prop) => prop.type in DEPOSIT_CATALOG && isSameTile(prop, tile)) ?? null;

export const describeCaveSign = (state, regionId, prop) => {
  const level = describeCaveLevel(state, regionId);
  if (level === null) return null;
  return {
    level: `Nível ${level.number} de ${level.total}`,
    name: level.name,
    ways: level.ways.map(({ kind, name }) => `${WAY_LABELS[kind]}: ${name}`),
    ahead: describeAhead(state, prop),
  };
};
