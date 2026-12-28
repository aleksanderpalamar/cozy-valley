import { DanceWay } from '../../domain/festival/dance.js';
import { ART_PALETTE } from '../../library/art/inks.js';
import { createProtagonistDancer, createVillagerDancer } from '../../people/dancers.js';
import { createCanvas } from '../../people/peopleCanvas.js';
import { paintGrid } from '../../people/paintPeople.js';
import { PERSON_FRAME } from '../../people/poses.js';
import { FESTIVE_FRAME } from '../art/festiveFrame.js';
import { BEAT_MS, placeDancers, placeSolo } from './choreography.js';
import { STAGE_CENTER, STAGE_SIZE, drawFire, drawLights, drawScenery } from './stageArt.js';

const CALM_BEATS = 1;
const LIVELY_BEATS = 0.25;
const SOLO_SPOT = Object.freeze({ x: 80, y: 28 });
const LIGHTS_X = Object.freeze([4, 52, 100, 148]);
const FIRE_LIFT = 40;

const bake = (grid, palette) => {
  const { canvas, context } = createCanvas('', grid);
  if (context !== null) paintGrid(context, grid, palette);
  return canvas;
};

const bakeDancer = ({ views, palette }) =>
  Object.fromEntries(
    Object.entries(views).map(([facing, steps]) => [facing, steps.map((grid) => bake(grid, palette))]),
  );

const orderCircle = ({ way, partner, cast }, protagonist) => {
  const others = cast.filter((npcId) => npcId !== partner).map(createVillagerDancer);
  if (way === DanceWay.CIRCLE) return [protagonist, ...others];
  if (way === DanceWay.PAIR) return [protagonist, createVillagerDancer(partner), ...others];
  return others;
};

export const createDanceStage = ({ way, partner, cast, protagonist, isCalm }) => {
  const { canvas, context } = createCanvas('dance-stage', STAGE_SIZE);
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'Moradores dançam em roda em volta da fogueira, na praça com neve');
  const self = createProtagonistDancer(protagonist);
  const circle = orderCircle({ way, partner, cast }, self).map(bakeDancer);
  const solo = way === DanceWay.ALONE ? bakeDancer(self) : null;
  const scenery = bake(drawScenery(), ART_PALETTE);
  const fires = [0, 1].map((tick) => bake(drawFire(tick), ART_PALETTE));
  const lights = [0, 1].map((tick) => bake(drawLights(tick), ART_PALETTE));
  const beatsPerFrame = isCalm ? CALM_BEATS : LIVELY_BEATS;
  let request = null;
  let shownBeat = null;
  let startedAt = null;

  const drawDancer = (figures, { x, y, facing, step, hop }) =>
    context.drawImage(
      figures[facing][step],
      STAGE_CENTER.x + x - PERSON_FRAME.width / 2,
      STAGE_CENTER.y + y - PERSON_FRAME.height - hop,
    );

  const listFigures = (beat, tick) => [
    { y: 0, draw: () => context.drawImage(fires[tick], STAGE_CENTER.x - FESTIVE_FRAME.width / 2, STAGE_CENTER.y - FIRE_LIFT) },
    ...placeDancers(circle.length, beat).map((place) => ({
      y: place.y,
      draw: () => drawDancer(circle[place.index], place),
    })),
    ...(solo === null
      ? []
      : [{ y: SOLO_SPOT.y, draw: () => drawDancer(solo, { ...SOLO_SPOT, ...placeSolo(beat) }) }]),
  ];

  const paint = (beat) => {
    const tick = Math.floor(beat) % 2;
    context.drawImage(scenery, 0, 0);
    LIGHTS_X.forEach((x) => context.drawImage(lights[tick], x, 2));
    listFigures(beat, tick)
      .toSorted((first, second) => first.y - second.y)
      .forEach(({ draw }) => draw());
  };

  const advance = (now) => {
    startedAt ??= now;
    const beat = Math.floor((now - startedAt) / BEAT_MS / beatsPerFrame) * beatsPerFrame;
    if (beat !== shownBeat) {
      shownBeat = beat;
      paint(beat);
    }
    request = requestAnimationFrame(advance);
  };

  return {
    canvas,
    start() {
      if (context !== null) request = requestAnimationFrame(advance);
    },
    stop() {
      if (request !== null) cancelAnimationFrame(request);
      request = null;
    },
  };
};
