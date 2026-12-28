import { LessonId } from '../library/libraryIds.js';
import { PointId } from '../pointIds.js';
import { Prop } from '../props.js';
import { RegionId } from '../regionIds.js';
import { Weather } from '../climate/weatherConfig.js';
import { Season } from '../time/calendar.js';
import { DayPeriod } from '../time/dayPeriod.js';
import { at, restingPlace } from './describePoint.js';
import { MomentId } from './storyIds.js';

const { DAWN, MORNING, AFTERNOON, DUSK, NIGHT, LATE_NIGHT } = DayPeriod;
const { SPRING, SUMMER, AUTUMN, WINTER } = Season;
const inSeason = (season) => ({ seasons: [season] });
const under = (...weathers) => ({ weathers });
const reading = (...knows) => ({ knows });
const during = (...periods) => ({ periods });
const seen = (text, when, momentId = null) => Object.freeze({ text, when, momentId });

export const RESTING_PLACES = Object.freeze({
  [PointId.FARM_PORCH]: restingPlace('Varanda', at(RegionId.FARM, Prop.BARREL, 17, 9), [
    seen('Você se senta na beira da varanda, onde a madeira já tem o formato de alguém.', {}),
    seen('O ar treme em cima da horta. Até as abelhas pararam para beber um gole de orvalho.', inSeason(SUMMER)),
    seen('A horta dorme sob um lençol branco. Embaixo dele, a terra continua trabalhando, bem devagar.', inSeason(WINTER)),
    seen('O sol ainda não apareceu, mas cada gota de orvalho já sabe. Uma por uma, elas acendem.', during(DAWN), MomentId.PORCH_DAWN),
    seen('A luz baixa atravessa a cerca e deita na terra. Neste degrau, alguém já largou o serviço a esta mesma hora.', during(DUSK)),
    seen('Grilos. Muitos. Nenhum com pressa de terminar a música.', during(NIGHT, LATE_NIGHT)),
    seen('A chuva bate no telhado e escorre pela calha. A horta bebe sozinha. Hoje o regador fica de folga, e você também.', under(Weather.RAIN), MomentId.RAIN_PORCH),
  ], ['Uma formiga passa com uma folha. Você torce por ela.', 'O vento muda de lado. {folhinha?A folhinha no seu cabelo também.|Seu cabelo também.}', 'Você não pensou em nada por um tempo. Foi bom.']),
  [PointId.HOME_HEARTH]: restingPlace('Lareira', at(RegionId.HOME, Prop.FIREPLACE, 15, 11, 3), [
    seen('As brasas dormem. Mesmo assim, o tapete em frente é o lugar mais quente da casa.', {}),
    seen('O fogo estala baixinho. As sombras dos móveis parecem uma família grande, sentada em volta.', during(NIGHT, LATE_NIGHT), MomentId.HEARTH_NIGHT),
    seen('Neva lá fora. O pote de geleia na prateleira ainda guarda um pedaço da primavera, e o fogo faz o resto.', under(Weather.SNOW), MomentId.WINTER_HEARTH),
    seen('Você lembra de uma frase do livro: descansar é quando o corpo entende o que fez. O tapete concorda.', { ...reading(LessonId.SELF_CARE), periods: [DUSK] }),
    seen('A chuva conversa com a chaminé. O fogo escuta e estala de vez em quando, para mostrar que está prestando atenção.', under(Weather.RAIN)),
  ], ['Uma faísca sobe e desiste no meio do caminho. Tudo bem.', 'A casa range. Está se ajeitando para ficar mais confortável, igual a você.']),
  [PointId.ROAD_BENCH]: restingPlace('Banco da estrada', at(RegionId.ROAD, Prop.BENCH, 18, 17), [
    seen('No encosto, alguém entalhou: “Metade do caminho também é um lugar.”', during(MORNING, AFTERNOON), MomentId.ROAD_BENCH),
    seen('Uma ideia do livro voltou sozinha: o ontem está guardado, o amanhã não chegou. Sobrou esta sombra, e ela é boa.', { ...reading(LessonId.ATTENTION), periods: [AFTERNOON] }, MomentId.ROAD_BENCH),
    seen('A estrada vazia parece mais larga. Um poste pisca, como quem cumprimenta.', during(NIGHT, LATE_NIGHT)),
    seen('A luz atravessa as árvores de lado e pinta a estrada de listras.', during(DAWN, DUSK), MomentId.ROAD_BENCH),
    seen('As árvores floridas deixam cair pétalas no caminho. A mata que ninguém plantou recomeçou sozinha.', { seasons: [SPRING], periods: [AFTERNOON] }, MomentId.SPRING_PETALS),
    seen('A neblina apagou a estrada para os dois lados. Sobrou o banco, e ele basta.', under(Weather.FOG)),
  ], ['O rio conversa com a ponte. Só ele fala.', 'Passa uma borboleta na direção da vila. Depois volta. Esqueceu alguma coisa.']),
  [PointId.VILLAGE_BENCH]: restingPlace('Banco da praça', at(RegionId.VILLAGE, Prop.BENCH, 26, 29), [
    seen('Daqui se vê a fonte, a cantina e quem passa. Todo mundo acena. Alguns param.', {}),
    seen('Você tenta reparar nos sapatos de quem passa, como na história da feira. Cada um conta de onde veio.', { ...reading(LessonId.LISTENING), periods: [MORNING] }),
    seen('Folhas douradas atravessam a praça em grupos, como quem volta da feira. O Nilo varre. Elas voltam. Os dois parecem contentes.', inSeason(AUTUMN), MomentId.AUTUMN_LEAVES),
    seen('Alguém tirou a neve de metade do banco e deixou a outra metade para você escolher.', inSeason(WINTER)),
    seen('O céu fica cor de pêssego, e as lâmpadas acendem uma por uma, sem combinar.', during(DUSK), MomentId.PLAZA_DUSK),
    seen('A praça está quase vazia, e a fonte continua contando a mesma história para as pedras.', during(NIGHT, LATE_NIGHT)),
  ], ['Alguém deixou metade de um biscoito para os passarinhos. Os passarinhos aprovaram.', 'Você reconhece um passo sem precisar olhar. Está virando {moradora|morador|gente daqui}.']),
  [PointId.RUINS_STEP]: restingPlace('Degrau da praça antiga', at(RegionId.RUINS, Prop.BRAZIER, 24, 21), [
    seen('Uma pedra boa de sentar, ao lado do braseiro. A praça antiga parece menor daqui, e mais amiga.', {}),
    seen('Nas frestas das pedras, flores pequenas. Alto-Lume também tem primavera, mesmo sem ninguém para marcar no calendário.', inSeason(SPRING)),
    seen('As pedras devolvem o calor do dia. Vaga-lumes sobem em fila, devagar, como quem sabe o caminho.', during(NIGHT, LATE_NIGHT), MomentId.RUINS_NIGHT),
    seen('A neve cai sem som sobre as casas que não estão mais aqui. Por um momento, dá para ver o contorno de cada telhado.', under(Weather.SNOW), MomentId.FIRST_SNOW),
  ], ['Uma coluna estala, esfriando. As pedras também terminam o expediente.', 'De longe, o vento passa por baixo do sino.']),
  [PointId.CAVE_STOVE]: restingPlace('Fogareiro da gruta', at(RegionId.CAVE, Prop.CAMPFIRE, 45, 35), [
    seen('Aqui embaixo não há tarde nem manhã. Há só a água: três gotas, uma pausa, três gotas.', {}, MomentId.CAVE_STILLNESS),
  ], ['Um cristal clareia de leve, como quem se vira na cama.', 'O eco devolve a sua respiração com muita educação.']),
  [PointId.BEACH_LOG]: restingPlace('Tronco na areia', at(RegionId.BEACH, Prop.DRIFTWOOD, 28, 26, 2), [
    seen('O tronco viajou muito para chegar aqui. Agora não vai a lugar nenhum e parece satisfeito.', {}),
    seen('O calor treme em cima da areia. Você acha uma faixa de sombra do tamanho exato de uma pessoa deitada.', { seasons: [SUMMER], periods: [MORNING, AFTERNOON] }, MomentId.SUMMER_SHADE),
    seen('O mar no inverno é mais cinza e mais falante. Ele tem poucas visitas nesta época.', inSeason(WINTER)),
    seen('O sol encosta no mar. Por um instante tudo fica de uma cor que não tem nome, quase lilás.', during(DUSK), MomentId.BEACH_DUSK),
    seen('O mar escureceu, mas não sumiu. Dá para saber pelo som que ele continua ali.', during(NIGHT, LATE_NIGHT)),
  ], ['Uma onda vem até perto, pensa melhor e volta.', 'Você enterra os pés na areia. Embaixo ela ainda guarda o calor do dia.', 'Uma gaivota pousa, olha para você e resolve ficar também.']),
});
