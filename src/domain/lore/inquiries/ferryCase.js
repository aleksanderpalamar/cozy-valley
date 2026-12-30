import { NpcId } from '../../npcs.js';
import { RegionId } from '../../regionIds.js';
import { ending, inquiry } from './describeInquiry.js';
import { FERRY_PUZZLES } from './ferryPuzzles.js';

export const FERRY_CASE = inquiry({
  title: 'O barco da cheia',
  goal: 'No Jardim das Âncoras há um barco inteiro, de pé na areia. A vila diz que o mar o tomou. Foi isso mesmo?',
  level: 'Com várias fontes',
  confidantId: NpcId.CORA,
  puzzles: FERRY_PUZZLES,
  report: 'Você voltou com sal no cabelo e cara de notícia. É do barco da minha avó, não é? Pode falar. Eu passei a vida inteira remando em cima dele sem saber de nada. O que fazemos agora, {nome}?',
  epilogue:
    'No Ano 36, com a ponte nova pronta, Damiana limpou o barco que atravessou a vila por três anos, remou até um lugar de areia e o deixou lá, com potes e pedras em volta. O mar não tomou o barco. Tomou conta.',
  traceLabel: 'Lugar do barco',
  tracePlace: { regionId: RegionId.SEA_WRECK, column: 21, row: 16 },
  endings: {
    tell: ending(
      'Contar a história na praia e deixar o barco como está',
      '“Tomou conta.” Era a frase inteira. Mais de setenta anos, e faltava uma palavra. Vou contar aqui na areia, para quem quiser sentar. E o barco fica onde está. Está mais ocupado agora do que quando era meu.',
      'Um cardume novo descobriu a sombra do casco. Ninguém contou para ele. Ele achou sozinho.',
    ),
    page: ending(
      'Guardar a folha solta de volta no diário da Damiana',
      'Deixa eu ver onde ela encaixa. Aqui. Entre um dia de chuva e um dia de folga. O primeiro dia de folga em três anos, repare. Obrigada. Quem quiser saber vai ter que ler tudo, e ela escrevia muito sobre vento.',
      'Na areia, junto do casco, alguém arrumou sete conchas vazias em fila. O polvo do pote já escolheu uma.',
    ),
    jar: ending(
      'Levar um dos potes para enfeitar a praça',
      'Ficou bonito na praça, todo mundo elogiou. Aí eu desci para ver. O polvo estava parado na areia, no lugar onde era a porta dele. Olhando para mim. Polvo olha, viu? Não me sinto muito bem com isso.',
      'Na areia ficou a marca redonda de um pote. Um polvo descansa em cima dela, encolhido.',
      {
        npcId: NpcId.CORA,
        label: 'Falar sobre o pote e o polvo',
        reply: 'Também acho. Desci com ele no cesto hoje cedo, com a corda da minha avó. Quer dizer, com uma corda igual à dela. Ele entrou antes de eu acabar de calçar com as pedras. Nem agradeceu. Está certo, a casa era dele.',
      },
    ),
  },
});
