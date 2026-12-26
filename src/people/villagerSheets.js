import { Direction } from '../domain/direction.js';
import { NpcId } from '../domain/npcs.js';
import { LookPart } from '../domain/protagonist/lookCatalog.js';
import { BASE_INKS } from './inks.js';
import { PERSON_FRAME, Step, drawBreathing, drawStanding } from './poses.js';
import { AMORA } from './villagers/amora.js';
import { BENTO } from './villagers/bento.js';
import { BREU } from './villagers/breu.js';
import { CELINA } from './villagers/celina.js';
import { CORA } from './villagers/cora.js';
import { JASMIM } from './villagers/jasmim.js';
import { NILO } from './villagers/nilo.js';
import { PINGO } from './villagers/pingo.js';
import { TICO } from './villagers/tico.js';
import { WARDROBE } from './wardrobe.js';

export const VILLAGERS = Object.freeze({
  [NpcId.BENTO]: BENTO,
  [NpcId.AMORA]: AMORA,
  [NpcId.TICO]: TICO,
  [NpcId.CELINA]: CELINA,
  [NpcId.JASMIM]: JASMIM,
  [NpcId.NILO]: NILO,
  [NpcId.CORA]: CORA,
  [NpcId.PINGO]: PINGO,
  [NpcId.BREU]: BREU,
});

export const VILLAGER_FACINGS = Object.freeze([Direction.DOWN, Direction.UP, Direction.RIGHT]);

const inksOf = (part, option) => WARDROBE[part].options[option].inks;

export const figurePalette = ({ skin, hair, inks }) => ({
  ...BASE_INKS,
  ...inksOf(LookPart.SKIN, skin),
  ...inksOf(LookPart.HAIR_COLOR, hair),
  ...inks,
});

export const villagerPalette = (npcId) => figurePalette(VILLAGERS[npcId]);

export const drawPortrait = (npcId) =>
  drawStanding(VILLAGERS[npcId].person, Direction.DOWN, Step.STILL, false);

export const drawFigure = ({ person }) =>
  VILLAGER_FACINGS.flatMap((facing) => [
    drawStanding(person, facing, Step.STILL, false),
    drawStanding(person, facing, Step.STILL, true),
    drawBreathing(person, facing),
    drawStanding(person, facing, Step.LEFT, false),
    drawStanding(person, facing, Step.RIGHT, false),
  ]);

export const drawVillager = (npcId) => drawFigure(VILLAGERS[npcId]);

export const FRAMES_PER_VIEW = 5;

export const VILLAGER_SHEET = Object.freeze({
  frame: PERSON_FRAME,
  columns: FRAMES_PER_VIEW,
  count: Object.keys(VILLAGERS).length * VILLAGER_FACINGS.length * FRAMES_PER_VIEW,
});

const VIEWS = Object.freeze({ [Direction.LEFT]: Direction.RIGHT });

export const firstFigureFrame = (facing) =>
  VILLAGER_FACINGS.indexOf(VIEWS[facing] ?? facing) * FRAMES_PER_VIEW;

export const firstVillagerFrame = (npcId, facing) =>
  Object.keys(VILLAGERS).indexOf(npcId) * VILLAGER_FACINGS.length * FRAMES_PER_VIEW +
  firstFigureFrame(facing);
