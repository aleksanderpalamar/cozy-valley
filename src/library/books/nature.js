import { BLOCKS_PER_DAY } from '../../domain/climate/weatherConfig.js';
import { SEASON_DAYS } from '../../domain/time/calendar.js';
import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page } from '../page.js';

export const SEASONS_BOOK = bookText({
  title: 'As quatro roupas do vale',
  description: 'Um passeio pelo ano, com paradas para olhar o céu.',
  chapters: {
    'four-dresses': chapterText(
      'O ano em quatro roupas',
      page(
        `O vale troca de roupa quatro vezes por ano. Cada uma dura ${SEASON_DAYS} dias, e nenhuma é a melhor.\n\nQuem espera só pela preferida perde as outras três.`,
        { scene: SceneId.FOUR_TREES, life: 'Em muitos lugares do Brasil, o ano se divide melhor entre tempo de chuva e tempo seco. Repare em como é onde você mora.' },
      ),
      page(
        'Primavera é barulho baixinho: broto rompendo, abelha acordando, terra mole.\n\nÉ um bom tempo para começar coisas pequenas.',
        { scene: SceneId.SPRING, valley: 'Na estrada e na vila, a flor-de-mel aparece nesta época.' },
      ),
      page(
        'Verão é luz comprida. As plantas correm, a sombra vira ponto de encontro, e a água vale o dobro.\n\nProcure uma árvore antes de precisar dela.',
        { scene: SceneId.SUMMER, valley: 'No calor forte, a sede chega mais depressa.', life: 'De verdade, use chapéu, protetor e beba água limpa com frequência.' },
      ),
      page(
        'Outono é a estação de soltar. A árvore não chora a folha: guarda força na raiz e fica mais leve para o vento.',
        { scene: SceneId.AUTUMN, life: 'Folha caída vira alimento para o solo. Na mata, nada é lixo.' },
      ),
      page(
        'Inverno parece vazio só para quem olha depressa. Embaixo da neve, sementes dormem e raízes conversam.\n\nDescansar também é um jeito de crescer.',
        { scene: SceneId.WINTER, valley: 'O mato quase para, e a couve-da-geada fica no seu melhor momento.' },
      ),
    ),
    'reading-the-sky': chapterText(
      'Ler o céu',
      page(
        'O céu avisa antes de mudar. Nuvem que engrossa, vento que vira, cheiro de terra: são recados.\n\nLevante os olhos uma vez pela manhã. Leva menos tempo do que amarrar a bota.',
        { scene: SceneId.SKY, valley: `O tempo muda no máximo ${BLOCKS_PER_DAY} vezes por dia, e sempre aos poucos.` },
      ),
      page(
        'Chuva no telhado é uma permissão. O campo se rega sozinho, e você pode visitar alguém, arrumar o baú ou só escutar.',
        { scene: SceneId.RAIN_LAKE, valley: 'Quando chove, a terra arada fica molhada sem o regador.' },
      ),
      page(
        'Prever não é adivinhar. É juntar pistas e aceitar que o céu tem a última palavra.',
        { scene: SceneId.SKY, valley: 'O Quadro do tempo, na praça, conta o de hoje e o de amanhã, e sempre acerta.', life: 'A previsão de verdade trabalha com chances. “70% de chuva” ainda deixa 30 para o sol.' },
      ),
    ),
  },
});
