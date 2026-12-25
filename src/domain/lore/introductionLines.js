import { NpcId } from '../npcs.js';

const lines = (texts) => Object.freeze(texts);

export const INTRODUCTION_LINES = Object.freeze({
  [NpcId.BENTO]: lines({
    welcome: '{nome}! Nome bom, e eu não cobro nada para usar. Já anotei no caderno, na página de quem volta.',
    pronouns: 'E, se perguntarem de quem é a colheita mais bonita da banca, eu digo: “é {dela}, com muito orgulho!”.',
    gender: 'Obrigado pela confiança. Isso eu não anoto no caderno, guardo na cabeça. Cabe pouca coisa nela, mas isso coube.',
  }),
  [NpcId.AMORA]: lines({
    welcome: '{nome}. Seu avô dizia esse nome mexendo a panela, e a sopa sempre saía melhor. Que bom poder dizer para você.',
    pronouns: 'Esta cadeira aqui é {dela}, é assim que eu vou avisar a quem chegar. Obrigada por me contar, {querida|querido|meu bem}.',
    gender: 'Que bom que você me contou. Sente, que hoje a sopa vem com conversa. Aqui você é de casa do jeito que é.',
  }),
  [NpcId.TICO]: lines({
    welcome: '{nome}! Vou pôr no mapa. Já tem “mata”, “poste” e agora “{nome}”. Só pus os lugares mais importantes.',
    pronouns: 'Entendido! No relatório do clube vai sair assim: “{ela} chegou, e quem viu primeiro fui eu”.',
    gender: 'Legal! Obrigado por me contar. O clube só tem uma regra para entrar: gostar de descobrir coisa. Você já entrou faz tempo.',
  }),
  [NpcId.CELINA]: lines({
    welcome: '{nome}. Tome o lápis, escreva você. Nesta biblioteca cada pessoa preenche a própria ficha, e eu só confiro a data.',
    pronouns: 'Obrigada por me dizer. A palavra certa é a primeira gentileza, e eu levo palavras muito a sério.',
    gender: 'Agradeço a confiança. Não vai para ficha nenhuma. Há coisas que se guardam melhor em quem ouviu.',
  }),
  [NpcId.JASMIM]: lines({
    welcome: '{nome}… Esse nome tem cor, sabia? Ainda não sei qual. Vou misturar umas tintas e aviso você.',
    pronouns: 'Que bom saber! Quando eu contar do jardim, digo “{ela} passou por aqui”, e as flores já entendem.',
    gender: 'Obrigada por me contar. Quando alguém me mostra uma cor que é sua, eu não mexo nela. Só olho e fico contente.',
  }),
  [NpcId.NILO]: lines({
    welcome: '{nome}! Era assim mesmo que seu avô dizia. Vou gravar numa pedra pequena, de levar no bolso. As grandes já têm dono.',
    pronouns: 'E vou falar direito, pode deixar. Letra errada em placa dá um trabalho danado. A certa não custa nada.',
    gender: 'Obrigado por confiar em mim. Cada pedra sabe o que é. O meu trabalho sempre foi escutar, e nunca discutir com ela.',
  }),
  [NpcId.CORA]: lines({
    welcome: '{nome}. Pronto, o mar já ouviu. Ele troca o nome de todo mundo. Eu não.',
    pronouns: 'Está bem, {menina|menino|criança}. A gente chama um barco pelo nome que ele tem, não pelo que parece de longe.',
    gender: 'Obrigada por me contar. Vi muito barco passar, e nunca achei que cabia ao farol escolher a rota de alguém.',
  }),
  [NpcId.PINGO]: lines({
    welcome: '{nome}! {nome}! {nome}! Eu falo três vezes para não esquecer. Com concha é só uma!',
    pronouns: 'Tá! Vou ensinar para as conchas: “{ela} é da fazenda!”. Elas aprendem rápido, menos a número nove.',
    gender: 'Tá bom! Obrigado por me contar! Quer ver um caranguejo?',
  }),
  [NpcId.BREU]: lines({
    welcome: '{nome}… Ouviu? O eco gostou. Ele não repete qualquer coisa.',
    pronouns: 'Guardei. Quando ouvir passos lá na entrada, vou pensar: “são os {dela}”. E vou acender a luz.',
    gender: 'Obrigado por contar aqui. No escuro a gente se escuta melhor. …Fica comigo.',
  }),
});
