import { RepairId } from '../lighthouse/repairIds.js';
import { PointId } from '../pointIds.js';
import { Prop } from '../props.js';
import { RegionId } from '../regionIds.js';
import { Weather } from '../climate/weatherConfig.js';
import { DayPeriod } from '../time/dayPeriod.js';
import { at, point, restingPlace } from './describePoint.js';
import { FactId } from './factIds.js';

const { DAWN, DUSK, NIGHT, LATE_NIGHT } = DayPeriod;
const { LIGHTHOUSE, LIGHTHOUSE_WORKS, LANTERN_ROOM } = RegionId;
const lit = Object.freeze({ facts: [FactId.GENTLE_LIGHT] });
const once = (repairId) => Object.freeze({ repaired: [repairId] });
const seen = (text, when = {}) => Object.freeze({ text, when });

export const LIGHTHOUSE_POINTS = Object.freeze({
  [PointId.LIGHTHOUSE_STEPS]: point(
    'Degraus soltos',
    at(LIGHTHOUSE, Prop.LOOSE_STEPS, 16, 9),
    [
      seen('Os degraus da escada caíram há tempos, e alguém empilhou tudo com cuidado, por tamanho. Tábua se faz com madeira, prego com cobre ou ferro, e corda com fibra.'),
      seen('Sobraram dois degraus antigos. No de cima, uma marca funda de bota, sempre do mesmo pé.', once(RepairId.STAIRS)),
    ],
    { repairId: RepairId.STAIRS },
  ),
  [PointId.LIGHTHOUSE_LOGBOOK]: point('Caderno de bordo', at(LIGHTHOUSE, Prop.LETTER_DESK, 11, 16, 2), [
    seen('“Consertos, quando der. Escada: tábua, prego e corda. Engrenagens: ferro e cobre, tem na gruta. Lente: quartzo, das galerias. Lamparina: sardinha-maré, que se pesca aqui na frente, e fibra para o pavio. Não tem pressa. — C.”'),
    seen('Na última página, uma letra firme: “Voltou a luz. Não anotei a hora.” Embaixo, um desenho de concha, bem torto e com muitas cores.', lit),
  ]),
  [PointId.LIGHTHOUSE_PORTRAIT]: point('Retrato antigo', at(LIGHTHOUSE, Prop.PORTRAIT, 17, 8), [
    seen('Uma moça de trança, em cima de uma escada nova, com uma lata de óleo na mão. Ela olha para o lado, para alguém que não coube na foto.'),
    seen('Cora de trança escura, com uma lata de óleo na mão. Agora você sabe quem não coube na foto: havia mais duas pessoas, e um barco.', { facts: [FactId.THREE_SEATS] }),
  ]),
  [PointId.LIGHTHOUSE_GEARS]: point(
    'Engrenagens do farol',
    at(LIGHTHOUSE_WORKS, Prop.GEAR_WORKS, 16, 13, 4),
    [
      seen('A roda grande perdeu os dentes, e o contrapeso dorme no chão. Com ferro e cobre dá para forjar os que faltam. Na gruta tem dos dois, e os livros de minerais ensinam a achar.'),
      seen('As rodas esperam, encaixadas. Se você encosta o ouvido, dá para jurar que elas estão contando até alguma coisa.', once(RepairId.GEARS)),
      seen('A roda grande leva um minuto para dar a volta. A pequena dá doze no mesmo tempo. Nenhuma das duas está atrasada.', lit),
    ],
    { repairId: RepairId.GEARS },
  ),
  [PointId.LIGHTHOUSE_LENS]: point(
    'Lente do farol',
    at(LANTERN_ROOM, Prop.GREAT_LENS, 16, 13, 4),
    [
      seen('A lente é mais alta que você e tem uma rachadura de cima a baixo. No meio, onde ficava a lamparina, alguém deixou um cristal azul. O quartzo das galerias da gruta serve para refazer o vidro.'),
      seen('A lente está inteira. O cristal azul divide o lugar com a lamparina, e sobra espaço para os dois.', once(RepairId.LENS)),
      seen('A luz gira devagar em volta de você. O cristal azul pisca junto, um pouquinho atrasado.', lit),
    ],
    { repairId: RepairId.LENS, isBeacon: true },
  ),
  [PointId.LIGHTHOUSE_OIL]: point(
    'Tanque de óleo',
    at(LANTERN_ROOM, Prop.OIL_TANK, 23, 12, 2),
    [
      seen('Está seco há anos. Na tampa, uma receita riscada a prego: “sardinha-maré, que já vem brilhando, e fibra trançada para o pavio”.'),
      seen('O óleo brilha baixinho atrás do vidro. Dá para muitas noites, e para algumas de folga também.', once(RepairId.LAMP)),
    ],
    { repairId: RepairId.LAMP },
  ),
  [PointId.LIGHTHOUSE_WINDOW]: restingPlace('Almofada da janela', at(LANTERN_ROOM, Prop.WINDOW_SEAT, 13, 10, 2), [
    seen('A almofada é funda de um lado só. Daqui o mar parece parado, e a praia é um risco fino que dá para cobrir com o dedo.'),
    seen('O sol sai da água sem espirrar uma gota. A primeira gaivota finge que foi ela quem avisou.', { periods: [DAWN] }),
    seen('O mar fica cor de pêssego, depois cor de ameixa. Lá embaixo, pegadas de dois tamanhos seguem lado a lado pela areia.', { periods: [DUSK] }),
    seen('Escuro em cima, escuro embaixo, e no meio uma linha que só dá para ver se você não procurar.', { periods: [NIGHT, LATE_NIGHT] }),
    seen('A chuva desce pelo vidro em caminhos tortos. Cada gota escolhe o seu, e todas chegam.', { weathers: [Weather.RAIN] }),
    seen('A luz sai, passa pelas ondas e volta. Entre uma volta e outra, o escuro também é bonito.', { ...lit, periods: [NIGHT, LATE_NIGHT] }),
  ], ['O vento encosta no vidro e segue viagem.', 'Uma gaivota passa na sua altura e parece achar isso normal.', 'Você contou as ondas até perder a conta. Era essa a graça.']),
});
