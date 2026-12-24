import { NpcId } from './npcs.js';
import { QuestId } from './quests.js';

export const NPC_LINES = Object.freeze({
  [NpcId.BENTO]: Object.freeze({
    intro:
      'Croac! Cliente nova, que beleza! Sou o Bento. Vendo semente boa e compro colheita fresca. Pechincha? Só em dia de chuva!',
    idle: Object.freeze([
      'O cogumelo no meu chapéu avisa quando vai chover. Hoje ele só quer cochilar. Vai levar alguma coisa?',
      'A vila inteira sentiu o cheiro daquela sopa! Agora todo mundo quer rabanete. Obrigado pela propaganda!',
      'Vi a lanterna do Tico brilhando ontem à noite. Quase vendi os óculos escuros que eu nem tenho!',
    ]),
  }),
  [NpcId.AMORA]: Object.freeze({
    intro:
      'Ora, se não é a raposinha da fazenda! Eu sou a Amora. Seu avô e eu dividimos muita sopa nesta praça. Você tem o mesmo broto teimoso dele.',
    idle: Object.freeze([
      'Sente um pouco, querida. Horta e panela têm o mesmo segredo: paciência.',
      'A sopa ficou com gosto de antigamente. Seu avô ia pedir o terceiro prato, como sempre.',
      'O Tico não larga aquela lanterna. Você faz bem para esta vila, sabia?',
    ]),
  }),
  [NpcId.TICO]: Object.freeze({
    intro:
      'Parada aí! Ah, é você, a raposa da fazenda! Eu sou o Tico, o maior explorador da vila. Tá, o menor também.',
    idle: Object.freeze([
      'Tem alguma coisa piscando na mata de noite. Eu ia lá ver... mas a Dona Amora está sem sopa, e ninguém explora de barriga vazia!',
      'Barriga cheia, mapa na mão! Só falta coragem. E luz. Principalmente luz.',
      'Com a lanterna, contei doze vaga-lumes e uma coruja brava. A melhor noite da minha vida!',
    ]),
  }),
});

export const QUEST_LINES = Object.freeze({
  [QuestId.SOUP]: Object.freeze({
    offer:
      'Queria fazer a sopa de rabanete que seu avô adorava, mas a minha horta secou. Você plantaria três rabanetes para mim? Eu dou as sementes.',
    accepted: 'Que alegria! Tome três sementes. Regue com carinho, que rabanete cresce ligeiro.',
    waiting: 'A panela já está no fogo baixinho. Quando tiver três rabanetes, é só trazer.',
    ready: 'Esse cheirinho de terra fresca... São os meus rabanetes?',
    delivered:
      'Perfeitos! Fique com estas moedas e umas sementes de abóbora. O Tico anda atrás de uma, vá falar com ele.',
  }),
  [QuestId.LANTERN]: Object.freeze({
    offer:
      'Plano secreto: uma lanterna de abóbora para explorar a mata de noite! Você consegue uma abóbora madura para mim?',
    accepted: 'Isso! Escolhe uma bem redonda. Lanterna torta assusta até o dono!',
    waiting: 'Cadê a abóbora? Eu já desenhei a careta. Olha só que medo! Grrr!',
    ready: 'UAU! Essa abóbora é do tamanho da minha cabeça! É para mim?',
    delivered:
      'A melhor lanterna do mundo! Toma, juntei estas moedas e achei umas sementes de nabo na mata. Agora você é da equipe!',
  }),
});
