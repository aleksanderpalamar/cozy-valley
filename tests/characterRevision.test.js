import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createDraft } from '../src/creation/draft.js';
import { meet } from '../src/domain/acquaintance.js';
import { NpcId } from '../src/domain/npcs.js';
import { PHYSIQUES, Physique } from '../src/domain/protagonist/physique.js';
import { createProtagonist } from '../src/domain/protagonist/protagonist.js';
import { createCharacterFlow } from '../src/saves/characterFlow.js';
import { createSaveCodec } from '../src/saves/saveCodec.js';
import { SaveChoice } from '../src/saves/saveMessages.js';
import { createSaveMenu } from '../src/saves/saveMenu.js';
import { SlotId } from '../src/saves/slots.js';
import { createSlotScenario } from './support/slotScenario.js';

const { FIRST, SECOND } = SlotId;

const createScenario = async (t) => {
  const scenario = await createSlotScenario(t, { [FIRST]: 10, [SECOND]: 20 });
  const character = createCharacterFlow({ store: scenario.store, dialog: scenario.dialog });
  const menu = createSaveMenu({ ...scenario, character, onRestart() {}, onLeave() {} });
  await scenario.session.resume(FIRST);
  return { ...scenario, menu };
};

test('a revisão começa com as escolhas atuais', () => {
  const ari = createProtagonist({
    name: 'Lua',
    physique: Physique.MASCULINE,
    look: {
      skin: 'brown',
      hairStyle: 'afro',
      hairColor: 'black',
      facialHair: 'full-beard',
      facialHairColor: 'silver',
      outfit: 'plum',
      headwear: 'hat',
      neckwear: 'neckerchief',
      accessoryColor: 'sea',
    },
  });
  assert.deepEqual(createDraft(ari).protagonist, ari);
});

test('revisar pelo menu guarda as escolhas no mesmo slot, sem tocar no progresso', async (t) => {
  const { menu, script, store, autosave, recordsOf } = await createScenario(t);
  store.update(meet(store.state, NpcId.CORA));
  const { protagonist: _, ...before } = store.state;
  const other = recordsOf(SECOND);
  for (const physique of PHYSIQUES) {
    script.push(SaveChoice.CHARACTER, ({ draft, start }) => {
      draft.rename('Lua');
      draft.embody(physique);
      return start.choice;
    });
    await menu.open();
    const { protagonist, ...world } = store.state;
    assert.deepEqual(world, before);
    assert.deepEqual([protagonist.name, protagonist.physique], ['Lua', physique]);
    await autosave.save();
    const sealed = recordsOf(FIRST).current;
    assert.deepEqual(sealed.data.protagonist, protagonist);
    assert.equal(createSaveCodec().open(sealed).ok, true);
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
