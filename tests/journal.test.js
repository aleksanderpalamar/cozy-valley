import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FailureReason } from '../src/domain/failureReason.js';
import { createGameState } from '../src/domain/gameState.js';
import { CaseId, EvidenceId, SketchId } from '../src/domain/inquiry/inquiryIds.js';
import { addReference, createDraft, dropReference, findNote, moveNote, removeNote, saveNote } from '../src/domain/journal/journal.js';
import { NOTE_LIMITS, NoteKind, cleanLine, cleanText } from '../src/domain/journal/noteText.js';
import { RefKind, isReference } from '../src/domain/journal/references.js';
import { RegionId } from '../src/domain/regionIds.js';

const write = (state, details) => saveNote(state, createDraft(details));

test('uma anotação guarda título, texto, tipo, investigação e hora', () => {
  const { state, noteId } = write(createGameState(), { title: ' O  sino ', text: 'Tocou\r\ntrês vezes ', kind: NoteKind.HYPOTHESIS, caseId: CaseId.RIVER });
  const { day, minutes } = createGameState().clock;
  assert.deepEqual(findNote(state, noteId), {
    noteId: 1, title: 'O sino', text: 'Tocou\ntrês vezes', kind: 'hypothesis', caseId: CaseId.RIVER, refs: [], day, minutes: Math.floor(minutes),
  });
});

test('editar troca o conteúdo sem criar outra nem mudar a data', () => {
  const first = write(createGameState(), { text: 'um' }).state;
  const later = { ...first, clock: { day: 9, minutes: 10 } };
  const edited = saveNote(later, { ...findNote(later, 1), text: 'dois' }).state;
  assert.equal(edited.journal.notes.length, 1);
  assert.deepEqual([edited.journal.notes[0].text, edited.journal.notes[0].day], ['dois', 1]);
});

test('apagar e reorganizar mexem só na anotação escolhida, e números não se repetem', () => {
  let state = ['a', 'b', 'c'].reduce((next, text) => write(next, { text }).state, createGameState());
  const order = () => state.journal.notes.map(({ text }) => text).join('');
  assert.equal(order(), 'cba');
  state = moveNote(state, 1, -1);
  assert.equal(order(), 'cab');
  assert.equal(moveNote(state, 3, -1), state);
  assert.equal(moveNote(state, 99, 1), state);
  state = removeNote(state, 3);
  assert.equal(order(), 'ab');
  assert.equal(removeNote(state, 3), state);
  assert.equal(write(state, { text: 'd' }).noteId, 4);
});

test('código escrito numa anotação continua sendo só texto', () => {
  const text = '<img src=x onerror=alert(1)> {{nome}} javascript:alert(1)';
  assert.equal(write(createGameState(), { text }).state.journal.notes[0].text, text);
});

test('caracteres escondidos somem, acentos e emojis ficam, e o corte não parte um emoji', () => {
  assert.equal(cleanText('a\u0000b\u202Ec\u200Bd\te', 20), 'abcde');
  assert.equal(cleanLine('duas\nlinhas\tjuntas', 40), 'duas linhas juntas');
  assert.equal(cleanText('são João 🌽', 40), 'são João 🌽');
  assert.equal(cleanText('🌽🌽🌽', 2), '🌽🌽');
  [null, undefined, 3, {}].forEach((value) => assert.equal(cleanText(value, 9), ''));
});

test('há limites, e anotação em branco não é guardada', () => {
  assert.equal(write(createGameState(), { title: '  ', text: '\n\n' }).reason, FailureReason.NOTE_EMPTY);
  const long = write(createGameState(), { title: 'x'.repeat(500), text: 'y'.repeat(9000) }).state.journal.notes[0];
  assert.deepEqual([long.title.length, long.text.length], [NOTE_LIMITS.title, NOTE_LIMITS.text]);
  let state = createGameState();
  for (let index = 0; index < NOTE_LIMITS.notes; index += 1) state = write(state, { text: `${index}` }).state;
  assert.equal(write(state, { text: 'mais uma' }).reason, FailureReason.JOURNAL_FULL);
  assert.equal(saveNote(state, { ...findNote(state, 5), text: 'editar ainda pode' }).ok, true);
});

test('referências são conferidas, e um símbolo pode se repetir para formar sequência', () => {
  const glyph = { kind: RefKind.SKETCH, id: SketchId.BEADS };
  const place = { kind: RefKind.REGION, id: RegionId.RUINS };
  let draft = [glyph, glyph, place, place].reduce(addReference, createDraft());
  assert.deepEqual(draft.refs, [glyph, glyph, place]);
  draft = dropReference(draft, 0);
  assert.deepEqual(draft.refs, [glyph, place]);
  for (let index = 0; index < 30; index += 1) draft = addReference(draft, glyph);
  assert.equal(draft.refs.length, NOTE_LIMITS.refs);
  assert.ok(isReference({ kind: RefKind.EVIDENCE, id: EvidenceId.POT_LID }));
  assert.ok(isReference({ kind: RefKind.MOMENT, day: 2, minutes: 30 }));
  assert.ok(isReference({ kind: RefKind.CHAPTER, bookId: 'path-signs', chapterId: 'wind' }));
  [null, 'x', {}, { kind: 'constructor' }, { kind: RefKind.EVIDENCE, id: 'toString' }, { kind: RefKind.REGION, id: 'lua' }, { kind: RefKind.MOMENT, day: 0, minutes: 3 }, { kind: RefKind.MOMENT, day: 1, minutes: 5000 }, { kind: RefKind.CHAPTER, bookId: 'constructor', chapterId: 'x' }].forEach((reference) =>
    assert.equal(isReference(reference), false, JSON.stringify(reference)),
  );
});
