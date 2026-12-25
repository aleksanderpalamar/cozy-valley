import { NpcId } from '../../npcs.js';
import { FactId } from '../factIds.js';
import { ChapterId, ChoiceId } from '../storyIds.js';
import { createChapters } from './createChapter.js';

const { chapter } = createChapters(NpcId.BENTO);

export const BENTO_STORY = Object.freeze([
  chapter({
    id: ChapterId.BENTO_STALL,
    title: 'A barraca que nunca fechou',
    summary: 'O pai do Bento passou vinte e nove anos sem fechar a barraca um único dia.',
    pages: [
      'Esta barraca era do meu pai. Vinte e nove anos sem fechar um dia! Ele contava isso com o peito deste tamanho, ó.',
      'Na escola, pediram para eu desenhar a família. No meu desenho, o meu pai é a barraca. Tem até o toldo. Todo mundo riu, eu também. Hoje o papel mora na gaveta do troco, e eu não mostro para os fregueses.',
    ],
  }),
  chapter({
    id: ChapterId.BENTO_BOX,
    title: 'Três noites de luz',
    summary: 'Bento vendeu um único cristal numa caixinha. Ele apagou no terceiro dia.',
    pages: [
      'Aquela história das caixinhas de cristal… eu cheguei a vender uma, sabia? Para uma senhora que queria luz na cabeceira do marido doente.',
      'Apagou no terceiro dia. Fui devolver o dinheiro, e ela não quis. Falou assim: “foram três noites boas”. As moedas continuam aqui, separadas. Eu tenho lugar para tudo nesta barraca, menos para elas.',
    ],
  }),
  chapter({
    id: ChapterId.BENTO_SUNDAY,
    title: 'A vila vista do toldo',
    summary: 'Do alto do toldo, Bento viu a vila passear e quis saber se abria também aos domingos.',
    choiceId: ChoiceId.SUNDAY,
    pages: [
      'Ontem subi para consertar o toldo e vi a praça de cima. Gente andando devagar, conversando, sem comprar nada. Fiquei com inveja. E depois com vergonha da inveja, que nem é minha mercadoria.',
      'Estão me pedindo para abrir também no domingo. Dá dinheiro. E eu gosto daqui, esse é que é o problema! Se fosse ruim, era fácil. O que você faria no meu lugar?',
    ],
  }),
  chapter({
    id: ChapterId.BENTO_ROPE,
    title: 'A corda do bisavô',
    summary: 'O bisavô do Bento segurou a corda da fonte por nove dias, para ninguém descer correndo.',
    when: { facts: [FactId.FOUNTAIN_STONE] },
    pages: [
      'Achei um papel do meu bisavô, aquele da pedra! Ele não empurrou nada. Segurava a corda atrás, para ninguém descer correndo. Levaram nove dias. Nove! Eu faria em dois, com desconto.',
      'Procurei a conta do serviço, porque sou eu, né? Não tinha conta. Tinha o que eles comeram em cada parada e quem puxou a cantoria. Nove dias de trabalho, e foi isso que ele achou que valia guardar.',
    ],
  }),
]);
