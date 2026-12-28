import assert from 'node:assert/strict';
import { test } from 'node:test';
import { frameView, screenArea } from '../src/domain/illumination/viewArea.js';
import { createWaterFinder, listWaters, paintWaterMask } from '../src/domain/illumination/waterArea.js';
import { readWaterMood, stepTime } from '../src/domain/illumination/waterMood.js';
import { readSilhouette } from '../src/domain/illumination/silhouette.js';
import { TILE_SIZE, Terrain } from '../src/domain/terrain.js';

const { WATER, GRASS } = Terrain;
const BLUE = [40, 90, 200, 255];
const SAND = [230, 200, 140, 255];
const MIDDAY = { day: 3, minutes: 720 };
const MIDNIGHT = { day: 3, minutes: 1380 };
const CLEAR = { cover: 0, rain: 0 };

const paintSheet = (colorAt) => {
  const [width, height] = [TILE_SIZE * 2, TILE_SIZE];
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) data.set(colorAt(x, y), (y * width + x) * 4);
  }
  return { data, width, height };
};

test('a máscara cobre só os pixels de água e respeita a margem', () => {
  const sheet = paintSheet((x) => (x < TILE_SIZE + 5 && x >= TILE_SIZE ? SAND : BLUE));
  const { width, mask } = paintWaterMask({ columns: 3, rows: 1 }, sheet, [{ tiles: [[-1, 1, 0]], whole: 0 }]);
  const at = (x) => mask[3 * width + x] > 0;
  assert.deepEqual([at(4), at(TILE_SIZE + 2), at(TILE_SIZE + 9), at(TILE_SIZE * 2 + 1)], [false, false, true, true]);
});

test('só procura reflexos onde há água', () => {
  const map = { terrain: [[GRASS, GRASS], [GRASS, WATER]] };
  const isNearWater = createWaterFinder(map);
  assert.deepEqual(listWaters(map), [WATER]);
  assert.equal(isNearWater({ left: 0, right: 10, top: 0, bottom: 30 }), false);
  assert.equal(isNearWater({ left: 10, right: 20, top: 10, bottom: 20 }), true);
  assert.deepEqual(listWaters({ terrain: [[GRASS]] }), []);
});

test('o brilho some com nuvens, a chuva mexe a água e o céu muda à noite', () => {
  const clear = readWaterMood(MIDDAY, CLEAR, 100);
  const storm = readWaterMood(MIDDAY, { cover: 1, rain: 1 }, 100);
  const night = readWaterMood(MIDNIGHT, CLEAR, 100);
  assert.ok(clear.glint > 0 && storm.glint === 0);
  assert.ok(storm.wave > clear.wave);
  assert.ok(night.sky[0] < clear.sky[0]);
});

test('as ondas andam em passos e param quando os efeitos estão reduzidos', () => {
  assert.equal(stepTime(1010, false), stepTime(1100, false));
  assert.ok(stepTime(1300, false) > stepTime(1100, false));
  assert.equal(stepTime(5000, true), 0);
});

test('a área de luz segue a câmera em pixels inteiros e sobra em volta da tela', () => {
  const camera = { x: 100.4, y: 50.7, width: 427, height: 240 };
  const { size, rectangle } = frameView(camera);
  assert.ok(Number.isInteger(rectangle.left) && Number.isInteger(rectangle.top));
  assert.ok(rectangle.left <= camera.x && rectangle.right >= camera.x + camera.width);
  assert.ok(rectangle.top <= camera.y && rectangle.bottom >= camera.y + camera.height);
  assert.deepEqual(frameView({ ...camera, x: 101.2 }).size, size);
  assert.deepEqual(screenArea({ a: 3, tx: -300, ty: -150 }, { width: 1280, height: 720 }), [100, 50, 1280 / 3, 240]);
});

test('o pé da figura ignora a sombra translúcida desenhada no sprite', () => {
  const [width, height] = [12, 20];
  const data = new Uint8ClampedArray(width * height * 4);
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) data[(row * width + column) * 4 + 3] = row < 16 ? 255 : 90;
  }
  assert.deepEqual(readSilhouette({ data, width, height }), { foot: 16, isThin: false });
});
