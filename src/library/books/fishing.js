import { Weather } from '../../domain/climate/weatherConfig.js';
import { TOOL_DURABILITY } from '../../domain/durabilityConfig.js';
import { Habitat } from '../../domain/fish.js';
import { ItemId } from '../../domain/items.js';
import { RecipeId } from '../../domain/recipes.js';
import { EFFORTS, Effort, MAX_STAMINA } from '../../domain/staminaConfig.js';
import { Season } from '../../domain/time/calendar.js';
import { DayPeriod } from '../../domain/time/dayPeriod.js';
import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page } from '../page.js';
import { ingredientsOf, nameFish } from '../valleyFacts.js';

const livesIn = (habitat) => nameFish(({ habitats }) => habitats.includes(habitat));
const isNocturnal = ({ activeIn }) =>
  activeIn.includes(DayPeriod.NIGHT) && !activeIn.includes(DayPeriod.MORNING);
const isOnlyIn = (list, value) => list.length === 1 && list[0] === value;

export const FISHING_BOOK = bookText({
  title: 'A linha e a água',
  description: 'Como lançar a linha, fisgar e escolher o lugar, a hora e a estação.',
  chapters: {
    'first-cast': chapterText(
      'O primeiro arremesso',
      page(
        'Uma vara de pesca serve para levar a linha até onde o braço não alcança. Você lança, espera o peixe morder e puxa.\n\nPara pescar bem, a força conta pouco. O que conta é observar a boia e puxar na hora certa.',
        { scene: SceneId.ROD, valley: `Dá para fazer uma vara com ${ingredientsOf(RecipeId.FISHING_ROD)}, ou comprar pronta com o Bento.` },
      ),
      page(
        'Escolha um lugar na margem, de frente para a água. Lagos, rio, mar e a nascente da gruta têm peixes próprios.\n\nPoço e barril não têm peixe.',
        { scene: SceneId.WATERS, valley: 'Fique com a vara na mão, vire-se para a água e use E ou o botão Pescar.' },
      ),
      page(
        'Agora olhe a boia. Enquanto ela balança de leve, é só a água se mexendo.\n\nQuando ela afunda, um peixe mordeu. Esse é o momento de fisgar.',
        { scene: SceneId.BITE, valley: 'Um “!” aparece junto da boia. Puxe nessa hora. Se passar, o peixe vai embora e você tenta de novo.' },
      ),
      page(
        'Peixe fisgado puxa para lá e para cá. Não puxe o tempo todo: espere a linha ficar no ponto certo e então puxe com calma.\n\nSe a linha escapar, tente de novo. Com a prática fica mais fácil acertar o momento.',
        { scene: SceneId.REEL, valley: 'Puxe quando o marcador passar pela faixa verde. Três erros soltam o peixe, e você pode lançar a linha outra vez.' },
      ),
      page(
        'Antes de começar, repare no que você tem. Uma vara inteira, espaço na mochila e um pouco de energia bastam.\n\nNo vale não é preciso isca: os peixes mordem o anzol sem ela.',
        { scene: SceneId.TOOLS, valley: `Lançar a linha usa ${EFFORTS[Effort.FISH].cost} de energia, de um total de ${MAX_STAMINA}. A vara aguenta ${TOOL_DURABILITY[ItemId.FISHING_ROD].max} peixes disputados.` },
      ),
      page(
        'Um lago só continua com peixes se sobrarem peixes para se reproduzir.\n\nPesque o que vai usar e deixe a margem limpa. Barulho também assusta os peixes, então fale baixo.',
        { scene: SceneId.WATERS, life: 'Fora do jogo, criança só pesca com uma pessoa adulta por perto. Muitos lugares pedem licença e têm épocas em que não se pesca, para os peixes se reproduzirem.' },
      ),
    ),
    'waters-and-hours': chapterText(
      'Águas, horas e estações',
      page(
        `Cada tipo de água tem peixes diferentes.\n\nLagos: ${livesIn(Habitat.LAKE)}.\n\nRio: ${livesIn(Habitat.RIVER)}.`,
        { scene: SceneId.WATERS, valley: `Mar: ${livesIn(Habitat.SEA)}. Nascente da gruta: ${livesIn(Habitat.GROTTO)}.` },
      ),
      page(
        `Alguns peixes são ativos de manhã. Outros só aparecem quando escurece.\n\nDo entardecer em diante, procure: ${nameFish(isNocturnal)}.`,
        { scene: SceneId.NIGHT_FISH, valley: 'Se um lugar parece repetido, volte em outra hora do dia.' },
      ),
      page(
        `As estações também mudam a água. No frio, alguns peixes descem para o fundo e quase não se movem.\n\nSó no inverno aparece: ${nameFish(({ seasons }) => isOnlyIn(seasons, Season.WINTER))}.`,
        { scene: SceneId.WINTER_LAKE, life: 'Na natureza é parecido: a temperatura da água muda o apetite e o lugar onde os peixes ficam.' },
      ),
      page(
        `Dá para pescar na chuva, e com ela aparecem peixes que não se veem em dia seco.\n\nSó quando chove aparece: ${nameFish(({ weathers }) => isOnlyIn(weathers, Weather.RAIN))}.`,
        { scene: SceneId.RAIN_LAKE, life: 'De verdade, chuva com raios é hora de sair da água e da margem. No vale, a chuva não oferece perigo.' },
      ),
    ),
  },
});
