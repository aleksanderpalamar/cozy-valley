import { ItemId } from '../../domain/items.js';
import { RecipeId } from '../../domain/recipes.js';
import { REGIONS } from '../../domain/regions.js';
import { RegionId } from '../../domain/regionIds.js';
import { ITEM_CATALOG } from '../../itemCatalog.js';
import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page } from '../page.js';
import { ingredientsOf } from '../valleyFacts.js';

const nameOf = (itemId) => ITEM_CATALOG[itemId].name;
const placeOf = (regionId) => `${REGIONS[regionId].name} (${REGIONS[regionId].depth} m)`;
const { SEA_SHALLOWS, SEA_REEF, SEA_WRECK, SEA_BLUE, SEA_DEEP } = RegionId;

export const DIVING_BOOK = bookText({
  title: 'Descer e voltar',
  description: 'Como mergulhar na Maré Mansa, o que levar e o que existe em cada profundidade.',
  chapters: {
    'one-breath': chapterText(
      'Um fôlego só',
      page(
        'Do píer, a Maré Mansa parece só água. Com a cabeça embaixo dela, aparecem a areia, o capim-marinho e os peixes na sombra das estacas.\n\nComece por ali, onde é raso. Encha o peito, desça devagar e suba enquanto ainda sobra ar.',
        { scene: SceneId.PIER_BELOW, valley: 'Com este capítulo, dá para mergulhar. No píer da Praia da Maré Mansa, escolha Nadar. Dentro da água, use o botão de ação para mergulhar.' },
      ),
      page(
        'Sem equipamento, você leva só o ar do peito. Uma barra azul, chamada Fôlego, mostra quanto resta.\n\nEla diminui embaixo d’água e se enche depressa quando você põe a cabeça para fora.',
        { scene: SceneId.ONE_BREATH, valley: 'O fôlego dura cerca de um minuto do seu relógio de verdade. Um aviso aparece bem antes do fim.' },
      ),
      page(
        'Para voltar, nade até um trecho livre: o botão de ação vira Subir.\n\nVocê sai na superfície bem em cima do ponto onde estava. Olhe em volta, ache o píer ou o barco e só então descanse.',
        { scene: SceneId.SURFACING, valley: 'Se o fôlego acabar, você volta ao último apoio: o píer ou o barco. Nada se perde pelo caminho.' },
      ),
      page(
        'A Cora empresta o barco a remo, amarrado na ponta do píer. Ele desliza um pouco depois que você para de remar. Solte o remo antes de chegar, não em cima da hora.\n\nDo barco também se mergulha, nos pontos em que o fundo não é fundo demais.',
        { scene: SceneId.LITTLE_BOAT, valley: 'O barco espera parado enquanto você mergulha. O quadro no canto da tela mostra a direção dele e a distância.' },
      ),
      page(
        'Movimento brusco levanta areia e espanta tudo em volta. Nade devagar e não encoste nos corais.\n\nSe um peixe se esconder, fique parado. Em pouco tempo a areia baixa e ele sai de novo.',
        { scene: SceneId.REEF_NEIGHBORS, life: 'Fora do jogo, mergulho se aprende com gente formada, com curso, acompanhamento e equipamento revisado. As regras deste livro são de faz de conta e só valem no vale.' },
      ),
    ),
    gear: chapterText(
      'Equipamento de fundo',
      page(
        'Debaixo d’água o olho não consegue focar, e tudo fica embaçado. Com a máscara há ar entre o olho e o vidro, e dá para ver direito.\n\nNo recife isso é obrigatório: quem não enxerga esbarra e quebra coral.',
        { scene: SceneId.DIVING_GEAR, valley: `${nameOf(ItemId.DIVING_MASK)}: ${ingredientsOf(RecipeId.DIVING_MASK)}. Libera o ${placeOf(SEA_REEF)}.` },
      ),
      page(
        'Mais embaixo a água é fria e o ar do peito não basta. O traje mantém o corpo aquecido. O cilindro, preso às costas, leva ar para muito mais tempo.\n\nPara ir além do recife, leve os dois.',
        { scene: SceneId.AIR_TANK, valley: `${nameOf(ItemId.DIVING_SUIT)}: ${ingredientsOf(RecipeId.DIVING_SUIT)}. ${nameOf(ItemId.AIR_TANK)}: ${ingredientsOf(RecipeId.AIR_TANK)}.` },
      ),
      page(
        'Com o cilindro, a barra azul muda de nome e de desenho: Ar do cilindro. Ela dura umas cinco vezes mais que o fôlego.\n\nO cilindro se enche quando você sobe no barco ou no píer. Dentro d’água, não.',
        { scene: SceneId.LITTLE_BOAT, valley: 'Não é preciso vestir nada: basta levar o equipamento na mochila. O cilindro só funciona depois deste capítulo.' },
      ),
      page(
        'A nadadeira empurra mais água a cada batida de perna. Você chega mais longe com o mesmo ar.\n\nBata a perna inteira, sem pressa. Perto da areia, bata menos, para não turvar a água.',
        { scene: SceneId.DIVING_GEAR, valley: `${nameOf(ItemId.FINS)}: ${ingredientsOf(RecipeId.FINS)}. Com elas você nada mais depressa.` },
      ),
      page(
        'Quanto mais fundo, menos luz do sol chega. Primeiro some o vermelho, depois o amarelo. No vale fundo só resta um azul quase preto.\n\nLeve a lanterna. De vez em quando, desvie a luz: há bichos ali cujo brilho só se vê no escuro.',
        { scene: SceneId.DEEP_LIGHTS, valley: `${nameOf(ItemId.SEA_LANTERN)}: ${ingredientsOf(RecipeId.SEA_LANTERN)}. Libera o ${placeOf(SEA_DEEP)}.` },
      ),
    ),
    'sea-floors': chapterText(
      'Do raso ao vale fundo',
      page(
        'Perto da praia, a água é rasa e a luz do sol chega até a areia. Há capim-marinho, siri e cardume miúdo em volta das estacas.\n\nTreine aqui até saber quanto tempo o seu ar dura.',
        { scene: SceneId.PIER_BELOW, valley: `${placeOf(SEA_SHALLOWS)}: só o fôlego basta.` },
      ),
      page(
        'O coral parece pedra, mas é bicho. Cada ramo é feito de milhares deles, pequenos, um grudado no outro. Alguns crescem menos de um dedo por ano.\n\nNade pelos canais de areia. É por ali que os peixes passam, e ninguém pisa em nada vivo.',
        { scene: SceneId.REEF_NEIGHBORS, valley: `${placeOf(SEA_REEF)}: a leste do raso. Ao norte dele fica o ${placeOf(SEA_WRECK)}.` },
      ),
      page(
        'Depois do recife fica a planície: um fundo plano, com areia, capim e poucas pedras. Por ela passam a raia, a tartaruga e os cardumes de xaréu.\n\nÉ fácil perder o rumo. Repare para que lado o capim se inclina e confira a direção do barco.',
        { scene: SceneId.OPEN_WATER, valley: `${placeOf(SEA_BLUE)}: melhor chegar de barco.` },
      ),
      page(
        'Ao sul da planície, o fundo desce até um vale. Quase não chega luz do sol, e dá para ver bichos e algas que produzem luz própria.\n\nFoi por elas que o lugar ganhou o nome de Vale do Lume Fundo.',
        { scene: SceneId.DEEP_LIGHTS, valley: `${placeOf(SEA_DEEP)}: pede todo o equipamento, inclusive a lanterna.`, life: 'Bioluminescência existe de verdade: muitos seres do mar fazem luz para atrair parceiros, achar comida ou se defender.' },
      ),
    ),
    'sea-manners': chapterText(
      'Deixar como estava',
      page(
        'Um galho de coral quebrado num segundo leva muitos anos para crescer de novo. A concha vazia também tem uso: o caranguejo-ermitão se abriga nela.\n\nPor isso, no fundo, se olha e se deixa no lugar.',
        { scene: SceneId.REEF_NEIGHBORS, valley: 'Chegue perto de um bicho ou de uma planta e use Observar. O que você vê entra no diário, em Vida no mar.' },
      ),
      page(
        'O cardume vira todo junto quando um peixe se assusta. O polvo muda de cor e some na toca. A tartaruga segue pastando, se você não ficar no caminho dela até a superfície.\n\nEscolha um canto e espere. Parado, se vê mais.',
        { scene: SceneId.OPEN_WATER, life: 'As tartarugas marinhas que visitam o litoral do Brasil são protegidas por lei. Se vir uma, dê espaço e não toque.' },
      ),
      page(
        'Âncora se solta na areia, nunca no recife. Rede velha se recolhe. Lixo volta com você, mesmo o que não é seu.\n\nNa Maré Mansa já se viu tartaruga presa em rede que ninguém foi buscar.',
        { scene: SceneId.LITTLE_BOAT, life: 'No Brasil existem recifes só daqui, com corais que não vivem em nenhum outro lugar do mundo. O coral-cérebro é um deles.' },
      ),
      page(
        'Com nuvem, a luz não chega ao chão e o fundo fica cinza. De noite, a moreia sai para caçar e o peixe-lanterna sobe para comer.\n\nSe um lugar parecer vazio, volte em outra hora.',
        { scene: SceneId.DEEP_LIGHTS, valley: 'Hora, estação e tempo mudam a luz e os bichos lá embaixo.' },
      ),
    ),
    'tide-stories': chapterText(
      'O que contam na areia',
      page(
        'Em muitas praias do Brasil, há quem leve flores ao mar no dia de Iemanjá. É uma festa de fé, de matriz africana, viva e cheia de gente.\n\nQuem não segue essa religião pode assistir com respeito.',
        { scene: SceneId.SEA_FLOWERS, life: 'Iemanjá é uma orixá de religiões como o candomblé e a umbanda. Muita gente hoje oferece só flores soltas, sem plástico, para cuidar do mar.' },
      ),
      page(
        'Pescador antigo pede licença antes de entrar na água e avisa em casa para onde vai. Uns fazem isso por fé. Outros, porque já esperaram alguém que demorou.\n\nAntes de mergulhar, diga a alguém onde vai estar.',
        { scene: SceneId.LITTLE_BOAT },
      ),
      page(
        'E há as pedras com sinais, no fundo da Maré Mansa. A Cora diz que servem para achar o caminho. O Nilo diz que são mais velhas que o caminho.\n\nQuem escreveu este livro mediu todas e não chegou a uma resposta. O resto da página ficou em branco.',
        { scene: SceneId.SEA_STONES, valley: 'Há pedras assim no raso, no recife, no jardim, na planície e no vale fundo. Vale comparar.' },
      ),
    ),
  },
});
