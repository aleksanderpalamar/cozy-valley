import { PointId } from '../pointIds.js';
import { Prop } from '../props.js';
import { RegionId } from '../regionIds.js';
import { DayPeriod } from '../time/dayPeriod.js';
import { at, restingPlace } from './describePoint.js';
import { MomentId } from './storyIds.js';

const { DAWN, MORNING, AFTERNOON, DUSK, NIGHT, LATE_NIGHT } = DayPeriod;
const during = (...periods) => ({ periods });
const seen = (text, when, momentId = null) => Object.freeze({ text, when, momentId });

export const RESTING_PLACES = Object.freeze({
  [PointId.FARM_PORCH]: restingPlace('Varanda', at(RegionId.FARM, Prop.BARREL, 17, 9), [
    seen('Você senta na beira da varanda, onde a madeira já tem o formato de alguém.', {}),
    seen('O sol ainda não apareceu, mas cada gota de orvalho já sabe. Uma por uma, elas acendem.', during(DAWN), MomentId.PORCH_DAWN),
    seen('A luz baixa atravessa a cerca e deita na terra. Neste degrau, alguém já largou o serviço a esta mesma hora.', during(DUSK)),
    seen('Grilos. Muitos. Nenhum com pressa de terminar a música.', during(NIGHT, LATE_NIGHT)),
  ], ['Uma formiga passa com uma folha. Você torce por ela.', 'O vento muda de lado. O broto na sua cabeça também.', 'Você não pensou em nada por um tempo. Foi bom.']),
  [PointId.HOME_HEARTH]: restingPlace('Lareira', at(RegionId.HOME, Prop.FIREPLACE, 15, 11, 3), [
    seen('As brasas dormem. Mesmo assim, o tapete em frente é o lugar mais quente da casa.', {}),
    seen('O fogo estala baixinho. As sombras dos móveis parecem uma família grande, sentada em volta.', during(NIGHT, LATE_NIGHT), MomentId.HEARTH_NIGHT),
  ], ['Uma faísca sobe e desiste no meio do caminho. Tudo bem.', 'A casa range. Está se ajeitando para ficar mais confortável, igual a você.']),
  [PointId.ROAD_BENCH]: restingPlace('Banco da estrada', at(RegionId.ROAD, Prop.BENCH, 18, 17), [
    seen('No encosto, alguém entalhou: “Metade do caminho também é um lugar.”', during(MORNING, AFTERNOON), MomentId.ROAD_BENCH),
    seen('A estrada vazia parece mais larga. Um poste pisca, como quem cumprimenta.', during(NIGHT, LATE_NIGHT)),
    seen('A luz atravessa as árvores de lado e pinta a estrada de listras.', during(DAWN, DUSK), MomentId.ROAD_BENCH),
  ], ['O rio conversa com a ponte. Só ele fala.', 'Passa uma borboleta na direção da vila. Depois volta. Esqueceu alguma coisa.']),
  [PointId.VILLAGE_BENCH]: restingPlace('Banco da praça', at(RegionId.VILLAGE, Prop.BENCH, 26, 29), [
    seen('Daqui se vê a fonte, a cantina e quem passa. Todo mundo acena. Alguns param.', {}),
    seen('O céu fica cor de pêssego, e as lâmpadas acendem uma por uma, sem combinar.', during(DUSK), MomentId.PLAZA_DUSK),
    seen('A praça está quase vazia, e a fonte continua contando a mesma história para as pedras.', during(NIGHT, LATE_NIGHT)),
  ], ['Alguém deixou metade de um biscoito para os passarinhos. Os passarinhos aprovaram.', 'Você reconhece um passo sem precisar olhar. Está virando moradora.']),
  [PointId.RUINS_STEP]: restingPlace('Degrau da praça antiga', at(RegionId.RUINS, Prop.BRAZIER, 24, 21), [
    seen('Uma pedra boa de sentar, ao lado do braseiro. A praça antiga parece menor daqui, e mais amiga.', {}),
    seen('As pedras devolvem o calor do dia. Vaga-lumes sobem em fila, devagar, como quem sabe o caminho.', during(NIGHT, LATE_NIGHT), MomentId.RUINS_NIGHT),
  ], ['Uma coluna estala, esfriando. As pedras também terminam o expediente.', 'De longe, o vento passa por baixo do sino.']),
  [PointId.CAVE_STOVE]: restingPlace('Fogareiro da gruta', at(RegionId.CAVE, Prop.CAMPFIRE, 45, 35), [
    seen('Aqui embaixo não há tarde nem manhã. Há só a água: três gotas, uma pausa, três gotas.', {}, MomentId.CAVE_STILLNESS),
  ], ['Um cristal clareia de leve, como quem se vira na cama.', 'O eco devolve a sua respiração com muita educação.']),
  [PointId.BEACH_LOG]: restingPlace('Tronco na areia', at(RegionId.BEACH, Prop.DRIFTWOOD, 28, 26, 2), [
    seen('O tronco viajou muito para chegar aqui. Agora não vai a lugar nenhum e parece satisfeito.', {}),
    seen('O sol encosta no mar. Por um instante tudo fica de uma cor que não tem nome, quase lilás.', during(DUSK), MomentId.BEACH_DUSK),
    seen('O mar escureceu, mas não sumiu. Dá para saber pelo som que ele continua ali.', during(NIGHT, LATE_NIGHT)),
  ], ['Uma onda vem até perto, pensa melhor e volta.', 'Você enterra as patas na areia. Embaixo ela ainda guarda o calor do dia.', 'Uma gaivota pousa, olha para você e resolve ficar também.']),
});
