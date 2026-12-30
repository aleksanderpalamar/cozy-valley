import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page, question } from '../page.js';

export const OLD_PATHS_BOOK = bookText({
  title: 'Caminhos antigos da mata',
  description: 'Como ler um caminho antigo sem estragá-lo, e quem já caminhava pelas matas do sul.',
  chapters: {
    'reading-paths': chapterText(
      'Ler um caminho antigo',
      page(
        'O chão é feito de camadas, que se juntam ao longo dos anos. Quase sempre, o que está embaixo chegou antes.\n\nSe uma raiz passa por cima da pedra, a pedra já estava lá quando a árvore nasceu. Isso não diz o ano, mas diz a ordem.',
        {
          scene: SceneId.ROOT_PATH,
          question: question('Uma raiz passa por cima de um degrau. O que veio primeiro?', ['O degrau', 'A raiz', 'Os dois juntos'], 'O degrau', 'O degrau já estava lá, e a raiz cresceu por cima dele.'),
        },
      ),
      page(
        'Sinal antigo se lê junto com o lugar em que está. O mesmo desenho pode dizer uma coisa na beira da água e outra na porta de uma casa.\n\nRiscos gastos quase não aparecem com o sol alto. Olhe de manhã cedo ou no fim da tarde, com a luz de lado, ou molhe a pedra.',
        { scene: SceneId.REST_STONES },
      ),
      page(
        'No sul do Brasil, a sombra do meio-dia aponta para o sul. No verão o sol passa alto, e ela é curta. No inverno ele passa baixo, e ela é comprida.\n\nNa primavera e no outono, o tamanho dela fica entre os dois.',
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
        'Pesquisas mostram que a mata de araucária cresceu mais depressa há cerca de mil anos. Muitos estudiosos acham que os antepassados desses povos ajudaram, levando e cuidando dos pinhões.\n\nSe for assim, parte daquela floresta existe por causa do trabalho deles.',
        { scene: SceneId.PINE_NUT },
      ),
      page(
        'Ao encontrar um vestígio, olhe, desenhe, anote o lugar e deixe tudo onde está. Se uma pedra sai do lugar, não dá mais para saber para que ela servia ali.\n\nQuando não souber de quem era, escreva “não sei”. Isso evita que um palpite passe por certeza.',
        { scene: SceneId.REST_STONES, life: 'No Brasil, sítios arqueológicos são protegidos por lei. Quem encontra um deve avisar o órgão responsável, o Iphan.' },
      ),
    ),
  },
});
