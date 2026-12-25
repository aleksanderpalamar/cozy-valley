import { NpcId } from '../../npcs.js';
import { Virtue, createScenes, reply } from '../describeScene.js';

const { EMPATHY, RESPECT, LOVE, HASTE } = Virtue;
const scene = createScenes(NpcId.TICO);

export const TICO_SCENES = Object.freeze([
  scene('dark-road', {
    text: 'Ontem voltei correndo da estrada. Correndo MUITO. Eu disse para todo mundo que era treino. Não era treino. Foi uma folha. Ela… se mexeu.',
    hint: 'Ele já riu de si mesmo antes que alguém risse. Está esperando a sua cara.',
    answers: {
      [EMPATHY]: reply(
        'Folha que se mexe no escuro assusta mesmo.',
        'NÃO É? Ela fez “frsssh”! Todo mundo ia rir, e você não riu. Vou pôr você no mapa como “lugar seguro”.',
      ),
      [LOVE]: reply(
        'Da próxima vez, a gente passa por lá junto.',
        'Junto? Os dois? Aí a folha é que vai ter que correr! Obrigado. Eu já estou com menos medo, e nem é noite ainda.',
      ),
      [HASTE]: reply(
        'Uma folha? Um explorador com medo de folha?',
        '…Era uma folha grande. Tenho cartas para entregar. Muitas. Tchau.',
      ),
    },
    forgiveness: 'Eu fiquei chateado, mas depois fui olhar a folha de dia. Ela era pequena mesmo! E você voltou para pedir desculpas. Isso dá mais coragem que lanterna.',
  }),
  scene('wrong-letter', {
    text: 'Entreguei uma carta na casa errada! Já desfiz a troca, pedi desculpas, tudo certo. Só que fico contando a história na cabeça, de novo e de novo.',
    hint: 'O erro já foi consertado. Falta ele se perdoar.',
    answers: {
      [EMPATHY]: reply(
        'O que você sente quando ela volta?',
        'Um aperto aqui, do lado da bolsa. Como se todas as cartas fossem erradas. Mas era uma. Falando em voz alta, uma é bem menos do que parecia!',
      ),
      [RESPECT]: reply(
        'Você consertou. Quer falar de outra coisa?',
        'Quero! Viu a nuvem de hoje? Parece um pão. Ufa. Eu precisava que alguém achasse que já tinha acabado.',
      ),
      [HASTE]: reply(
        'Preste mais atenção da próxima vez.',
        'Eu presto. Eu presto muita. Foi UMA. …Agora ela vai passar na minha cabeça com a sua voz.',
      ),
    },
    forgiveness: 'Sabe o que é engraçado? Você errou comigo e consertou. Igualzinho eu com a carta! Então a gente está quite com o mundo.',
  }),
  scene('mothers-card', {
    text: 'Chegou um cartão da minha mãe. Desenho de montanha, dois beijos. Ela vem “qualquer dia desses”. Eu sou carteiro e não sei em que dia cai isso.',
    hint: 'Ele tem orgulho dela e saudade ao mesmo tempo. Não quer que falem mal de ninguém.',
    answers: {
      [RESPECT]: reply(
        'Quer ler para mim ou prefere guardar?',
        'Guardar. Mas posso mostrar a montanha! Olha o tamanho dela! E aqui, no cantinho, ela desenhou um menino de chapéu. Sou eu. Ela lembrou do topete torto.',
      ),
      [LOVE]: reply(
        'Enquanto “qualquer dia” não chega, tem lanche lá em casa.',
        'Hoje? Hoje tem dia certo! Hoje eu sei qual é! Vou levar o cartão. Ele fica em pé na mesa, e aí somos três.',
      ),
      [HASTE]: reply(
        'Ela devia escrever mais.',
        'Ela escreve! Ela escreve quando dá! …Ela escreve, tá?',
      ),
    },
    forgiveness: 'Eu também acho que ela podia escrever mais. Só que quem pode achar isso sou eu, entendeu? Pronto, passou. Quer ver a montanha?',
  }),
]);
