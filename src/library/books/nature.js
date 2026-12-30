import { BLOCKS_PER_DAY } from '../../domain/climate/weatherConfig.js';
import { SEASON_DAYS } from '../../domain/time/calendar.js';
import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page } from '../page.js';

export const SEASONS_BOOK = bookText({
  title: 'As quatro estações do vale',
  description: 'O que muda em cada estação e como observar o tempo.',
  chapters: {
    'four-dresses': chapterText(
      'O ano em quatro estações',
      page(
        `O ano do vale tem quatro estações: primavera, verão, outono e inverno. Cada uma dura ${SEASON_DAYS} dias.\n\nEm cada uma mudam as plantas, os peixes, a temperatura e a cor das árvores.`,
        { scene: SceneId.FOUR_TREES, life: 'Em muitos lugares do Brasil, o ano se divide melhor entre tempo de chuva e tempo seco. Repare em como é onde você mora.' },
      ),
      page(
        'Na primavera, o frio diminui, a terra amolece e nascem brotos e flores. As abelhas voltam a voar.\n\nÉ uma boa época para começar a horta.',
        { scene: SceneId.SPRING, valley: 'Na estrada e na vila, a flor-de-mel aparece nesta época.' },
      ),
      page(
        'No verão, os dias são mais longos e quentes. Muitas plantas crescem mais depressa.\n\nTrabalhe de manhã cedo ou no fim da tarde e descanse na sombra ao meio-dia.',
        { scene: SceneId.SUMMER, valley: 'No calor forte, a sede chega mais depressa.', life: 'De verdade, use chapéu, protetor e beba água limpa com frequência.' },
      ),
      page(
        'No outono, os dias encurtam e esfria. Muitas árvores perdem as folhas para gastar menos água e energia no frio. A reserva fica guardada no tronco e na raiz.',
        { scene: SceneId.AUTUMN, life: 'Folha caída vira alimento para o solo. Fungos e bichos pequenos fazem esse trabalho.' },
      ),
      page(
        'No inverno, muitas plantas param de crescer. As sementes ficam na terra, embaixo da neve, e só brotam quando esquenta.\n\nÉ uma boa época para pescar, ler e arrumar a casa.',
        { scene: SceneId.WINTER, valley: 'O mato quase para, e a couve-da-geada fica no seu melhor momento.' },
      ),
    ),
    'reading-the-sky': chapterText(
      'Ler o céu',
      page(
        'Alguns sinais aparecem antes de o tempo mudar: nuvens que escurecem, vento que muda de direção, ar mais úmido.\n\nOlhe o céu pela manhã, antes de planejar o dia.',
        { scene: SceneId.SKY, valley: `O tempo muda no máximo ${BLOCKS_PER_DAY} vezes por dia, e sempre aos poucos.` },
      ),
      page(
        'Em dia de chuva não é preciso regar a horta. Use esse tempo para visitar alguém, pescar ou arrumar o baú.',
        { scene: SceneId.RAIN_LAKE, valley: 'Quando chove, a terra arada fica molhada sem o regador.' },
      ),
      page(
        'Para prever o tempo, juntam-se observações: nuvens, vento, temperatura e umidade. Mesmo com muitas delas, a previsão pode errar.',
        { scene: SceneId.SKY, valley: 'O Quadro do tempo, na praça, conta o de hoje e o de amanhã, e sempre acerta.', life: 'A previsão de verdade trabalha com chances. “70% de chuva” ainda deixa 30 para o sol.' },
      ),
    ),
  },
});
