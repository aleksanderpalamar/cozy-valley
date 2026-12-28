import { Direction } from '../domain/direction.js';
import { createHeroine } from './heroine.js';
import { RAISED_ARMS } from './parts/arms.js';
import { Step, drawStanding } from './poses.js';
import { VILLAGERS, villagerPalette } from './villagerSheets.js';
import { resolvePalette } from './wardrobe.js';

export const DanceStep = Object.freeze({ REST: 0, LEFT: 1, RIGHT: 2, CHEER: 3 });

const FACINGS = Object.freeze(Object.values(Direction));

const drawViews = (person, raisedArms) => {
  const dancing = { ...person, arms: raisedArms };
  return Object.fromEntries(
    FACINGS.map((facing) => [
      facing,
      [
        drawStanding(person, facing, Step.STILL, false),
        drawStanding(dancing, facing, Step.LEFT, false),
        drawStanding(dancing, facing, Step.RIGHT, false),
        drawStanding(dancing, facing, Step.STILL, true),
      ],
    ]),
  );
};

export const createVillagerDancer = (npcId) => {
  const { person } = VILLAGERS[npcId];
  return { views: drawViews(person, person.raisedArms), palette: villagerPalette(npcId) };
};

export const createProtagonistDancer = ({ physique, look }) => {
  const { hairStyle, headwear } = look;
  const heroine = createHeroine({ physique, hairStyle, headwear });
  return { views: drawViews(heroine, RAISED_ARMS), palette: resolvePalette(look) };
};
