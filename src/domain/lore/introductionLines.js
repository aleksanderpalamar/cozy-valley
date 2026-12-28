import { NpcId } from '../npcs.js';

const lines = (texts) => Object.freeze(texts);

export const INTRODUCTION_LINES = Object.freeze({
  [NpcId.BENTO]: lines({
    welcome: '{nome}! Nome bom, e eu não cobro nada para usar. Já anotei no caderno, na página de quem volta.',
    pronouns: 'E, se perguntarem de quem é a colheita mais bonita da banca, eu digo: “é {dela}, com muito orgulho!”.',
    gender: 'Obrigado pela confiança. Isso eu não anoto no caderno, guardo na cabeça. Cabe pouca coisa nela, mas isso coube.',
  }),
  [NpcId.AMORA]: lines({
    welcome: '{nome}. Seu avô falava esse nome enquanto mexia a panela, sempre com um sorriso. Que bom conhecer você de perto.',
    pronouns: 'Quando perguntarem de quem é esta cadeira, eu vou responder: “é {dela}”. Obrigada por me contar, {querida|querido|meu bem}.',
    gender: 'Que bom que você me contou. Sente, que hoje a sopa vem com conversa. Aqui você é de casa do jeito que é.',
  }),
  [NpcId.TICO]: lines({
    welcome: '{nome}! Vou anotar no meu mapa. Nele só entra o que é importante: a praça, a mata e, a partir de hoje, “{nome}”.',
    pronouns: 'Entendido! No relatório do clube eu vou escrever assim: “{ela} chegou à vila, e eu fui o primeiro a ver”.',
    gender: 'Legal! Obrigado por me contar. O clube só tem uma regra para entrar: gostar de descobrir coisa. Você já entrou faz tempo.',
  }),
  [NpcId.CELINA]: lines({
    welcome: '{nome}. Tome o lápis, escreva você. Nesta biblioteca cada pessoa preenche a própria ficha, e eu só confiro a data.',
    pronouns: 'Obrigada por me dizer. Usar a palavra certa já é uma gentileza, e eu levo as palavras muito a sério.',
    gender: 'Agradeço a confiança. Não vai para ficha nenhuma. Há coisas que é melhor guardar só na memória.',
  }),
  [NpcId.JASMIM]: lines({
    welcome: '{nome}… Esse nome tem cor, sabia? Ainda não sei qual. Vou misturar umas tintas e aviso você.',
    pronouns: 'Que bom saber! Quando eu falar de você no jardim, vou dizer: “{ela} passou por aqui”.',
    gender: 'Obrigada por me contar. Cada pessoa tem a sua cor, e eu não mexo na cor de ninguém. Só olho e fico contente.',
  }),
  [NpcId.NILO]: lines({
    welcome: '{nome}! Era assim mesmo que seu avô dizia. Vou gravar numa pedra pequena, de levar no bolso. As grandes já têm dono.',
    pronouns: 'E vou falar do jeito certo, pode deixar. Placa com letra errada dá um trabalho danado para consertar.',
    gender: 'Obrigado por confiar em mim. Aprendi com as pedras que cada uma sabe o que é. O meu trabalho é escutar, não discutir.',
  }),
  [NpcId.CORA]: lines({
    welcome: '{nome}. Pronto, o mar já ouviu. Ele esquece o nome de todo mundo. Eu não.',
    pronouns: 'Está bem, {menina|menino|criança}. A gente chama um barco pelo nome que ele tem, não pelo que parece de longe.',
    gender: 'Obrigada por me contar. Vi muito barco passar, e nunca achei que cabia ao farol escolher a rota de alguém.',
  }),
  [NpcId.PINGO]: lines({
    welcome: '{nome}! {nome}! {nome}! Eu falo três vezes para não esquecer. Nome de concha eu só preciso falar uma!',
    pronouns: 'Tá! Vou ensinar para as conchas: “{ela} é da fazenda!”. Elas aprendem rápido, menos a número nove.',
    gender: 'Tá bom! Obrigado por me contar! Quer ver um caranguejo?',
  }),
  [NpcId.BREU]: lines({
    welcome: '{nome}… Ouviu? O eco gostou. Ele não repete qualquer coisa.',
    pronouns: 'Guardei. Quando ouvir passos lá na entrada, vou pensar: “são os {dela}”. E vou acender a luz.',
    gender: 'Obrigado por contar aqui. No escuro a gente se escuta melhor. …Isso fica só entre nós.',
  }),
});
