import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGameState } from '../src/domain/gameState.js';
import { isStarted, noteEvidence, withInquiry } from '../src/domain/inquiry/inquiry.js';
import { CaseId, EvidenceId } from '../src/domain/inquiry/inquiryIds.js';
import { findInquirySigns } from '../src/domain/inquiry/inquirySigns.js';
import { InteractionKind, resolveInteraction } from '../src/domain/interaction.js';
import { INTERIOR_REGIONS } from '../src/domain/interiorRegions.js';
import { findReadingPlaces } from '../src/domain/library/readingPlaces.js';
import { CASES } from '../src/domain/lore/inquiries/cases.js';
import { EVIDENCE } from '../src/domain/lore/inquiries/evidence.js';
import { findPoints } from '../src/domain/points.js';
import { RegionId } from '../src/domain/regionIds.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { TILE_SIZE } from '../src/domain/terrain.js';
import { describeTouchActions } from '../src/input/touchActions.js';
import { describeInteraction } from '../src/world/describeInteraction.js';
import { reachableTiles } from './support/reachableTiles.js';

const LONGEST_FINDING = 400;
const placed = Object.entries(EVIDENCE).filter(([, { place }]) => place);
const hosted = placed.filter(([, { host }]) => host);
const at = (day, hour) => ({ ...createGameState(), clock: { day, minutes: hour * 60 } });
const starting = (caseId, state = at(5, 14)) => withInquiry(state, { started: { [caseId]: 1 } });
const evidenceIn = (state, regionId) =>
  findInquirySigns(state, regionId).filter(({ signId }) => Object.hasOwn(EVIDENCE, signId));
const signOf = (state, evidenceId) =>
  findInquirySigns(state, EVIDENCE[evidenceId].regionId).find(({ signId }) => signId === evidenceId);

const standingTiles = (regionId, { area }) =>
  [...reachableTiles(regionMapOf(regionId))]
    .map((key) => key.split(',').map(Number))
    .map(([column, row]) => ({ x: (column + 0.5) * TILE_SIZE, y: (row + 0.5) * TILE_SIZE }))
    .filter(({ x, y }) => x > area.left - TILE_SIZE && x < area.right + TILE_SIZE && y > area.top - TILE_SIZE && y < area.bottom + TILE_SIZE);

test('cada investigação tem uma única pista de abertura', () => {
  Object.keys(CASES).forEach((caseId) => {
    const openings = placed.filter(([, evidence]) => evidence.caseId === caseId && evidence.isOpening);
    assert.equal(openings.length, 1, caseId);
  });
});

test('antes da primeira pergunta, cada lugar mostra no máximo uma pista', () => {
  Object.values(RegionId).forEach((regionId) =>
    [8, 14, 18, 23].forEach((hour) => {
      const signs = findInquirySigns(at(9, hour), regionId);
      assert.ok(signs.length <= 1, `${regionId} ${signs.map(({ signId }) => signId)}`);
    }),
  );
});

test('as outras pistas aparecem quando existe uma pergunta para elas', () => {
  assert.equal(signOf(at(5, 14), EvidenceId.POT_LID), undefined);
  assert.ok(signOf(starting(CaseId.WIND), EvidenceId.POT_LID));
  assert.equal(signOf(starting(CaseId.WIND), EvidenceId.FOLDED_NOTE), undefined);
  assert.ok(signOf(starting(CaseId.STONES), EvidenceId.FOLDED_NOTE));
});

test('num lugar com vários mistérios, um novo só aparece depois do outro', () => {
  let state = at(5, 14);
  const seen = [];
  for (let [next] = evidenceIn(state, RegionId.CEMETERY); next; next = evidenceIn(state, RegionId.CEMETERY).find(({ signId }) => !seen.includes(signId))) {
    seen.push(next.signId);
    state = noteEvidence(state, next.signId);
  }
  assert.equal(seen.length, 3);
  [CaseId.CHAIR, CaseId.BANKS, CaseId.STANDING].forEach((caseId) => assert.ok(isStarted(state, caseId), caseId));
});

test('dentro de casa, nenhuma pista fica solta no chão', () => {
  placed
    .filter(([, { regionId }]) => Object.hasOwn(INTERIOR_REGIONS, regionId))
    .forEach(([evidenceId, { host }]) => assert.ok(host, evidenceId));
});

test('todo papel e todo caderno moram dentro de alguma coisa', () => {
  const papers = placed.filter(([, { title }]) => /papel|folha|caderno|livro|diário|cartão|ficha|página|cópia|recado/i.test(title));
  assert.ok(papers.length >= 12);
  papers.forEach(([evidenceId, { host }]) => assert.ok(host, evidenceId));
});

test('cada esconderijo é um objeto que existe no mapa, e só guarda uma coisa', () => {
  const spots = hosted.map(([evidenceId, { host, place }]) => {
    const { regionId, column, row } = place;
    const prop = regionMapOf(regionId).props.find((other) => other.column === column && other.row === row);
    assert.equal(prop?.type, host.prop, evidenceId);
    return `${regionId}:${column},${row}`;
  });
  assert.equal(new Set(spots).size, spots.length);
});

test('perto do esconderijo, procurar vem antes do uso comum do móvel, e depois ele volta ao normal', () => {
  hosted.forEach(([evidenceId, { caseId, regionId }]) => {
    const before = starting(caseId);
    const sign = signOf(before, evidenceId);
    const furniture = { books: findReadingPlaces(regionId), points: findPoints(regionId) };
    const tiles = standingTiles(regionId, sign);
    const isFound = tiles.some((position) => {
      const interaction = resolveInteraction(position, { ...furniture, signs: [sign] });
      return interaction?.kind === InteractionKind.SIGN && interaction.signId === evidenceId;
    });
    assert.ok(isFound, evidenceId);
    assert.equal(signOf(noteEvidence(before, evidenceId), evidenceId), undefined, evidenceId);
  });
});

test('o convite fala do móvel, e o achado conta onde estava', () => {
  const sign = signOf(starting(CaseId.STANDING), EvidenceId.FIRST_CARD);
  const interaction = { kind: InteractionKind.SIGN, ...sign };
  assert.equal(describeInteraction(interaction), 'Procurar: Fichário do acervo');
  assert.equal(describeTouchActions({ fishingPhase: null, isBuilding: false, interaction, itemId: null }).primary.label, 'Procurar');
  assert.equal(sign.caption, null);
  assert.equal(sign.text, `${EVIDENCE[EvidenceId.FIRST_CARD].caption} ${EVIDENCE[EvidenceId.FIRST_CARD].text}`);
  hosted.forEach(([evidenceId, { caption, text }]) => assert.ok(caption && `${caption} ${text}`.length <= LONGEST_FINDING, evidenceId));
});
