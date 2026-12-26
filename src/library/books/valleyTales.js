import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page } from '../page.js';

export const VALLEY_TALES_BOOK = bookText({
  title: 'Causos de Flora-Lume',
  description: 'Histórias inventadas para este vale. Reunidas por Celina, sem corrigir ninguém.',
  chapters: {
    'same-tale': chapterText(
      'O mesmo vento, três vezes',
      page(
        'Aviso da bibliotecária: tudo neste livro é ficção do vale. As lendas do Brasil estão nos livros ao lado.\n\nPedi a três pessoas que contassem a mesma tarde de vento. Aqui estão as três tardes.',
        { scene: SceneId.STORY_CIRCLE },
      ),
      page(
        'O comerciante: “Levou meu guardanapo e três moedas!”\n\nO carteiro: “Levou uma carta e entregou antes de mim!”\n\nA cozinheira: “Trouxe um chapéu. Está ali no gancho. Ninguém veio buscar.”',
        { scene: SceneId.SACI },
      ),
      page(
        'Conferi tudo. O guardanapo estava no telhado. A carta, na casa certa. O chapéu era do antigo dono da Fazenda do Orvalho.\n\nEle disse que não perdeu o chapéu: emprestou.\n— Celina',
        { scene: SceneId.STORY_CIRCLE },
      ),
    ),
    'story-circle': chapterText(
      'Regras da roda de causos',
      page(
        'Primeira regra: quem conta não precisa provar. Segunda: quem escuta não precisa acreditar.\n\nTerceira: ninguém ri de quem ficou com medo. Pode rir junto, se a pessoa começar.',
        { scene: SceneId.STORY_CIRCLE },
      ),
      page(
        'Relato sem assinatura, achado dentro de um livro: “Saio de noite para ouvir. De dia todo mundo já sabe o que vai dizer. De noite, a gente ainda está pensando.”',
        { scene: SceneId.LANTERN },
      ),
      page(
        'Deixei as próximas páginas vazias. Quando você viver alguma coisa que não saiba explicar, conte para alguém antes de escrever.\n\nO causo melhora. A pessoa também.\n— Celina',
        { scene: SceneId.STORY_CIRCLE },
      ),
    ),
  },
});
