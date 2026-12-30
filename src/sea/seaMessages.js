import { SeaAct } from '../domain/sea/crossings.js';
import { AirLevel } from '../domain/sea/air.js';
import { AirSource } from '../domain/sea/seaState.js';
import { FailureReason } from '../domain/failureReason.js';
import { RegionId } from '../domain/regionIds.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { joinWords } from '../library/wording.js';
import { describeFailure } from '../library/lessonGuide.js';
import { SPECIES } from './speciesCatalog.js';

const AIR_WARNINGS = Object.freeze({
  [AirSource.BREATH]: Object.freeze({
    [AirLevel.HALF]: 'Metade do fôlego. Ainda dá tempo de olhar mais um pouco.',
    [AirLevel.LOW]: 'O fôlego está curto. Hora de subir com calma.',
    [AirLevel.LAST]: 'Últimos segundos de fôlego. Suba agora.',
  }),
  [AirSource.TANK]: Object.freeze({
    [AirLevel.HALF]: 'Metade do ar do cilindro. Comece a pensar na volta.',
    [AirLevel.LOW]: 'Pouco ar no cilindro. Procure o caminho de subir.',
    [AirLevel.LAST]: 'O ar do cilindro está no fim. Suba agora.',
  }),
});

const SAFE_RETURNS = Object.freeze({
  [RegionId.OPEN_SEA]: 'O ar acabou, e você subiu devagar até o bote. Está tudo com você. Respire à vontade.',
  [RegionId.BEACH]: 'O ar acabou, e você subiu devagar até o píer. Está tudo com você. Respire à vontade.',
});

const ARRIVALS = Object.freeze({
  [SeaAct.EMBARK]: 'Você está no Volta-Já. O cilindro se enche sozinho quando você embarca.',
  [SeaAct.LAND]: 'De volta ao píer. O Volta-Já ficou bem amarrado.',
});

export const describeAirWarning = ({ source, level }) => AIR_WARNINGS[source][level] ?? null;

export const describeSafeReturn = (regionId) => SAFE_RETURNS[regionId];

export const describeArrival = (act) => ARRIVALS[act] ?? '';

export const describeSighting = (speciesId) => `${SPECIES[speciesId].name}! Anotado no diário, em Vida no mar.`;

export const labelSighting = (speciesId) => `Observar: ${SPECIES[speciesId].kind.split(' ')[0].toLowerCase()}`;

const nameMissing = (missing) => joinWords(missing.map((itemId) => ITEM_CATALOG[itemId].name.toLowerCase()));

export const describeRefusal = (state, check) =>
  check.reason === FailureReason.NEEDS_DIVING_GEAR
    ? `Lá embaixo é mais fundo. Falta na mochila: ${nameMissing(check.missing)}.`
    : describeFailure(state, check);
