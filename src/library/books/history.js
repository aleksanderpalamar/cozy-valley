import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page } from '../page.js';

export const VILLAGE_BOOK = bookText({
  title: 'Flora-Lume contada por ela mesma',
  description: 'Relatos curtos de quem mora aqui, reunidos por Celina.',
  chapters: {
    'around-the-fountain': chapterText(
      'Em volta da fonte',
      page(
        'Esta vila começou com uma caminhada. O registro mais antigo conta que o povo levou nove dias para chegar e que ninguém correu.\n\nPararam onde a água soava bem. As casas vieram depois, em roda.',
        { scene: SceneId.FOUNTAIN, valley: 'O Registro dos fundadores fica aqui mesmo, na estante ao lado.' },
      ),
      page(
        'Relato de uma lavadeira, sem data: “A primeira coisa que fizemos foi votar. A segunda foi sopa. Até hoje não sei qual das duas segurou a vila de pé.”',
        { scene: SceneId.MEAL },
      ),
      page(
        'Relato de um carteiro antigo: “No começo não havia nome de rua. Eu entregava pela cor da janela. Um dia pintaram três casas, e a correspondência passou uma semana passeando.”',
        { scene: SceneId.LETTER },
      ),
      page(
        'Lá no alto do morro há ruínas de outra vila, Alto-Lume. Perguntei a cinco pessoas o que houve ali e anotei seis respostas.\n\nUma boa história aguenta uma página em branco. Deixei esta, para quem for até lá.\n— Celina',
        { scene: SceneId.LANTERN },
      ),
    ),
    'loan-card': chapterText(
      'A ficha da Fazenda do Orvalho',
      page(
        'Toda ficha de empréstimo é um retrato pequeno. A da Fazenda do Orvalho tem frente, verso e uma folha colada, porque acabou o espaço.\n\nSeu avô nunca atrasou um livro.',
        { scene: SceneId.LOANS },
      ),
      page(
        'Alguns títulos da ficha: um sobre nuvens, três sobre água, um de receitas (devolvido com cheiro de cebola) e um de poemas, renovado muitas vezes.\n\nAo lado do último ele escreveu: “Ainda não terminei. Estou gostando.”',
        { scene: SceneId.LOANS },
      ),
      page(
        'Na última linha não há título. Há um bilhete a lápis:\n\n“Celina, se um dia alguém da fazenda vier aqui, empreste sem marcar o dia. Cada pessoa lê no seu tempo.”\n\nEstá cumprido.',
        { scene: SceneId.LANTERN },
      ),
    ),
  },
});

export const VIVALDI_BOOK = bookText({
  title: 'O ano em quatro violinos',
  description: 'Quem foi Antonio Vivaldi e como a música dele chegou ao vale.',
  chapters: {
    'red-priest': chapterText(
      'O padre ruivo',
      page(
        'Antonio Vivaldi nasceu em Veneza, na Itália, em 1678. O pai tocava violino e ensinou o filho.\n\nEle virou padre, e o cabelo vermelho rendeu um apelido: “il Prete Rosso”, o padre ruivo.',
        { scene: SceneId.VIOLIN },
      ),
      page(
        'Por muitos anos, Vivaldi ensinou e compôs no Ospedale della Pietà, um lar para crianças sem família. As meninas de lá formavam uma orquestra tão boa que gente de longe viajava para ouvir.',
        { scene: SceneId.FOUR_NOTES },
      ),
      page(
        'Ele morreu em Viena, em 1741, e sua música ficou quase esquecida por muito tempo. No século 20, manuscritos reencontrados a trouxeram de volta.\n\nTem coisa boa que só está esperando alguém abrir a caixa.',
        { scene: SceneId.LETTER },
      ),
    ),
    listening: chapterText(
      'Escutar as estações',
      page(
        '“As Quatro Estações” são quatro concertos para violino, publicados em 1725. Cada um pinta uma época do ano sem usar tinta.\n\nJunto deles vieram poemas que contam a cena. Não se sabe ao certo quem os escreveu.',
        { scene: SceneId.FOUR_NOTES },
      ),
      page(
        'Na primavera, o violino imita passarinhos e fontes. No verão, o calor pesa até a tempestade chegar correndo.\n\nFeche os olhos: dá para saber quando começa a chover?',
        { scene: SceneId.SPRING },
      ),
      page(
        'No outono, a festa da colheita dança e depois dorme. No inverno, as notas tremem de frio, até que alguém se senta junto ao fogo e ouve a chuva lá fora.',
        { scene: SceneId.WINTER },
      ),
      page(
        'O vale toca essas músicas do seu jeito, em quatro vozes pequenas: melodia, harmonia, baixo e percussão. De dia uma peça, de noite outra.\n\nQuando sair daqui, pare um instante. Em que estação você está?',
        { scene: SceneId.VIOLIN, valley: 'Os arranjos foram feitos para este jogo a partir de uma edição histórica de 1725. O volume fica em Configurações.' },
      ),
    ),
  },
});
