import { RepairId } from './repairIds.js';
import { REPAIRS } from './repairs.js';

const step = (repairId, text) =>
  Object.freeze({ text, when: Object.freeze({ repaired: [repairId] }), needs: REPAIRS[repairId] });

export const REPAIR_STEPS = Object.freeze([
  step(RepairId.STAIRS, 'Conserte a escada, no térreo do farol'),
  step(RepairId.GEARS, 'Conserte as engrenagens, na casa das máquinas'),
  step(RepairId.LENS, 'Conserte a lente, no alto do farol'),
  step(RepairId.LAMP, 'Abasteça a lamparina, no alto do farol'),
]);
