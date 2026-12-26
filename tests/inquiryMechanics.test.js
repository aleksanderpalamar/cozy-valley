import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Mechanic } from '../src/domain/inquiry/inquiryIds.js';
import { CountStep, MECHANICS, pressPiece } from '../src/domain/inquiry/mechanics.js';

const pieces = { a: 'A', b: 'B', c: 'C' };
const order = { mechanic: Mechanic.ORDER, pieces, size: 2, solutions: [['a', 'c'], ['c', 'a']] };
const match = { mechanic: Mechanic.MATCH, slots: { x: 'X', y: 'Y' }, pieces, accepts: { x: ['a'], y: ['b', 'c'] } };
const pick = { mechanic: Mechanic.PICK, pieces, size: 2, solutions: [['a', 'b']] };
const count = { mechanic: Mechanic.COUNT, lowest: 1, highest: 4, accepts: [3] };
const play = (puzzle, ...keys) =>
  keys.reduce((answer, key) => pressPiece(puzzle, answer, key), MECHANICS[puzzle.mechanic].empty(puzzle));
const judge = (puzzle, answer) => {
  const { isComplete, isRight } = MECHANICS[puzzle.mechanic];
  return [isComplete(puzzle, answer), isRight(puzzle, answer)];
};

test('ordenar aceita soluções equivalentes, e tocar de novo tira a peça', () => {
  assert.deepEqual(judge(order, play(order, 'a', 'c')), [true, true]);
  assert.deepEqual(judge(order, play(order, 'c', 'a')), [true, true]);
  assert.deepEqual(judge(order, play(order, 'a', 'b')), [true, false]);
  assert.deepEqual(play(order, 'a', 'b', 'a'), ['b']);
  assert.deepEqual(play(order, 'a', 'b', 'c'), ['a', 'b']);
});

test('ligar percorre as peças nos dois sentidos e aceita mais de uma resposta', () => {
  assert.deepEqual(play(match, 'x', 'y', 'y'), { x: 'a', y: 'b' });
  assert.deepEqual(judge(match, { x: 'a', y: 'c' }), [true, true]);
  assert.deepEqual(judge(match, { x: 'b', y: 'c' }), [true, false]);
  assert.deepEqual(judge(match, { x: 'a' }), [false, false]);
  assert.deepEqual(pressPiece(match, {}, 'x', -1), { x: 'c' });
  assert.deepEqual(pressPiece(match, { x: 'c' }, 'x', 1), {});
});

test('escolher não depende da ordem, e contar respeita os limites', () => {
  assert.deepEqual(judge(pick, play(pick, 'b', 'a')), [true, true]);
  assert.deepEqual(judge(pick, play(pick, 'a')), [false, false]);
  const { MORE, LESS } = CountStep;
  assert.equal(play(count, LESS), 1);
  assert.equal(play(count, MORE, MORE), 3);
  assert.equal(play(count, MORE, MORE, MORE, MORE), 4);
  assert.deepEqual(judge(count, 3), [true, true]);
});

test('uma resposta malformada nunca é aceita', () => {
  const wrong = {
    [Mechanic.ORDER]: [null, 'ab', ['a', 'a'], ['z'], ['a', 'b', 'c'], {}],
    [Mechanic.MATCH]: [null, [], { z: 'a' }, { x: 'z' }, { constructor: 'a' }, 'x'],
    [Mechanic.PICK]: [null, ['z'], ['a', 'a'], ['a', 'b', 'c']],
    [Mechanic.COUNT]: [null, 0, 5, 1.5, '3', NaN],
  };
  [order, match, pick, count].forEach((puzzle) =>
    wrong[puzzle.mechanic].forEach((answer) =>
      assert.equal(MECHANICS[puzzle.mechanic].isAnswer(puzzle, answer), false, `${puzzle.mechanic} ${JSON.stringify(answer)}`),
    ),
  );
});
