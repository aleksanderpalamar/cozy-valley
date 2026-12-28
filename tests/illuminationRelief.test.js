import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AO_CELL, createOcclusionMap } from '../src/domain/illumination/ambientOcclusion.js';
import { mergeTiles } from '../src/domain/illumination/mergeTiles.js';
import { isLit } from '../src/domain/illumination/rays.js';
import { listChanges, readRelief } from '../src/domain/illumination/relief.js';
import { readSkyLight } from '../src/domain/illumination/skyLight.js';
import { findWindows, traceBeam } from '../src/domain/illumination/windowBeams.js';
import { homeMapOf } from '../src/domain/home/homeMap.js';
import { createHome } from '../src/domain/home/heirlooms.js';
import { Prop } from '../src/domain/props.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { REGIONS, RegionId } from '../src/domain/regions.js';
import { Season } from '../src/domain/time/calendar.js';

const WORLD = { width: 160, height: 160 };
const box = (left, top, right, bottom, height = 40) => ({ left, top, right, bottom, height });
const map = (props, solid = []) => ({
  columns: 10, rows: 10, props, solid,
  terrain: Array.from({ length: 10 }, () => Array(10).fill('grass')),
});
const shadeAt = (occlusion, x, y) =>
  occlusion.shades[Math.floor(y / AO_CELL) * occlusion.width + Math.floor(x / AO_CELL)];
const air = (cover) => ({ cover, season: Season.SPRING });
const at = (hours) => ({ day: 1, minutes: hours * 60 });

test('tijolos vizinhos viram uma área só, sem emendas', () => {
  const merged = mergeTiles([[true, true, null], [true, true, null], [null, true, null]]);
  assert.deepEqual(merged.map(({ left, top, right, bottom }) => [left, top, right, bottom]), [[0, 0, 32, 32], [16, 32, 32, 48]]);
});

test('casa segura a luz, flor não, e o vão do portão deixa passar', () => {
  const boxesOf = (type) => readRelief(map([{ type, column: 2, row: 5 }])).boxes;
  assert.equal(boxesOf(Prop.HOUSE).length, 1);
  assert.equal(boxesOf(Prop.FLOWERS).length, 0);
  const [north, south] = [{ x: 40, y: 60 }, { x: 40, y: 120 }];
  assert.ok(isLit(north, south, boxesOf(Prop.GATE)));
  assert.ok(!isLit(north, south, boxesOf(Prop.HOUSE)));
});

test('todo mapa do jogo tem relevo com áreas válidas', () => {
  Object.values(RegionId).forEach((regionId) => {
    const { boxes, walls } = readRelief(regionMapOf(regionId));
    assert.ok(boxes.length > 0, regionId);
    [...boxes, ...walls].forEach((area) => assert.ok(area.right > area.left && area.bottom > area.top, regionId));
    if (REGIONS[regionId].interior) assert.ok(walls.length > 0, regionId);
  });
});

test('mudar um móvel de lugar só mexe na área antiga e na nova', () => {
  const home = createHome();
  const moved = { ...home, furniture: home.furniture.map((piece) => (piece.furnitureId === 'home' ? { ...piece, column: 24 } : piece)) };
  const [before, after] = [home, moved].map((version) => readRelief(homeMapOf(version)).boxes);
  assert.equal(listChanges(before, after).length, 2);
  assert.deepEqual(listChanges(before, readRelief(homeMapOf({ ...home })).boxes), []);
});

test('a oclusão ambiental aparece no contato e nos cantos, e some no meio do chão', () => {
  const occlusion = createOcclusionMap(WORLD, 12);
  occlusion.rebuild([box(0, 0, 160, 32), box(0, 0, 32, 160)]);
  const [corner, side, open] = [shadeAt(occlusion, 34, 34), shadeAt(occlusion, 34, 90), shadeAt(occlusion, 120, 120)];
  assert.ok(corner < side && side < open, `${corner} ${side} ${open}`);
  assert.equal(open, 255);
});

test('refazer só o que mudou dá o mesmo resultado que refazer tudo', () => {
  const [wall, chest, movedChest] = [box(0, 0, 160, 20), box(40, 40, 54, 48, 12), box(100, 90, 114, 98, 12)];
  const [partial, whole] = [createOcclusionMap(WORLD, 8), createOcclusionMap(WORLD, 8)];
  partial.rebuild([wall, chest]);
  partial.refresh([wall, movedChest], [chest, movedChest]);
  whole.rebuild([wall, movedChest]);
  assert.deepEqual(partial.shades, whole.shades);
});

test('a sombra gira com o sol, encurta ao meio-dia e perde força com nuvens', () => {
  const [morning, noon, evening] = [7, 12, 17].map((hours) => readSkyLight(at(hours), air(0)));
  assert.ok(morning.lean.x < 0 && evening.lean.x > 0);
  assert.ok(Math.abs(noon.lean.x) < Math.abs(morning.lean.x) && Math.abs(noon.lean.x) < 0.1);
  assert.ok(noon.lean.y > 0);
  assert.ok(readSkyLight(at(12), air(0.95)).strength < noon.strength * 0.2);
  assert.ok(readSkyLight(at(0), air(0)).strength < noon.strength);
  const winter = readSkyLight(at(12), { cover: 0, season: Season.WINTER });
  assert.ok(winter.lean.y > noon.lean.y);
});

test('a passagem do sol para a lua não dá salto', () => {
  const strengths = Array.from({ length: 24 * 60 }, (_, minutes) => readSkyLight({ day: 1, minutes }, air(0)).strength);
  strengths.forEach((value, index) => assert.ok(Math.abs(value - strengths.at(index - 1)) < 0.02, `${index}`));
});

test('o sol entra pela janela e para no móvel que está no caminho', () => {
  const [pane] = findWindows(homeMapOf(createHome()));
  const free = traceBeam(pane, 0, [], 5);
  const blocked = traceBeam(pane, 0, [box(pane.x - 20, pane.y + 20, pane.x + 20, pane.y + 30)], 5);
  assert.equal(free.length, 5);
  free.forEach(({ share }) => assert.equal(share, 1));
  blocked.forEach(({ to }) => assert.equal(to.y, pane.y + 20));
  assert.ok(traceBeam(pane, 1, [], 5)[0].to.x > traceBeam(pane, -1, [], 5)[0].to.x);
});
