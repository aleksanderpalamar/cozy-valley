import { NpcId } from '../../npcs.js';
import { Virtue, createScenes, reply } from '../describeScene.js';

const { EMPATHY, RESPECT, LOVE, HASTE } = Virtue;
const scene = createScenes(NpcId.BENTO);

export const BENTO_SCENES = Object.freeze([
  scene('empty-day', {
    text: 'Hoje não vendi nada. Nem uma sementinha! Arrumei a prateleira três vezes para parecer que eu estava ocupado. …Você precisa de alguma coisa? Pode ser pequena.',
    hint: 'Ele não quer vender. Só queria que alguém tivesse vindo.',
    answers: {
      [EMPATHY]: reply(
        'Deve ter sido um dia comprido.',
        'Foi! Um dia inteiro ouvindo o meu próprio toldo. Obrigado por perguntar do dia, e não do preço. Já valeu mais que uma venda.',
      ),
      [LOVE]: reply(
        'Não preciso de nada. Vim ver você.',
        'Me ver? A mim? Sem lista? …Ora. Espera, vou puxar uma cadeira. Eu tenho cadeiras! Nunca usei com freguês.',
      ),
      [HASTE]: reply(
        'Tente baixar os preços.',
        'Ah. É, os preços. Pode ser. …Eu achei que a gente estava conversando.',
      ),
    },
    forgiveness: 'Você voltou para falar daquilo? Olha, os preços até estavam altos. Mas eu gostei mais de você voltar do que teria gostado de vender. Está perdoado o conselho!',
  }),
  scene('fathers-hat', {
    text: 'Este chapéu era do meu pai. É apertado, coça e esquenta. Todo mundo diz que eu fico igual a ele. Eu sorrio. Não sei se é elogio.',
    hint: 'Ele tem carinho pelo pai e vontade de ser outra pessoa.',
    answers: {
      [EMPATHY]: reply(
        'E você, gosta de ficar igual a ele?',
        'Gosto da risada. Do resto, não sei. Ninguém tinha perguntado assim, sabe? Dá para herdar só a risada? Vou tentar.',
      ),
      [RESPECT]: reply(
        'Você decide o que fica e o que sai.',
        'Eu decido! Está bem. O chapéu fica. A coceira… também, veio junto. Mas o resto eu escolho com calma.',
      ),
      [HASTE]: reply(
        'Se coça, jogue fora.',
        'Jogar? Era do meu pai. …Vou atender ali do outro lado, com licença.',
      ),
    },
    forgiveness: 'Eu sei que você não quis dizer por mal. Coça mesmo. Mas é uma coceira de família. Obrigado por voltar e perguntar direito dele.',
  }),
  scene('peanuts', {
    text: 'Fiz uma lista de amigos. Aí reparei que é a lista de fregueses. Mesmos nomes, mesma ordem. Isso é normal? Não precisa responder como cliente.',
    hint: 'Ele tem medo de que gostem só da barraca.',
    answers: {
      [RESPECT]: reply(
        'Quer que eu fique fora da lista de fregueses?',
        'Pode? Dá para estar em outra lista? Vou começar uma folha nova. Primeiro nome: você. Que letra bonita a minha, quando não é conta!',
      ),
      [LOVE]: reply(
        'Feche a barraca um instante e divida um amendoim comigo.',
        'Fechar? Agora? …Cinco minutos. O sol está bom, o amendoim está bom. Olha só. Passou uma freguesa e só acenou. Também foi bom!',
      ),
      [HASTE]: reply(
        'Fregueses fiéis já são uma sorte.',
        'São. Uma sorte. Claro. Vou… guardar a lista. Mais alguma coisa? Um nabo?',
      ),
    },
    forgiveness: 'Fiquei remoendo, confesso. Depois pensei: {freguesa|freguês|freguesia} não volta para pedir desculpas. {Amiga|Amigo|Amizade} volta. Já passei você para a outra lista.',
  }),
]);
