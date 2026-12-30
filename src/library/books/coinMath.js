import { createEconomy } from '../../domain/commerce.js';
import { CropId } from '../../domain/crops.js';
import { TOOL_DURABILITY, LOW_RATIO, WORN_RATIO } from '../../domain/durabilityConfig.js';
import { growingTimeOf } from '../../domain/harvestEstimate.js';
import { ItemId } from '../../domain/items.js';
import { MOISTURE_MS } from '../../domain/plots.js';
import { RECIPES, RecipeId } from '../../domain/recipes.js';
import { STRUCTURES, StructureKind } from '../../domain/structures.js';
import { SEASON_DAYS } from '../../domain/time/calendar.js';
import { formatTime } from '../../domain/time/clock.js';
import { GAME_HOUR, REAL_MINUTES_PER_DAY, atTime } from '../../domain/time/timeConfig.js';
import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page, question } from '../page.js';
import { countOf } from '../wording.js';

const { balance, buyPrices, sellPrices } = createEconomy();
const seedPrice = buyPrices[ItemId.RADISH_SEEDS];
const radishPrice = sellPrices[ItemId.RADISH];
const gain = radishPrice - seedPrice;
const seeds = Math.floor(balance / seedPrice);
const coop = STRUCTURES[StructureKind.COOP];
const radishesForCoop = Math.ceil(coop.coins / radishPrice);

const plank = RECIPES[RecipeId.PLANK].product.quantity;
const feed = RECIPES[RecipeId.FEED].product.quantity;
const radishesForTrough = coop.troughSize / feed;
const hoeUses = TOOL_DURABILITY[ItemId.HOE].max;

const radishHours = growingTimeOf(CropId.RADISH) / GAME_HOUR;
const pumpkinHours = growingTimeOf(CropId.PUMPKIN) / GAME_HOUR;
const wetHours = MOISTURE_MS / GAME_HOUR;
const pumpkinWaterings = Math.ceil(pumpkinHours / wetHours);
const PLANTING_HOUR = 9;
const TODAY = 20;
const LATER = 25;

export const COIN_MATH_BOOK = bookText({
  title: 'Moedas, receitas e relógios',
  description: 'Orçamento, proporção e tempo, com exemplos da loja e da horta.',
  chapters: {
    coins: chapterText(
      'Moedas',
      page(
        `Você tem ${balance} moedas, e cada semente de rabanete custa ${seedPrice}. Quantas dá para comprar?\n\n${balance} ÷ ${seedPrice} = ${seeds}\n\nDá, mas aí não sobra moeda para mais nada. Orçamento é decidir quanto gastar com cada coisa antes de comprar.`,
        { scene: SceneId.COINS },
      ),
      page(
        `Um rabanete é vendido por ${radishPrice}. A semente custou ${seedPrice}. O ganho é a diferença: ${radishPrice} − ${seedPrice} = ${gain}.`,
        {
          scene: SceneId.HARVEST,
          valley: 'Fora de época, a loja paga um pouco mais. Aqui usamos o preço comum.',
          question: question(
            `Com ${seeds} sementes plantadas e colhidas, qual é o ganho?`,
            [gain, seeds * gain, seeds * radishPrice],
            seeds * gain,
            `Cada uma rende ${gain}. Então ${seeds} × ${gain} = ${seeds * gain}. As vendas somam ${seeds * radishPrice}, mas ${seeds * seedPrice} foram gastas nas sementes.`,
          ),
        },
      ),
      page(
        `Quer um galinheiro? Só de moedas, ele pede ${coop.coins}. Vendendo rabanetes a ${radishPrice}:\n\n${radishesForCoop - 1} × ${radishPrice} = ${(radishesForCoop - 1) * radishPrice} (ainda falta)\n${radishesForCoop} × ${radishPrice} = ${radishesForCoop * radishPrice} (deu, e sobrou)\n\nCom a conta feita, você sabe quanto falta para comprar.`,
        { scene: SceneId.COOP },
      ),
      page(
        'Experimente separar o que ganha em três potes: usar agora, guardar para depois e dividir.\n\nNão existe uma divisão certa para todo mundo. Ela depende do que cada pessoa precisa.',
        { scene: SceneId.COINS, life: 'Pergunte em casa como as compras são planejadas. Orçamento é assunto de família.' },
      ),
    ),
    recipes: chapterText(
      'Receitas e proporções',
      page(
        `Se 1 madeira dá ${plank} tábuas, a regra não muda quando a pilha cresce:\n\n1 → ${plank}\n2 → ${2 * plank}\n5 → ${5 * plank}\n\nDobrou um lado, dobra o outro. Isso é proporção.`,
        { scene: SceneId.PLANKS },
      ),
      page(
        `Porcentagem é uma proporção de cem. Uma enxada nova aguenta ${hoeUses} usos.\n\n${WORN_RATIO * 100}% de ${hoeUses} = ${hoeUses * WORN_RATIO} (metade)\n${LOW_RATIO * 100}% de ${hoeUses} = ${hoeUses * LOW_RATIO}\n\nPor isso a barrinha encolhe aos poucos.`,
        { scene: SceneId.TOOLS },
      ),
      page(
        `Um rabanete vira ${countOf(ItemId.FEED, feed)}.`,
        {
          scene: SceneId.HENS,
          question: question(
            `O comedouro aguenta ${countOf(ItemId.FEED, coop.troughSize)}. Quantos rabanetes são precisos para encher tudo?`,
            [radishesForTrough, feed, coop.troughSize],
            radishesForTrough,
            `${coop.troughSize} ÷ ${feed} = ${radishesForTrough}. Confira pelo outro lado: ${radishesForTrough} × ${feed} = ${coop.troughSize}.`,
          ),
        },
      ),
    ),
    clocks: chapterText(
      'Contas de relógio',
      page(
        `Um dia do vale tem 24 horas e passa em ${REAL_MINUTES_PER_DAY} minutos dos seus. Então cada hora de lá dura ${REAL_MINUTES_PER_DAY / 24} minuto aqui.\n\nEnquanto você lê, o relógio do vale fica parado.`,
        { scene: SceneId.CLOCK },
      ),
      page(
        `Você plantou e regou um rabanete às ${formatTime(atTime(PLANTING_HOUR))}. Ele pede ${radishHours} horas de terra molhada.\n\n${PLANTING_HOUR} + ${radishHours} = ${PLANTING_HOUR + radishHours}\n\nVolte perto das ${formatTime(atTime(PLANTING_HOUR + radishHours))}, com a cesta.`,
        { scene: SceneId.GROWTH, valley: 'Isso vale na época certa. O clima do dia pode apressar ou atrasar um pouco.' },
      ),
      page(
        `Uma rega molha a terra por ${wetHours} horas.`,
        {
          scene: SceneId.WATERING,
          question: question(
            `Uma abóbora pede ${pumpkinHours} horas de terra molhada. Quantas regas, no mínimo?`,
            [pumpkinWaterings - 1, pumpkinWaterings, wetHours],
            pumpkinWaterings,
            `${pumpkinHours} ÷ ${wetHours} = ${pumpkinWaterings}. Regue a segunda vez quando a terra clarear.`,
          ),
        },
      ),
      page(
        `Cada estação tem ${SEASON_DAYS} dias. Se hoje é dia ${TODAY}, faltam ${SEASON_DAYS} − ${TODAY} = ${SEASON_DAYS - TODAY} dias para terminar.`,
        {
          scene: SceneId.FOUR_TREES,
          question: question(
            `E no dia ${LATER}, quantos dias faltam para a estação terminar?`,
            [SEASON_DAYS - LATER, SEASON_DAYS - LATER + 2, LATER],
            SEASON_DAYS - LATER,
            `${SEASON_DAYS} − ${LATER} = ${SEASON_DAYS - LATER}. No dia seguinte ao último, a próxima estação começa do dia 1.`,
          ),
        },
      ),
    ),
  },
});
