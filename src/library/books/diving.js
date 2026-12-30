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
  title: 'O fundo também é lugar',
  description: 'Mergulho e passeio de barco na Maré Mansa, por quem sempre voltou para o almoço.',
  chapters: {
    'one-breath': chapterText(
      'Um fôlego só',
      page(
        'Todo mundo conhece o mar por cima. Embaixo há outro bairro, com ruas, vizinhos e hora de dormir.\n\nPara visitar, basta aprender três coisas: descer com calma, olhar sem pegar e voltar antes de precisar.',
        { scene: SceneId.PIER_BELOW, valley: 'Com este capítulo, a ponta do píer da Praia da Maré Mansa ganha a opção Mergulhar.' },
      ),
      page(
        'Sem equipamento, você leva só o ar que cabe em você. Uma barra azul, chamada Fôlego, mostra quanto resta.\n\nEla diminui embaixo d’água e se enche depressa quando você põe a cabeça para fora.',
        { scene: SceneId.ONE_BREATH, valley: 'O fôlego dura cerca de um minuto do seu relógio de verdade. Um aviso aparece bem antes do fim.' },
      ),
      page(
        'Para subir, é só querer. Longe de qualquer coisa interessante, o botão de ação vira Subir.\n\nVocê sai na superfície bem em cima do ponto onde estava. O mar não embaralha ninguém.',
        { scene: SceneId.SURFACING, valley: 'Se o fôlego acabar, você volta ao último apoio: o píer ou o bote. Nada se perde pelo caminho.' },
      ),
      page(
        'A Cora empresta o bote Volta-Já, amarrado na ponta do píer. Ele desliza um pouco depois que você para de remar. Barco não tem pressa de obedecer.\n\nEm cima dele também se mergulha, onde o fundo permitir.',
        { scene: SceneId.LITTLE_BOAT, valley: 'O bote espera parado enquanto você mergulha. A plaquinha do mar mostra a direção dele e a distância.' },
      ),
      page(
        'Descer é visitar a casa dos outros. Entre devagar, encoste em pouca coisa e, se um peixe se esconder, espere.\n\nEle costuma voltar para ver quem é você.',
        { scene: SceneId.REEF_NEIGHBORS, life: 'Fora do jogo, mergulho se aprende com gente formada, com curso, acompanhamento e equipamento revisado. As regras deste livro são de faz de conta e só valem no vale.' },
      ),
    ),
    gear: chapterText(
      'Equipamento de fundo',
      page(
        'A água clara engana: sem um vidro na frente, tudo vira borrão. A máscara resolve isso, e o recife agradece, porque quem enxerga não esbarra.',
        { scene: SceneId.DIVING_GEAR, valley: `${nameOf(ItemId.DIVING_MASK)}: ${ingredientsOf(RecipeId.DIVING_MASK)}. Libera o ${placeOf(SEA_REEF)}.` },
      ),
      page(
        'Mais embaixo a água é fria e o ar do peito não basta. O traje segura o calor. O cilindro leva ar de respirar nas costas.\n\nQuem inventou o primeiro usou um barril. Dizem que cheirava a pepino.',
        { scene: SceneId.AIR_TANK, valley: `${nameOf(ItemId.DIVING_SUIT)}: ${ingredientsOf(RecipeId.DIVING_SUIT)}. ${nameOf(ItemId.AIR_TANK)}: ${ingredientsOf(RecipeId.AIR_TANK)}.` },
      ),
      page(
        'Com o cilindro, a barra azul muda de nome e de desenho: Ar do cilindro. Ela dura umas cinco vezes mais que o fôlego.\n\nO cilindro se enche quando você sobe no bote ou no píer. Dentro d’água, não.',
        { scene: SceneId.LITTLE_BOAT, valley: 'Não é preciso vestir nada: basta levar o equipamento na mochila. O cilindro só funciona depois deste capítulo.' },
      ),
      page(
        'As nadadeiras são o pé que a gente queria ter nascido com. Não abrem lugar nenhum, mas encurtam todos.',
        { scene: SceneId.DIVING_GEAR, valley: `${nameOf(ItemId.FINS)}: ${ingredientsOf(RecipeId.FINS)}. Com elas você nada mais depressa.` },
      ),
      page(
        'No fundo mesmo, o sol desiste. Leve uma luz sua. Mas acenda com jeito: há quem more no escuro de propósito, e há quem brilhe só quando ninguém ilumina.',
        { scene: SceneId.DEEP_LIGHTS, valley: `${nameOf(ItemId.SEA_LANTERN)}: ${ingredientsOf(RecipeId.SEA_LANTERN)}. Libera o ${placeOf(SEA_DEEP)}.` },
      ),
    ),
    'sea-floors': chapterText(
      'Os andares do mar',
      page(
        'Perto da praia, o sol chega inteiro ao chão e desenha uma rede de luz na areia. Há capim-marinho, siri, cardume pequeno e perna de píer.\n\nÉ o lugar de aprender e de errar.',
        { scene: SceneId.PIER_BELOW, valley: `${placeOf(SEA_SHALLOWS)}: só o fôlego basta.` },
      ),
      page(
        'O recife parece pedra pintada, mas é gente miúda morando junta há muito tempo. Coral cresce mais devagar que unha.\n\nPelos canais de areia passam peixes de todas as cores.',
        { scene: SceneId.REEF_NEIGHBORS, valley: `${placeOf(SEA_REEF)}: a leste do raso. Ao norte dele fica o ${placeOf(SEA_WRECK)}.` },
      ),
      page(
        'Depois do recife, o chão se abre. É a planície: areia, capim e distância. Ali passam os que viajam, como a raia e a tartaruga.\n\nNinguém ali tem endereço. Tem caminho.',
        { scene: SceneId.OPEN_WATER, valley: `${placeOf(SEA_BLUE)}: melhor chegar de bote.` },
      ),
      page(
        'Ao sul da planície, o chão desce para um vale. O azul escurece, e então começam as outras luzes. São bichos e plantas que fazem o próprio lume.\n\nO povo antigo da vila achava isso muito bem-educado.',
        { scene: SceneId.DEEP_LIGHTS, valley: `${placeOf(SEA_DEEP)}: pede todo o equipamento, inclusive a lanterna.`, life: 'Bioluminescência existe de verdade: muitos seres do mar fazem luz para achar companhia, comida ou sossego.' },
      ),
    ),
    'sea-manners': chapterText(
      'Bons modos no mar',
      page(
        'No fundo não se leva nada, a não ser a lembrança. Coral quebrado não volta em uma vida. Concha vazia, na água, ainda é casa de alguém.\n\nOlhe, conte para os outros, deixe lá.',
        { scene: SceneId.REEF_NEIGHBORS, valley: 'Chegue perto de um bicho ou de uma planta e use Observar. O que você vê entra no diário, em Vida no mar.' },
      ),
      page(
        'Cada bicho tem seu jeito. Cardume muda de rumo todo junto. Polvo some na toca. Tartaruga não corre de ninguém, só faz de conta que não viu.\n\nQuem fica parado vê o dobro.',
        { scene: SceneId.OPEN_WATER, life: 'As tartarugas marinhas que visitam o litoral do Brasil são protegidas por lei. Se vir uma, dê espaço e não toque.' },
      ),
      page(
        'Âncora se solta na areia, nunca no recife. Rede velha se recolhe. Lixo se leva de volta, mesmo o que não é seu.\n\nÉ assim que a visita ganha convite para voltar.',
        { scene: SceneId.LITTLE_BOAT, life: 'No Brasil existem recifes só daqui, com corais que não vivem em nenhum outro lugar do mundo. O coral-cérebro é um deles.' },
      ),
      page(
        'O mar muda de humor com o tempo. Com nuvem, o fundo fica cinza e quieto. À noite, saem os que dormem de dia.\n\nO mesmo lugar são quatro lugares. Volte em outra hora.',
        { scene: SceneId.DEEP_LIGHTS, valley: 'Hora, estação e tempo mudam a luz e os bichos lá embaixo.' },
      ),
    ),
    'tide-stories': chapterText(
      'O que contam na areia',
      page(
        'Em muitas praias do Brasil, há quem leve flores ao mar no dia de Iemanjá. É uma festa de fé, de matriz africana, viva e cheia de gente.\n\nQuem não é dessa casa também pode aprender com ela: chega-se à água com respeito e se agradece.',
        { scene: SceneId.SEA_FLOWERS, life: 'Iemanjá é uma orixá de religiões como o candomblé e a umbanda. Muita gente hoje oferece só flores soltas, sem plástico, para cuidar do mar.' },
      ),
      page(
        'Pescador antigo pede licença antes de entrar na água e avisa em casa para onde vai. Uns chamam de crença. Outros, de juízo.\n\nNas duas versões, todo mundo volta para jantar.',
        { scene: SceneId.LITTLE_BOAT },
      ),
      page(
        'E há as pedras com sinais, no fundo da Maré Mansa. A Cora diz que servem para achar o caminho. O Nilo diz que são mais velhas que o caminho.\n\nEste livro não sabe. Deixou meia página em branco para quem souber.',
        { scene: SceneId.SEA_STONES, valley: 'Há pedras assim no raso, no recife, no jardim, na planície e no vale fundo. Vale comparar.' },
      ),
    ),
  },
});
