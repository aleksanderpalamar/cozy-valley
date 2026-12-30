import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page, question } from '../page.js';

export const MEMORY_BOOK = bookText({
  title: 'Nomes que ficaram',
  description: 'Quem veio antes, como a vila guarda essas pessoas e outros jeitos de lembrar pelo Brasil.',
  chapters: {
    'fountain-years': chapterText(
      'Os anos da fonte',
      page(
        'Quem fundou Flora-Lume não quis contar os anos pela colheita, porque colheita falha. Contou pela fonte.\n\nO ano da chegada virou o Ano 1. Quem nasceu no verão seguinte nasceu no Ano 2, e assim por diante.',
        { scene: SceneId.FOUNTAIN, valley: 'O dia, a estação e o ano do seu relógio são outra conta: a da fazenda.' },
      ),
      page(
        'Para saber a idade de alguém que já chegou crescido, junte duas partes: a idade na chegada e os anos que passaram depois.\n\nQuem chegou com 20, no Ano 1, tinha 29 no Ano 10. Passaram nove anos, e não dez.',
        { scene: SceneId.CLOCK, question: question('Celestina chegou ao Ano 9 com um ano de idade. Quantos anos ela fez no Ano 30?', [21, 22, 23], 22, 'Quem nasceu no Ano 8 faz 22 no Ano 30: 30 menos 8.') },
      ),
      page(
        'No Alto da Saudade as pedras usam essa conta. Algumas têm só uma data. Uma não tem nem nome.\n\nQuando falta um pedaço, a vila deixa o lugar vazio. Assim quem lê sabe que falta uma informação.\n— Celina',
        { scene: SceneId.HEADSTONES },
      ),
    ),
    'first-houses': chapterText(
      'Corda, panela e remo',
      page(
        'No começo pouca gente lia. Cada casa colocava um sinal na porta.\n\nNa casa da corda moravam Zeferino e Eulália, da feira. Na casa da panela, Quitéria. Na casa do remo, Damiana, que tinha 16 anos e já atravessava o rio.',
        { scene: SceneId.HOUSE_SIGNS },
      ),
      page(
        'Celestina, filha da Quitéria, nasceu no Ano 8. Firmino, filho da casa da corda, no Ano 10. Tomé, filho da Damiana, no Ano 14.\n\nForam as primeiras crianças a chamar este lugar de “aqui”.',
        { scene: SceneId.SPRING },
      ),
      page(
        'Honorato cresceu levando recado e virou carteiro. Copiava cada um num livro antes de entregar, “para o caso de chover”.\n\nLeopoldina ensinou três gerações a ler. Isidoro tocou sanfona em todos os casamentos.',
        { scene: SceneId.LETTER },
      ),
      page(
        'No Ano 33 o rio levou a ponte, e a vila aprendeu a depender de um barco. No Ano 35 já havia ponte nova. Barco e ponte ficaram os dois.\n\nOtília plantava árvores enquanto isso. Disse que árvore não precisa de ponte.',
        { scene: SceneId.WATER_SOUND },
      ),
    ),
    farewells: chapterText(
      'Jeitos de lembrar',
      page(
        'No Brasil não existe um jeito só de lembrar quem partiu. No Dia de Finados, 2 de novembro, muitas famílias visitam cemitérios, levam flores e acendem velas. A data vem da tradição católica, e cada família a vive a seu modo.',
        { scene: SceneId.HEADSTONES, life: 'Há famílias que rezam, que cantam, que cozinham, que ficam quietas ou que não vão. Todas podem estar com saudade.' },
      ),
      page(
        'No Alto Xingu, em Mato Grosso, povos indígenas se reúnem no Kuarup. Troncos enfeitados homenageiam pessoas importantes que partiram. Há choro, canto e encontro entre aldeias.\n\nÉ uma cerimônia viva, e quem melhor a explica são esses povos.',
        { scene: SceneId.PAINTED_TRUNKS },
      ),
      page(
        'Em várias regiões, vizinhos passavam a noite juntos, cantando versos simples para se despedir. São as incelências. Vieram de Portugal e ganharam no Brasil crenças indígenas e africanas.',
        { scene: SceneId.STORY_CIRCLE, life: 'Muitas memórias de famílias negras e indígenas deixaram de ser escritas. Perguntar aos mais velhos é um jeito de guardá-las.' },
      ),
      page(
        'Pôr a cadeira na calçada para conversar no fim da tarde é costume de muita cidade brasileira.\n\nA cadeira vazia de Flora-Lume é invenção deste vale. Por que ela fica vazia? Perguntei. Cada casa me deu uma resposta.\n— Celina',
        { scene: SceneId.DOOR_CHAIR, valley: 'Quem tiver curiosidade pode começar pelo Alto da Saudade.' },
      ),
    ),
    'two-versions': chapterText(
      'A mesma manhã, duas vezes',
      page(
        'Duas pessoas viveram a mesma manhã e contam coisas diferentes. Antes de decidir quem se enganou, vale fazer três perguntas.\n\nOnde cada uma estava? O que dava para ver dali? E quem contou depois?',
        { scene: SceneId.TWO_CUPS },
      ),
      page(
        'Um relato passa de mãe para filho, e do filho para quem vier depois. Em cada passagem ele perde um pedaço e ganha outro. Quem conta quase nunca percebe. Muitas vezes muda um detalhe porque gosta da pessoa de quem fala.',
        { scene: SceneId.STORY_CIRCLE },
      ),
      page(
        'Por isso as fichas daqui têm etiqueta: “vi”, “está escrito”, “me contaram”, “eu acho”.\n\nTodas servem, mas é preciso saber qual é qual.\n— Celina',
        { scene: SceneId.LOANS, valley: 'O diário usa etiquetas parecidas nas investigações.' },
      ),
    ),
  },
});
