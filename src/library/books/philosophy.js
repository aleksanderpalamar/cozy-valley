import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page } from '../page.js';

export const TIME_BOOK = bookText({
  title: 'O tempo que a gente tem',
  description: 'Pensamentos de banco de praça sobre horas, pressa e atenção.',
  chapters: {
    'where-the-day-goes': chapterText(
      'Para onde vai o dia',
      page(
        'Há quase dois mil anos, um homem chamado Sêneca escreveu a um amigo muito ocupado. A ideia era simples e incômoda: talvez a vida não seja curta. Talvez a gente a distribua sem olhar para quem.',
        { scene: SceneId.HOURGLASS, life: 'O livro é “Sobre a Brevidade da Vida”, escrito em latim por volta do ano 49. Aqui ele é contado com nossas palavras, sem copiar nenhuma tradução.' },
      ),
      page(
        'Se alguém pedisse suas moedas, você perguntaria para quê. Quando pedem uma tarde, quase ninguém pergunta.\n\nQuanto do seu dia de ontem foi você quem escolheu?',
        { scene: SceneId.COINS },
      ),
      page(
        'O ontem está guardado. O amanhã ainda não chegou. O que dá para segurar é a xícara que está na sua mão, enquanto ela ainda está quente.\n\nPrestar atenção não estica o relógio. Mas enche a hora.',
        { scene: SceneId.TWO_CUPS },
      ),
      page(
        'Um exercício que não precisa de caderno: escolha uma coisa comum, como regar um canteiro, e faça só ela até o fim.\n\nO que você percebeu que não tinha percebido?',
        { scene: SceneId.WATERING, valley: 'Os bancos do vale servem para isso. Eles não dão nenhum prêmio, e muita gente volta.' },
      ),
    ),
    'work-and-rest': chapterText(
      'Trabalho e descanso',
      page(
        'Trabalhar pode ser um carinho: a sopa que alguém mexeu, a carta que alguém trouxe, a cerca que alguém endireitou.\n\nO problema não é ter o que fazer. É esquecer para quem.',
        { scene: SceneId.TOOLS },
      ),
      page(
        'Uma padeira fecha mais cedo para ver a filha dançar e perde vendas. Um pescador fica no mar porque adora o silêncio de lá.\n\nQual dos dois usou bem a tarde? Você pode achar que os dois.',
        { scene: SceneId.BENCH },
      ),
      page(
        '“Quando eu terminar tudo, eu descanso.” Mas tudo é um lugar que anda para trás quando a gente chega perto.\n\nQue parte do seu descanso está esperando na fila?',
        { scene: SceneId.HOURGLASS },
      ),
      page(
        'Cada escolha é também um punhado de coisas que ficaram para outro dia. Não dá para viver todos os dias de uma vez, e isso não é uma derrota.\n\nÉ o que faz este aqui ser um dia.',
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
      'A cadeira ao lado',
      page(
        'Uma menina chegou à feira de cara fechada. Um vendedor achou falta de educação. Outro reparou que ela carregava um sapato na mão: o outro tinha ficado na lama.\n\nEmpatia começa assim, reparando no sapato.',
        { scene: SceneId.TWO_CUPS },
      ),
      page(
        'Imaginar o que o outro sente é um bom começo. Só que a gente imagina com os próprios olhos, e às vezes erra.\n\nA pergunta “foi isso mesmo?” conserta muita coisa.',
        { scene: SceneId.LETTER },
      ),
      page(
        'Respeitar não é concordar. Dois vizinhos discutiam havia anos se a sopa pedia mais sal. Nunca decidiram. Também nunca jantaram em mesas separadas.',
        { scene: SceneId.MEAL },
      ),
      page(
        'Amor nem sempre faz barulho. Às vezes é guardar o último pedaço, aprender o nome do gato ou ficar em silêncio na mesma sala.\n\nComo alguém costuma mostrar que gosta de você? E você, como mostra?',
        { scene: SceneId.BENCH },
      ),
    ),
    'leave-and-return': chapterText(
      'O caminho de volta',
      page(
        'Uma pedra jogada no lago faz ondas até a outra margem. Os gestos também andam mais longe do que a gente vê.\n\nHá quem chame isso de karma: a ideia, nascida na Índia antiga, de que nossos atos têm consequências.',
        { scene: SceneId.WATERS, life: 'Karma tem sentidos profundos no hinduísmo, no budismo e no jainismo. Aqui falamos só de uma parte pequena dessa conversa.' },
      ),
      page(
        'Consequência não é castigo. Se você esquece de regar, a planta para. Ela não está com raiva. Está só contando o que aconteceu.\n\nE hoje ainda dá para regar.',
        { scene: SceneId.GROWTH },
      ),
      page(
        'Pedir desculpa tem três partes: dizer o que houve, sem “mas”; perguntar como a pessoa está; e aceitar que a resposta pode demorar.',
        { scene: SceneId.LETTER, valley: 'Se uma resposta apressada magoar alguém daqui, “Pedir desculpas” aparece na conversa, sem prazo.' },
      ),
      page(
        'Perdoar não é dizer que não doeu, nem é obrigação. Cada pessoa tem o seu tempo, e algumas preferem distância.\n\nA porta pode ficar encostada. Quem abre, e quando, é de cada um.',
        { scene: SceneId.LANTERN, life: 'Se alguém machuca ou assusta você, conte a uma pessoa adulta de confiança. Perdoar nunca significa ficar em perigo.' },
      ),
    ),
  },
});
