import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page, question } from '../page.js';

export const FOREST_LIFE_BOOK = bookText({
  title: 'A mata de pinheiro',
  description: 'Quem mora em cada andar da floresta de araucária, e como uma parte cuida da outra.',
  chapters: {
    'forest-floors': chapterText(
      'Uma casa de muitos andares',
      page(
        'Nas terras altas e frias do sul do Brasil cresce uma floresta com araucária no topo. É a mata de araucária, uma das caras da Mata Atlântica.\n\nA araucária é o pinheiro de braços abertos. Quando fica velha, parece uma taça.',
        { scene: SceneId.ARAUCARIAS, valley: 'A Mata dos Pousos é inventada, mas suas plantas são de uma mata de araucária de verdade.' },
      ),
      page(
        'No andar de cima ficam as araucárias. Logo abaixo, imbuias e canelas fecham o teto. No meio crescem a erva-mate e o xaxim, que gostam de sombra. No chão moram samambaias, musgos e brotos.\n\nCada um usa a luz que sobra do outro.',
        {
          scene: SceneId.FOREST_FLOORS,
          question: question('Quem alcança mais sol nessa mata?', ['A araucária', 'O xaxim', 'O musgo'], 'A araucária', 'A araucária fica no andar de cima, onde o sol chega primeiro.'),
        },
      ),
      page(
        'Quando uma árvore cai, abre uma janela no teto. A luz desce e acorda sementes que esperavam havia anos.\n\nO tronco caído vira casa de cogumelo, depois vira terra. Na mata, quase nada é sobra.',
        { scene: SceneId.FOREST_FLOORS, life: 'Clareira pequena faz parte da mata. Derrubada grande é outra coisa: seca o chão, e a volta demora muito.' },
      ),
    ),
    'pine-nuts': chapterText(
      'O pinhão e quem o espera',
      page(
        'Existe araucária macho e araucária fêmea. A fêmea faz a pinha, que leva de dois a três anos para ficar pronta.\n\nQuando o frio chega, a pinha se abre e os pinhões caem.',
        { scene: SceneId.PINE_NUT },
      ),
      page(
        'O pinhão é pesado, e o vento não o leva longe. Quem faz esse serviço são os bichos: guardam alguns para depois e esquecem parte deles.\n\nO pinhão esquecido pode virar pinheiro.',
        { scene: SceneId.PINE_NUT, life: 'Por isso é bom colher do chão, só na época, e deixar bastante para a mata.' },
      ),
      page(
        'A araucária já cobriu grandes áreas do sul. Foi tão cortada que hoje está ameaçada, e a lei brasileira protege as que restam nas matas.\n\nPlantar ajuda. Deixar em pé ajuda antes.',
        {
          scene: SceneId.ARAUCARIAS,
          question: question('Por que é bom deixar pinhões no chão?', ['Eles alimentam bichos e viram árvores', 'Eles seguram o vento', 'Eles esquentam a terra'], 'Eles alimentam bichos e viram árvores', 'Eles alimentam bichos e viram árvores: parte do que é guardado e esquecido brota.'),
        },
      ),
    ),
    'slow-lives': chapterText(
      'Vidas compridas',
      page(
        'A bromélia vive no galho, mas não tira nada da árvore. Ela só mora ali. Suas folhas formam um copo que junta chuva, e nesse copo vivem bichos pequenos.\n\nÉ uma lagoa do tamanho de uma mão.',
        { scene: SceneId.BROMELIAD_CUP },
      ),
      page(
        'O xaxim cresce poucos centímetros por ano. Durante muito tempo foi cortado para virar vaso, e quase sumiu. Hoje é proibido tirá-lo da mata.\n\nUm xaxim da sua altura pode ser mais velho do que qualquer pessoa.',
        { scene: SceneId.BROMELIAD_CUP, life: 'Para plantar samambaia em casa, há vasos de fibra de coco, que não vêm da floresta.' },
      ),
      page(
        'A imbuia também não tem pressa: pode viver por séculos. Uma árvore assim guarda água, sombra e abrigo para muita gente que ela nunca vai conhecer.\n\nQuem planta uma imbuia planta para gente que ainda não nasceu.',
        { scene: SceneId.FOREST_FLOORS },
      ),
    ),
  },
});
