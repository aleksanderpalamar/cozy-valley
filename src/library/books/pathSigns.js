import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page } from '../page.js';

export const PATH_SIGNS_BOOK = bookText({
  title: 'Sinais do caminho',
  description: 'Vento, som e desenho: três coisas que contam onde estiveram.',
  chapters: {
    wind: chapterText(
      'O que o vento carrega',
      page(
        'O sol esquenta o chão, e o chão esquenta o ar. Ar quente sobe. Quando ele sobe girando, nasce um redemoinho de poeira.\n\nDura pouco. Mas dá tempo de levar um chapéu.',
        { scene: SceneId.WIND_SIGNS },
      ),
      page(
        'Folha, papel e pano pegam carona. Ferro e pedra, não: o vento cutuca, e eles ficam.\n\nQuando uma coisa pesada muda de lugar, a pergunta é outra.',
        { scene: SceneId.WIND_SIGNS, life: 'Em vento forte, fique longe de galho, muro e telha. Procure um lugar coberto.' },
      ),
      page(
        'Em muitos lugares do Brasil, contam que o Saci viaja dentro do redemoinho. A explicação do vento e a história do Saci não disputam a mesma cadeira.\n\nUma diz como. A outra faz companhia.',
        { scene: SceneId.SACI },
      ),
    ),
    sound: chapterText(
      'O som na beira d’água',
      page(
        'À noitinha, o ar encostado na água esfria primeiro. O som, que ia embora para cima, se curva e volta.\n\nPor isso, na beira do rio, uma conversa distante parece estar do seu lado.',
        { scene: SceneId.WATER_SOUND },
      ),
      page(
        'Assopre num tubo comprido: a voz sai grossa. Num tubo curto, sai fina.\n\nNinguém precisa ouvir para saber. Basta comparar os tamanhos.',
        { scene: SceneId.WATER_SOUND, life: 'Dá para experimentar com canudos de papel cortados em tamanhos diferentes.' },
      ),
      page(
        'Saber de onde vem um som não estraga a história que contam sobre ele. E uma história bonita não prova de onde o som veio.\n\nDá para guardar as duas coisas, cada uma no seu lugar.',
        { scene: SceneId.WATER_SOUND },
      ),
    ),
    drawings: chapterText(
      'Desenho que é palavra',
      page(
        'Uma pegada mostra um pé: foi feita por ele. Um desenho de onda lembra a água, porque se parece com ela.\n\nE há sinais que não se parecem com nada. Valem porque um grupo de pessoas combinou.',
        { scene: SceneId.DRAWN_SIGNS },
      ),
      page(
        'Por isso é arriscado ler um sinal antigo só pela aparência. Um triângulo pode ser morro, casa, peixe ou pressa de quem desenhou.\n\nO caminho seguro é comparar: onde ele aparece? Com quem? Em que ordem?',
        { scene: SceneId.DRAWN_SIGNS, life: 'No Brasil há desenhos em pedra com milhares de anos. Quem estuda evita jurar o que querem dizer.' },
      ),
      page(
        'Até a direção muda. Nós lemos da esquerda para a direita. Outros povos leem da direita para a esquerda, ou de cima para baixo.\n\nSe a frase não faz sentido, talvez você tenha entrado pela porta dos fundos.',
        { scene: SceneId.DRAWN_SIGNS },
      ),
    ),
  },
});
