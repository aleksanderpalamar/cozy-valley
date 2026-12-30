import { CaseId } from '../../inquiry/inquiryIds.js';
import { PointId } from '../../pointIds.js';
import { Prop } from '../../props.js';
import { RegionId } from '../../regionIds.js';
import { DayPeriod } from '../../time/dayPeriod.js';
import { at, point } from '../describePoint.js';
import { FactId } from '../factIds.js';

const { NIGHT, LATE_NIGHT } = DayPeriod;
const { SEA_SHALLOWS, SEA_REEF, SEA_WRECK, SEA_BLUE, SEA_DEEP } = RegionId;
const MARK = 'Pedra com sinais';
const SIGNS = Object.freeze({ facts: [FactId.SEA_MARKS] });
const AFTER_STONES = Object.freeze({ finished: [CaseId.STONES] });
const AFTER_FERRY = Object.freeze({ finished: [CaseId.FERRY] });

export const SEA_POINTS = Object.freeze({
  [PointId.SEA_SHALLOW_MARK]: point(MARK, at(SEA_SHALLOWS, Prop.SEA_MARK, 9, 9), [
    { text: 'Uma pedra em pé no fundo, da sua altura. No meio há dois telhadinhos gravados, um embaixo do outro. A água gastou o resto. Do alto do píer, ninguém imagina que ela está aqui.' },
    { when: AFTER_STONES, text: 'Dois telhadinhos. Nas pedras lá de cima você já viu esse sinal perto de luz. Aqui, embaixo da água, pode querer dizer a mesma coisa. Pode também ser outra gente, com outro costume.' },
  ], SIGNS),
  [PointId.SEA_SHALLOW_TRAP]: point('Covo antigo', at(SEA_SHALLOWS, Prop.FISH_TRAP, 13, 21), [
    { text: 'Uma armadilha de palha trançada, sem fundo e sem porta. Os peixes entram, olham e saem. Alguém a abriu dos dois lados antes de deixá-la aqui.' },
  ]),
  [PointId.SEA_SHALLOW_JAR]: point('Pote com iniciais', at(SEA_SHALLOWS, Prop.CLAY_JAR, 24, 25), [
    { text: 'No barro há três letras riscadas com prego: um A, um C e outra que a água lixou até sumir. Embaixo, uma lua. Três pessoas treinaram aqui para alguma coisa.' },
    { when: { facts: [FactId.THREE_SEATS] }, text: 'A de Amora, C de Cora. A terceira letra a água lixou, mas você sabe quem era. Foi aqui que os três aprenderam a prender o ar, para a tal viagem da próxima lua. Embaixo das letras, a lua continua inteira.' },
  ]),
  [PointId.SEA_REEF_MARK]: point(MARK, at(SEA_REEF, Prop.SEA_MARK, 36, 12), [
    { text: 'Outra pedra em pé, no meio dos corais. Aqui o sinal é um galho aberto. Os corais cresceram em volta da pedra inteira, menos do lado gravado. Ou alguém o limpa, ou os peixes gostam de beliscar ali.' },
  ], SIGNS),
  [PointId.SEA_REEF_SLAB]: point('Laje caída', at(SEA_REEF, Prop.SUNKEN_SLAB, 46, 29), [
    { text: 'Uma laje de pedra clara, com a beirada chanfrada e quatro linhas de letras quase lisas. Dá para sentir com o dedo, não para ler. Caiu de um barco, ou foi posta aqui. A areia não conta.' },
    { when: { facts: [FactId.BOTTLE_LETTER] }, text: 'Pedra clara, beirada chanfrada, letras em fila. Lembra o jeito de Alto-Lume. Metade daquele povo atravessou o mar, dizem. Uma pedra pesada é das primeiras coisas que se larga no caminho. É só um palpite seu.' },
  ]),
  [PointId.SEA_WRECK_BOAT]: point('Barco no fundo', at(SEA_WRECK, Prop.SUNKEN_BOAT, 20, 12, 7), [
    { text: 'Um barco largo, de travessia, pousado na areia como se esperasse passageiro. No banco há riscos em grupos de cinco, muitos: idas e voltas. Os peixes entram por um lado e saem pelo outro, sem pagar.' },
    { when: AFTER_FERRY, text: 'O barco da cheia. Três anos de idas e voltas, contadas no banco. Agora ele não sai do lugar, e o movimento continua. Dentro dele alguma coisa pisca, some e pisca outra vez.' },
  ], { facts: [FactId.SUNKEN_FERRY] }),
  [PointId.SEA_WRECK_LAMPS]: point('Lamparinas de barro', at(SEA_WRECK, Prop.CLAY_LAMPS, 17, 14), [
    { text: 'Quatro lamparinas de barro em fila, da menor para a maior. Não têm pavio nem marca de queimado. Nunca foram acesas. Quem coloca lamparinas embaixo da água não está pensando em enxergar.' },
  ]),
  [PointId.SEA_WRECK_SLAB]: point('Laje de pé', at(SEA_WRECK, Prop.SUNKEN_SLAB, 9, 13), [
    { text: 'Na laje, a maior parte das letras se foi. Sobraram espaços vazios do tamanho das palavras. Uma estrela-do-mar ocupa o lugar de uma delas, muito séria.' },
  ]),
  [PointId.SEA_WRECK_ANCHOR]: point('Âncora de dois braços', at(SEA_WRECK, Prop.OLD_ANCHOR, 24, 21), [
    { text: 'Ferro grosso, vestido de coral. A corrente acaba num elo aberto com martelo: soltaram a âncora de propósito, para não arrastar o fundo. Em volta dela, o jardim nunca foi arado.' },
  ]),
  [PointId.SEA_WRECK_MARK]: point(MARK, at(SEA_WRECK, Prop.SEA_MARK, 39, 20), [
    { text: 'Um galho aberto, como na pedra do recife. Ao pé dela alguém deixou um banquinho de pedra. Embaixo da água, e um banquinho. Você confere duas vezes.' },
    { when: AFTER_STONES, text: 'O galho aberto você conhece: em terra, ele fica perto de quem espera. Aqui também há onde sentar. Talvez seja a mesma palavra. Talvez seja só uma boa ideia que duas gentes tiveram.' },
  ], SIGNS),
  [PointId.SEA_BLUE_MARK]: point(MARK, at(SEA_BLUE, Prop.SEA_MARK, 30, 9), [
    { text: 'Dois telhadinhos, sozinhos na planície. De uma pedra não se enxerga a outra. Mas a sombra desta aponta para onde o chão começa a descer.' },
  ], SIGNS),
  [PointId.SEA_BLUE_FAR_MARK]: point(MARK, at(SEA_BLUE, Prop.SEA_MARK, 48, 20), [
    { text: 'A pedra mais longe da praia. Um galho aberto, e marcas de concha até a metade: quando a gravaram, o mar talvez fosse mais baixo. Ou quem gravou tinha muito fôlego.' },
  ], SIGNS),
  [PointId.SEA_BLUE_ANCHOR]: point('Âncora pequena', at(SEA_BLUE, Prop.OLD_ANCHOR, 13, 26), [
    { text: 'Uma âncora de bote, pequena. Na haste está gravado “Volta-Já”. É o nome do bote da Cora. Pelo visto, da outra vez, ele voltou sem ela.' },
  ]),
  [PointId.SEA_DEEP_MARK]: point(MARK, at(SEA_DEEP, Prop.SEA_MARK, 39, 14), [
    { text: 'Dois telhadinhos. Nos riscos cresceram algas-lume, bem finas, e o sinal aparece sozinho no escuro. Você não sabe se a pedra foi posta onde havia luz, ou se a luz veio morar na pedra.' },
    { when: { periods: [NIGHT, LATE_NIGHT] }, text: 'Lá em cima é noite. Aqui não faz diferença, e mesmo assim os riscos estão mais claros agora. Um sinal que acende quando os outros lugares apagam.' },
  ], SIGNS),
  [PointId.SEA_DEEP_FAR_MARK]: point(MARK, at(SEA_DEEP, Prop.SEA_MARK, 12, 19), [
    { text: 'A última pedra que você encontrou, ou a primeira, dependendo de onde se vem. Dois telhadinhos. Atrás dela a parede do vale continua, sem sinal nenhum.' },
  ], SIGNS),
  [PointId.SEA_DEEP_SLAB]: point('Laje do vale', at(SEA_DEEP, Prop.SUNKEN_SLAB, 25, 23), [
    { text: 'A laje está inteira, virada para cima. No escuro, com a luz de lado, as letras aparecem por um instante: são muitas, e pequenas, como quem quer dizer tudo antes de sair. Falta alguém que saiba ler.' },
    { when: { facts: [FactId.BELL_VOICE] }, text: 'Desde que o sino voltou a tocar, a areia em cima da laje forma círculos bem finos, um dentro do outro. Você limpa com a mão. No dia seguinte, estão lá de novo.' },
  ]),
});
