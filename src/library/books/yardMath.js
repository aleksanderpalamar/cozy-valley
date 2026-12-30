import { ItemId } from '../../domain/items.js';
import { RECIPES, RecipeId } from '../../domain/recipes.js';
import { STRUCTURES, StructureKind } from '../../domain/structures.js';
import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page, question } from '../page.js';
import { amountIn } from '../valleyFacts.js';
import { countOf } from '../wording.js';

const GARDEN = Object.freeze({ columns: 4, rows: 3 });
const SMALL_GARDEN = Object.freeze({ columns: 2, rows: 2 });
const NEIGHBORS = 4;
const CORNERS = 4;

const areaOf = ({ columns, rows }) => columns * rows;
const ringOf = ({ columns, rows }) => 2 * (columns + rows) + CORNERS;

const beds = areaOf(GARDEN);
const share = beds / NEIGHBORS;
const plank = RECIPES[RecipeId.PLANK];
const planksPerWood = plank.product.quantity;
const chestPlanks = amountIn(STRUCTURES[StructureKind.CHEST].materials, ItemId.PLANK);
const chestWood = chestPlanks / planksPerWood;
const fencePlanks = amountIn(STRUCTURES[StructureKind.FENCE].materials, ItemId.PLANK);
const gatePlanks = amountIn(STRUCTURES[StructureKind.GATE].materials, ItemId.PLANK);
const ring = ringOf(GARDEN);
const ringCost = (ring - 1) * fencePlanks + gatePlanks;
const smallRing = ringOf(SMALL_GARDEN);

export const YARD_MATH_BOOK = bookText({
  title: 'Contas do quintal',
  description: 'Somar, repartir e medir com canteiros, cercas e rabanetes.',
  chapters: {
    'rows-and-groups': chapterText(
      'Fileiras e grupos',
      page(
        `Imagine uma horta com ${GARDEN.rows} fileiras de ${GARDEN.columns} canteiros. Dá para contar um por um, ou ver os grupos:\n\n${GARDEN.columns} + ${GARDEN.columns} + ${GARDEN.columns} = ${beds}\n${GARDEN.rows} × ${GARDEN.columns} = ${beds}\n\nMultiplicar é somar grupos iguais, só que com menos passos.`,
        { scene: SceneId.ROWS },
      ),
      page(
        `Uma madeira vira ${countOf(ItemId.PLANK, planksPerWood)}. Duas madeiras viram ${2 * planksPerWood}, três viram ${3 * planksPerWood}.\n\nPara saber quantas madeiras pegar, faça a conta inversa: divida as tábuas pelo tamanho do grupo.`,
        {
          scene: SceneId.PLANKS,
          question: question(
            `Um baú pede ${countOf(ItemId.PLANK, chestPlanks)}. Quantas madeiras você precisa cortar?`,
            [chestPlanks, chestWood, chestWood - planksPerWood],
            chestWood,
            `Cada madeira rende ${planksPerWood}. Então ${chestPlanks} ÷ ${planksPerWood} = ${chestWood} madeiras. Para conferir: ${chestWood} × ${planksPerWood} = ${chestPlanks}.`,
          ),
        },
      ),
      page(
        `Você colheu ${beds} rabanetes, guardou 5 e usou 1 para fazer ração. Quantos sobram na cesta?\n\n${beds} − 5 = ${beds - 5}\n${beds - 5} − 1 = ${beds - 6}\n\nUma conta comprida pode ser feita em partes, uma de cada vez.`,
        { scene: SceneId.HARVEST },
      ),
      page(
        'Repartir é dividir em partes iguais. Distribua um para cada pessoa, depois mais um, até acabar.',
        {
          scene: SceneId.TWO_CUPS,
          question: question(
            `São ${beds} rabanetes para ${NEIGHBORS} vizinhos. Quantos para cada um?`,
            [share - 1, share, share + 1],
            share,
            `${beds} ÷ ${NEIGHBORS} = ${share}. Cada pessoa recebe ${share}, e não sobra nenhum. Se fossem ${beds + 1}, sobraria 1 para a sopa.`,
          ),
        },
      ),
    ),
    'inside-and-around': chapterText(
      'Dentro e em volta',
      page(
        `Área é o que cabe dentro. Uma horta de ${GARDEN.columns} quadrados por ${GARDEN.rows} tem ${beds} quadrados de terra.\n\nPara achar a área de um retângulo, multiplique um lado pelo outro.`,
        { scene: SceneId.ROWS, valley: 'Cada canteiro ocupa um quadrado e recebe uma semente.' },
      ),
      page(
        `Perímetro é a volta completa: ${GARDEN.columns} + ${GARDEN.rows} + ${GARDEN.columns} + ${GARDEN.rows} = ${2 * (GARDEN.columns + GARDEN.rows)}.\n\nMesma horta, duas perguntas: quanto planto e quanto ando em volta?`,
        { scene: SceneId.FENCED_ROWS, valley: `Aqui a cerca ocupa quadrados inteiros, então somamos os ${CORNERS} cantos: ${2 * (GARDEN.columns + GARDEN.rows)} + ${CORNERS} = ${ring} quadrados.` },
      ),
      page(
        `Desses ${ring} quadrados, um será o portão.\n\n${ring - 1} cercas × ${fencePlanks} = ${countOf(ItemId.PLANK, (ring - 1) * fencePlanks)}\n1 portão × ${gatePlanks} = ${countOf(ItemId.PLANK, gatePlanks)}\nTotal: ${countOf(ItemId.PLANK, ringCost)}`,
        {
          scene: SceneId.GATE,
          question: question(
            `E para dar a volta em uma horta de ${SMALL_GARDEN.columns} por ${SMALL_GARDEN.rows}, quantos quadrados, contando os cantos?`,
            [areaOf(SMALL_GARDEN), smallRing - CORNERS, smallRing],
            smallRing,
            `Os lados somam ${smallRing - CORNERS}, e os cantos são mais ${CORNERS}: ${smallRing - CORNERS} + ${CORNERS} = ${smallRing}. Desenhe em um papel quadriculado e conte.`,
          ),
        },
      ),
      page(
        'Medir é comparar com uma medida conhecida. No vale, usamos o quadrado do chão. Em casa, pode ser o palmo, o passo ou a fita métrica.\n\nMeça a mesma mesa com o seu palmo e com o de outra pessoa. Por que deu diferente?',
        { scene: SceneId.FENCE, life: 'É por isso que existem medidas combinadas, como o metro: valem igual para todo mundo.' },
      ),
    ),
  },
});
