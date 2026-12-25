import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { canonicalize, isPlainTree } from '../src/saves/canonicalJson.js';
import { digestOf } from '../src/saves/integrity.js';
import { sha256 } from '../src/saves/sha256.js';

const reference = (text) => createHash('sha256').update(text).digest('hex');

test('o resumo é um SHA-256 de verdade em qualquer tamanho e com acentos', () => {
  const lengths = [0, 1, 3, 55, 56, 57, 63, 64, 65, 119, 120, 1000, 40_000];
  lengths.forEach((length) => {
    const text = 'a'.repeat(length);
    assert.equal(sha256(text), reference(text), `${length} bytes`);
  });
  const text = 'Paçoca, Fazenda do Orvalho 🦊';
  assert.equal(sha256(text), reference(text));
});

test('a ordem das chaves não muda a representação, mas a ordem das listas muda', () => {
  assert.equal(canonicalize({ b: 1, a: { d: 2, c: 3 } }), canonicalize({ a: { c: 3, d: 2 }, b: 1 }));
  assert.notEqual(canonicalize([1, 2]), canonicalize([2, 1]));
});

test('a representação é a mesma antes e depois de virar arquivo', () => {
  const value = { a: undefined, b: [null, 'ção', -0, 0.1], c: true, d: 1e21 };
  assert.equal(canonicalize(value), canonicalize(JSON.parse(JSON.stringify(value))));
  assert.deepEqual(JSON.parse(canonicalize(value)), JSON.parse(JSON.stringify(value)));
});

test('só dados simples e rasos entram na conta', () => {
  const nested = (depth) => (depth === 0 ? {} : { child: nested(depth - 1) });
  const cyclic = {};
  cyclic.self = cyclic;
  assert.equal(isPlainTree({ a: [1, 'b', null, { c: false }] }), true);
  [NaN, Infinity, new Map(), new Date(), () => {}, 1n, nested(40), cyclic].forEach((value) =>
    assert.equal(isPlainTree({ value }), false, typeof value),
  );
});

test('o formato antigo mantém a soma antiga; o novo diz qual algoritmo usou', () => {
  const save = { revision: 1, savedAt: 1, data: { a: 1 } };
  assert.match(digestOf({ ...save, version: 8 }), /^[0-9a-f]{8}$/);
  assert.match(digestOf({ ...save, version: 9 }), /^sha256-[0-9a-f]{64}$/);
});
