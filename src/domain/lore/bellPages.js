import { DayPeriod } from '../time/dayPeriod.js';

export const HANGING_TEXT =
  'Você ergue o badalo com as duas mãos. O gancho, aberto há tanto tempo, aceita o bronze com um clique macio, como se ele só tivesse saído para almoçar. A corda desce até a sua mão.';

export const FIRST_TOLL_PAGES = Object.freeze([
  'BLÉÉÉM. O som atravessa a praça, desce pela mata e volta devagar. Os seis braseiros acendem, azuis, como se esperassem só por isso.',
  'Lá longe, para os lados do mar, uma luz pisca. Uma, duas, três vezes. Alguém do outro lado da água ainda sabia responder.',
  'Você fica com a corda na mão até o último eco. Ninguém precisou correr, e o escuro ficou mais perto de um abraço. Era isto que o vovô queria que você ouvisse. O resto da vila também ouviu.',
]);

const during = (text, ...periods) => Object.freeze({ text, when: Object.freeze({ periods }) });

export const TOLL_PAGES = Object.freeze([
  Object.freeze({
    text: 'BLÉÉÉM. No meio do dia, o vale levanta a cabeça, confere que está tudo bem e volta ao que fazia.',
  }),
  during('BLÉÉÉM. O orvalho treme nas pedras, e o primeiro pássaro responde meio fora do tom.', DayPeriod.DAWN),
  during(
    'BLÉÉÉM. É o toque antigo, de uma vez por dia: o trabalho acabou. Lá embaixo, uma porta fecha, uma panela abre, e ninguém tem pressa.',
    DayPeriod.DUSK,
  ),
  during(
    'BLÉÉÉM, bem de leve, para não acordar ninguém. No mar, a luz pisca três vezes: boa noite para você também.',
    DayPeriod.NIGHT,
    DayPeriod.LATE_NIGHT,
  ),
]);
