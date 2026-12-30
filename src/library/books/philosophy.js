import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page } from '../page.js';

export const TIME_BOOK = bookText({
  title: 'O tempo que a gente tem',
  description: 'Perguntas sobre como usar as horas, prestar atenção e descansar.',
  chapters: {
    'where-the-day-goes': chapterText(
      'Como você usa o dia',
      page(
        'Há quase dois mil anos, um homem chamado Sêneca escreveu a um amigo muito ocupado. A ideia era esta: talvez a vida não seja curta. Talvez a gente gaste boa parte dela sem perceber.',
        { scene: SceneId.HOURGLASS, life: 'O livro é “Sobre a Brevidade da Vida”, escrito em latim por volta do ano 49. Aqui ele é contado com nossas palavras, sem copiar nenhuma tradução.' },
      ),
      page(
        'Se alguém pedisse suas moedas, você perguntaria para quê. Quando pedem uma tarde, quase ninguém pergunta.\n\nQuanto do seu dia de ontem foi você quem escolheu?',
        { scene: SceneId.COINS },
      ),
      page(
        'O que já passou não muda, e o que vem depois ainda não aconteceu. Só dá para agir no momento de agora.\n\nPrestar atenção não aumenta o tempo. Mas você aproveita mais e lembra melhor do que fez.',
        { scene: SceneId.TWO_CUPS },
      ),
      page(
        'Um exercício que não precisa de caderno: escolha uma coisa comum, como regar um canteiro, e faça só ela até o fim.\n\nO que você percebeu que não tinha percebido?',
        { scene: SceneId.WATERING, valley: 'Os bancos do vale servem para isso. Sentar neles não dá nenhum prêmio.' },
      ),
    ),
    'work-and-rest': chapterText(
      'Trabalho e descanso',
      page(
        'Muito do que usamos existe porque alguém trabalhou: a sopa, a carta entregue, a cerca consertada.\n\nPara quem é o trabalho que você faz? Lembrar disso ajuda a escolher o que fazer primeiro.',
        { scene: SceneId.TOOLS },
      ),
      page(
        'Uma padeira fecha mais cedo para ver a filha dançar e perde vendas. Um pescador fica no mar porque adora o silêncio de lá.\n\nQual dos dois usou bem a tarde? Você pode achar que os dois.',
        { scene: SceneId.BENCH },
      ),
      page(
        '“Quando eu terminar tudo, eu descanso.” Só que sempre aparece mais uma tarefa, e o descanso fica para depois.\n\nO que você poderia deixar para amanhã e descansar hoje?',
        { scene: SceneId.HOURGLASS },
      ),
      page(
        'Quando você escolhe fazer uma coisa, deixa outras para depois. Isso acontece com todo mundo, todos os dias.\n\nNão dar conta de tudo não é um erro. Escolha o que importa mais hoje.',
        { scene: SceneId.NIGHT_REST },
      ),
    ),
  },
});

export const NEIGHBORS_BOOK = bookText({
  title: 'Perto dos outros',
  description: 'Pequenas histórias sobre ouvir, cuidar, errar e voltar.',
  chapters: {
    'listen-and-ask': chapterText(
      'Ouvir e perguntar',
      page(
        'Uma menina chegou à feira de cara fechada. Um vendedor achou falta de educação. Outro reparou que ela carregava um sapato na mão: o outro tinha ficado na lama.\n\nEmpatia é tentar entender o que a outra pessoa está passando antes de julgar.',
        { scene: SceneId.TWO_CUPS },
      ),
      page(
        'Imaginar o que o outro sente é um bom começo. Só que a gente imagina a partir da própria experiência, e às vezes erra.\n\nPor isso, pergunte: “foi isso mesmo?”. A resposta evita muito mal-entendido.',
        { scene: SceneId.LETTER },
      ),
      page(
        'Respeitar não é concordar. Dois vizinhos discutiam havia anos se a sopa pedia mais sal. Nunca chegaram a um acordo e continuaram jantando juntos.',
        { scene: SceneId.MEAL },
      ),
      page(
        'Nem sempre a gente diz que ama alguém. Também se mostra com gestos: guardar o último pedaço, aprender o nome do gato ou ficar em silêncio na mesma sala.\n\nComo alguém costuma mostrar que gosta de você? E você, como mostra?',
        { scene: SceneId.BENCH },
      ),
    ),
    'leave-and-return': chapterText(
      'Errar e pedir desculpas',
      page(
        'O que você faz pode afetar outras pessoas, até as que você não conhece.\n\nHá quem chame isso de karma: a ideia, nascida na Índia antiga, de que nossos atos têm consequências.',
        { scene: SceneId.WATERS, life: 'Karma tem sentidos profundos no hinduísmo, no budismo e no jainismo. Aqui falamos só de uma parte pequena deles.' },
      ),
      page(
        'Consequência não é castigo. Se você esquece de regar, a planta para de crescer. Não é uma punição: é o que acontece quando falta água.\n\nQuase sempre dá para corrigir. Regue hoje, e ela volta a crescer.',
        { scene: SceneId.GROWTH },
      ),
      page(
        'Pedir desculpa tem três partes: dizer o que houve, sem “mas”; perguntar como a pessoa está; e aceitar que a resposta pode demorar.',
        { scene: SceneId.LETTER, valley: 'Se uma resposta apressada magoar alguém daqui, “Pedir desculpas” aparece na conversa, sem prazo.' },
      ),
      page(
        'Perdoar não é dizer que não doeu, nem é obrigação. Cada pessoa tem o seu tempo, e algumas preferem distância.\n\nQuem foi magoado decide se perdoa e quando.',
        { scene: SceneId.LANTERN, life: 'Se alguém machuca ou assusta você, conte a uma pessoa adulta de confiança. Perdoar nunca significa ficar em perigo.' },
      ),
    ),
  },
});
