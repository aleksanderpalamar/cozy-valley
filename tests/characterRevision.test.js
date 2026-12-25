import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createDraft } from '../src/creation/draft.js';
import { Topic, confide, meet } from '../src/domain/acquaintance.js';
import { NpcId } from '../src/domain/npcs.js';
import { GENDERS, Gender } from '../src/domain/protagonist/gender.js';
import { PHYSIQUES, Physique } from '../src/domain/protagonist/physique.js';
import {
  Agreement,
  PRONOUN_KINDS,
  PronounKind,
  createPronouns,
} from '../src/domain/protagonist/pronouns.js';
import { createProtagonist } from '../src/domain/protagonist/protagonist.js';
import { createCharacterFlow } from '../src/saves/characterFlow.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { SaveChoice } from '../src/saves/saveMessages.js';
import { createSaveMenu } from '../src/saves/saveMenu.js';
import { SlotId } from '../src/saves/slots.js';
import { createSlotScenario } from './support/slotScenario.js';

const { FIRST, SECOND } = SlotId;
const ILE = { kind: PronounKind.CUSTOM, subject: 'ile', possessive: 'dile', agreement: Agreement.NEUTRAL };
const pronounsOf = (kind) => (kind === PronounKind.CUSTOM ? ILE : createPronouns(kind));

const speakAs = (draft, pronouns) => {
  draft.addressAs(pronouns.kind);
  if (pronouns.kind === PronounKind.CUSTOM) draft.spell(pronouns);
};

const createScenario = async (t) => {
  const scenario = await createSlotScenario(t, { [FIRST]: 10, [SECOND]: 20 });
  const character = createCharacterFlow({ store: scenario.store, dialog: scenario.dialog });
  const menu = createSaveMenu({ ...scenario, character, onRestart() {}, onLeave() {} });
  await scenario.session.resume(FIRST);
  return { ...scenario, menu };
};

test('escolher pronomes não mexe em mais nada, e nada mexe neles', () => {
  PRONOUN_KINDS.forEach((kind) => {
    const draft = createDraft();
    speakAs(draft, pronounsOf(kind));
    const { name, physique, gender, look } = createProtagonist();
    assert.deepEqual(draft.protagonist, { name, physique, gender, look, pronouns: pronounsOf(kind) });
    PHYSIQUES.forEach((option) => draft.embody(option));
    GENDERS.forEach((option) => draft.identify(option));
    draft.wear('hairStyle', 'afro');
    draft.rename('Maria');
    draft.restoreLook();
    assert.deepEqual(draft.protagonist.pronouns, pronounsOf(kind));
  });
});

test('pronome personalizado incompleto segura o começo, e trocar de opção libera', () => {
  const draft = createDraft();
  draft.addressAs(PronounKind.CUSTOM);
  assert.equal(draft.protagonist, null);
  assert.ok(draft.pronounProblem);
  draft.spell({ subject: 'ile' });
  assert.equal(draft.protagonist, null);
  draft.spell({ possessive: 'dile' });
  assert.deepEqual(draft.protagonist.pronouns, ILE);
  draft.spell({ subject: '<b>' });
  assert.equal(draft.protagonist, null);
  draft.addressAs(PronounKind.HE);
  assert.equal(draft.pronounProblem, null);
  assert.deepEqual(draft.protagonist.pronouns, { kind: PronounKind.HE });
  draft.addressAs('constructor');
  assert.deepEqual(draft.protagonist.pronouns, { kind: PronounKind.HE });
});

test('a revisão começa com as escolhas atuais', () => {
  const ari = createProtagonist({
    name: 'Lua',
    physique: Physique.TYPE_B,
    gender: Gender.NON_BINARY,
    pronouns: ILE,
    look: { skin: 'brown', hairStyle: 'afro', hairColor: 'black', outfit: 'plum', scarf: 'sea', headwear: 'none' },
  });
  assert.deepEqual(createDraft(ari).protagonist, ari);
});

test('revisar pelo menu guarda as escolhas no mesmo slot, sem tocar no progresso', async (t) => {
  const { menu, script, store, autosave, recordsOf } = await createScenario(t);
  store.update(confide(meet(store.state, NpcId.CORA), NpcId.CORA, Topic.PRONOUNS));
  const before = store.state;
  const other = recordsOf(SECOND);
  for (const physique of PHYSIQUES) {
    for (const gender of GENDERS) {
      for (const kind of PRONOUN_KINDS) {
        script.push(SaveChoice.CHARACTER, ({ draft, start }) => {
          draft.rename('Lua');
          draft.embody(physique);
          draft.identify(gender);
          speakAs(draft, pronounsOf(kind));
          return start.choice;
        });
        await menu.open();
        const { protagonist, confidences, ...world } = store.state;
        const { protagonist: _, confidences: __, ...expected } = before;
        assert.deepEqual(world, expected);
        assert.deepEqual(
          [protagonist.name, protagonist.physique, protagonist.gender, protagonist.pronouns],
          ['Lua', physique, gender, pronounsOf(kind)],
        );
        await autosave.save();
        const sealed = recordsOf(FIRST).current;
        assert.deepEqual(sealed.data.protagonist, protagonist);
        assert.equal(createSaveCodec().open(sealed).ok, true);
      }
    }
  }
  assert.deepEqual(recordsOf(SECOND), other);
});

test('voltar da revisão, ou deixá-la inválida, não muda a personagem', async (t) => {
  const { menu, script, store } = await createScenario(t);
  const before = store.state;
  script.push(SaveChoice.CHARACTER, ({ draft }) => {
    draft.rename('Outra');
    return SaveChoice.CLOSE;
  });
  await menu.open();
  assert.equal(store.state, before);
  script.push(SaveChoice.CHARACTER, ({ draft, start }) => {
    draft.rename('<img src=x>');
    return start.choice;
  });
  await menu.open();
  assert.equal(store.state, before);
});
