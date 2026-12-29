import { ClueId, LegendId, Manifestation } from '../../legends/legendIds.js';
import { RegionId } from '../../regionIds.js';
import { DayPeriod } from '../../time/dayPeriod.js';
import { clue, spot } from './describeLegend.js';
import { FOREST_CLUES } from './forestSigns.js';
import { PAGES } from './pages.js';

const { DAWN, MORNING, AFTERNOON, DUSK, NIGHT, LATE_NIGHT } = DayPeriod;
const BY_DAY = Object.freeze([DAWN, MORNING, AFTERNOON, DUSK]);

export const CLUES = Object.freeze({
  ...PAGES,
  [ClueId.KNOTTED_STRING]: clue({
    label: 'Barbante cheio de nós',
    legendIds: [LegendId.SACI],
    place: spot(RegionId.ROAD, 13, 9),
    when: { fromDay: 2, periods: BY_DAY },
    manifestation: Manifestation.GLINT,
    caption: 'Um barbante balança num galho baixo, sem vento nenhum.',
    text: 'Um barbante com dezessete nós, todos bem-feitos e sem serventia. No último prenderam uma folha seca, feito laço de presente. Na roça, quando aparece nó que ninguém deu, dizem que foi o Saci. Ele gosta de capim aberto, em tarde sem chuva.',
  }),
  [ClueId.NIGHT_WHISTLE]: clue({
    label: 'Assobio no escuro',
    legendIds: [LegendId.MATINTA, LegendId.SACI],
    place: spot(RegionId.ROAD, 18, 8),
    when: { fromDay: 3, periods: [NIGHT, LATE_NIGHT] },
    manifestation: Manifestation.WHISTLE,
    caption: 'Um assobio fino, de duas notas, vem da beira da mata.',
    text: 'Duas notas, uma pausa, duas notas. Um passarinho pardo canta escondido no capim. Aqui o chamam de saci. Bem longe, na Amazônia, um assobio assim na noite pode ganhar outro nome: Matinta Pereira.',
  }),
  [ClueId.WARM_GRASS]: clue({
    label: 'Capim morno',
    legendIds: [LegendId.BOITATA],
    place: spot(RegionId.RUINS, 45, 37),
    when: { fromDay: 3, periods: BY_DAY },
    manifestation: Manifestation.GLINT,
    caption: 'Um caminho de capim deitado faz curvas pelo campo.',
    text: 'O capim está deitado numa trilha cheia de curvas, como se um rio pequeno tivesse passado. Está morno, mas nada queimou. O Nilo diz que, em noite sem chuva, corre uma luz no campo do outro lado da praça.',
  }),
  [ClueId.WET_FOOTPRINTS]: clue({
    label: 'Pegadas molhadas',
    legendIds: [LegendId.IARA],
    place: spot(RegionId.ROAD, 34, 20),
    when: { fromDay: 4, periods: BY_DAY },
    manifestation: Manifestation.GLINT,
    caption: 'Perto da margem, o chão brilha em marcas pequenas.',
    text: 'Pegadas de água saem do rio, dão uma volta na pedra e voltam para o rio. Alguém deixou ali um pente feito de concha de rio. Quem pesca por aqui conta que, ao anoitecer, a água canta perto da ponte.',
  }),
  [ClueId.LONE_HORSESHOE]: clue({
    label: 'Marcas de casco',
    legendIds: [LegendId.MULA],
    place: spot(RegionId.ROAD, 28, 13),
    when: { fromDay: 5, periods: BY_DAY },
    manifestation: Manifestation.GLINT,
    caption: 'A terra da estrada tem marcas redondas, bem fundas.',
    text: 'Marcas de casco vêm do leste e somem no meio da estrada. No vale ninguém tem cavalo nem mula. Ao lado há um pano dobrado e uma cuia de água vazia. Alguém passa cansado por aqui, de noite, e alguém sabe disso.',
  }),
  [ClueId.TENDED_STONES]: clue({
    label: 'Pedrinhas em fila',
    legendIds: [LegendId.CORPO_SECO],
    place: spot(RegionId.RUINS, 9, 35),
    when: { fromDay: 4, periods: BY_DAY },
    manifestation: Manifestation.GLINT,
    caption: 'Umas pedrinhas claras apontam para o norte.',
    text: 'Uma fila de pedrinhas atravessa o capim e aponta para o canto mais longe das ruínas, ao norte. Estão limpas: alguém cuida delas. O Breu chama aquele canto de “o lugar que espera”.',
  }),
  ...FOREST_CLUES,
});
