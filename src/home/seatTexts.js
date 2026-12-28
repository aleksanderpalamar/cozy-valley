import { FurnitureKind } from '../domain/home/furnitureKinds.js';
import { isNightAt } from '../domain/time/dayPeriod.js';

const OPENINGS = Object.freeze({
  [FurnitureKind.CHAIR]: 'A cadeira range um pouco e aceita o seu peso.',
  [FurnitureKind.STOOL]: 'O banquinho é baixo. Daqui a casa parece maior.',
  [FurnitureKind.BENCH]: 'Sobra lugar no banco, como sempre sobrou.',
  [FurnitureKind.ROCKING_CHAIR]: 'A cadeira vai e volta. O assoalho acompanha, baixinho.',
  [FurnitureKind.HAMMOCK]: 'A rede balança um pouco e depois decide ficar quieta.',
});

const DAY_THOUGHTS = Object.freeze([
  'A luz da janela anda devagar pelo chão. Você não precisa alcançar.',
  'Cada coisa aqui já esteve em outro lugar. Todas cabem.',
  'Você repara na madeira: as marcas antigas e as novas ficam bem juntas.',
  'Lá fora há trabalho. Aqui dentro há esta cadência, e ela também conta.',
]);

const NIGHT_THOUGHTS = Object.freeze([
  'A casa estala enquanto esfria. É o jeito dela de se deitar.',
  'O fogo faz sombras compridas. Nenhuma tem pressa.',
  'O escuro da janela devolve o seu reflexo, com cara de quem chegou.',
]);

export const describeSitting = (kind, clock, count) => {
  if (count === 0) return OPENINGS[kind];
  const thoughts = isNightAt(clock) ? NIGHT_THOUGHTS : DAY_THOUGHTS;
  return thoughts[(count - 1) % thoughts.length];
};
