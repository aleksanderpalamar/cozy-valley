import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PHYSIQUE_ICONS, PHYSIQUE_ICON_SIZE } from '../src/creation/art/physiqueShapes.js';
import { createDraft } from '../src/creation/draft.js';
import { SUGGESTED_LOOKS } from '../src/creation/suggestions.js';
import { isOffered, listOffers } from '../src/domain/protagonist/fitting.js';
import { FacialHair, HairStyle, Headwear, LOOK_OPTIONS, LOOK_PARTS, LookPart } from '../src/domain/protagonist/lookCatalog.js';
import { PHYSIQUES, Physique } from '../src/domain/protagonist/physique.js';
import { createProtagonist } from '../src/domain/protagonist/protagonist.js';
import { ART_PALETTE } from '../src/library/art/inks.js';

const { FEMININE, MASCULINE } = Physique;
const offered = (physique, part) => listOffers(physique, part);

test('toda oferta está no catálogo, e toda opção é oferecida a alguém', () => {
  LOOK_PARTS.forEach((part) => {
    const offers = PHYSIQUES.flatMap((physique) => offered(physique, part));
    assert.deepEqual(new Set(offers), new Set(LOOK_OPTIONS[part]), part);
  });
  PHYSIQUES.forEach((physique) =>
    LOOK_PARTS.forEach((part) =>
      assert.ok(isOffered(physique, part, SUGGESTED_LOOKS[physique][part]), `${physique} ${part}`),
    ),
  );
});

test('o masculino ganha cabelos novos, duas barbas e dois bigodes; o lacinho é do feminino', () => {
  const novelties = offered(MASCULINE, LookPart.HAIR_STYLE).filter(
    (style) => !isOffered(FEMININE, LookPart.HAIR_STYLE, style),
  );
  assert.equal(novelties.length, 5);
  assert.equal(offered(MASCULINE, LookPart.FACIAL_HAIR).length, 5);
  assert.deepEqual(offered(FEMININE, LookPart.FACIAL_HAIR), [FacialHair.NONE]);
  assert.equal(isOffered(FEMININE, LookPart.HEADWEAR, Headwear.BOW), true);
  assert.equal(isOffered(MASCULINE, LookPart.HEADWEAR, Headwear.BOW), false);
});

test('trocar de aparência guarda o que só serve na outra', () => {
  const draft = createDraft();
  draft.wear('headwear', Headwear.BOW);
  draft.embody(MASCULINE);
  assert.equal(draft.look.headwear, Headwear.NONE);
  draft.wear('facialHair', FacialHair.FULL_BEARD);
  draft.wear('hairStyle', HairStyle.QUIFF);
  assert.equal(draft.hasFacialHair, true);
  draft.embody(FEMININE);
  assert.deepEqual([draft.hasFacialHair, draft.look.hairStyle], [false, HairStyle.BRAIDS]);
  draft.embody(MASCULINE);
  assert.deepEqual([draft.hasFacialHair, draft.look.hairStyle], [true, HairStyle.QUIFF]);
});

test('a barba acompanha a cor do cabelo até ganhar a própria', () => {
  const draft = createDraft();
  draft.wear('hairColor', 'black');
  assert.equal(draft.look.facialHairColor, 'black');
  draft.wear('facialHairColor', 'silver');
  draft.wear('hairColor', 'honey');
  assert.equal(draft.look.facialHairColor, 'silver');
  const revised = createDraft(draft.protagonist);
  revised.wear('hairColor', 'red');
  assert.equal(revised.look.facialHairColor, 'silver');
});

test('uma partida antiga mantém o penteado que tinha, mesmo fora da lista', () => {
  const look = { ...SUGGESTED_LOOKS[MASCULINE], hairStyle: HairStyle.BRAIDS };
  const current = createProtagonist({ physique: MASCULINE, look });
  assert.deepEqual(createDraft(current).protagonist, current);
});

test('os símbolos de aparência são diferentes, inteiros e com cor', () => {
  const icons = PHYSIQUES.map((physique) => PHYSIQUE_ICONS[physique]);
  icons.forEach((rows) => {
    assert.equal(rows.length, PHYSIQUE_ICON_SIZE);
    rows.forEach((row) => {
      assert.equal(row.length, PHYSIQUE_ICON_SIZE);
      [...row].forEach((ink) => assert.ok(ink === '.' || ink in ART_PALETTE, ink));
    });
  });
  assert.notDeepEqual(icons[0], icons[1]);
});
