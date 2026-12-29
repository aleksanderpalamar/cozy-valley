import { NpcId } from '../../npcs.js';
import { RegionId } from '../../regionIds.js';
import { ending, inquiry } from './describeInquiry.js';
import { STANDING_PUZZLES } from './standingPuzzles.js';

export const STANDING_CASE = inquiry({
  title: 'Já estava',
  goal: 'A pedra em pé do Alto da Saudade é mais velha que a vila. De onde ela é, e quem a deixou ali?',
  level: 'Com várias fontes',
  confidantId: NpcId.CELINA,
  puzzles: STANDING_PUZZLES,
  report: 'Tenho uma ficha em branco há anos, com o título “Pedra em pé”. Você chegou com cara de quem vai me fazer gastar tinta. O que eu escrevo nela, {nome}? E o que fazemos com a placa?',
  epilogue:
    'A pedra do Alto da Saudade era o quinto pouso de um caminho que vinha da mata. Quem escreveu na gruta desviou do sinal. Quem fez o degrau deixou os talhos à vista. Quem abriu o jardim pediu licença. O nome da gente dos pousos não está em lugar nenhum.',
  traceLabel: 'Pedrinhas de rio',
  tracePlace: { regionId: RegionId.CEMETERY, column: 10, row: 11 },
  endings: {
    leave: ending(
      'Deixar a placa como está e guardar a ficha com as pistas',
      '“Já estava.” Duas palavras, e agora eu sei quanta coisa cabe nelas. A ficha fica aqui, com as pistas e as perguntas. Quem quiser saber mais vai ter que subir a ladeira. É um bom preço.',
      'Alguém trouxe pedrinhas de rio novas e completou a roda em volta da pedra.',
    ),
    add: ending(
      'Acrescentar uma linha: “E alguém cuidou.”',
      '“Já estava. E alguém cuidou.” Não diz quem, porque não sabemos. Diz o que dá para provar três vezes. Vou pedir ao Nilo que grave. Com a quina viva, por respeito.',
      'A placa tem uma linha nova. Em volta da pedra, as pedrinhas de rio formam um caminho de um palmo.',
    ),
    name: ending(
      'Inventar um nome bonito para essa gente e pôr na placa',
      'Ficou lindo. Foi por isso que eu desconfiei. Em três dias a vila inteira já repetia o nome, e ninguém mais perguntava. Troquei uma pergunta boa por uma resposta falsa. Logo eu.',
      'A placa tem um nome riscado de leve, a lápis. Embaixo dele, um ponto de interrogação caprichado.',
      {
        npcId: NpcId.CELINA,
        label: 'Falar sobre o nome inventado na placa',
        reply: 'Você também acha que devemos tirar? Que alívio. Vamos juntos, e devagar. Vou guardar o nome numa ficha: “Invenção nossa, com carinho”. Assim ele não mente para ninguém. E a pergunta volta para o lugar dela, que é lá fora.',
      },
    ),
  },
});
