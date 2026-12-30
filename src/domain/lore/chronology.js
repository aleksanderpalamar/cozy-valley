import { FactId } from './factIds.js';

const event = (id, yearsAgo, title, text, facts) =>
  Object.freeze({ id, yearsAgo, title, text, facts: Object.freeze(facts) });

export const CHRONOLOGY = Object.freeze([
  event('rest-path', 420, 'O caminho dos pousos', 'Gente que hoje ninguém sabe nomear abre um caminho calçado entre a serra e a ladeira, com uma pedra em cada lugar de descanso.', [FactId.REST_PATH, FactId.REST_HEARTH]),
  event('quiet-rests', 340, 'O mato fecha o caminho', 'Os pousos param de receber gente, ninguém sabe por quê. As raízes passam por cima da calçada, sem pressa.', [FactId.REST_PATH, FactId.STONE_RING]),
  event('first-light', 300, 'A primeira luz', 'Os lumeiros acham a nascente e aprendem a guardar luz nos cristais de orvalho. O sino toca uma vez por dia, para avisar que o trabalho acabou.', [FactId.LUMEIROS, FactId.DEW_SPRING]),
  event('stored-light', 160, 'A luz guardada', 'Alto-Lume passa a guardar luz para “um dia”. O sino toca a cada hora, e as mesas vão ficando vazias.', [FactId.STORED_LIGHT]),
  event('lampless-night', 110, 'A Noite sem Lume', 'A nascente enfraquece. O povo decide partir, acende tudo o que guardou e janta junto uma última vez. Vésper toca o sino até o fim.', [FactId.LAMPLESS_NIGHT, FactId.LAST_SUPPER, FactId.LAST_NAME]),
  event('three-agreements', 110, 'Os três combinados', 'Na mesa do jantar, o povo escolhe o que levar de Alto-Lume: escutar, pedir licença e ficar.', [FactId.LAST_SUPPER, FactId.THREE_AGREEMENTS]),
  event('two-paths', 109, 'Dois caminhos', 'Metade desce e funda Flora-Lume em volta da fonte. A outra metade atravessa o mar e promete escutar.', [FactId.FOUNTAIN_STONE, FactId.BOTTLE_LETTER]),
  event('dew-farm', 105, 'A casa do orvalho', 'Vésper segue a água da nascente e constrói a fazenda onde ela brota.', [FactId.FARM_ROOTS]),
  event('first-stone', 91, 'A primeira pedra', 'Alguém de fora chega com sementes de ipê no bolso e não segue viagem. A vila sobe a ladeira, planta a árvore e abre o Alto da Saudade.', [FactId.SEED_TRAVELER, FactId.MEMORY_GARDEN]),
  event('flood-year', 77, 'O ano sem ponte', 'A cheia leva a ponte, e a vila atravessa o rio de barco até levantar outra.', [FactId.OAR_HOUSE]),
  event('new-bridge', 74, 'A ponte nova', 'A vila volta a atravessar o rio a pé. O barco que a levou por três anos some da margem, e cada casa conta um motivo.', [FactId.OAR_HOUSE, FactId.SUNKEN_FERRY]),
  event('first-chair', 69, 'A primeira cadeira', 'O Anacleto faz uma cadeira e não cobra. Quase ninguém se lembra para quem foi.', [FactId.STONE_CHAIR, FactId.WOODWORKER]),
  event('three-friends', 50, 'Na próxima lua', 'Seu avô, Amora e Cora planejam atravessar o mar. A lua certa não chega.', [FactId.THREE_SEATS]),
  event('ledgers', 30, 'Os anos contados', 'Seu avô anota o que rende cada hora e recusa os almoços de domingo.', [FactId.HOUR_LEDGERS]),
  event('dry-year', 14, 'O Ano Seco', 'Sem água não há colheita. Seu avô sobe o morro e, pela primeira vez, passa uma tarde inteira sentado.', [FactId.DRY_YEAR]),
  event('spring-stones', 13, 'Uma pedra por lua', 'Durante onze anos ele limpa a nascente, sem pressa. Embaixo da última pedra está o badalo.', [FactId.GRANDFATHER_WALKS, FactId.GRANDFATHER_LETTER]),
  event('first-sunday', 12, 'O domingo em que ele veio', 'Seu avô volta à mesa da Amora, pede perdão e risca o quarto combinado: “Se falhar, volte.”', [FactId.DRY_YEAR, FactId.FOURTH_AGREEMENT]),
  event('last-walk', 1, 'A última caminhada', 'Uma sopa, um morro e uma madrugada na areia. Depois, a cama de casa.', [FactId.LAST_WALK]),
  event('bell-voice', 0, 'O sino responde', 'Você devolve a voz a Alto-Lume, e uma luz acende do outro lado do mar.', [FactId.BELL_VOICE]),
]);

export const findKnownEvents = ({ exploration }) =>
  CHRONOLOGY.filter(({ facts }) => facts.every((factId) => exploration.facts.includes(factId)));

export const describeAge = ({ yearsAgo }) => {
  if (yearsAgo === 0) return 'Agora';
  return yearsAgo === 1 ? 'No último outono' : `Há uns ${yearsAgo} anos`;
};
