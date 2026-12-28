import { DEPOSITS, isIdentified } from '../domain/cave/deposits.js';
import { Prop } from '../domain/props.js';
import { GAME_HOUR } from '../domain/time/timeConfig.js';

const GAME_DAY = 24 * GAME_HOUR;

const entry = (name, look) => Object.freeze({ name, look });

export const DEPOSIT_CATALOG = Object.freeze({
  [Prop.ROCK]: entry('Pedra comum', 'pedra cinza e lisa'),
  [Prop.ORE]: entry('Veio de cobre', 'pedra com pintas alaranjadas'),
  [Prop.IRON_VEIN]: entry('Veio de ferro', 'pedra com faixas cor de ferrugem'),
  [Prop.QUARTZ_VEIN]: entry('Veio de quartzo', 'pontas claras, como vidro leitoso'),
  [Prop.ROSE_QUARTZ_VEIN]: entry('Quartzo-rosa', 'bloco arredondado cor-de-rosa'),
  [Prop.AMETHYST_VEIN]: entry('Ametista', 'pedra oca, cheia de pontas roxas'),
  [Prop.TOURMALINE_VEIN]: entry('Turmalina', 'varetas verdes, compridas e riscadas'),
  [Prop.SILVER_VEIN]: entry('Veio de prata', 'fios claros enrolados na pedra escura'),
  [Prop.GOLD_VEIN]: entry('Veio de ouro', 'pedra branca com fios amarelos'),
  [Prop.TOPAZ_VEIN]: entry('Topázio imperial', 'cristal alto, cor de fim de tarde'),
  [Prop.RUBBLE]: entry('Pedras soltas', 'pedras empilhadas, com ar passando entre elas'),
});

export const describeDeposit = (state, type) => {
  const { name, look } = DEPOSIT_CATALOG[type];
  return isIdentified(state, type) ? name : `Não sei o nome: ${look}`;
};

export const daysToRenew = (type) => DEPOSITS[type].renewalMs / GAME_DAY;

export const describeVeins = (...types) =>
  types
    .map((type) => {
      const { strikes } = DEPOSITS[type];
      return `${DEPOSIT_CATALOG[type].name}: ${strikes} golpes, volta em ${daysToRenew(type)} dias`;
    })
    .join('\n');
