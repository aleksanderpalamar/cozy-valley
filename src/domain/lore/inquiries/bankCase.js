import { NpcId } from '../../npcs.js';
import { RegionId } from '../../regionIds.js';
import { BANK_PUZZLES } from './bankPuzzles.js';
import { ending, inquiry } from './describeInquiry.js';

export const BANK_CASE = inquiry({
  title: 'A outra margem',
  goal: 'Duas famílias contam a mesma manhã de névoa, e cada uma diz que foi a outra que não apareceu. O que houve?',
  level: 'Para comparar com calma',
  confidantId: NpcId.BENTO,
  puzzles: BANK_PUZZLES,
  report: 'Chega aqui, {nome}, longe dos fregueses. Você foi até a praia perguntar da barqueira, eu sei. Então? Meu bisavô esperou ou não esperou?',
  epilogue:
    'No Ano 33, Damiana esperou na margem da vila, e Zeferino, na margem da fazenda. Os dois esperaram até o meio-dia. Dois anos depois fizeram um banco e um combinado. As famílias guardaram a espera e esqueceram o banco.',
  traceLabel: 'Meio do caminho',
  tracePlace: { regionId: RegionId.CEMETERY, column: 31, row: 18 },
  endings: {
    together: ending(
      'Contar as duas metades no banco, com as duas famílias sentadas',
      'Fomos. Eu levei amendoim, a Cora levou café. Ninguém falou durante um tempo enorme, eu contei: dois minutos. Aí ela disse “seu bisavô andou três horas?”, e eu disse “sua avó levou sopa?”. E pronto. Era só isso, {nome}. Quase oitenta anos de assunto.',
      'As pedrinhas brancas foram arrumadas de novo. No meio, onde as duas fileiras se encontram, há uma casca de amendoim e uma concha.',
    ),
    bench: ending(
      'Falar só do banco, e deixar cada família com a sua história',
      'Só do banco? “Sempre deste lado.” Olha, eu gosto da história do meu avô. Ele fazia a voz do vento e tudo. Mas agora, quando eu contar, vou continuar até o banco. Vai ficar mais comprida. Freguês gosta.',
      'Alguém limpou o musgo em volta das pedrinhas. Não mexeu na ordem delas.',
    ),
    blame: ending(
      'Contar na praça que a barqueira escreveu o recado errado',
      'Eu contei. Riram bastante. Aí o Pingo perguntou: “errado para quem?”, e eu fiquei com a boca aberta e o troco na mão. Não sei se fizemos bem, {nome}.',
      'A fileira de seixos foi recolhida até a metade. A de brita continua inteira, esperando.',
      {
        npcId: NpcId.CORA,
        label: 'Falar sobre o recado e a parte que faltou',
        reply: 'Li a cópia que você trouxe. Ela escreveu certo, do lado em que estava. Ele leu certo, do lado dele. Você voltou para contar as duas coisas, então está bem. Vou subir hoje e pôr os seixos no lugar.',
      },
    ),
  },
});
