import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ExitId, RegionId } from '../src/domain/regions.js';
import { createTravelGate } from '../src/world/travelGate.js';

const map = { exits: [{ exitId: ExitId.EAST, column: 5, row: 2 }] };
const setUp = () => {
  const trips = [];
  const gate = createTravelGate({
    regionId: RegionId.FARM,
    map,
    onLeave: (destination) => trips.push(destination),
  });
  return { gate, trips };
};

test('pisar na saída inicia uma única viagem', () => {
  const { gate, trips } = setUp();
  gate.check({ column: 5, row: 2 });
  gate.check({ column: 5, row: 2 });

  assert.deepEqual(trips, [{ regionId: RegionId.ROAD, exitId: ExitId.WEST }]);
  assert.equal(gate.isLeaving(), true);
});

test('uma porta também inicia uma única viagem', () => {
  const { gate, trips } = setUp();
  const home = { regionId: RegionId.HOME, doorId: RegionId.HOME };
  gate.leaveTo(home);
  gate.leaveTo(home);
  gate.check({ column: 5, row: 2 });

  assert.deepEqual(trips, [home]);
});

test('andar fora da saída não inicia viagem', () => {
  const { gate, trips } = setUp();
  gate.check({ column: 4, row: 2 });

  assert.deepEqual(trips, []);
  assert.equal(gate.isLeaving(), false);
});
