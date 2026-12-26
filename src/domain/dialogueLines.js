import { BOND_LINES } from './lore/bondLines.js';
import { QuestId } from './questIds.js';

export { VILLAGER_LINES as NPC_LINES } from './lore/villagerLines.js';

export const QUEST_LINES = Object.freeze({
  [QuestId.SOUP]: Object.freeze({
    offer:
      'Queria fazer a sopa de rabanete que seu avô adorava, mas a minha horta secou. Você plantaria três rabanetes para mim? Eu dou as sementes.',
    accepted: 'Que alegria! Tome três sementes. Regue com carinho, que rabanete cresce ligeiro.',
    waiting: 'A panela já está no fogo baixinho. Quando tiver três rabanetes, é só trazer.',
    ready: 'Esse cheirinho de terra fresca... São os meus rabanetes?',
    delivered:
      'Perfeitos, {nome}! Fique com estas moedas e umas sementes de abóbora. O Tico anda atrás de uma, vá falar com ele.',
  }),
  [QuestId.LANTERN]: Object.freeze({
    offer:
      'Plano secreto: uma lanterna de abóbora para explorar a mata de noite! Você consegue uma abóbora madura para mim?',
    accepted: 'Isso! Escolhe uma bem redonda. Lanterna torta assusta até o dono!',
    waiting: 'Cadê a abóbora? Eu já desenhei a careta. Olha só que medo! Grrr!',
    ready: 'UAU! Essa abóbora é do tamanho da minha cabeça! É para mim?',
    delivered:
      'A melhor lanterna do mundo! Toma, juntei estas moedas e achei umas sementes de nabo na mata. Agora {nome} é da equipe!',
  }),
  [QuestId.NECKLACE]: Object.freeze({
    offer:
      'Quero fazer um colar para a vovó Cora, mas as minhas conchas já têm nome, não posso furar! Você acha cinco conchas sem nome na praia?',
    accepted: 'Oba! Tem que ser sem nome, hein? Pergunta baixinho antes de pegar.',
    waiting: 'Cinco conchas! Uma para cada dia em que ela me deixou comer sobremesa primeiro.',
    ready: 'Cinco! E nenhuma tem nome? Você perguntou?',
    delivered:
      'Vai ficar lindo, {nome}! Toma, são as moedas do meu cofrinho e umas sementes que vieram boiando.',
  }),
  [QuestId.TUNNEL]: Object.freeze({
    offer:
      'As lâmpadas do túnel estão apagadas. Um cogumelo-lume dentro do vidro brilha a estação inteira. Eu precisava de quatro… se não for incômodo.',
    accepted: 'Obrigado, {nome}. Eles crescem no chão da gruta. Colha e agradeça. Eles escutam.',
    waiting: 'Sem pressa. O escuro espera. Ele é bom nisso.',
    ready: 'Quatro luzinhas… posso?',
    delivered:
      'Pronto. Olhe agora: dá para ver o caminho inteiro. Fique com este cristal. Dado, não vendido. É diferente.',
  }),
  [QuestId.BELL]: Object.freeze({
    offer:
      'Você também viu, não viu? Um sino perfeito, sem badalo! Se um dia você topar com ele por aí, na gruta, na praia, no fundo de um baú… prende no gancho e toca? Há sete anos eu imagino esse som.',
    accepted: 'Combinado! É de bronze, do tamanho de um nabo gordo. Não tem como confundir. O gancho está lá, de braços abertos.',
    waiting: 'Se achar o badalo, não traga para mim, não! Leve direto ao sino. Quem encontra é quem toca, e eu fico embaixo, fingindo que não estou nervoso.',
    ready: 'Eu ouvi com os pés! A pedra tremeu inteirinha! Foi você, {nome}? Diga que foi você!',
    deliver: 'Contar do sino',
    delivered:
      'O seu avô achou? E guardou para você? Me dê um minuto, entrou pó no meu olho. Tome, eu juntava isto para encomendar um badalo novo. Um novo! Ainda bem que eu demoro.',
  }),
  [QuestId.CAKE]: Object.freeze({
    offer:
      'Ouvi um cacarejo vindo da fazenda, ou foi saudade? Com dois ovos fresquinhos eu faço o bolo de domingo do seu avô. Traz para mim?',
    accepted: 'Que delícia! Galinha contente bota ovo bom. Deixe o comedouro cheio e tenha paciência.',
    waiting: 'O forno espera, {querida|querido|meu bem}. Dois ovos, sem pressa. As galinhas têm o relógio delas.',
    ready: 'Olhe só essas cascas! São os ovos do meu bolo?',
    delivered:
      'Guardo uma fatia para você, {nome}. Tome estas moedas e um saquinho de ração, com um beijo meu para as meninas.',
  }),
  [QuestId.CATCH]: Object.freeze({
    offer:
      'Uma vara de pesca! De verdade! Eu quero ver uma sardinha-maré de perto, mas elas fogem do meu pé. Você pesca duas no píer?',
    accepted: 'Oba! Quando a boia afundar, puxa! Eu fico quietinho. Bem… quase.',
    waiting: 'Já pescou? E agora? E agora?',
    ready: 'Elas brilham mesmo, {nome}! São duas? São para mim?',
    delivered:
      'Vou apresentar elas para a tina da vovó Cora! Toma estas moedas e duas cordas que eu achei na maré.',
  }),
  ...BOND_LINES,
});
