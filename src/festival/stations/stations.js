import { ActivityId, KEEPSAKE_STATION } from '../../domain/festival/festivalIds.js';
import { createDanceStation } from './danceStation.js';
import { createGameStation } from './gameStation.js';
import { createKeepsakeStation } from './keepsakeStation.js';
import { createOfferingStation } from './offeringStation.js';
import { createRestStation } from './restStation.js';
import { createSeedStation } from './seedStation.js';
import { createTreatStation } from './treatStation.js';

const createFor = (create, activityIds) => (tools) =>
  activityIds.map((activityId) => [activityId, create(activityId, tools)]);

const LISTS = Object.freeze([
  createFor(createGameStation, [
    ActivityId.BOUQUET,
    ActivityId.MOSAIC,
    ActivityId.BASKETS,
    ActivityId.LANTERNS,
  ]),
  createFor(createOfferingStation, [ActivityId.COMMUNITY_BED, ActivityId.SHARED_TABLE]),
  createFor(createTreatStation, [ActivityId.REFRESHMENTS, ActivityId.CAULDRON]),
  createFor(createRestStation, [ActivityId.SUNSET, ActivityId.QUIET_LIGHTS]),
  (tools) => [
    [ActivityId.SEED_SWAP, createSeedStation(tools)],
    [ActivityId.DANCE, createDanceStation(tools)],
    [KEEPSAKE_STATION, createKeepsakeStation(tools)],
  ],
]);

export const createStations = (tools) => Object.fromEntries(LISTS.flatMap((list) => list(tools)));

export const STATION_LABELS = Object.freeze({
  [ActivityId.BOUQUET]: 'Fazer um arranjo de flores',
  [ActivityId.SEED_SWAP]: 'Trocar sementes',
  [ActivityId.COMMUNITY_BED]: 'Plantar no canteiro de todos',
  [ActivityId.MOSAIC]: 'Ver o mosaico na areia',
  [ActivityId.REFRESHMENTS]: 'Provar algo fresco',
  [ActivityId.SUNSET]: 'Sentar e olhar',
  [ActivityId.BASKETS]: 'Arrumar as cestas da colheita',
  [ActivityId.SHARED_TABLE]: 'Chegar à mesa comprida',
  [ActivityId.LANTERNS]: 'Pendurar lanternas',
  [ActivityId.CAULDRON]: 'Provar o caldo',
  [ActivityId.DANCE]: 'Chegar perto da roda',
  [ActivityId.QUIET_LIGHTS]: 'Sentar perto das luzes',
  [KEEPSAKE_STATION]: 'Ver a cesta das lembranças',
});
