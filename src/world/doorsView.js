import { EffectFrame, TextureKey } from '../assets.js';
import { findDoors } from '../domain/doors.js';
import { InteractionKind } from '../domain/interaction.js';
import { findHabits } from '../domain/habits.js';
import { locateNpc } from '../domain/npcDay.js';
import { describeObstacle } from '../domain/lighthouse/stairway.js';
import { describeClosure, isOpenAt } from '../domain/openingHours.js';
import { NpcId } from '../domain/npcs.js';
import { REGIONS } from '../domain/regions.js';
import { Depth } from '../scenes/depth.js';
import { resolveQuestMarkFrame } from '../village/questMarks.js';

const MARK_HEIGHT = 40;
const MARK_BOB_PIXELS = 2;
const MARK_BOB_MS = 300;
const MESSAGE_DURATION_MS = 3000;

export const createDoorsView = (scene, { regionId, buildingId, landscape, store, controls, gate, announcer }) => {
  const isInside = REGIONS[regionId].interior !== null;
  let doors = [];
  let marks = new Map();

  const resolveEnterFrame = () =>
    controls.isTouch ? EffectFrame.MARK_TAKE : EffectFrame.MARK_ENTER;

  const createMark = ({ x, y }) =>
    scene.add
      .image(x, y - MARK_HEIGHT, TextureKey.PROPS, EffectFrame.MARK_ENTER)
      .setOrigin(0.5, 1)
      .setDepth(Depth.AIR);

  const sync = (map) => {
    marks.forEach((mark) => mark.destroy());
    doors = findDoors(regionId, map, buildingId);
    marks = new Map(doors.map((door) => [door.doorId, createMark(door)]));
  };
  sync(landscape.current);

  const resolveResidentMark = ({ destination }) => {
    if (!REGIONS[destination.regionId].interior) return null;
    const frames = Object.values(NpcId)
      .filter((npcId) => locateNpc(npcId, store.state, findHabits(store.state)) === destination.regionId)
      .map((npcId) => resolveQuestMarkFrame(store.state, npcId));
    return frames.find((frame) => frame !== null) ?? null;
  };

  const describeAccess = (door) => {
    const { regionId: placeId } = door.destination;
    const { clock } = store.state;
    const obstacle = describeObstacle(store.state, regionId, placeId);
    if (obstacle !== null) return { ...door, isClosed: true, label: obstacle };
    if (isInside || isOpenAt(placeId, clock)) return { ...door, isClosed: false };
    const label = `Fechado: ${REGIONS[placeId].name}, ${describeClosure(placeId, clock)}`;
    return { ...door, isClosed: true, label };
  };

  const renderMark = (door, nearbyDoorId) => {
    const isNearby = door.doorId === nearbyDoorId;
    const frame = isNearby ? resolveEnterFrame() : resolveResidentMark(door);
    const bob = Math.round(Math.sin(scene.time.now / MARK_BOB_MS) * MARK_BOB_PIXELS);
    const mark = marks.get(door.doorId);
    mark.setVisible(frame !== null).setY(door.y - MARK_HEIGHT + bob);
    if (frame) mark.setFrame(frame);
  };

  return {
    sync,
    get doors() {
      return doors.map(describeAccess);
    },
    enter({ label, isClosed, destination }) {
      if (isClosed) announcer.announce(label, MESSAGE_DURATION_MS);
      else gate.leaveTo(destination);
    },
    update(interaction) {
      const nearby = interaction?.kind === InteractionKind.DOOR ? interaction : null;
      doors.forEach((door) => renderMark(door, nearby?.doorId ?? null));
    },
  };
};
