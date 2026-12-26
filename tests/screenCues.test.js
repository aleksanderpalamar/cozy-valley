import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createCueFollower } from '../src/audio/createCueFollower.js';
import { FishingPhase } from '../src/domain/fishing.js';
import { cueOfLine } from '../src/domain/soundscape/fishingCues.js';
import { createBagCue, cueOfPanel, cueOfReader } from '../src/domain/soundscape/screenCues.js';
import { NatureCall, SoundCue } from '../src/domain/soundscape/soundCues.js';

const listen = (nameCue, screens) => {
  const heard = [];
  screens.forEach(createCueFollower(nameCue, (cue) => heard.push(cue)));
  return heard;
};

test('uma conversa abre, escolhe, confirma, recusa e fecha com sons diferentes', () => {
  const panel = { text: 'Oi!', selected: 0, isError: false };
  assert.deepEqual(
    listen(cueOfPanel, [
      panel,
      { ...panel, selected: 1 },
      { ...panel, text: 'Tudo bem?' },
      { ...panel, text: 'Faltam moedas', isError: true },
      null,
      null,
    ]),
    [SoundCue.OPEN, SoundCue.SELECT, SoundCue.CONFIRM, SoundCue.REFUSE, SoundCue.CLOSE],
  );
});

test('o baú abre e fecha como baú, e a mochila, como mochila', () => {
  const bag = { page: 'items', text: '', selected: 0, held: null };
  const chest = { ...bag, page: 'chest' };
  assert.deepEqual(listen(createBagCue('chest'), [chest, { ...chest, selected: 3 }, null, bag, null]), [
    SoundCue.CHEST_OPEN,
    SoundCue.SELECT,
    SoundCue.CHEST_CLOSE,
    SoundCue.OPEN,
    SoundCue.CLOSE,
  ]);
});

test('redesenhar a mesma tela não repete o som', () => {
  const panel = { text: 'Oi!', selected: 0 };
  assert.deepEqual(listen(cueOfPanel, [panel, { ...panel }, { ...panel }]), [SoundCue.OPEN]);
});

test('a pesca soa no lançamento, na água, na fisgada e ao recolher', () => {
  const { CASTING, WAITING, BITE, REELING } = FishingPhase;
  const phases = [
    { phase: CASTING },
    { phase: CASTING, remainingMs: 3 },
    { phase: WAITING },
    { phase: BITE },
    { phase: REELING, hits: 0 },
    { phase: REELING, hits: 1 },
    { phase: REELING, hits: 1, misses: 1 },
    null,
    null,
  ];
  assert.deepEqual(listen(cueOfLine, phases), [
    SoundCue.CAST,
    SoundCue.SPLASH,
    SoundCue.BITE,
    SoundCue.REEL,
    SoundCue.REEL,
    SoundCue.REEL,
  ]);
});

test('o livro abre, vira a página, escolhe e fecha com sons diferentes', () => {
  const page = { page: 'reading', title: 'Solo', number: 1, text: 'a', selected: 0, held: null, isError: false };
  assert.deepEqual(
    listen(cueOfReader, [page, { ...page, selected: 1 }, { ...page, number: 2, text: 'b' }, null]),
    [SoundCue.OPEN, SoundCue.SELECT, NatureCall.PAGE, SoundCue.CLOSE],
  );
});
