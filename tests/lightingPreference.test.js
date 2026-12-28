import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createFrameWatch } from '../src/domain/illumination/frameWatch.js';
import { LightQuality, limitsOf, suggestQuality } from '../src/domain/illumination/quality.js';
import { LIGHTING_NAME, chooseAppearance, describeAppearance } from '../src/illumination/appearanceMenu.js';
import { createLightSwitch } from '../src/illumination/lightSwitch.js';
import { LightingIssue, LightingMode, createLighting } from '../src/illumination/lightingPreference.js';

const { LOW, MEDIUM, HIGH } = LightQuality;

const createStorage = (values = {}) => ({
  values,
  getItem: (key) => values[key] ?? null,
  setItem: (key, value) => {
    values[key] = value;
  },
});

const createChoice = ({ storage = createStorage(), isSupported = true, suggestedQuality = MEDIUM } = {}) =>
  createLighting(() => storage, { isSupported: () => isSupported, suggestedQuality });

test('a iluminação original é o padrão em qualquer aparelho', () => {
  assert.equal(createChoice().isActive, false);
  assert.equal(createChoice({ suggestedQuality: LOW }).mode, LightingMode.CLASSIC);
});

test('a escolha fica guardada fora dos saves e volta ao recarregar', () => {
  const storage = createStorage();
  const lighting = createChoice({ storage });
  lighting.setMode(LightingMode.ADVANCED);
  lighting.setQuality(HIGH);
  const reopened = createChoice({ storage });
  assert.deepEqual([reopened.mode, reopened.quality, reopened.isActive], [LightingMode.ADVANCED, HIGH, true]);
});

test('sem WebGL a opção explica o motivo e não pode ser ligada', () => {
  const lighting = createChoice({ isSupported: false });
  lighting.setMode(LightingMode.ADVANCED);
  assert.equal(lighting.isActive, false);
  const { text, options } = describeAppearance(lighting, 'close');
  assert.match(text, /WebGL/);
  assert.deepEqual(options.map(({ choice }) => choice), ['close']);
});

test('a lentidão baixa a qualidade aos poucos e depois volta ao original, sem mexer na escolha', () => {
  const storage = createStorage();
  const lighting = createChoice({ storage });
  lighting.setMode(LightingMode.ADVANCED);
  lighting.setQuality(HIGH);
  const seen = [1, 2, 3].map(() => {
    lighting.ease();
    return [lighting.activeQuality, lighting.isActive];
  });
  assert.deepEqual(seen, [[MEDIUM, true], [LOW, true], [LOW, false]]);
  assert.equal(lighting.issue, LightingIssue.TOO_SLOW);
  assert.equal(createChoice({ storage }).quality, HIGH);
  lighting.setMode(LightingMode.ADVANCED);
  assert.deepEqual([lighting.isActive, lighting.activeQuality], [true, HIGH]);
});

test('uma falha da placa de vídeo devolve a iluminação original', () => {
  const lighting = createChoice();
  lighting.setMode(LightingMode.ADVANCED);
  lighting.fail();
  assert.equal(lighting.isActive, false);
  assert.match(describeAppearance(lighting, 'close').text, /iluminação original/);
});

test('a janela de aparência liga, muda a qualidade e só fecha quando se escolhe voltar', async () => {
  const lighting = createChoice();
  const answers = [LightingMode.ADVANCED, LOW, 'close'];
  const asked = [];
  const dialog = { ask: async (question) => (asked.push(question), answers.shift()) };
  await chooseAppearance({ dialog, lighting, closeChoice: 'close' });
  assert.equal(LIGHTING_NAME, 'Iluminação avançada (Ray Tracing 2D)');
  assert.ok(asked.every(({ text }) => text.startsWith(LIGHTING_NAME)));
  assert.deepEqual(asked.map(({ options }) => options.length), [3, 6, 6]);
  assert.deepEqual([lighting.isActive, lighting.quality], [true, LOW]);
});

test('aparelhos simples começam na qualidade baixa e cada nível tem limites próprios', () => {
  assert.equal(suggestQuality({ isTouch: true, cores: 8 }), LOW);
  assert.equal(suggestQuality({ isTouch: false, cores: 2 }), LOW);
  assert.equal(suggestQuality({ isTouch: false, cores: 12 }), MEDIUM);
  const [low, medium, high] = [LOW, MEDIUM, HIGH].map(limitsOf);
  assert.ok(low.lights < medium.lights && medium.lights < high.lights);
  assert.ok(low.rays < medium.rays && medium.rays < high.rays);
});

test('a vigilância ignora quadros bons e pausas, mas percebe lentidão contínua', () => {
  const run = (frameMs, frames) => {
    let strains = 0;
    const watch = createFrameWatch(() => {
      strains += 1;
    });
    Array.from({ length: frames }).forEach(() => watch.record(frameMs));
    return strains;
  };
  assert.equal(run(16.7, 2000), 0);
  assert.equal(run(900, 1), 0);
  assert.equal(run(50, 90), 1);
  assert.ok(run(400, 30) >= 1);
});

test('depois de uma falha dá para tentar de novo, e desligar solta tudo', () => {
  const lighting = createChoice();
  const log = [];
  let isBroken = true;
  const lightSwitch = createLightSwitch({
    readWanted: () => (lighting.isActive ? lighting.activeQuality : null),
    turnOn: (level) => {
      if (isBroken) throw new Error('shader recusado');
      log.push(`liga ${level}`);
      return { destroy: () => log.push('solta') };
    },
    onOriginal: () => log.push('original'),
    onFailure: lighting.fail,
  });
  const choose = (mode) => {
    lighting.setMode(mode);
    lightSwitch.follow();
    lightSwitch.follow();
  };
  choose(LightingMode.ADVANCED);
  assert.equal(lighting.issue, LightingIssue.FAILED);
  isBroken = false;
  choose(LightingMode.ADVANCED);
  choose(LightingMode.CLASSIC);
  assert.deepEqual(log, ['original', 'liga medium', 'solta', 'original']);
  assert.equal(lightSwitch.current, null);
});
