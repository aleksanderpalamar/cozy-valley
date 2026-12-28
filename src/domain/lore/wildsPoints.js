import { ItemId } from '../items.js';
import { FactId } from './factIds.js';
import { PointId } from '../pointIds.js';
import { Prop } from '../props.js';
import { RegionId } from '../regionIds.js';
import { at, point } from './describePoint.js';

const afterBell = Object.freeze({ facts: [FactId.BELL_VOICE] });

export const WILDS_POINTS = Object.freeze({
  [PointId.RUINS_MURAL]: point(
    'Mural antigo',
    at(RegionId.RUINS, Prop.MURAL, 11, 18, 3),
    [
      {
        text: 'Figuras pequenas levam lanternas em volta de um grande círculo de luz. Embaixo: “Nós, os lumeiros, guardamos a luz para quem ainda está no caminho.”',
      },
    ],
    { facts: [FactId.LUMEIROS] },
  ),
  [PointId.RUINS_OBELISK]: point(
    'Obelisco',
    at(RegionId.RUINS, Prop.OBELISK, 30, 17),
    [
      {
        text: 'Quatro linhas gravadas: “Nesta noite o lume acabou. / O sino tocou até o fim. / Ninguém ficou para trás. / Não nos procurem no escuro.”',
      },
      {
        when: { facts: [FactId.GRANDFATHER_LETTER] },
        text: '“Ninguém ficou para trás. Não nos procurem no escuro.” Depois da carta do seu avô, parece menos um aviso e mais um abraço.',
      },
    ],
    { facts: [FactId.LAMPLESS_NIGHT] },
  ),
  [PointId.RUINS_BASE]: point(
    'Base vazia',
    at(RegionId.RUINS, Prop.EMPTY_BASE, 29, 21, 3),
    [
      {
        text: 'Uma base redonda, sem nada em cima. Pelo tamanho e pelo sulco da água, aqui ficava uma fonte. A fonte da vila caberia certinho.',
      },
    ],
    { facts: [FactId.FOUNTAIN_STONE] },
  ),
  [PointId.RUINS_BELL]: point(
    'Sino de Alto-Lume',
    at(RegionId.RUINS, Prop.BELL_TOWER, 46, 12, 3),
    [
      {
        text: 'O sino é enorme e não tem uma rachadura. Mas, por dentro, falta o badalo. O gancho está inteiro: alguém o soltou com cuidado.',
      },
      {
        when: { facts: [FactId.GRANDFATHER_LETTER] },
        text: 'O gancho continua aberto, esperando. O badalo do vovô serve aqui, mas não está na sua mochila. Será que ficou guardado em algum baú?',
      },
      {
        when: { carries: ItemId.BELL_TONGUE },
        text: 'O badalo do vovô pesa na sua mochila. Lá em cima, o gancho continua aberto, do jeitinho que alguém deixou. Os dois têm o mesmo tamanho.',
      },
      {
        when: afterBell,
        text: 'O bronze ainda treme de leve. De tempos em tempos o vento o faz tocar, e o vale inteiro escuta.',
      },
    ],
    { facts: [FactId.SILENT_BELL], isBell: true },
  ),
  [PointId.RUINS_STATUE]: point(
    'Estátua gasta',
    at(RegionId.RUINS, Prop.STATUE, 15, 23),
    [
      {
        text: 'Uma figura de pedra segura uma lanterna. O rosto se apagou com a chuva, mas o jeito continua lá: as duas mãos juntas e a cabeça de lado, igualzinho ao seu.',
      },
    ],
    { facts: [FactId.FOX_STATUE] },
  ),
  [PointId.CAVE_SPRING]: point(
    'Nascente',
    at(RegionId.CAVE, Prop.SPRING, 26, 7, 3),
    [
      {
        text: 'A água nasce brilhando e some por uma fenda no chão, na direção da sua fazenda. Há pedras novas em volta: alguém limpou a passagem, e não faz tanto tempo.',
      },
    ],
    { facts: [FactId.DEW_SPRING] },
  ),
  [PointId.CAVE_CHEST]: point(
    'Baú escondido',
    at(RegionId.CAVE, Prop.CHEST, 7, 37),
    [
      {
        text: 'Dentro do baú, um badalo de bronze e uma carta: “{nome}, se você chegou aqui sem eu contar, eu já sabia. Os lumeiros tiraram o badalo na última noite, para ninguém voltar no escuro atrás de quem já tinha partido. Não foi medo. Foi cuidado. Toque o sino por nós dois. — Vovô”',
      },
      {
        when: { facts: [FactId.GRANDFATHER_LETTER] },
        text: 'O baú está vazio, mas você relê a carta: “Não foi medo. Foi cuidado. Toque o sino por nós dois.”',
      },
      {
        when: afterBell,
        text: 'Você relê a carta: “Toque o sino por nós dois.” Dobra o papel com cuidado e deixa no baú. Pronto, vovô. Tocamos.',
      },
    ],
    { facts: [FactId.GRANDFATHER_LETTER], gives: ItemId.BELL_TONGUE },
  ),
  [PointId.BEACH_LIGHTHOUSE]: point(
    'Bilhete do farol',
    at(RegionId.BEACH, Prop.SIGN, 44, 16),
    [
      {
        text: 'Um bilhete na placa: “O óleo acabou faz anos. Se ele acender hoje, não fui eu. — Cora”. Lá em cima, um cristal azul no lugar da lâmpada.',
      },
      {
        when: afterBell,
        text: 'Desde que o sino voltou, o cristal do farol pulsa no mesmo ritmo do toque. No bilhete, uma linha nova: “Continua não sendo eu.”',
      },
      {
        when: { facts: [FactId.GENTLE_LIGHT] },
        text: 'O bilhete é novo: “Se ele acender hoje, fomos nós. Se não acender, está de folga. Pode entrar, a porta fica encostada. — Cora”.',
      },
    ],
    { facts: [FactId.SEA_LANTERN] },
  ),
  [PointId.BEACH_SPYGLASS]: point('Luneta', at(RegionId.BEACH, Prop.SPYGLASS, 43, 17), [
    { text: 'Mar, mar e mais mar. Bem no fundo, uma linha fina que pode ser terra. Ou só vontade de que seja.' },
    {
      when: afterBell,
      text: 'Lá na linha do horizonte, uma luz pequena acende e apaga. Uma vez, duas, três. Alguém está respondendo.',
    },
  ]),
});
