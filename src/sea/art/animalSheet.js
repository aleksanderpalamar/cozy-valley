import { SpeciesId } from '../../domain/sea/speciesIds.js';
import { createSketch } from '../../forest/art/sketch.js';
import { outline } from '../../people/pixelGrid.js';
import * as creature from './creatureShapes.js';
import { FISH_KINDS, fish } from './fishShapes.js';

export const ANIMAL_FRAME = Object.freeze({ width: 48, height: 32 });

const OUTLINE_INK = 'K';
const BARE = Object.freeze([SpeciesId.COMB_JELLY, SpeciesId.SILVERSIDE]);
const COLUMNS = 8;

const ANIMAL_SHAPES = Object.freeze({
  [SpeciesId.SERGEANT_FISH]: fish(FISH_KINDS.sergeant),
  [SpeciesId.SILVERSIDE]: fish(FISH_KINDS.silverside),
  [SpeciesId.PARROTFISH]: fish(FISH_KINDS.parrot),
  [SpeciesId.BUTTERFLYFISH]: fish(FISH_KINDS.butterfly),
  [SpeciesId.BLUE_TANG]: fish(FISH_KINDS.tang),
  [SpeciesId.GROUPER]: fish(FISH_KINDS.grouper),
  [SpeciesId.JACK]: fish(FISH_KINDS.jack),
  [SpeciesId.LANTERN_FISH]: fish(FISH_KINDS.lantern),
  [SpeciesId.BLUE_CRAB]: creature.CRAB,
  [SpeciesId.REEF_SHRIMP]: creature.SHRIMP,
  [SpeciesId.SEA_STAR]: creature.STAR,
  [SpeciesId.SEA_URCHIN]: creature.URCHIN,
  [SpeciesId.SEAHORSE]: creature.SEAHORSE,
  [SpeciesId.COMB_JELLY]: creature.JELLY,
  [SpeciesId.SPIDER_CRAB]: creature.SPIDER_CRAB,
  [SpeciesId.OCTOPUS]: creature.OCTOPUS,
  [SpeciesId.REEF_SQUID]: creature.SQUID,
  [SpeciesId.GREEN_TURTLE]: creature.TURTLE,
  [SpeciesId.EAGLE_RAY]: creature.RAY,
  [SpeciesId.SPINNER_DOLPHIN]: creature.DOLPHIN,
  [SpeciesId.MORAY]: creature.MORAY,
});

export const ANIMAL_SPECIES = Object.freeze(Object.keys(ANIMAL_SHAPES));

const DRAWINGS = Object.freeze(
  Object.entries(ANIMAL_SHAPES).flatMap(([speciesId, steps]) =>
    steps.map((draw, step) => Object.freeze({ speciesId, name: `${speciesId}-${step}`, draw })),
  ),
);

export const ANIMAL_SHEET = Object.freeze({
  frame: ANIMAL_FRAME,
  columns: COLUMNS,
  count: Math.ceil(DRAWINGS.length / COLUMNS) * COLUMNS,
});

export const drawAnimals = () =>
  DRAWINGS.map(({ speciesId, name, draw }) => {
    const sketch = createSketch(ANIMAL_FRAME);
    draw(sketch);
    const { width, height, cells } = sketch;
    const grid = { width, height, cells };
    return { name, grid: BARE.includes(speciesId) ? grid : outline(grid, OUTLINE_INK) };
  });
