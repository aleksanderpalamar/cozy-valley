import { SceneId } from '../art/sceneIds.js';
import { chapterText, page } from '../page.js';

export const GOLD_MOTHER_CHAPTER = chapterText(
  'A Mãe do Ouro',
  page(
    'Do Sul ao Norte do Brasil, contam de uma luz que cruza o céu à noite e some atrás de um morro. Dizem que é a Mãe do Ouro, indo de um lugar para outro.\n\nDizem que ela guarda o que está debaixo da terra.',
    { scene: SceneId.MAE_DO_OURO },
  ),
  page(
    'No Rio Grande do Sul, um livro de 1913 conta que as serras já foram vivas. Quando pararam, as veias viraram ferro, e os nervos, ouro. Trovoada em certos cerros é ela, pedindo sossego.\n\nEm Goiás, a Madre de Ouro mora no fundo de um poço de rio, perto de minas velhas.',
    { scene: SceneId.MAE_DO_OURO },
  ),
  page(
    'Em Mato Grosso, contam de uma mulher com cabelos de fogo que ajudou um homem escravizado, já velho, a quem exigiam ouro todo dia. Ela pediu fitas coloridas e um espelho. Pediu também segredo.\n\nO tempo era injusto. Na história, alguém finalmente ficou do lado dele.',
    { scene: SceneId.MAE_DO_OURO, life: 'A escravidão aconteceu, e muita gente foi obrigada a minerar. A lenda fala desse tempo.' },
  ),
  page(
    'Ela mostra ou esconde? Depende de quem conta. Quase todos concordam em um ponto: quem cava demais ouve um aviso.',
    {
      scene: SceneId.MAE_DO_OURO,
      valley: 'No vale, há quem fale dela para explicar por que pararam de cavar na gruta. É invenção deste jogo.',
      life: 'Uma luz riscando o céu costuma ser um meteoro: um grãozinho do espaço que brilha ao entrar no ar.',
    },
  ),
);
