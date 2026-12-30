import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Direction } from '../src/domain/direction.js';
import { DEFAULT_LOOK, FacialHair, HairStyle } from '../src/domain/protagonist/lookCatalog.js';
import { Physique } from '../src/domain/protagonist/physique.js';
import { DIVING_GEAR } from '../src/domain/sea/gearItems.js';
import { MOTIONS, framesOf } from '../src/people/motions.js';
import { resolvePalette } from '../src/people/wardrobe.js';
import { GEAR_INKS } from '../src/sea/art/gearParts.js';
import { Stroke } from '../src/player/strokes.js';
import { WATER_ROW } from '../src/sea/art/swimmer/swimFrame.js';
import { WET } from '../src/sea/art/swimmer/swimLayers.js';
import { wetPalette } from '../src/sea/art/swimmer/wetInks.js';
import { drawSwimmer } from '../src/sea/art/swimmerSheet.js';

const SIDES = Object.freeze([Direction.LEFT, Direction.RIGHT]);
const PEOPLE = Object.values(Physique).flatMap((physique) =>
  Object.values(HairStyle).map((hairStyle) => ({ physique, look: { ...DEFAULT_LOOK, hairStyle } })),
);
const SOMEONE = { physique: Physique.MASCULINE, look: { ...DEFAULT_LOOK, facialHair: FacialHair.SHORT_BEARD } };
const sheet = drawSwimmer(SOMEONE, []);
const shotsOf = (stroke, facing) => framesOf(MOTIONS[stroke], facing).map((index) => sheet[index]);
const isInked = (cell) => cell !== null && cell !== '*' && cell !== '+';

const boundsOf = ({ width, cells }) => {
  const spots = cells.flatMap((cell, index) => (isInked(cell) ? [{ x: index % width, y: Math.floor(index / width) }] : []));
  const [columns, rows] = [spots.map(({ x }) => x), spots.map(({ y }) => y)];
  return { width: Math.max(...columns) - Math.min(...columns) + 1, height: Math.max(...rows) - Math.min(...rows) + 1 };
};

test('de lado, quem nada está deitado, e parado está de pé', () => {
  SIDES.forEach((facing) => {
    [Stroke.KICK, Stroke.CRAWL].forEach((stroke) =>
      shotsOf(stroke, facing).forEach((shot) => {
        const { width, height } = boundsOf(shot);
        assert.ok(width > height * 1.2, `${stroke} ${facing} ${width}×${height}`);
      }),
    );
    shotsOf(Stroke.HOVER, facing).forEach((shot) => assert.ok(boundsOf(shot).height > boundsOf(shot).width));
  });
});

test('cada braçada tem oito tempos diferentes em todas as direções', () => {
  Object.values(Direction).forEach((facing) =>
    [Stroke.KICK, Stroke.CRAWL].forEach((stroke) =>
      assert.equal(new Set(shotsOf(stroke, facing).map(({ cells }) => cells.join())).size, 8, `${stroke} ${facing}`),
    ),
  );
});

test('na superfície, o corpo abaixo da linha da água aparece molhado, e nunca acima dela', () => {
  Object.values(Direction).forEach((facing) =>
    shotsOf(Stroke.TREAD, facing).forEach(({ width, cells }) => {
      const isWet = (cell) => cell?.startsWith(WET) ?? false;
      assert.ok(cells.slice(0, WATER_ROW * width).every((cell) => !isWet(cell)), facing);
      assert.ok(cells.slice((WATER_ROW + 2) * width).filter(isInked).every(isWet), facing);
    }),
  );
});

test('toda aparência nada com e sem equipamento, só com tintas da paleta', () => {
  const known = new Set(Object.keys(wetPalette({ ...resolvePalette(DEFAULT_LOOK), ...GEAR_INKS })));
  PEOPLE.forEach((person) =>
    [[], DIVING_GEAR].forEach((gear) =>
      drawSwimmer(person, gear).forEach((grid) =>
        grid.cells.forEach((cell) => assert.ok(cell === null || known.has(cell), `${person.look.hairStyle} ${cell}`)),
      ),
    ),
  );
});

test('pular e afundar tocam uma vez só', () => {
  [Stroke.LEAP, Stroke.DUCK].forEach((stroke) => assert.equal(MOTIONS[stroke].repeat, 0));
  [Stroke.KICK, Stroke.CRAWL, Stroke.TREAD, Stroke.HOVER].forEach((stroke) => assert.equal(MOTIONS[stroke].repeat, -1));
});
