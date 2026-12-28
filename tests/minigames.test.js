import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BASKET_ROUNDS, PRODUCE, baskets } from '../src/domain/minigames/baskets.js';
import { BouquetPlant, bouquet } from '../src/domain/minigames/bouquet.js';
import { GAMES } from '../src/domain/minigames/games.js';
import { LANTERN_ROUNDS, lanterns } from '../src/domain/minigames/lanterns.js';
import { MOSAIC_COLUMNS, MOSAIC_ROUNDS, mosaic } from '../src/domain/minigames/mosaic.js';

const solveFill = (game, variant) => {
  const start = game.start(variant);
  return game.answersOf(variant).reduce((play, symbol, index) => game.place(game.select(play, index), symbol), start);
};

test('todo jogo começa válido, guarda só dados simples e gira de ano em ano', () => {
  Object.values(GAMES).forEach((game) => {
    [0, 1, 2, 3, 7].forEach((round) => {
      const play = game.start(round);
      assert.equal(game.isPlay(play), true);
      assert.deepEqual(JSON.parse(JSON.stringify(play)), play);
    });
    [null, {}, [], { variant: -1 }, { variant: 99, filled: [], cursor: 0 }].forEach((play) =>
      assert.equal(game.isPlay(play), false),
    );
  });
});

test('mosaico e lanternas aceitam a resposta certa em todas as versões', () => {
  [[mosaic, MOSAIC_ROUNDS], [lanterns, LANTERN_ROUNDS]].forEach(([game, rounds]) => {
    assert.ok(rounds.length >= 3);
    rounds.forEach((_, variant) => {
      assert.deepEqual(game.findMistakes(solveFill(game, variant)), []);
      assert.equal(game.isFull(solveFill(game, variant)), true);
      assert.equal(game.isFull(game.start(variant)), false);
    });
  });
});

test('o desenho de areia é um espelho perfeito', () => {
  MOSAIC_ROUNDS.forEach((_, variant) => {
    const cells = mosaic.cellsOf(solveFill(mosaic, variant));
    cells.forEach((symbol, index) => {
      const column = index % MOSAIC_COLUMNS;
      assert.equal(symbol, cells[index - column + MOSAIC_COLUMNS - 1 - column]);
    });
  });
});

test('trocar uma peça errada é sempre possível, e a posição marcada anda até a próxima vazia', () => {
  const [first] = mosaic.answersOf(0);
  const wrong = mosaic.SYMBOLS.find((symbol) => symbol !== first);
  const missed = mosaic.place(mosaic.start(0), wrong);
  assert.equal(missed.cursor, 1);
  assert.deepEqual(mosaic.findMistakes(missed), [0]);
  assert.deepEqual(mosaic.findMistakes(mosaic.place(mosaic.select(missed, 0), first)), []);
  assert.equal(mosaic.clear(mosaic.select(missed, 0)).filled[0], null);
});

const listSplits = (stock, sizes) => {
  const kinds = PRODUCE;
  const fills = (left, size) => {
    const found = [];
    for (let a = 0; a <= Math.min(size, left[kinds[0]]); a += 1) {
      for (let b = 0; b <= Math.min(size - a, left[kinds[1]]); b += 1) {
        const c = size - a - b;
        if (c <= left[kinds[2]]) found.push({ [kinds[0]]: a, [kinds[1]]: b, [kinds[2]]: c });
      }
    }
    return found;
  };
  const take = (left, basket) => Object.fromEntries(kinds.map((kind) => [kind, left[kind] - basket[kind]]));
  const [one, two, three] = sizes;
  return fills(stock, one).flatMap((first) =>
    fills(take(stock, first), two).flatMap((second) =>
      fills(take(take(stock, first), second), three).map((third) => [first, second, third]),
    ),
  );
};

test('cada versão das cestas tem uma resposta, e só uma', () => {
  assert.ok(BASKET_ROUNDS.length >= 3);
  BASKET_ROUNDS.forEach(({ stock, baskets: wanted }, variant) => {
    const solutions = listSplits(stock, wanted.map(({ size }) => size)).filter(
      (split) => baskets.findMistakes({ ...baskets.start(variant), baskets: split }).length === 0,
    );
    assert.equal(solutions.length, 1, `versão ${variant}: ${solutions.length}`);
  });
});

test('as cestas nunca criam nem perdem alimentos', () => {
  let play = baskets.start(0);
  const [kind] = PRODUCE;
  const { stock } = BASKET_ROUNDS[0];
  for (let turn = 0; turn < stock[kind] + 5; turn += 1) play = baskets.add(play, kind);
  assert.equal(baskets.leftOf(play)[kind], 0);
  assert.equal(play.baskets[0][kind], stock[kind]);
  play = baskets.empty(play);
  assert.deepEqual(baskets.leftOf(play), stock);
  assert.equal(baskets.isPlay({ ...play, baskets: play.baskets.map(() => ({ ...stock })) }), false);
});

test('o arranjo aceita qualquer combinação e comenta sem dar nota', () => {
  const plants = Object.values(BouquetPlant);
  assert.ok(plants.length >= 8);
  let play = bouquet.start(0);
  assert.equal(bouquet.isReady(play), false);
  plants.slice(0, 3).forEach((plantId) => {
    play = bouquet.place(play, plantId);
  });
  assert.equal(bouquet.isReady(play), true);
  plants.forEach((plantId) => {
    const same = [0, 1, 2, 3, 4].reduce((current) => bouquet.place(current, plantId), bouquet.start(1));
    const remarks = bouquet.remarksOf(same);
    assert.ok(remarks.length >= 2);
    assert.equal(new Set(remarks).size, remarks.length);
  });
});
