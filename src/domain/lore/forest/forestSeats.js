import { PointId } from '../../pointIds.js';
import { Prop } from '../../props.js';
import { RegionId } from '../../regionIds.js';
import { Season } from '../../time/calendar.js';
import { DayPeriod } from '../../time/dayPeriod.js';
import { at, restingPlace } from '../describePoint.js';
import { MomentId } from '../storyIds.js';

const { DAWN, MORNING, AFTERNOON, DUSK, NIGHT, LATE_NIGHT } = DayPeriod;
const { SPRING, SUMMER, AUTUMN, WINTER } = Season;

const seen = (text, when = {}, momentId = null) => Object.freeze({ text, when, momentId });
const seat = (column, row) => at(RegionId.FOREST, Prop.LOG_SEAT, column, row, 2);

export const FOREST_SEATS = Object.freeze({
  [PointId.FOREST_CLEARING_SEAT]: restingPlace('Tronco da clareira', seat(16, 23), [
    seen('O céu aqui é redondo, com uma beirada de galhos. Uma nuvem entra por um lado e sai pelo outro. Você acompanha a travessia inteira.'),
    seen('A névoa ainda está na altura do joelho das pedras. Por um instante, elas parecem boiar.', { periods: [DAWN] }, MomentId.CLEARING_DAWN),
    seen('Um pedaço de sol anda pela grama, devagar, até encostar no seu pé.', { periods: [MORNING, AFTERNOON], seasons: [SUMMER] }),
    seen('A clareira está toda branca, menos em volta das pedras. O frio chega e se senta também.', { seasons: [WINTER] }),
    seen('O escuro da mata é cheio, e o da clareira tem estrelas. Você fica bem na divisa dos dois.', { periods: [NIGHT, LATE_NIGHT] }),
  ], ['Uma folha desce em zigue-zague e erra a pedra por pouco.', 'O vento passa lá em cima e aqui embaixo nada se mexe.', 'Você perde a conta do tempo. Ele não reclama.']),
  [PointId.FOREST_IMBUIA_SEAT]: restingPlace('Tronco perto da imbuia', seat(34, 14), [
    seen('A imbuia range uma vez, lá em cima, como quem muda de posição na cadeira.'),
    seen('A luz entra em fios, e cada um acende uma samambaia diferente.', { periods: [MORNING, AFTERNOON] }, MomentId.IMBUIA_LIGHT),
    seen('A chuva demora para chegar aqui embaixo. Primeiro ela cai nas folhas, depois nas outras folhas, e só então em você, já mais calma.', { weathers: ['rain'] }),
    seen('No escuro, a árvore é uma parede quente. Não dá para ver onde ela acaba.', { periods: [NIGHT, LATE_NIGHT] }),
  ], ['Uma gota atravessa cinco andares de folhas e acerta a sua mão.', 'Um galho estala longe. Depois, o silêncio volta para o lugar.', 'Você tenta achar a ponta mais alta da árvore e desiste sorrindo.']),
  [PointId.FOREST_POOL_SEAT]: restingPlace('Tronco do remanso', seat(40, 41), [
    seen('O córrego chega falando e, neste pedaço, baixa a voz. Um círculo se abre na água e ninguém aparece para explicar.'),
    seen('O fim da tarde fica mais tempo na água do que no céu.', { periods: [DUSK] }),
    seen('Folhas amarelas descem pela corrente, em fila. Uma fica presa na pedra, pensa um pouco e segue.', { seasons: [AUTUMN] }),
    seen('A lua está na água. O vento a desmancha, e ela se junta de novo, com toda a paciência.', { periods: [NIGHT, LATE_NIGHT] }),
  ], ['A água passa. A pedra fica. Parece um acordo antigo.', 'Alguma coisa pequena cai na água. Os anéis levam um tempo para chegar até você.', 'O frio do córrego sobe devagar pelos seus tornozelos.']),
  [PointId.FOREST_PINE_SEAT]: restingPlace('Tronco do pinhal', seat(12, 42), [
    seen('Os pinheiros abrem os braços bem no alto, como quem segura uma bandeja de céu.'),
    seen('De vez em quando cai uma pinha, com um barulho de passo só.', { seasons: [AUTUMN, WINTER] }),
    seen('Cheira a resina e a terra morna. Um broto de pinheiro, do tamanho do seu dedo, cresce encostado no tronco.', { seasons: [SPRING] }),
    seen('Entre um pinheiro e outro, a noite cabe inteira.', { periods: [NIGHT, LATE_NIGHT] }),
  ], ['Um ramo seco cai e fica em pé no chão, por acaso.', 'Lá no alto o vento faz barulho de mar.', 'Você pensa em quanto tempo leva um pinheiro. Depois pensa em outra coisa.']),
  [PointId.FOREST_HIGH_SEAT]: restingPlace('Tronco do alto', seat(61, 7), [
    seen('Daqui se veem os pinheiros mais altos e, bem longe, uma coluna das ruínas. Os dois parecem ter a mesma idade.'),
    seen('A névoa enche a mata até a metade e para. Só as copas ficam de fora, feito ilhas.', { periods: [DAWN] }),
    seen('As sombras das árvores se deitam todas para o mesmo lado, uma por cima da outra.', { periods: [DUSK] }),
    seen('Uma luz pequena se acende nas ruínas. Deve ser o Nilo, conferindo alguma coisa que já conferiu.', { periods: [NIGHT] }),
  ], ['O vento traz um cheiro de folha molhada e leva embora um pensamento.', 'Você conta sete tons de verde. Na segunda vez dá nove.', 'Uma nuvem encosta na serra e fica.']),
});
