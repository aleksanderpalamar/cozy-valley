import { ClueId, EncounterId, LegendId, Manifestation } from '../../legends/legendIds.js';
import { RegionId } from '../../regionIds.js';
import { DayPeriod } from '../../time/dayPeriod.js';
import { answer, clue, encounter, spot } from './describeLegend.js';

const { DAWN, MORNING, AFTERNOON, DUSK, NIGHT, LATE_NIGHT } = DayPeriod;

export const FOREST_CLUES = Object.freeze({
  [ClueId.LEAF_RING]: clue({
    label: 'Folhas em roda',
    legendIds: [LegendId.SACI],
    place: spot(RegionId.FOREST, 14, 30),
    when: { fromDay: 2, periods: [MORNING, AFTERNOON] },
    manifestation: Manifestation.GLINT,
    caption: 'No meio da clareira as folhas formam uma roda perfeita.',
    text: 'Folhas de imbuia, na clareira, onde não há imbuia. Estão em roda, todas com a ponta para o mesmo lado, e o meio está varrido. O vento faz isso às vezes. O nó de capim em cima da folha maior, não sei se ele faz.',
  }),
  [ClueId.WATER_LIGHT]: clue({
    label: 'Brilho embaixo d’água',
    legendIds: [LegendId.BOITATA],
    place: spot(RegionId.FOREST, 42, 29),
    when: { fromDay: 3, periods: [NIGHT, LATE_NIGHT] },
    manifestation: Manifestation.GLINT,
    caption: 'Uma luz comprida corre pela água, contra a corrente.',
    text: 'A luz sobe o córrego, faz uma curva onde não há curva e se apaga. Reflexo da lua, talvez. Só que a lua está do outro lado. Na margem, as cinzas de uma fogueirinha foram molhadas com cuidado.',
  }),
  [ClueId.TURNED_LEAVES]: clue({
    label: 'Samambaias viradas',
    legendIds: [LegendId.CURUPIRA],
    place: spot(RegionId.FOREST, 36, 32),
    when: { fromDay: 2, periods: [MORNING, AFTERNOON, DUSK] },
    manifestation: Manifestation.GLINT,
    caption: 'As samambaias da trilha estão deitadas para o lado errado.',
    text: 'Quem passa deita a samambaia para a frente. Aqui elas estão deitadas para trás, uma a cada passo curto, até sumirem no fechado. Quem passou sabe muito bem para onde ia. Você é que ficou sem saber.',
  }),
  [ClueId.SCORED_SEED]: clue({
    label: 'Pinhão riscado',
    legendIds: [LegendId.CURUPIRA],
    text: 'Um pinhão com três risquinhos de unha, bem juntos. Três, como as batidas. Você o vira de um lado para o outro. Não está escrito nada, e mesmo assim parece um recado respondido.',
  }),
});

export const FOREST_ENCOUNTERS = Object.freeze({
  [EncounterId.ROOT_KNOCKS]: encounter({
    legendId: LegendId.CURUPIRA,
    clueId: ClueId.SCORED_SEED,
    label: 'Batidas na raiz',
    place: spot(RegionId.FOREST, 24, 13),
    when: { legends: [LegendId.CURUPIRA], periods: [DAWN, DUSK] },
    manifestation: Manifestation.KNOCKS,
    caption: 'Uma raiz grossa treme de leve: três batidas, bem espaçadas.',
    text: 'Toc. Toc. Toc. A raiz treme três vezes embaixo da sua mão, sem ninguém por perto. Contam que, antes de um temporal, alguém bate nas raízes para saber quais árvores aguentam. Depois das três batidas vem uma pausa. Parece a sua vez.',
    answers: {
      knock: answer(
        'Bater três vezes também',
        'Toc, toc, toc. A mata inteira parece prender a respiração. Lá do fundo vem uma batida só, bem alegre. Quando você tira a mão, há um pinhão na dobra da raiz.',
        'Na raiz há três marcas pequenas, polidas de tanto alguém bater no mesmo lugar.',
      ),
      listen: answer(
        'Encostar o ouvido e escutar',
        'Dentro da raiz há um barulho de água subindo, muito lento. Você fica até ele parecer a sua própria respiração. Ao levantar a cabeça, encontra um pinhão pousado no musgo.',
        'O musgo da raiz guarda a forma de um rosto encostado. Pode ser o seu.',
      ),
      thank: answer(
        'Agradecer pela sombra',
        '“Que sombra boa a sua”, você diz para ninguém. Um galho estala perto e outro mais longe, como passos indo embora. Ou chegando: com aqueles pés, nunca se sabe. No chão ficou um pinhão.',
        'Alguém arrumou folhas largas em cima da raiz, feito um telhado para quem voltar.',
      ),
    },
    traceLabel: 'Raiz que responde',
    traceLook: Manifestation.GLINT,
  }),
});
