import { CaseId } from '../../inquiry/inquiryIds.js';
import { PointId } from '../../pointIds.js';
import { Prop } from '../../props.js';
import { RegionId } from '../../regionIds.js';
import { Season } from '../../time/calendar.js';
import { DayPeriod } from '../../time/dayPeriod.js';
import { at, point } from '../describePoint.js';
import { FactId } from '../factIds.js';

const { DAWN, DUSK, NIGHT, LATE_NIGHT } = DayPeriod;
const { AUTUMN, WINTER } = Season;
const place = (prop, column, row, width) => at(RegionId.FOREST, prop, column, row, width);

export const FOREST_POINTS = Object.freeze({
  [PointId.FOREST_SIGN]: point('Placa da mata', place(Prop.SIGN, 66, 24), [
    { text: 'Letra do Nilo: “Mata dos Pousos. Ruínas: siga a trilha até a luz ficar grande. Clareira: atravesse o córrego. Se cansar, sente. Os bancos são para isso mesmo.” Embaixo, menor: “O nome eu inventei. Os pousos, não.”' },
  ]),
  [PointId.FOREST_GATE_STONE]: point('Pedra da entrada', place(Prop.REST_STONE, 63, 24), [
    { text: 'Uma pedra em pé, da altura do seu peito. No meio há três gomos gravados, quase lisos. O chão em volta está fundo, como fica na frente de uma porta usada por muito tempo.' },
    { when: { periods: [DAWN, DUSK] }, text: 'A luz chega de lado e desenha o que o meio-dia esconde: três gomos, um embaixo do outro. Mais abaixo há marcas de dedos. Quem passava encostava a mão.' },
  ], { facts: [FactId.REST_PATH] }),
  [PointId.FOREST_HIGH_STONE]: point('Pedra do Alto', place(Prop.REST_STONE, 57, 6), [
    { text: 'Outra pedra em pé, igual à da entrada. Daqui a mata inteira aparece embaixo, copa por copa. Quem escolheu este lugar gostava de saber quanto ainda faltava andar.' },
  ], { facts: [FactId.REST_PATH] }),
  [PointId.FOREST_OLD_STONE]: point('Pedra do Pouso Velho', place(Prop.REST_STONE, 7, 10), [
    { text: 'O musgo tomou metade da pedra. A outra metade continua limpa, do lado de onde vinha gente. Encostada nela, uma lasca de pinheiro ainda cheira a resina.' },
  ], { facts: [FactId.REST_PATH] }),
  [PointId.FOREST_LEANING_STONE]: point('Pedra deitada de lado', place(Prop.LEANING_STONE, 15, 8), [
    { text: 'Esta pedra já ficou em pé. Hoje se apoia no chão, como quem cochila. É pequena demais para marcar caminho: devia ser a placa do fogão. Dá para ler um galho aberto. O resto a chuva levou.' },
  ]),
  [PointId.FOREST_HEARTH]: point('Fogão de pedras', place(Prop.OLD_HEARTH, 11, 8, 2), [
    { text: 'Oito pedras em roda, queimadas por dentro. Na cinza velha há cascas de pinhão. Muita gente comeu aqui. O lugar mais liso fica do lado contrário ao vento.' },
    { when: { seasons: [WINTER] }, text: 'A neve cobriu a mata, mas dentro da roda de pedras o chão ficou à mostra. Há cascas de pinhão na cinza velha. Dá vontade de esticar as mãos, mesmo sem fogo nenhum.' },
  ], { facts: [FactId.REST_HEARTH] }),
  [PointId.FOREST_RING_STONE]: point('Roda das cinco pedras', place(Prop.RING_STONE, 13, 23), [
    { text: 'Cinco pedras em roda, cada uma de um tamanho. A maior tem dois anéis gravados e, no chão ao lado, riscos fundos. Não parece um muro nem uma casa. Parece um lugar de se encontrar.' },
    { when: { periods: [NIGHT, LATE_NIGHT] }, text: 'À noite as cinco pedras parecem gente parada, conversando baixo. Você chega perto, e são pedras. A sensação de ter interrompido alguém demora um pouco mais para ir embora.' },
  ], { facts: [FactId.STONE_RING] }),
  [PointId.FOREST_IMBUIA]: point('Imbuia velha', place(Prop.GREAT_IMBUIA, 29, 9, 3), [
    { text: 'Cinco pessoas de mãos dadas talvez dessem a volta no tronco. Há bromélias nos galhos, musgo na casca e um oco do tamanho de uma porta. Ela já era grande quando a pedra mais velha da mata foi posta em pé.' },
    { when: { seasons: [AUTUMN] }, text: 'A imbuia solta folhas sem pressa, uma de cada vez. No oco da raiz juntou um montinho delas, macio como cama. A árvore é mais velha do que qualquer história que contam daqui.' },
  ], { facts: [FactId.OLD_IMBUIA] }),
  [PointId.FOREST_ROOTS]: point('Raízes sobre a calçada', place(Prop.GNARLED_ROOTS, 36, 24), [
    { text: 'As raízes passam por cima de pedras encaixadas à mão. Era uma calçada. A mata não arrancou nada: foi pondo as raízes por cima, com jeito, como quem cobre alguém que dormiu.' },
  ], { facts: [FactId.REST_PATH] }),
  [PointId.FOREST_PINE_ROOTS]: point('Raízes do pinhal', place(Prop.GNARLED_ROOTS, 22, 47), [
    { text: 'Entre as raízes, a calçada antiga aparece de novo e some logo adiante. Ela não termina. Só está mais embaixo.' },
  ]),
  [PointId.FOREST_MORTAR]: point('Pedra de pilar', place(Prop.GRINDING_STONE, 61, 41), [
    { text: 'Uma pedra com uma cova lisa no meio, feita de tanto socar. Guarda água de chuva. Cabem nela dois punhados de pinhão, ou o céu inteiro, se você olhar de cima.' },
  ], { facts: [FactId.REST_HEARTH] }),
  [PointId.FOREST_CAIRN]: point('Pilha de pedrinhas', place(Prop.CAIRN, 45, 46), [
    { text: 'Quatro pedras lisas, uma em cima da outra, na beira da água. As de baixo têm musgo. A de cima, não: alguém passou por aqui há menos tempo. Seu avô também juntava pedras perto de nascente. Pode ser dele. Pode ser de qualquer pessoa.' },
    { when: { finished: [CaseId.STANDING] }, text: 'A pilha continua igual. Você põe uma pedrinha ao lado, e não em cima. Quem vier depois decide o resto.' },
  ]),
});
