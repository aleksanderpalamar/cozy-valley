import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GAMES } from '../src/domain/minigames/games.js';
import { GameId } from '../src/domain/minigames/gameIds.js';
import { ART_PALETTE } from '../src/library/art/inks.js';
import { DESKS } from '../src/minigames/desks/desks.js';
import { createGameTable } from '../src/minigames/gameTable.js';

const { BOUQUET, MOSAIC, BASKETS, LANTERNS } = GameId;
const PUZZLES = [MOSAIC, LANTERNS];
const ROUNDS = [0, 1, 2];

const setUp = (gameId, play = GAMES[gameId].start(0)) => {
  const seen = { views: [], plays: [], finished: null, left: 0, cues: [] };
  const table = createGameTable({
    show: (view) => seen.views.push(view),
    onChange: (_id, next) => seen.plays.push(next),
    onFinish: (id, final, text) => (seen.finished = { id, play: final, text }),
    onLeave: () => (seen.left += 1),
    announce: (cue) => seen.cues.push(cue),
  });
  table.open(gameId, play);
  const view = () => seen.views.at(-1);
  const pick = (pattern) => {
    const index = view().options.findIndex(({ label }) => pattern.test(label));
    assert.ok(index >= 0, `${pattern}`);
    table.perform(view().options[index].action, index);
  };
  const toolOf = (pieceId) => ({ type: 'move', move: { kind: 'place', pieceId } });
  return { table, seen, view, pick, place: (pieceId) => table.perform(toolOf(pieceId), 0) };
};

test('todo tabuleiro desenha com tintas conhecidas, tem lugares clicáveis e nome para cada um', () => {
  Object.values(GameId).forEach((gameId) =>
    ROUNDS.forEach((round) => {
      const { size, spots, draw, label } = DESKS[gameId].createBoard(GAMES[gameId].start(round));
      const grid = draw();
      assert.equal(grid.cells.length, size.width * size.height);
      grid.cells.forEach((ink) => assert.ok(ink === null || ink in ART_PALETTE, `${gameId} ${ink}`));
      assert.ok(label.length > 0);
      spots.forEach((spot) => {
        assert.ok(spot.label.length > 0);
        assert.ok(spot.x >= 0 && spot.x + spot.width <= size.width);
        assert.ok(spot.y >= 0 && spot.y + spot.height <= size.height, gameId);
      });
      assert.equal(new Set(spots.map((spot) => spot.label)).size, spots.length);
    }),
  );
});

test('cada mesa chama as próprias peças pelo nome', () => {
  const nounOf = { [MOSAIC]: /^Concha/, [LANTERNS]: /^Lanterna/ };
  PUZZLES.forEach((gameId) => {
    const { view } = setUp(gameId);
    const pieces = view().options.filter(({ picture }) => picture !== undefined);
    assert.equal(pieces.length, GAMES[gameId].SYMBOLS.length);
    pieces.forEach(({ label }) => assert.match(label, nounOf[gameId]));
  });
});

test('mosaico e lanternas se resolvem em todas as rodadas', () => {
  PUZZLES.forEach((gameId) =>
    ROUNDS.forEach((round) => {
      const { pick, place, seen } = setUp(gameId, GAMES[gameId].start(round));
      GAMES[gameId].answersOf(round).forEach(place);
      pick(/Conferir/);
      assert.equal(seen.finished.id, gameId);
      assert.equal(seen.cues.length, GAMES[gameId].answersOf(round).length);
    }),
  );
});

test('errar só mostra onde olhar de novo, e dá para concluir do mesmo jeito', () => {
  PUZZLES.forEach((gameId) => {
    const { pick, place, seen, view } = setUp(gameId);
    const [answer] = GAMES[gameId].answersOf(0);
    place(GAMES[gameId].SYMBOLS.find((symbol) => symbol !== answer));
    pick(/Conferir/);
    assert.equal(seen.finished, null);
    assert.equal(seen.plays.at(-1).cursor, 0);
    assert.doesNotMatch(view().text, /errad|erro|incorret/i);
    pick(/Deixar assim/);
    assert.equal(seen.finished.id, gameId);
  });
});

test('as dicas vão do jeito de pensar até a peça, sem repetir', () => {
  PUZZLES.forEach((gameId) => {
    const { pick, view } = setUp(gameId);
    const hints = [1, 2, 3].map(() => {
      pick(/dica/);
      return view().text;
    });
    assert.equal(new Set(hints).size, 3);
  });
});

test('as cestas aceitam a resposta certa e explicam cada pedido', () => {
  const { table, pick, seen, view } = setUp(BASKETS);
  assert.match(view().text, /Cesta do farol: 6 ao todo, metade de nabos; 2 couves para cada abóbora/);
  const fill = (basket) => Object.entries(basket).forEach(([pattern, times]) =>
    Array.from({ length: times }).forEach(() => pick(new RegExp(`^${pattern}`))),
  );
  fill({ Nabo: 3, Couve: 2, Abóbora: 1 });
  table.turn(1, 0);
  fill({ Nabo: 2, Couve: 2 });
  pick(/Conferir/);
  assert.equal(seen.finished, null);
  assert.match(view().text, /Cesta da praça/);
  fill({ Nabo: 1, Couve: 1, Abóbora: 3 });
  pick(/Conferir/);
  assert.equal(seen.finished.id, BASKETS);
});

test('o arranjo não tem resposta errada, só pede três plantas', () => {
  const { pick, seen } = setUp(BOUQUET);
  pick(/Pronto/);
  assert.equal(seen.finished, null);
  pick(/Girassol/);
  pick(/Samambaia/);
  pick(/Trocar o vaso/);
  pick(/Lavanda/);
  pick(/Pronto/);
  assert.equal(seen.finished.text.split('\n').length, 3);
});

test('guardar avisa quem abriu, recomeçar limpa, e os lugares dão a volta', () => {
  const { table, pick, place, seen, view } = setUp(LANTERNS);
  place('amber');
  table.turn(-1, 0);
  assert.equal(seen.plays.at(-1).cursor, 0);
  table.turn(-1, 0);
  assert.equal(seen.plays.at(-1).cursor, seen.plays.at(-1).filled.length - 1);
  pick(/Recomeçar/);
  assert.ok(seen.plays.at(-1).filled.every((piece) => piece === null));
  assert.ok(view().board.spots.length > 0);
  pick(/Guardar/);
  assert.equal(seen.left, 1);
  assert.equal(table.isOpen(), false);
});
