import { PointId } from '../pointIds.js';
import { Prop } from '../props.js';
import { QuestId } from '../questIds.js';
import { RegionId } from '../regionIds.js';
import { at, point } from './describePoint.js';
import { FactId } from './factIds.js';
import { LEDGER_LEAVES } from './ledgerLeaves.js';
import { ChoiceId } from './storyIds.js';

export const LEGACY_POINTS = Object.freeze({
  [PointId.HOME_DRESSER]: point(
    'Gaveta da cômoda',
    at(RegionId.HOME, Prop.DRESSER, 20, 11, 2),
    [
      {
        text: 'Catorze cadernos iguais, amarrados com barbante. “6h: arar, rendeu 12. 7h: regar, rendeu 9.” Páginas e páginas. No fim do último, com outra letra, mais solta: “Contei todas as horas e não me lembro de nenhuma.”',
      },
      {
        when: { facts: [FactId.DRY_YEAR] },
        text: 'O último caderno para no meio do Ano Seco: “9h: nada. 10h: nada. 11h: subi o morro.” Depois disso, ele nunca mais anotou uma hora.',
      },
    ],
    { facts: [FactId.HOUR_LEDGERS], leaves: LEDGER_LEAVES },
  ),
  [PointId.FARM_SCARECROW]: point(
    'Espantalho de casaco',
    at(RegionId.FARM, Prop.SCARECROW, 34, 9),
    [
      {
        text: 'O espantalho usa um casaco velho do seu avô. No bolso há um bilhete endurecido pela chuva de muitos anos: “Ano Seco. Não colhi nada. Deixei você cuidando do que não havia e fui ver de onde vinha a água.”',
      },
    ],
    { facts: [FactId.DRY_YEAR] },
  ),
  [PointId.FARM_MAILBOX]: point('Caixa de correio', at(RegionId.FARM, Prop.MAILBOX, 13, 11), [
    {
      text: 'Por dentro da tampa, a letra do seu avô: “Se for conta, deixe aqui. Se for visita, já entrou?”',
    },
    {
      when: { facts: [FactId.FARM_ROOTS] },
      text: 'Embaixo do nome do seu avô há outro, mais antigo, quase sumido na madeira: “Vésper”. E sobra espaço para mais um.',
    },
  ]),
  [PointId.CANTINA_TABLE]: point('Mesa perto da lareira', at(RegionId.CANTINA, Prop.TABLE, 21, 16, 2), [
    {
      text: 'De um lado, a madeira está gasta por dois cotovelos. Embaixo do tampo há letras muito antigas: “Escute antes de responder. Peça licença antes de ajudar. Fique, quando não houver mais o que fazer.”',
    },
    {
      when: { facts: [FactId.LAST_SUPPER] },
      text: 'O tampo é uma porta velha com letras embaixo: “Escute. Peça licença. Fique.” Um pedaço da mesa do jantar das lanternas desceu o morro e continua servindo sopa.',
    },
    {
      when: { facts: [FactId.THIRD_PLATE] },
      text: 'O lugar do seu avô. Na beira da mesa, três riscos de colher, um para cada prato. O terceiro é o mais fundo. Embaixo do tampo, alguém poliu com o joelho a palavra “fique”.',
    },
    {
      when: { facts: [FactId.FOURTH_AGREEMENT] },
      text: 'Embaixo do tampo, depois de “escute”, “peça licença” e “fique”, há uma linha mais nova, a canivete, com a letra do seu avô: “Se falhar, volte.”',
    },
  ], { facts: [FactId.THREE_AGREEMENTS] }),
  [PointId.LIBRARY_LEDGER]: point('Registro dos fundadores', at(RegionId.LIBRARY, Prop.BOOKSHELF, 15, 11, 2), [
    {
      text: '“Chegamos em nove dias. Ninguém correu. Primeira decisão: um sino? Votamos que não. A fonte faz barulho suficiente para sabermos que estamos em casa.”',
    },
    {
      when: { facts: [FactId.STORED_LIGHT] },
      text: '“Primeira lei de Flora-Lume: a luz de hoje se gasta hoje.” Agora você entende por que as lâmpadas da praça ficam acesas até quando não há ninguém.',
    },
  ]),
  [PointId.POST_PIGEONHOLE]: point('Escaninho sem nome', at(RegionId.POST_OFFICE, Prop.MAIL_SHELF, 11, 11, 2), [
    {
      text: 'Todos os escaninhos têm nome, menos um. A etiqueta diz: “Para quando ela perguntar.”',
    },
    {
      when: { facts: [FactId.FARM_ROOTS] },
      text: 'O escaninho está vazio. Alguém trocou a etiqueta: “Entregue. Bem na hora.”',
    },
  ]),
  [PointId.EMPORIUM_BOARD]: point('Quadro de preços', at(RegionId.EMPORIUM, Prop.MENU_BOARD, 18, 10), [
    {
      text: 'Preços a giz, muito caprichados. Num canto, quase apagado, um desenho de criança: uma barraca com toldo, dois olhos e um sorriso.',
    },
  ]),
  [PointId.ATELIER_CANVAS]: point('Tela virada', at(RegionId.FLOWER_SHOP, Prop.FLOWER_TABLE, 21, 14, 2), [
    {
      text: 'Entre os vasos, quarenta telas do mesmo canteiro. São todas lilases, e nenhuma é igual à outra. Atrás de cada uma está escrito: “quase”.',
    },
    {
      when: { facts: [FactId.GRANDFATHER_LETTER] },
      text: 'Quarenta telas, quarenta vezes “quase”. Seu avô dizia a mesma palavra ao descer do morro. Talvez “quase” seja só outro jeito de dizer “amanhã eu volto”.',
    },
  ]),
  [PointId.RUINS_NICHES]: point(
    'Nichos de pedra',
    at(RegionId.RUINS, Prop.RUIN_WALL, 43, 10),
    [
      {
        text: 'Centenas de nichos vazios, do tamanho de um cristal. Sobre todos eles, a mesma inscrição: “para um dia”. A fuligem mostra que ficaram cheios por muito tempo e se esvaziaram de uma vez.',
      },
      {
        when: { facts: [FactId.LAST_SUPPER] },
        text: '“Para um dia.” Eles esperaram gerações por esse dia. No fim, escolheram um e acenderam tudo.',
      },
    ],
    { facts: [FactId.STORED_LIGHT] },
  ),
  [PointId.CAVE_NAMES]: point(
    'Parede riscada',
    at(RegionId.CAVE, Prop.NAME_WALL, 9, 17, 3),
    [
      {
        text: 'Dezenas de nomes. Ao lado de cada um, uma lanterna riscada, como quem confere uma lista. No fim: “Todos passaram. Levem o que sobrou da luz.”',
      },
      {
        when: { active: [QuestId.LAST_LANTERN] },
        text: 'Vésper. O nome da avó do seu avô, sem lanterna ao lado. Há um risco começado, leve, com a mão dele, e parado ali. Como se ele tivesse deixado o resto para depois. Ou para você.',
        choiceId: ChoiceId.LAST_LANTERN,
      },
      {
        when: { chose: { [ChoiceId.LAST_LANTERN]: 'carve' } },
        text: 'Todos os nomes têm lanterna. A última é um pouco torta e brilha mais que as outras.',
      },
      {
        when: { chose: { [ChoiceId.LAST_LANTERN]: 'flower' } },
        text: 'O nome de Vésper continua sem lanterna. Embaixo, a flor está fresca. Alguém anda trocando a água.',
      },
    ],
    { facts: [FactId.NAME_WALL] },
  ),
  [PointId.BEACH_BOAT]: point('Barco na areia', at(RegionId.BEACH, Prop.BOAT, 30, 34, 3), [
    {
      text: 'O barco se chama “Terceiro Prato”. No banco, marcas de três assentos: dois gastos e um quase novo.',
    },
    {
      when: { facts: [FactId.THREE_SEATS] },
      text: 'Três bancos e um plano de quarenta anos. Por dentro do casco, a canivete: “próxima lua”. Riscaram e escreveram de novo tantas vezes que virou enfeite.',
    },
    {
      when: { chose: { [ChoiceId.THIRD_SEAT]: 'sail' } },
      text: 'O casco está molhado, e há um remo pequeno encostado no banco. O terceiro assento já não parece tão novo.',
    },
    {
      when: { chose: { [ChoiceId.THIRD_SEAT]: 'shore' } },
      text: 'Tinta azul, ainda fresca. Embaixo de “próxima lua”, uma linha nova: “ou não. Está bom aqui.”',
    },
  ]),
  [PointId.BEACH_BOTTLE]: point(
    'Garrafa na areia',
    at(RegionId.BEACH, Prop.BOTTLE, 46, 26),
    [
      {
        text: 'Um papel enrolado, com letra miúda: “Aqui também guardamos a luz. Toda noite escutamos. Quando o sino tocar, a gente responde.” Não tem assinatura.',
      },
      {
        when: { active: [QuestId.REPLY] },
        text: 'A garrafa está vazia e limpa, com uma folha em branco e um lápis mordido do lado. O que você escreve para o outro lado do mar?',
        choiceId: ChoiceId.BOTTLE_REPLY,
      },
      {
        when: { completed: [QuestId.REPLY] },
        text: 'Outra garrafa, a mesma letra miúda: “Lemos a carta para todos, em voz alta. Minha avó me ensinou esta letra, e a avó dela a ensinou. Não precisam vir correndo. A luz fica acesa.”',
      },
    ],
    { facts: [FactId.BOTTLE_LETTER] },
  ),
});
