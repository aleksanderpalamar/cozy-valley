import { NpcId } from '../../npcs.js';
import { RegionId } from '../../regionIds.js';
import { CHAIR_PUZZLES } from './chairPuzzles.js';
import { ending, inquiry } from './describeInquiry.js';

export const CHAIR_CASE = inquiry({
  title: 'Uma cadeira na porta',
  goal: 'Em Flora-Lume, há quem ponha uma cadeira vazia na porta ao entardecer. De quem é essa cadeira?',
  level: 'Para uma tarde tranquila',
  confidantId: NpcId.AMORA,
  puzzles: CHAIR_PUZZLES,
  report: 'Você subiu lá em cima e voltou com cara de quem sabe uma coisa minha, {nome}. Pode dizer. De quem é a cadeira que eu aliso toda tarde?',
  epilogue:
    'Rosalina andava de casa em casa, de noite, para receber quem nascia. No Ano 41, o Anacleto colocou a primeira cadeira para ela descansar. No Ano 44, na volta da despedida, cada casa colocou a sua. O costume ficou, e o motivo quase se perdeu.',
  traceLabel: 'Cadeirinha nova',
  tracePlace: { regionId: RegionId.CEMETERY, column: 12, row: 17 },
  endings: {
    sit: ending(
      'Sentar com ela na porta, sem contar para mais ninguém',
      '“Menina na casa da panela. Forte.” Essa menina sou eu. Então foi a Rosalina quem me viu primeiro, e eu passei a vida arrumando o lugar dela. Senta. Hoje a cadeira tem gente dos dois lados.',
      'Uma cadeirinha de graveto, amarrada com linha de avental. Ao lado há outra, menor, encostada nela.',
    ),
    invite: ending(
      'Convidar a vila a pôr as cadeiras de novo, para quem quiser',
      'Para quem quiser. Gostei dessa parte. Falei com a rua inteira, e teve quem colocou banco, caixote, até um balde virado. Jeito de lembrar é igual a sopa: cada casa tempera a sua.',
      'Há várias cadeirinhas novas na grama, um banquinho e um balde minúsculo, virado de boca para baixo.',
    ),
    claim: ending(
      'Pregar uma placa: “A cadeira é da Rosalina, e de mais ninguém”',
      'A placa ficou reta. Bonita. Mas o Tico levantou da minha cadeira quando leu, e pediu desculpa. Nunca vi aquele menino pedir desculpa por estar cansado.',
      'Uma cadeirinha de graveto ficou sozinha, longe das outras. Presa nela, uma etiqueta: “ocupada”.',
      {
        npcId: NpcId.TICO,
        label: 'Falar sobre a placa da cadeira',
        reply: 'Você tirou a placa? É que eu fiquei pensando que a Rosalina andava muito, e eu ando muito, e achei que ela não ia ligar. Não ia mesmo, né? Então tá! Hoje eu sento em duas!',
      },
    ),
  },
});
