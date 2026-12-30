import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page, question } from '../page.js';

export const FOREST_LIFE_BOOK = bookText({
  title: 'A mata de pinheiro',
  description: 'As plantas e os bichos da floresta de araucária e como uns dependem dos outros.',
  chapters: {
    'forest-floors': chapterText(
      'As camadas da mata',
      page(
        'Nas terras altas e frias do sul do Brasil cresce uma floresta com araucária no topo. É a mata de araucária, que faz parte da Mata Atlântica.\n\nA araucária é um pinheiro alto. Quando fica velha, perde os galhos de baixo, e os de cima se curvam para o alto.',
        { scene: SceneId.ARAUCARIAS, valley: 'A Mata dos Pousos é inventada, mas suas plantas são de uma mata de araucária de verdade.' },
      ),
      page(
        'As araucárias são as mais altas. Abaixo delas ficam as copas das imbuias e canelas. Depois vêm a erva-mate e o xaxim, que crescem na sombra. No chão há samambaias, musgos e brotos.\n\nQuanto mais baixo, menos luz chega.',
        {
          scene: SceneId.FOREST_FLOORS,
          question: question('Quem alcança mais sol nessa mata?', ['A araucária', 'O xaxim', 'O musgo'], 'A araucária', 'A araucária é a mais alta, e nada faz sombra nela.'),
        },
      ),
      page(
        'Quando uma árvore cai, abre-se um espaço entre as copas. A luz chega ao chão, e sementes que estavam ali havia anos brotam.\n\nNo tronco caído crescem cogumelos. Aos poucos eles o desfazem, e ele se mistura à terra.',
        { scene: SceneId.FOREST_FLOORS, life: 'Clareira pequena faz parte da mata. Derrubada grande é outra coisa: seca o chão, e a volta demora muito.' },
      ),
    ),
    'pine-nuts': chapterText(
      'O pinhão e os bichos',
      page(
        'Existe araucária macho e araucária fêmea. A fêmea faz a pinha, que leva de dois a três anos para ficar pronta.\n\nQuando o frio chega, a pinha se abre e os pinhões caem.',
        { scene: SceneId.PINE_NUT },
      ),
      page(
        'O pinhão é pesado, e o vento não o leva longe. Quem o espalha são os bichos, como a gralha e a cutia. Eles enterram alguns para comer depois e esquecem parte deles.\n\nO pinhão esquecido pode brotar.',
        { scene: SceneId.PINE_NUT, life: 'Por isso é bom colher do chão, só na época, e deixar bastante para a mata.' },
      ),
      page(
        'A araucária já cobriu grandes áreas do sul. Foi tão cortada que hoje está ameaçada, e a lei brasileira protege as que restam nas matas.\n\nPlantar novas ajuda. Mais importante é não derrubar as que existem.',
        {
          scene: SceneId.ARAUCARIAS,
          question: question('Por que é bom deixar pinhões no chão?', ['Eles alimentam bichos e viram árvores', 'Eles seguram o vento', 'Eles esquentam a terra'], 'Eles alimentam bichos e viram árvores', 'Eles alimentam bichos e viram árvores: parte do que é guardado e esquecido brota.'),
        },
      ),
    ),
    'slow-lives': chapterText(
      'Plantas que crescem devagar',
      page(
        'A bromélia vive no galho, mas não tira alimento da árvore. Usa o galho só como apoio.\n\nSuas folhas se encaixam e juntam água da chuva. Nessa água vivem bichos pequenos, como insetos e pererecas.',
        { scene: SceneId.BROMELIAD_CUP },
      ),
      page(
        'O xaxim cresce poucos centímetros por ano. Durante muito tempo foi cortado para virar vaso, e quase sumiu. Hoje é proibido tirá-lo da mata.\n\nUm xaxim da sua altura pode ser mais velho do que qualquer pessoa.',
        { scene: SceneId.BROMELIAD_CUP, life: 'Para plantar samambaia em casa, há vasos de fibra de coco, que não vêm da floresta.' },
      ),
      page(
        'A imbuia também cresce devagar e pode viver por séculos. Uma árvore grande dá sombra, ajuda a manter a umidade e abriga aves e insetos.\n\nUma muda plantada hoje leva muitas décadas para chegar a esse tamanho.',
        { scene: SceneId.FOREST_FLOORS },
      ),
    ),
  },
});
