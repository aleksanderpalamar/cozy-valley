import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createDraft } from '../src/creation/draft.js';
import { SUGGESTED_LOOKS } from '../src/creation/suggestions.js';
import { resolvePreviewFrame, turn } from '../src/creation/previewPose.js';
import { createGameState } from '../src/domain/gameState.js';
import { GENDERS, Gender } from '../src/domain/protagonist/gender.js';
import { PHYSIQUES, Physique } from '../src/domain/protagonist/physique.js';
import { PronounKind, createPronouns } from '../src/domain/protagonist/pronouns.js';
import { createProtagonist, isProtagonist } from '../src/domain/protagonist/protagonist.js';
import { SaveChoice } from '../src/saves/saveMessages.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { SlotId } from '../src/saves/slots.js';
import { createSlotScenario, pick } from './support/slotScenario.js';

const { FIRST, SECOND, THIRD } = SlotId;
const FLORA = createProtagonist({
  name: 'Flora',
  physique: Physique.TYPE_B,
  gender: Gender.NON_BINARY,
  pronouns: createPronouns(PronounKind.THEY),
  look: {
    skin: 'brown',
    hairStyle: 'afro',
    hairColor: 'black',
    outfit: 'plum',
    scarf: 'sea',
    headwear: 'none',
  },
});

const dress = (choice, { name, physique, gender, pronouns, look } = FLORA) => ({ draft }) => {
  draft.rename(name);
  draft.embody(physique);
  draft.identify(gender);
  draft.addressAs(pronouns.kind);
  Object.entries(look).forEach(([part, option]) => draft.wear(part, option));
  return choice;
};
const savedIn = ({ recordsOf }, slotId) => recordsOf(slotId).current?.data?.protagonist ?? null;

test('o rascunho começa no padrão, aceita escolhas e volta à aparência original', () => {
  const draft = createDraft();
  assert.deepEqual(draft.protagonist, createProtagonist());
  dress(null)({ draft });
  assert.deepEqual(draft.protagonist, FLORA);
  draft.wear('hairColor', 'neon');
  draft.wear('fur', 'snow');
  draft.identify('constructor');
  draft.embody(Gender.NON_BINARY);
  assert.deepEqual(draft.protagonist, FLORA);
  draft.restoreLook();
  assert.deepEqual(draft.protagonist, {
    ...FLORA,
    look: SUGGESTED_LOOKS[FLORA.physique],
  });
  draft.rename('<b>');
  assert.equal(draft.protagonist, null);
  assert.ok(draft.problem);
});

test('toda identidade combina com todo tipo, e uma escolha nunca muda a outra', () => {
  PHYSIQUES.forEach((physique) =>
    GENDERS.forEach((gender) => {
      const draft = createDraft();
      draft.identify(gender);
      draft.embody(physique);
      const { name, look } = draft;
      GENDERS.forEach((other) => {
        draft.identify(other);
        assert.deepEqual([draft.physique, draft.name, draft.look], [physique, name, look]);
      });
      draft.identify(gender);
      PHYSIQUES.forEach((other) => {
        draft.embody(other);
        assert.deepEqual([draft.gender, draft.name], [gender, name]);
      });
    }),
  );
});

test('sem escolha, a identidade fica não informada', () => {
  const draft = createDraft();
  PHYSIQUES.forEach((physique) => {
    draft.embody(physique);
    assert.equal(draft.protagonist.gender, Gender.UNDISCLOSED);
  });
});

test('cada tipo começa com um penteado, e o escolhido vale para os dois', () => {
  const draft = createDraft();
  const [first, second] = PHYSIQUES.map((physique) => draft.lookOn(physique).hairStyle);
  assert.notEqual(first, second);
  draft.wear('hairStyle', 'afro');
  draft.wear('outfit', 'plum');
  PHYSIQUES.forEach((physique) => {
    draft.embody(physique);
    assert.deepEqual([draft.look.hairStyle, draft.look.outfit], ['afro', 'plum']);
    assert.deepEqual(draft.lookOn(physique), draft.look);
  });
  draft.restoreLook();
  assert.deepEqual(draft.look, SUGGESTED_LOOKS[draft.physique]);
});

test('toda combinação é salva no próprio slot e volta igual ao continuar', async (t) => {
  const combinations = PHYSIQUES.flatMap((physique) =>
    GENDERS.map((gender) => createProtagonist({ ...FLORA, physique, gender })),
  );
  for (const protagonist of combinations) {
    const { games, script, session, store, ...scenario } = await createSlotScenario(t);
    script.push(pick(SECOND), dress(SaveChoice.START, protagonist));
    await games.startNew();
    const { protagonist: _, climate, ...fresh } = store.state;
    const { protagonist: __, climate: ___, ...standard } = createGameState();
    assert.deepEqual(fresh, standard);
    assert.deepEqual(savedIn(scenario, SECOND), protagonist);
    await session.close();
    await session.resume(SECOND);
    assert.deepEqual(store.state.protagonist, protagonist);
    await session.close();
  }
});

test('a prévia gira por todas as direções, anda e pisca', () => {
  let facing = 'down';
  const seen = [1, 2, 3, 4].map(() => (facing = turn(facing, 1)));
  assert.deepEqual([new Set(seen).size, facing], [4, 'down']);
  assert.equal(turn(turn('left', 1), -1), 'left');
  const framesOver = (pose, ms) =>
    new Set(Array.from({ length: ms / 50 }, (_, index) => resolvePreviewFrame(pose, index * 50)));
  assert.deepEqual(framesOver({ facing: 'down', isWalking: false }, 5_000), new Set([0, 3]));
  assert.deepEqual(framesOver({ facing: 'right', isWalking: true }, 1_000), new Set([13, 12, 14]));
});

test('a partida nova nasce com o nome e a aparência escolhidos, só no seu slot', async (t) => {
  const scenario = await createSlotScenario(t, { [FIRST]: 10 });
  const before = scenario.recordsOf(FIRST);
  scenario.script.push(pick(THIRD), dress(SaveChoice.START));
  assert.notEqual(await scenario.games.startNew(), null);
  assert.deepEqual(savedIn(scenario, THIRD), FLORA);
  assert.deepEqual(scenario.store.state.protagonist, FLORA);
  assert.deepEqual(scenario.recordsOf(FIRST), before);
});

test('voltar ou fechar a criação não grava nada e guarda o rascunho para a próxima tentativa', async (t) => {
  const scenario = await createSlotScenario(t);
  scenario.script.push(pick(FIRST), dress(SaveChoice.CLOSE), pick(SECOND), null);
  assert.equal(await scenario.games.startNew(), null);
  [FIRST, SECOND, THIRD].forEach((slotId) => assert.equal(savedIn(scenario, slotId), null));
  assert.deepEqual(scenario.asked[3].draft.protagonist, FLORA);
  assert.deepEqual(scenario.store.state.protagonist, createProtagonist());
});

test('em slot ocupado a troca só acontece na última confirmação, e desistir volta à criação', async (t) => {
  const scenario = await createSlotScenario(t, { [FIRST]: 10 });
  const before = scenario.recordsOf(FIRST);
  scenario.script.push(pick(FIRST), dress(SaveChoice.START), SaveChoice.CLOSE, ({ draft }) => {
    assert.deepEqual(scenario.recordsOf(FIRST), before);
    assert.deepEqual(draft.protagonist, FLORA);
    return SaveChoice.CLOSE;
  });
  assert.equal(await scenario.games.startNew(), null);
  assert.deepEqual(scenario.recordsOf(FIRST), before);

  scenario.script.push(pick(FIRST), dress(SaveChoice.START), SaveChoice.REPLACE);
  assert.notEqual(await scenario.games.startNew(), null);
  assert.deepEqual(savedIn(scenario, FIRST), FLORA);
});

test('nome inválido nunca começa uma partida', async (t) => {
  const scenario = await createSlotScenario(t);
  scenario.script.push(pick(FIRST), dress(SaveChoice.START, { ...FLORA, name: '<img src=x>' }));
  assert.equal(await scenario.games.startNew(), null);
  assert.equal(savedIn(scenario, FIRST), null);
});

test('falha ao gravar avisa, não começa e guarda o rascunho', async (t) => {
  const scenario = await createSlotScenario(t);
  scenario.script.push(pick(FIRST), (content) => {
    scenario.database.slot(FIRST).failure = new Error('cheio');
    return dress(SaveChoice.START)(content);
  }, () => {
    scenario.database.slot(FIRST).failure = null;
    return null;
  });
  assert.equal(await scenario.games.startNew(), null);
  assert.equal(savedIn(scenario, FIRST), null);
});

test('sem armazenamento, a personagem também pode ser criada', async (t) => {
  const scenario = await createSlotScenario(t);
  scenario.database.slot(SECOND).failure = new Error('disco');
  scenario.script.push(SaveChoice.PLAY_UNSAVED, dress(SaveChoice.START));
  assert.notEqual(await scenario.games.startNew(), null);
  assert.deepEqual(scenario.store.state.protagonist, FLORA);
});

test('continuar, exportar, importar e recuperar preservam cada personagem', async (t) => {
  const scenario = await createSlotScenario(t, { [SECOND]: 20 });
  const { games, backups, files, script, session, shelf, database, store, downloads } = scenario;
  script.push(pick(FIRST), dress(SaveChoice.START));
  await games.startNew();
  script.push(pick(FIRST));
  await backups.exportBackup();
  await session.close();

  await session.resume(SECOND);
  assert.deepEqual(store.state.protagonist, createProtagonist());
  await session.close();
  await session.resume(FIRST);
  assert.deepEqual(store.state.protagonist, FLORA);
  await session.close();

  files.picked = JSON.stringify(downloads[0].save);
  script.push(pick(THIRD));
  assert.equal(await backups.importBackup(), THIRD);
  assert.deepEqual(savedIn(scenario, THIRD), FLORA);

  await shelf.vaultOf(THIRD).peek();
  await shelf.vaultOf(THIRD).replace(database.slot(SECOND).slots.current.data);
  database.slot(THIRD).slots.current.checksum = 'quebrado';
  await session.resume(THIRD);
  assert.deepEqual(store.state.protagonist, FLORA);
});

test('os slots mostram o nome e a aparência de cada partida', async (t) => {
  const { games, script, asked } = await createSlotScenario(t, { [SECOND]: 20 });
  script.push(pick(FIRST), dress(SaveChoice.START));
  await games.startNew();
  await games.continueGame();
  const [first, second, third] = asked.at(-1).slots;
  assert.deepEqual([first.title, first.protagonist], ['Flora', FLORA]);
  assert.deepEqual([second.title, second.protagonist], ['Ari', createProtagonist()]);
  assert.deepEqual([third.title, third.protagonist], ['Vazio', createProtagonist()]);
});

test('um save sem protagonista ganha a personagem padrão e mais nada muda', async (t) => {
  const { database } = await createSlotScenario(t, { [FIRST]: 145 });
  const { protagonist, ...data } = database.slot(FIRST).slots.current.data;
  const old = createSaveCodec({ version: 10, migrations: {}, findIssues: () => [] });
  const { ok, save } = createSaveCodec().open(structuredClone(old.seal({ data, revision: 2, savedAt: 5 })));
  assert.equal(ok, true);
  const { protagonist: added, ...kept } = save.data;
  assert.deepEqual(added, createProtagonist({ name: 'Raposinha' }));
  assert.deepEqual(kept, structuredClone(data));
});

test('aparência ou nome adulterado deixa o save inválido, mesmo com o resumo refeito', async (t) => {
  const { database } = await createSlotScenario(t, { [FIRST]: 145 });
  const { data } = database.slot(FIRST).slots.current;
  const { physique, gender, pronouns, look } = data.protagonist;
  const seal = (protagonist) =>
    createSaveCodec({ findIssues: () => [] }).seal({ data: { ...data, protagonist }, revision: 1, savedAt: 1 });
  assert.equal(createSaveCodec().open(seal(data.protagonist)).ok, true);
  [
    { name: '<script>', physique, gender, pronouns, look },
    { name: 'Flora', physique, gender, pronouns, look: { ...look, skin: 'neon' } },
    { name: 'Flora', physique, gender, pronouns, look: { ...look, speed: 2 } },
    { name: 'Flora', physique, gender, pronouns },
    { name: 'Flora', physique, pronouns, look },
    { name: 'Flora', gender, pronouns, look },
    { name: 'Flora', physique, gender: 'neon', pronouns, look },
    { name: 'Flora', physique, gender, look },
    null,
  ].forEach((protagonist) => assert.equal(createSaveCodec().open(seal(protagonist)).ok, false));
});
