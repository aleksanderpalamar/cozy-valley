import { NpcId } from '../npcs.js';

const talk = (lines) => Object.freeze(lines);

export const BOND_TALK = Object.freeze({
  [NpcId.BENTO]: talk({
    hurt: 'Bom dia. Os preços estão na placa. …Está tudo aí na placa.',
    friend: '{nome}! Chegou quem eu queria ver! Hoje não tem promoção. Tem assunto.',
    dear: 'Guardei um pão para você. Não está à venda. Tem coisa aqui que nunca vai estar.',
  }),
  [NpcId.AMORA]: talk({
    hurt: 'A sopa está na mesa, {querida|querido|meu bem}. Pode se servir. Eu estou um pouco ocupada.',
    friend: 'Entre, {nome}, entre! Já conheço o seu passo na porta. A panela também, ela até borbulha.',
    dear: 'Você tem um lugar nesta mesa. Não é visita, é casa. E em casa se repete o prato.',
  }),
  [NpcId.TICO]: talk({
    hurt: 'Oi. Não tem carta para você hoje. Nem recado.',
    friend: 'Você apareceu, {nome}! Hoje o meu mapa tem uma seta com o seu nome, para eu achar você mais rápido.',
    dear: 'Eu desenhei o Clube dos Exploradores e você está na frente. Eu estou do lado, com a lanterna.',
  }),
  [NpcId.CELINA]: talk({
    hurt: 'Boa tarde. O regulamento está na porta, caso precise consultá-lo.',
    friend: 'Separei um livro que me fez pensar em você, {nome}. Não há prazo de devolução. Não comente isso com ninguém.',
    dear: 'Abri uma ficha com o seu nome e deixei em branco. Algumas pessoas a gente prefere não resumir.',
  }),
  [NpcId.JASMIM]: talk({
    hurt: 'Oi… As flores estão ali. Eu estou meio de lado hoje.',
    friend: 'Mudei a vitrine, {nome}! Pode dizer o que achou de verdade. É por isso que eu gosto de mostrar para você.',
    dear: 'Misturei uma cor nova e não achava o nome. Aí você entrou na sala. Ela se chama “chegou”.',
  }),
  [NpcId.NILO]: talk({
    hurt: 'Hm? Ah. É você. Cuidado com o degrau. …É só isso mesmo.',
    friend: '{nome} subiu o morro! Sente na sua pedra. Já tirei o pó, o musgo e metade da minha conversa.',
    dear: 'Já construí para muita gente. Com você é a primeira vez que eu só fico sentado, e mesmo assim parece que estou construindo alguma coisa.',
  }),
  [NpcId.CORA]: talk({
    hurt: 'A maré está virada hoje. Eu também.',
    friend: 'Hoje o mar perguntou por você, {nome}. Ou fui eu. A gente vai ficando com a mesma voz.',
    dear: 'Se um dia você vir o farol aceso mais cedo, não é o tempo fechando. Sou eu dizendo que tem chá.',
  }),
  [NpcId.PINGO]: talk({
    hurt: 'Eu estou de mal. Não muito. Mas estou.',
    friend: '{nome}, VOCÊ VEIO! Olha, olha, olha! Achei três coisas, e uma delas se mexe!',
    dear: 'Dei o seu nome para uma concha! {nome} é a número um agora. A antiga número um disse que não se importa.',
  }),
  [NpcId.BREU]: talk({
    hurt: '…Boa tarde. Cuidado com o chão. Só isso.',
    friend: 'Oi, {nome}. Ouvi os seus passos lá da entrada. As lâmpadas também. Olhe como estão brilhando.',
    dear: 'Quando você vem, eu deixo o capacete no gancho. Não por causa da luz. É que com você eu não preciso me esconder.',
  }),
});
