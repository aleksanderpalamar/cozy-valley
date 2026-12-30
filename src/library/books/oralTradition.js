import { SceneId } from '../art/sceneIds.js';
import { GOLD_MOTHER_CHAPTER } from './goldMother.js';
import { bookText, chapterText, page } from '../page.js';

export const WHISTLES_BOOK = bookText({
  title: 'Assobios e cantigas',
  description: 'Como uma história passa de boca em boca. Com Matinta Pereira e Cuca.',
  chapters: {
    'who-tells': chapterText(
      'Quem conta um causo',
      page(
        'Folclore é o que um grupo de pessoas cria e continua usando: histórias, cantigas, festas, comidas, brincadeiras. Não é coisa velha guardada. Muda cada vez que alguém conta.',
        { scene: SceneId.STORY_CIRCLE },
      ),
      page(
        'Por isso não existe versão certa. Existe a de Bragança, a de Londrina, a da sua avó. Quando duas não combinam, ninguém errou: cada lugar conta do seu jeito.',
        { scene: SceneId.STORY_CIRCLE },
      ),
      page(
        'Para juntar um causo, pergunte a quem contou, onde aprendeu e se você pode anotar. Escreva do jeito que ouviu.\n\nQue história só existe na sua casa?',
        { scene: SceneId.STORY_CIRCLE, valley: 'Fale com os moradores em “Conversar”. Cada relato fica anotado no caderno do seu avô, na casa da fazenda.' },
      ),
    ),
    matinta: chapterText(
      'O assobio da Matinta',
      page(
        'Em cidades do Pará, contam que se ouve um assobio fino à noite. Alguém abre a janela e promete: “venha buscar café amanhã!”.\n\nDe manhã, uma pessoa bate à porta. Só pede o café.',
        { scene: SceneId.MATINTA },
      ),
      page(
        'Quem é a Matinta Pereira? Uns dizem que é uma ave. Outros, que é uma pessoa: velha ou jovem, homem ou mulher. Pesquisadoras de lá preferem falar em “Matintas”, porque são muitas.',
        { scene: SceneId.MATINTA },
      ),
      page(
        'Existe um passarinho pardo que canta duas notas, escondido no mato. Conforme o lugar, ele se chama saci ou matinta-pereira. O mesmo canto está ligado às duas lendas.',
        { scene: SceneId.MATINTA, valley: 'O assobio na mata da estrada pode ser só o passarinho. O vale não decide por você.' },
      ),
    ),
    cuca: chapterText(
      'A Cuca da cantiga',
      page(
        'Ela mora em cantiga de ninar e aparece quando a criança não dorme. Quase nenhuma cantiga diz como ela é. Uma sombra? Uma velhinha? Cada pessoa imagina a sua.',
        { scene: SceneId.CUCA },
      ),
      page(
        'O nome veio de longe. Em Portugal e na Espanha havia a Coca, que até desfilava em festas. E, em algumas línguas africanas, palavras parecidas com “cuca” querem dizer “pessoa velha”.',
        { scene: SceneId.CUCA },
      ),
      page(
        'O rosto mais conhecido da Cuca é recente: veio de livros e da televisão, no século 20. Antes disso, ela era conhecida quase só pelas cantigas.',
        { scene: SceneId.CUCA, life: 'Ter medo do escuro é comum. Conte para alguém de confiança: falar sobre o medo ajuda.' },
      ),
    ),
  },
});

export const ROAD_LEGENDS_BOOK = bookText({
  title: 'Causos de beira de estrada',
  description: 'Mula sem Cabeça, Corpo-Seco e Negrinho do Pastoreio, com carinho e com perguntas.',
  chapters: {
    mula: chapterText(
      'A Mula sem Cabeça',
      page(
        'De noite, cascos na estrada. Dizem que é uma mulher que vira mula e corre até o sol nascer, com fogo no lugar da cabeça.\n\nÉ uma das histórias mais contadas em casas de fazenda.',
        { scene: SceneId.MULA },
      ),
      page(
        'Em muitas versões, a mula é o castigo de uma mulher que amou quem não devia. Repare numa coisa: quase nunca se conta o castigo de mais ninguém.\n\nPor muito tempo, histórias assim serviram para vigiar a vida das mulheres.',
        { scene: SceneId.MULA },
      ),
      page(
        'Hoje há quem conte de outro jeito. Quem era ela? Para onde queria ir? E se alguém, em vez de trancar a porta, abrisse caminho?',
        { scene: SceneId.MULA, valley: 'No vale, dizem que os cascos passam à noite, na estrada a leste do rio. É invenção deste jogo.' },
      ),
    ),
    'corpo-seco': chapterText(
      'O Corpo-Seco',
      page(
        'Perto de Londrina, no Paraná, contam de um homem que a terra não quis receber. Ele ficou num pedacinho de mato, e em volta nada mais nasceu.',
        { scene: SceneId.CORPO_SECO },
      ),
      page(
        'O motivo muda com quem conta. Um diz que foi uma promessa esquecida. Outro, que era um fazendeiro cruel.\n\nE uma pessoa explicou, com calma: ele não tem interesse em fazer mal a ninguém.',
        { scene: SceneId.CORPO_SECO },
      ),
      page(
        'Em um dos relatos, alguém vai até lá e cuida dele. Essa pessoa quase não aparece na história. Talvez a história seja sobre ela.',
        { scene: SceneId.CORPO_SECO, valley: 'Há um canto assim nas ruínas, para o noroeste. Ele é parte da ficção do vale.' },
      ),
    ),
    negrinho: chapterText(
      'O Negrinho do Pastoreio',
      page(
        'Esta lenda é dos campos do Rio Grande do Sul e fala de um tempo muito injusto, o da escravidão. Um menino cuidava dos cavalos de um fazendeiro cruel. Os cavalos se perderam, e ele levou a culpa.',
        { scene: SceneId.NEGRINHO },
      ),
      page(
        'Na lenda, o sofrimento dele termina. O menino passa a cruzar os campos a cavalo, livre e sorrindo, e ajuda a achar o que se perdeu.\n\nQuem procura alguma coisa acende um toco de vela e diz: “foi por aí que eu perdi”.',
        { scene: SceneId.NEGRINHO, life: 'Vela só com uma pessoa adulta, longe de cortina e papel.' },
      ),
      page(
        'O menino é personagem. A escravidão aconteceu, e crianças viveram aquilo. O povo que criou a lenda não esqueceu, e deu a ele o que lhe negaram: caminho livre e gente que o chama com respeito.',
        { scene: SceneId.NEGRINHO },
      ),
    ),
    'mae-do-ouro': GOLD_MOTHER_CHAPTER,
  },
});
