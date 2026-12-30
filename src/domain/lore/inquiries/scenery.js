import { EvidenceId } from '../../inquiry/inquiryIds.js';
import { RegionId } from '../../regionIds.js';
import { HOME_STONE_TILE } from './stoneEvidence.js';

const ROW_OF_STONES = Object.freeze([24, 27, 30, 33, 39, 42]);
const UNDER_STONES = Object.freeze([
  'Uma pedra da fila. Embaixo dela, terra e uma minhoca ofendida.',
  'Uma pedra da fila. Embaixo dela, um botão de camisa. Fica para o próximo dono.',
  'Uma pedra da fila. Embaixo dela, nada. Nem marca de que alguém tenha procurado.',
  'Uma pedra da fila. Embaixo dela, uma família de tatuzinhos em reunião.',
  'Uma pedra da fila. Embaixo dela, uma semente que ainda não se decidiu.',
  'Uma pedra da fila. Embaixo dela, terra fofa e cheiro de chuva guardada.',
]);

export const ROW_LABEL = 'Pedra da fila';

export const SCENERY = Object.freeze(
  Object.fromEntries(
    ROW_OF_STONES.map((column, index) => [
      `row-stone-${column}`,
      Object.freeze({
        evidenceId: EvidenceId.HOME_STONE,
        label: ROW_LABEL,
        text: UNDER_STONES[index],
        place: Object.freeze({ regionId: RegionId.FARM, column, row: HOME_STONE_TILE[1] }),
      }),
    ]),
  ),
);
