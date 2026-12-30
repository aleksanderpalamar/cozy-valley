import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page } from '../page.js';

export const PATH_SIGNS_BOOK = bookText({
  title: 'Sinais do caminho',
  description: 'O que o vento carrega, como o som viaja perto da água e como comparar desenhos antigos.',
  chapters: {
    wind: chapterText(
      'O que o vento carrega',
      page(
        'O sol esquenta o chão, e o chão esquenta o ar. Ar quente sobe. Quando ele sobe girando, forma um redemoinho de poeira.\n\nDura pouco, mas tem força para levar um chapéu.',
        { scene: SceneId.WIND_SIGNS },
      ),
      page(
        'O vento carrega folha, papel e pano, porque são leves. Ferro e pedra ele não consegue levantar.\n\nQuando uma coisa pesada muda de lugar, é preciso procurar outra causa.',
        { scene: SceneId.WIND_SIGNS, life: 'Em vento forte, fique longe de galho, muro e telha. Procure um lugar coberto.' },
      ),
      page(
        'Em muitos lugares do Brasil, contam que o Saci viaja dentro do redemoinho. A explicação do vento diz como o redemoinho se forma. A história do Saci é uma tradição que as pessoas contam.\n\nDá para conhecer as duas sem confundir uma com a outra.',
        { scene: SceneId.SACI },
      ),
    ),
    sound: chapterText(
      'O som na beira d’água',
      page(
        'À noitinha, o ar encostado na água esfria primeiro. Isso faz o som, que iria para cima, se curvar de volta para baixo.\n\nPor isso, na beira do rio, uma conversa distante parece estar do seu lado.',
        { scene: SceneId.WATER_SOUND },
      ),
      page(
        'Assopre num tubo comprido: o som sai grosso. Num tubo curto, sai fino.\n\nPor isso dá para saber qual é o mais grosso sem ouvir. Basta comparar os tamanhos.',
        { scene: SceneId.WATER_SOUND, life: 'Dá para experimentar com canudos de papel cortados em tamanhos diferentes.' },
      ),
      page(
        'Saber de onde vem um som não estraga a história que contam sobre ele. E uma história bonita não prova de onde o som veio.\n\nAnote as duas coisas separadas: o que você ouviu e o que contam.',
        { scene: SceneId.WATER_SOUND },
      ),
    ),
    drawings: chapterText(
      'Sinais desenhados',
      page(
        'Uma pegada mostra um pé: foi feita por ele. Um desenho de onda lembra a água, porque se parece com ela.\n\nE há sinais que não se parecem com nada. Valem porque um grupo de pessoas combinou.',
        { scene: SceneId.DRAWN_SIGNS },
      ),
      page(
        'Por isso é arriscado ler um sinal antigo só pela aparência. Um triângulo pode querer dizer morro, casa, peixe ou outra coisa.\n\nO mais seguro é comparar: onde ele aparece? Com quem? Em que ordem?',
        { scene: SceneId.DRAWN_SIGNS, life: 'No Brasil há desenhos em pedra com milhares de anos. Quem estuda evita jurar o que querem dizer.' },
      ),
      page(
        'Até a direção muda. Nós lemos da esquerda para a direita. Outros povos leem da direita para a esquerda, ou de cima para baixo.\n\nSe a frase não faz sentido, tente ler na direção contrária.',
        { scene: SceneId.DRAWN_SIGNS },
      ),
    ),
  },
});
