import { FactId } from './factIds.js';
import { PointId } from '../pointIds.js';
import { Prop } from '../props.js';
import { RegionId } from '../regionIds.js';
import { at, point } from './describePoint.js';

export const VILLAGE_POINTS = Object.freeze({
  [PointId.HOME_NOTEBOOK]: Object.freeze({
    ...point('Caderno do avô', at(RegionId.HOME, Prop.BOOKSHELF, 16, 11, 2), [
      {
        text: 'O caderno do seu avô tem muitas páginas em branco. Na primeira está escrito: “O vale conta tudo. É só não ter pressa.”',
      },
      {
        when: { facts: [FactId.GRANDFATHER_LETTER] },
        text: 'Na última página que ele escreveu: “O resto é com você.” As suas anotações continuam dali.',
      },
    ]),
    isNotebook: true,
  }),
  [PointId.HOME_PORTRAIT]: point(
    'Retrato na parede',
    at(RegionId.HOME, Prop.PORTRAIT, 24, 10),
    [
      {
        text: 'Seu avô, mais novo, sorrindo de lado. Atrás da moldura, uma letra redonda: “Pose rápida, que ele já queria subir o morro de novo. — Amora”. Cai um pouquinho de pó cinza do papel.',
      },
    ],
    { facts: [FactId.GRANDFATHER_WALKS] },
  ),
  [PointId.FARM_MARKER]: point('Marco de pedra', at(RegionId.FARM, Prop.MARKER, 21, 22), [
    {
      text: 'Um marco antigo, com um círculo e quatro pontos gravados. Encostando o ouvido, dá para escutar água correndo bem fundo.',
    },
    {
      when: { facts: [FactId.DEW_SPRING] },
      text: 'A água da gruta passa aqui embaixo. É por isso que a terra da fazenda amanhece coberta de orvalho.',
    },
  ]),
  [PointId.ROAD_MARKER]: point(
    'Marco de pedra',
    at(RegionId.ROAD, Prop.MARKER, 43, 8),
    [
      {
        text: 'Um marco com um círculo e quatro pontos. A pedra está morna, e o desenho pisca bem devagar, como quem cochila. Então é isto que brilha na mata!',
      },
    ],
    { facts: [FactId.WOODS_LIGHT] },
  ),
  [PointId.VILLAGE_FOUNTAIN]: point(
    'Fonte da praça',
    at(RegionId.VILLAGE, Prop.FOUNTAIN, 31, 25, 3),
    [
      {
        text: 'Na borda, letras quase apagadas: “A água lembra o caminho.” A pedra é mais velha que as casas em volta.',
      },
      {
        when: { facts: [FactId.FOUNTAIN_STONE] },
        text: '“A água lembra o caminho.” Agora você sabe de onde esta pedra veio: ela desceu de Alto-Lume com os primeiros moradores.',
      },
    ],
  ),
  [PointId.VILLAGE_BOARD]: Object.freeze({
    ...point('Quadro do tempo', at(RegionId.VILLAGE, Prop.NOTICE_BOARD, 43, 20, 2), [
      { text: 'O Nilo atualiza o quadro todas as manhãs. A Celina corrige a letra dele à tarde.' },
    ]),
    isForecast: true,
  }),
  [PointId.LIBRARY_GLOBE]: point('Globo antigo', at(RegionId.LIBRARY, Prop.GLOBE, 23, 16), [
    {
      text: 'Alguém desenhou uma estrelinha a lápis no meio do mar. Ao lado, a letra do seu avô: “aqui brilha, às vezes”.',
    },
  ]),
});
