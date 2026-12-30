import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONDITIONS } from '../src/domain/conditions.js';
import { SketchId, CaseId, EvidenceId, EvidenceOrigin, Mechanic, PuzzleFamily, PuzzleId, SourceKind } from '../src/domain/inquiry/inquiryIds.js';
import { MECHANICS } from '../src/domain/inquiry/mechanics.js';
import { ClueId } from '../src/domain/legends/legendIds.js';
import { LessonId } from '../src/domain/library/libraryIds.js';
import { sourceOf } from '../src/domain/library/books.js';
import { CASES, PUZZLES } from '../src/domain/lore/inquiries/cases.js';
import { EVIDENCE } from '../src/domain/lore/inquiries/evidence.js';
import { INQUIRY_LINES } from '../src/domain/lore/inquiries/inquiryLines.js';
import { SCENERY } from '../src/domain/lore/inquiries/scenery.js';
import { CLUES } from '../src/domain/lore/legends/clues.js';
import { ENCOUNTERS } from '../src/domain/lore/legends/encounters.js';
import { findReadingPlaces } from '../src/domain/library/readingPlaces.js';
import { NpcId } from '../src/domain/npcs.js';
import { POINTS } from '../src/domain/points.js';
import { composeLine } from '../src/domain/protagonist/composeLine.js';
import { createProtagonist } from '../src/domain/protagonist/protagonist.js';
import { narratorVoice } from '../src/domain/protagonist/voice.js';
import { RegionId } from '../src/domain/regionIds.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { reachableTiles, tileKey } from './support/reachableTiles.js';

const LONGEST_TEXT = 330;
const evidence = Object.entries(EVIDENCE);
const puzzles = Object.entries(PUZZLES);
const cases = Object.entries(CASES);
const lines = Object.values(INQUIRY_LINES).flat();
const endings = cases.flatMap(([, { endings: all }]) => Object.values(all));
const texts = [
  ...evidence.map(([, { text }]) => text),
  ...Object.values(SCENERY).map(({ text }) => text),
  ...puzzles.flatMap(([, { prompt, hints, miss, solved }]) => [prompt, ...hints, miss, solved]),
  ...cases.flatMap(([, { goal, report, epilogue }]) => [goal, report, epilogue]),
  ...endings.flatMap(({ reply, trace, strain }) => [reply, trace, ...(strain ? [strain.reply] : [])]),
  ...lines.map(({ text }) => text),
];

test('cada identificador tem conteúdo, e cada conteúdo tem identificador', () => {
  assert.deepEqual(Object.keys(EVIDENCE).sort(), Object.values(EvidenceId).sort());
  assert.deepEqual(Object.keys(CASES).sort(), Object.values(CaseId).sort());
  assert.deepEqual(Object.keys(PUZZLES).sort(), Object.values(PuzzleId).sort());
  assert.deepEqual(Object.keys(INQUIRY_LINES).sort(), Object.values(NpcId).sort());
  assert.ok(cases.length >= 3);
});

test('pistas, moradores, livros, lugares e relações existem', () => {
  evidence.forEach(([evidenceId, entry]) => {
    assert.ok(Object.values(EvidenceOrigin).includes(entry.origin), evidenceId);
    assert.ok(entry.title && entry.text && entry.context, evidenceId);
    assert.ok(CASES[entry.caseId], evidenceId);
    if (entry.regionId !== null) assert.ok(Object.values(RegionId).includes(entry.regionId), evidenceId);
    if (entry.source === SourceKind.TALK) assert.ok(Object.values(NpcId).includes(entry.npcId), evidenceId);
    entry.sketches.forEach((id) => assert.ok(Object.values(SketchId).includes(id), id));
    entry.relatedIds.forEach((id) => {
      assert.notEqual(id, evidenceId);
      assert.equal(EVIDENCE[id].caseId, entry.caseId, `${evidenceId} → ${id}`);
    });
    if (entry.lessonId) assert.ok(sourceOf(entry.lessonId), evidenceId);
  });
});

test('condições de pistas e falas usam nomes que existem', () => {
  const catalogs = { knows: LessonId, clues: ClueId, investigating: CaseId, finished: CaseId, reconciled: CaseId };
  [...evidence.map(([, { when }]) => when), ...lines.map(({ when }) => when)].forEach((when) =>
    Object.entries(when).forEach(([condition, value]) => {
      assert.ok(CONDITIONS.includes(condition), condition);
      if (condition === 'ended') {
        Object.entries(value).forEach(([caseId, endingId]) => assert.ok(CASES[caseId].endings[endingId], endingId));
      }
      if (!(condition in catalogs)) return;
      value.forEach((id) => assert.ok(Object.values(catalogs[condition]).includes(id), id));
    }),
  );
});

test('toda pista à mostra fica em chão livre, alcançável e longe de outros objetos', () => {
  const traces = cases.map(([id, { tracePlace }]) => [`${id}-trace`, { place: tracePlace }]);
  const mine = [...evidence.filter(([, { place, host }]) => place && !host), ...Object.entries(SCENERY)];
  const others = [...Object.values(CLUES), ...Object.values(ENCOUNTERS)].filter(({ place }) => place);
  [...mine, ...traces].forEach(([id, { place }]) => {
    assert.ok(reachableTiles(regionMapOf(place.regionId)).has(tileKey(place)), `${id} ${tileKey(place)}`);
    const isClose = (other, limit) =>
      other.regionId === place.regionId && Math.hypot(other.column - place.column, other.row - place.row) <= limit;
    Object.values(POINTS).forEach((point) => assert.ok(!isClose(point, 2), `${id} ${point.label}`));
    others.forEach((other) => assert.ok(!isClose(other.place, 2), `${id} ${other.label}`));
    findReadingPlaces(place.regionId).forEach((shelf) =>
      assert.ok(!isClose({ regionId: place.regionId, ...shelf }, 1.5), `${id} ${shelf.label}`),
    );
  });
  mine.forEach(([id, { place }]) =>
    mine.forEach(([otherId, other]) => {
      if (id === otherId || other.place.regionId !== place.regionId) return;
      assert.ok(Math.hypot(other.place.column - place.column, other.place.row - place.row) >= 3, `${id} ${otherId}`);
    }),
  );
});

test('cada desafio é bem-formado, com solução aceita, três dicas e família', () => {
  puzzles.forEach(([puzzleId, puzzle]) => {
    const { isAnswer, isComplete, isRight, empty } = MECHANICS[puzzle.mechanic];
    const solutions = {
      [Mechanic.ORDER]: () => puzzle.solutions,
      [Mechanic.PICK]: () => puzzle.solutions,
      [Mechanic.MATCH]: () => [Object.fromEntries(Object.entries(puzzle.accepts).map(([slot, [first]]) => [slot, first]))],
      [Mechanic.COUNT]: () => puzzle.accepts,
    }[puzzle.mechanic]();
    solutions.forEach((answer) => {
      assert.ok(isAnswer(puzzle, answer) && isComplete(puzzle, answer) && isRight(puzzle, answer), puzzleId);
    });
    assert.equal(isRight(puzzle, empty(puzzle)), false, puzzleId);
    if (puzzle.slots) assert.deepEqual(Object.keys(puzzle.accepts).sort(), Object.keys(puzzle.slots).sort());
    assert.equal(puzzle.hints.length, 3, puzzleId);
    assert.ok(Object.values(PuzzleFamily).includes(puzzle.family), puzzleId);
    puzzle.after.forEach((id) => assert.equal(PUZZLES[id].caseId, puzzle.caseId));
    puzzle.needs.forEach(({ lead, evidenceIds }) => {
      assert.ok(lead && evidenceIds.length > 0, puzzleId);
      evidenceIds.forEach((id) => assert.equal(EVIDENCE[id].caseId, puzzle.caseId, id));
    });
  });
  assert.deepEqual([...new Set(puzzles.map(([, { family }]) => family))].sort(), Object.values(PuzzleFamily).sort());
});

test('nenhum desafio depende dele mesmo, nem em círculo', () => {
  const visit = (puzzleId, path = []) => {
    assert.ok(!path.includes(puzzleId), [...path, puzzleId].join(' → '));
    PUZZLES[puzzleId].after.forEach((earlier) => visit(earlier, [...path, puzzleId]));
  };
  Object.keys(PUZZLES).forEach((puzzleId) => visit(puzzleId));
});

test('cada investigação junta fontes diferentes e termina de três jeitos humanos', () => {
  cases.forEach(([caseId, { puzzles: own, endings: all, confidantId, tracePlace }]) => {
    const needed = Object.values(own).flatMap(({ needs }) => needs.flatMap(({ evidenceIds }) => evidenceIds));
    const origins = new Set(needed.map((id) => EVIDENCE[id].origin));
    assert.ok(origins.size >= 2, caseId);
    assert.ok(Object.keys(own).length >= 3, caseId);
    assert.ok(Object.keys(all).length >= 3, caseId);
    assert.ok(Object.values(NpcId).includes(confidantId));
    assert.ok(Object.values(RegionId).includes(tracePlace.regionId));
    Object.keys(all).forEach((endingId) =>
      assert.ok(lines.some(({ when }) => when.ended?.[caseId] === endingId), `${caseId} ${endingId}`),
    );
  });
});

const permutations = (list) =>
  list.length === 0 ? [[]] : list.flatMap((entry, index) => permutations(list.toSpliced(index, 1)).map((rest) => [entry, ...rest]));
const assignments = ({ slots, pieces }) =>
  permutations(Object.keys(pieces)).map((order) => Object.fromEntries(Object.keys(slots).map((slot, index) => [slot, order[index]])));

test('os cinco sinais só têm uma leitura que respeita todas as pistas', () => {
  const puzzle = PUZZLES[PuzzleId.FIVE_MARKS];
  const read = (evidenceId, meaning) => EVIDENCE[evidenceId].sketches.toReversed().map((sketch) => meaning[sketch]);
  const isCoherent = (meaning) => {
    const lake = read(EvidenceId.LAKE_STONE, meaning);
    const isLake = lake[0] === 'water' && lake.toSorted().join() === 'light,path,water';
    const isDoor = read(EvidenceId.DOOR_STONE, meaning).join() === 'house,path,light';
    return isLake && isDoor && read(EvidenceId.SEAT_STONE, meaning).join() === 'wait,light';
  };
  const readings = assignments(puzzle).filter(isCoherent);
  assert.equal(readings.length, 1);
  assert.ok(MECHANICS[Mechanic.MATCH].isRight(puzzle, readings[0]));
  assert.deepEqual([read(EvidenceId.HOME_STONE, readings[0])], PUZZLES[PuzzleId.HOME_MESSAGE].solutions);
});

test('as duas regras da Cora identificam os três sinais', () => {
  const puzzle = PUZZLES[PuzzleId.OLD_SIGNALS];
  const isCoherent = (answer) =>
    Object.entries(puzzle.slotSketches).every(([slot, notes]) => {
      const isFirm = notes[0] === SketchId.LOW_NOTE;
      const isWarning = notes[0] === notes.at(-1);
      return (answer[slot] === 'firm') === isFirm && (answer[slot] === 'high') === isWarning;
    });
  const readings = assignments(puzzle).filter(isCoherent);
  assert.equal(readings.length, 1);
  assert.ok(MECHANICS[Mechanic.MATCH].isRight(puzzle, readings[0]));
});

test('a ordem das taquaras segue a canção, e a pedra do recado é a da conta', () => {
  const voices = { [SketchId.LOW_NOTE]: 'long', [SketchId.HIGH_NOTE]: 'short', [SketchId.MIDDLE_NOTE]: 'middle' };
  [EvidenceId.THREE_NOTES, EvidenceId.JASMIM_SONG].forEach((id) =>
    assert.deepEqual([EVIDENCE[id].sketches.map((note) => voices[note])], PUZZLES[PuzzleId.REED_VOICES].solutions),
  );
  const { place } = EVIDENCE[EvidenceId.HOME_STONE];
  const row = [place, ...Object.values(SCENERY).map((stone) => stone.place)].toSorted((a, b) => a.column - b.column);
  const [count] = PUZZLES[PuzzleId.LANTERN_COUNT].accepts;
  assert.equal(row.indexOf(place) + 1, count);
  assert.equal(24 / 6 + 1, count);
});

test('os textos são curtos, únicos, sem susto, segredo ou lição pronta', () => {
  assert.equal(new Set(texts).size, texts.length);
  texts.forEach((text) => {
    assert.ok(text.length <= LONGEST_TEXT, `${text.length}: ${text}`);
    assert.doesNotMatch(text, /sangue|morte|matar|matou|cadáver|demôni|diab|inferno|maldi[tç]|fantasma|terror|arma\b|pecado/i);
    assert.doesNotMatch(text, /Vésper|Ano Seco|badalo|Noite sem Lume|lumeiro|combinados|terceiro prato|Sêneca/i);
    assert.doesNotMatch(text, /a moral da história|aprenda que|a lição é|você deve/i);
    assert.doesNotMatch(text, /(Saci|Iara)[^.]*(levou|sumiu com|encantou)[^.]*avô/i);
  });
});

test('as falas se adaptam ao nome, e o diário não guarda marcas de texto', () => {
  const voice = narratorVoice(createProtagonist({ name: 'Ari' }));
  texts.forEach((text) => assert.doesNotMatch(composeLine(text, voice), /[{}]/));
  evidence.forEach(([id, { text }]) => assert.doesNotMatch(text, /[{}]/, id));
  cases.forEach(([id, { epilogue }]) => assert.doesNotMatch(epilogue, /[{}]/, id));
});

test('dicas vão do jeito de olhar até as relações, sem dizer a resposta logo de cara', () => {
  puzzles.forEach(([puzzleId, { hints, solved }]) => hints.forEach((hint) => assert.notEqual(hint, solved, puzzleId)));
  assert.doesNotMatch(PUZZLES[PuzzleId.LANTERN_COUNT].hints.join(' '), /cinco|\b5\b/i);
});
