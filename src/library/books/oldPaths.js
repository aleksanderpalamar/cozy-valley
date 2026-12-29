import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page, question } from '../page.js';

export const OLD_PATHS_BOOK = bookText({
  title: 'Caminhos que o mato guardou',
  description: 'Como ler um caminho antigo sem estragá-lo, e quem já caminhava pelas matas do sul.',
  chapters: {
    'reading-paths': chapterText(
      'Ler um caminho antigo',
      page(
        'O chão guarda o tempo em camadas. Quase sempre, o que está embaixo chegou antes.\n\nSe uma raiz passa por cima da pedra, a pedra já estava lá quando a árvore nasceu. Essa conta não dá o ano, mas dá a ordem.',
        {
          scene: SceneId.ROOT_PATH,
          question: question('Uma raiz passa por cima de um degrau. O que veio primeiro?', ['O degrau', 'A raiz', 'Os dois juntos'], 'O degrau', 'O degrau já estava lá, e a raiz cresceu por cima dele.'),
        },
      ),
      page(
        'Sinal antigo se lê junto com o lugar em que está. O mesmo desenho pode dizer uma coisa na beira da água e outra na porta de uma casa.\n\nPedra gasta engana de dia. De manhã cedo, à tardinha ou molhada, ela mostra mais.',
        { scene: SceneId.REST_STONES },
      ),
      page(
        'No sul do Brasil, a sombra do meio-dia aponta para o sul. No verão o sol passa alto, e ela é curta. No inverno ele passa baixo, e ela se estica.\n\nNa primavera e no outono, ela fica no meio do caminho.',
        { scene: SceneId.SHADOW_STONE, life: 'Marque com giz a sombra de um poste ao meio-dia, uma vez por mês. Em um ano, você tem um calendário.' },
      ),
    ),
    'who-walked': chapterText(
      'Quem caminhava por aqui',
      page(
        'Muito antes das vilas, povos indígenas já conheciam as matas de araucária. Os Kaingang e os Laklãnõ-Xokleng são alguns deles.\n\nNão são gente só do passado: vivem hoje no sul do país, com suas línguas, escolas e lutas pela terra.',
        { scene: SceneId.ARAUCARIAS, valley: 'A gente dos pousos é inventada para este jogo e não representa nenhum povo de verdade.' },
      ),
      page(
        'Pesquisas mostram que a mata de araucária cresceu mais depressa há cerca de mil anos. Muitos estudiosos acham que os antepassados desses povos ajudaram, levando e cuidando dos pinhões.\n\nUma floresta também pode ser obra de gente.',
        { scene: SceneId.PINE_NUT },
      ),
      page(
        'Ao encontrar um vestígio, olhe, desenhe, anote o lugar e deixe tudo onde está. Fora do lugar, uma pedra perde metade da história.\n\nE, quando não souber de quem era, escreva isso mesmo. Um “não sei” honesto ajuda quem vem depois.',
        { scene: SceneId.REST_STONES, life: 'No Brasil, sítios arqueológicos são protegidos por lei. Quem encontra um deve avisar o órgão responsável, o Iphan.' },
      ),
    ),
  },
});
