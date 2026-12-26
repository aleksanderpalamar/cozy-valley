import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Direction } from '../src/domain/direction.js';
import { resolveTarget } from '../src/domain/targeting.js';
import { TILE_SIZE } from '../src/domain/terrain.js';
import { poseWateringCan } from '../src/farming/wateringPose.js';

const PLAYER = Object.freeze({ x: 10.5 * TILE_SIZE, y: 10.5 * TILE_SIZE });

const pourFacing = (facing) => {
  const { column, row } = resolveTarget(PLAYER, facing);
  const plant = { x: (column + 0.5) * TILE_SIZE, y: (row + 0.5) * TILE_SIZE };
  return { plant, pose: poseWateringCan(plant, facing) };
};

test('para qualquer lado, a água sai do bico e cai em cima da planta', () => {
  Object.values(Direction).forEach((facing) => {
    const { plant, pose } = pourFacing(facing);
    assert.ok(Math.abs(pose.spout.x - plant.x) < TILE_SIZE / 3, facing);
    assert.ok(pose.spout.y < plant.y, facing);
    assert.ok(pose.can.y < pose.spout.y, facing);
  });
});

test('o bico aponta para longe de quem rega', () => {
  [Direction.LEFT, Direction.RIGHT].forEach((facing) => {
    const { pose } = pourFacing(facing);
    const reach = Math.abs(pose.spout.x - PLAYER.x) - Math.abs(pose.can.x - PLAYER.x);
    assert.ok(reach > 0, facing);
  });
});

test('o desenho, que tem o bico à esquerda, só é virado e inclinado para o lado do bico', () => {
  Object.values(Direction).forEach((facing) => {
    const { pose } = pourFacing(facing);
    const pointsRight = pose.spout.x > pose.can.x;
    assert.equal(pose.isFlipped, pointsRight, facing);
    assert.equal(Math.sign(pose.angle), pointsRight ? 1 : -1, facing);
  });
});
