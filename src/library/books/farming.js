import { ItemId } from '../../domain/items.js';
import { SPECIES, SpeciesId } from '../../domain/livestock.js';
import { MOISTURE_MS } from '../../domain/plots.js';
import { RecipeId } from '../../domain/recipes.js';
import { STRUCTURES } from '../../domain/structures.js';
import { WATERING_CAN_CAPACITY } from '../../domain/wateringCan.js';
import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page } from '../page.js';
import {
  listGrowingTimes,
  listPlantingSeasons,
  listSleepers,
  recipeOf,
} from '../valleyFacts.js';
import { countOf, hoursOf } from '../wording.js';

const hen = SPECIES[SpeciesId.HEN];
const coop = STRUCTURES[hen.home];
const feed = recipeOf(RecipeId.FEED);

export const SOIL_BOOK = bookText({
  title: 'Cuidar da terra',
  description: 'Como preparar a terra, regar, plantar na época certa e colher.',
  chapters: {
    'soil-and-water': chapterText(
      'Solo e água',
      page(
        'Terra dura não deixa raiz passar. Arar é abrir espaço para o ar, a água e a raiz entrarem.\n\nPegue um punhado. Terra boa é escura, úmida e se esfarela na mão.',
        { scene: SceneId.SOIL, valley: 'Use a enxada na grama livre da fazenda. Depois escolha a semente e plante.' },
      ),
      page(
        'A planta absorve água pela raiz, então regue a terra, não as folhas.\n\nTerra escura está molhada. Quando ela clarear, é hora de voltar.',
        { scene: SceneId.WATERING, valley: `Uma rega dura ${hoursOf(MOISTURE_MS)}, e a planta só cresce com a terra molhada. O regador leva água para ${WATERING_CAN_CAPACITY} regas.` },
      ),
      page(
        'Se um dia você não puder regar, a planta não se perde. Ela para de crescer e continua quando a terra é molhada de novo, por você ou pela chuva.',
        { scene: SceneId.RAIN_LAKE, valley: 'No vale, planta sem água para de crescer, mas não morre.', life: 'De verdade, planta sem água murcha e pode morrer. Água demais também faz mal: a raiz precisa de ar.' },
      ),
      page(
        'Terra arada que fica sem uso volta a ser mato, porque as plantas em volta se espalham para ela.\n\nFaça uma horta do tamanho que você consegue cuidar todo dia.',
        { scene: SceneId.GROWTH, valley: 'Arar, regar, plantar ou limpar já conta como cuidado.' },
      ),
    ),
    'planting-seasons': chapterText(
      'Tempo de plantar, tempo de colher',
      page(
        `Cada planta leva um tempo para crescer. Estas são as horas de terra molhada que cada uma pede no vale:\n\n${listGrowingTimes()}`,
        { scene: SceneId.GROWTH, life: 'De verdade, um rabanete leva cerca de um mês, e uma abóbora, três ou quatro. No vale o tempo passa mais depressa.' },
      ),
      page(
        `Na época certa, a planta cresce mais depressa. No vale, a melhor época é:\n\n${listPlantingSeasons()}`,
        { scene: SceneId.FOUR_TREES, valley: 'O Almanaque, na mochila, mostra a previsão de colheita do dia.', life: 'Fora do jogo, a época depende do clima da sua região. Pergunte a quem planta por perto.' },
      ),
      page(
        `Algumas plantas param de crescer fora da época delas: ${listSleepers()}.\n\nElas não morrem. Quando a estação muda, continuam do ponto em que pararam.`,
        { scene: SceneId.WINTER },
      ),
      page(
        'Colha quando a planta estiver madura. Depois disso, o canteiro fica livre para uma nova semente.\n\nSepare a colheita: uma parte para comer, uma para vender e uma para fazer ração.',
        { scene: SceneId.HARVEST, valley: 'Com a planta madura, use qualquer item nela para colher.' },
      ),
    ),
  },
});

export const ANIMALS_BOOK = bookText({
  title: 'Como criar galinhas',
  description: 'O que elas comem, onde dormem e o que precisam todos os dias.',
  chapters: {
    hens: chapterText(
      'Cuidar de galinhas',
      page(
        'Galinhas se assustam com barulho e correria.\n\nAproxime-se devagar. Com os dias, elas se acostumam com você e param de fugir.',
        { scene: SceneId.HENS },
      ),
      page(
        'Construa o galinheiro antes de comprar a primeira galinha. Ele precisa ser seco, ter sombra e ficar fechado à noite.',
        { scene: SceneId.COOP, valley: `Cada galinheiro abriga ${coop.stalls} galinhas. O Bento vende cada uma por ${hen.price} moedas, quando há lugar para ela.` },
      ),
      page(
        'Encha o comedouro até o limite. Assim a ração dura mais, e você não precisa voltar toda hora.',
        {
          scene: SceneId.HENS,
          valley: `${feed.ingredients} → ${feed.product}. O comedouro aguenta ${countOf(ItemId.FEED, coop.troughSize)}. Alimentada, ela bota um ovo em ${hoursOf(hen.productMs)}.`,
          life: 'Galinha de verdade precisa de milho, farelo, verduras e água limpa, e bota no máximo cerca de um ovo por dia.',
        },
      ),
      page(
        'Se faltar ração, a galinha para de botar. Encha o comedouro, e ela volta a botar no tempo normal.\n\nConfira o comedouro uma vez por dia, de preferência de manhã.',
        { scene: SceneId.HENS, valley: 'No vale, sem ração ela só espera: não adoece nem vai embora.', life: 'De verdade, bicho depende de cuidado todos os dias. Antes de ter um, combine com a família quem cuida.' },
      ),
    ),
  },
});
