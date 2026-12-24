import Phaser from 'phaser';
import { EffectFrame, TextureKey } from '../assets.js';
import { findDoors } from '../domain/doors.js';
import { InteractionKind } from '../domain/interaction.js';
import { REGIONS } from '../domain/regions.js';
import { Depth } from '../scenes/depth.js';
import { resolveQuestMarkFrame } from '../village/questMarks.js';

const MARK_HEIGHT = 40;
const MARK_BOB_PIXELS = 2;
const MARK_BOB_MS = 300;

export const createDoorsView = (scene, { regionId, map, store, gate, prompt }) => {
  const doors = findDoors(regionId, map);
  const marks = new Map(
    doors.map(({ doorId, x, y }) => [
      doorId,
      scene.add
        .image(x, y - MARK_HEIGHT, TextureKey.PROPS, EffectFrame.MARK_ENTER)
        .setOrigin(0.5, 1)
        .setDepth(Depth.AIR),
    ]),
  );

  const resolveResidentMark = ({ destination }) => {
    const { interior, npcIds } = REGIONS[destination.regionId];
    if (!interior) return null;
    const frames = npcIds.map((npcId) => resolveQuestMarkFrame(store.state, npcId));
    return frames.find((frame) => frame !== null) ?? null;
  };

  const renderMark = (door, nearbyDoorId) => {
    const isNearby = door.doorId === nearbyDoorId;
    const frame = isNearby ? EffectFrame.MARK_ENTER : resolveResidentMark(door);
    const bob = Math.round(Math.sin(scene.time.now / MARK_BOB_MS) * MARK_BOB_PIXELS);
    const mark = marks.get(door.doorId);
    mark.setVisible(frame !== null).setY(door.y - MARK_HEIGHT + bob);
    if (frame) mark.setFrame(frame);
  };

  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => prompt.render(null));

  return {
    doors,
    update(interaction) {
      const nearby = interaction?.kind === InteractionKind.DOOR ? interaction : null;
      doors.forEach((door) => renderMark(door, nearby?.doorId ?? null));
      prompt.render(
        nearby && { text: nearby.label, onPress: () => gate.leaveTo(nearby.destination) },
      );
    },
  };
};
