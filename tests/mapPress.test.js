import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Direction } from '../src/domain/direction.js';
import { InteractionKind } from '../src/domain/interaction.js';
import { StructureKind } from '../src/domain/structures.js';
import { createMapPress, isMapPress } from '../src/world/mapPress.js';

const center = (column, row) => ({ x: column * 16 + 8, y: row * 16 + 8 });

const setUp = ({ preview = null, isFishing = false, isDialogOpen = false, water = null, places = {} } = {}) => {
  const log = [];
  const press = createMapPress({
    player: { position: center(10, 10), tile: { column: 10, row: 10 }, face: (direction) => log.push(`vira ${direction}`) },
    gameplay: {
      building: { isActive: () => preview !== null, preview, confirm: () => log.push('constrói') },
      fishing: { session: { isOpen: () => isFishing, confirm: () => log.push('puxa') } },
      tools: { use: () => log.push('ferramenta') },
      isBusy: () => isFishing || isDialogOpen,
    },
    interactions: {
      findWater: () => water,
      listPlaces: () => places,
      perform: ({ kind }) => log.push(kind),
    },
    listProps: () => [],
    showTooFar: () => log.push('longe'),
  });
  return { log, click: (point) => press({ point, isTouch: false }), tap: (point) => press({ point, isTouch: true }) };
};

test('só o botão principal do mouse e o toque agem no mapa', () => {
  assert.equal(isMapPress({ wasTouch: false, button: 0 }), true);
  assert.equal(isMapPress({ wasTouch: false, button: 1 }), false);
  assert.equal(isMapPress({ wasTouch: false, button: 2 }), false);
  assert.equal(isMapPress({ wasTouch: true, button: -1 }), true);
});

test('clicar no tile ao lado vira a personagem e usa a ferramenta uma vez', () => {
  const { log, click } = setUp();
  click(center(9, 10));
  assert.deepEqual(log, [`vira ${Direction.LEFT}`, 'ferramenta']);
});

test('clicar longe não usa a ferramenta', () => {
  const { log, click } = setUp();
  click(center(14, 10));
  assert.deepEqual(log, []);
});

test('clicar na água ao lado age na água', () => {
  const { log, click } = setUp({ water: { kind: InteractionKind.WATER } });
  click(center(10, 11));
  assert.deepEqual(log, [`vira ${Direction.DOWN}`, InteractionKind.WATER]);
});

test('o que está no caminho do clique responde antes da ferramenta', () => {
  const near = setUp({ places: { spots: [{ spotId: 'a', ...center(11, 10) }] } });
  near.click(center(11, 10));
  assert.deepEqual(near.log, [InteractionKind.GATHER]);
  const far = setUp({ places: { spots: [{ spotId: 'a', ...center(20, 10) }] } });
  far.click(center(20, 10));
  assert.deepEqual(far.log, ['longe']);
});

test('na construção, o clique ao lado move a prévia e o clique nela constrói', () => {
  const { log, click, tap } = setUp({ preview: { ok: true, kind: StructureKind.FENCE, column: 10, row: 9 } });
  click(center(9, 10));
  click(center(10, 9));
  assert.deepEqual(log, [`vira ${Direction.LEFT}`, 'constrói']);
  tap(center(10, 9));
  assert.equal(log.at(-1), `vira ${Direction.UP}`);
});

test('na pesca, o clique puxa a linha; com uma janela aberta, não faz nada', () => {
  const fishing = setUp({ isFishing: true });
  fishing.click(center(14, 3));
  fishing.tap(center(9, 10));
  assert.deepEqual(fishing.log, ['puxa']);
  const talking = setUp({ isDialogOpen: true });
  talking.click(center(9, 10));
  assert.deepEqual(talking.log, []);
});
