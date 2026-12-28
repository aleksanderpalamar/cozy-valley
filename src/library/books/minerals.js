import { Prop } from '../../domain/props.js';
import { RecipeId } from '../../domain/recipes.js';
import { daysToRenew, describeVeins } from '../../mining/depositCatalog.js';
import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page, question } from '../page.js';
import { recipeOf } from '../valleyFacts.js';

const GOLD_DAYS = daysToRenew(Prop.GOLD_VEIN);
const GOLD_HARVESTS = 3;

const describeRecipe = (recipeId) => {
  const { ingredients, product } = recipeOf(recipeId);
  return `${ingredients} → ${product}`;
};

export const ROCKS_BOOK = bookText({
  title: 'O que a pedra conta',
  description: 'Rochas, cristais e veios: reconhecer antes de bater.',
  chapters: {
    'rock-or-mineral': chapterText(
      'Rocha ou mineral?',
      page(
        'Pegue uma pedra do chão e olhe de perto. Há pintas claras, pintas escuras, um brilhinho no canto?\n\nCada pinta é um mineral. A pedra inteira, com todos juntos, é a rocha. É como um bolo: a rocha é a fatia, e os minerais são os ingredientes.',
        { scene: SceneId.ROCK_KINDS },
      ),
      page(
        'O granito, por exemplo, costuma juntar três minerais: quartzo, feldspato e mica. O quartzo parece vidro, o feldspato é mais opaco, e a mica brilha em folhinhas.',
        { scene: SceneId.ROCK_KINDS, life: 'Muita pia, bancada e calçada é de granito. Dá para procurar os três ingredientes sem sair da cidade.' },
      ),
      page(
        'Para reconhecer um mineral, uma pista só não basta. Olhe a forma, a cor, o brilho e a marca que ele deixa ao riscar.\n\nO minério de ferro mais conhecido, a hematita, pode ser cinza por fora. Riscada numa superfície áspera, deixa um traço cor de ferrugem.',
        { scene: SceneId.VEINS, valley: 'Na gruta, cada depósito tem um desenho próprio, além da cor. Encoste em um: o nome aparece na placa.' },
      ),
      page(
        'Agora você já sabe reconhecer o ferro e o quartzo. Procure faixas cor de ferrugem e pontas claras, como vidro leitoso.',
        {
          scene: SceneId.VEINS,
          valley: `${describeVeins(Prop.IRON_VEIN, Prop.QUARTZ_VEIN)}\n${describeRecipe(RecipeId.IRON_NAILS)}`,
          life: 'De verdade, o ferro sai do minério em fornos quentíssimos. O vale pula essa parte.',
        },
      ),
      page(
        'Uma conta de quem carrega: o peso cansa antes da distância.',
        {
          question: question(
            'Você quer 6 minérios de ferro, e cada veio dá 2. Quantos veios precisa achar?',
            [2, 3, 6],
            3,
            '6 dividido por 2 é 3. Dá para fazer em duas visitas e voltar com a mochila leve.',
          ),
        },
      ),
    ),
    crystals: chapterText(
      'Cristais',
      page(
        'Um cristal cresce arrumado. Pecinhas pequenas demais para ver se encaixam sempre do mesmo jeito, camada por camada, e a forma de dentro aparece por fora.\n\nPor isso o quartzo costuma ter seis lados. Ninguém lapidou.',
        { scene: SceneId.CRYSTAL_KINDS },
      ),
      page(
        'A ametista é um quartzo roxo. A cor vem de um pouquinho de ferro e de muito tempo perto da radiação natural das rochas.\n\nÀs vezes ela cresce dentro de uma pedra oca, o geodo. Por fora, ninguém diria.',
        { scene: SceneId.CRYSTAL_KINDS, life: 'O Rio Grande do Sul é um dos lugares do mundo com mais ametistas. Há até uma cidade chamada Ametista do Sul.' },
      ),
      page(
        'A turmalina gosta de cor: verde, rosa, azul, às vezes duas no mesmo cristal. Repare nas linhas finas ao longo da vareta.\n\nO topázio imperial é dourado, alaranjado ou rosado. O mais famoso vem da região de Ouro Preto, em Minas Gerais.',
        { scene: SceneId.CRYSTAL_KINDS },
      ),
      page(
        'Cristal duro também quebra. Dureza é resistir ao risco. Não é resistir à pancada.\n\nBata em volta, nunca em cima. Quem tem pressa volta para casa com farelo.',
        {
          scene: SceneId.VEINS,
          valley: describeVeins(Prop.ROSE_QUARTZ_VEIN, Prop.AMETHYST_VEIN, Prop.TOURMALINE_VEIN, Prop.TOPAZ_VEIN),
        },
      ),
      page(
        'Um cristal raro não precisa virar moeda. Pode virar presente, luz na varanda ou um lugar bonito no jardim.',
        {
          scene: SceneId.CRYSTAL_KINDS,
          valley: `${describeRecipe(RecipeId.AMETHYST_PENDANT)}\n${describeRecipe(RecipeId.TOURMALINE_BROOCH)}`,
          life: 'Pedra bonita não cura doença. Ela pode, sim, fazer bem de olhar.',
        },
      ),
    ),
    'metal-veins': chapterText(
      'Veios de metal',
      page(
        'Água quente anda pelas rachaduras da rocha e leva um pouco de tudo dissolvido. Quando esfria, vai deixando o que carregava.\n\nA rachadura se enche, e fica um risco de outra cor: um veio. É um rio antigo que virou pedra.',
        { scene: SceneId.VEINS },
      ),
      page(
        'O ouro quase não reage com nada. Não enferruja, não escurece. Por isso às vezes aparece puro, em fios ou grãos.\n\nUm mineral chamado pirita também é amarelo e brilha. Já enganou tanta gente que ganhou o apelido de ouro de tolo.',
        { scene: SceneId.VEINS },
      ),
      page(
        'A prata pode aparecer em fios enrolados, mas quase sempre está escondida em outros minerais, como a galena, que é cinza e pesada.',
        {
          scene: SceneId.VEINS,
          valley: `${describeVeins(Prop.SILVER_VEIN, Prop.GOLD_VEIN)}\n${describeRecipe(RecipeId.GOLD_FILIGREE)}`,
          life: 'Filigrana é a arte de torcer fios de metal até virarem renda. Natividade, no Tocantins, é conhecida por ela.',
        },
      ),
      page(
        'No Brasil dos anos 1700, quem tirou o ouro da terra foram, em grande parte, pessoas escravizadas. Muitas vinham de regiões da África onde já se sabia minerar e trabalhar metais.\n\nO brilho das igrejas daquele tempo tem mãos. Vale lembrar delas antes de lembrar do ouro.',
        { scene: SceneId.LANTERN, life: 'Isto aconteceu de verdade. A gruta do vale, com os veios dela, é invenção deste jogo.' },
      ),
      page(
        'Na gruta do vale, cada nível guarda minerais diferentes. É uma regra deste jogo.\n\nNa natureza, descer mais não garante achar coisa mais rara. O que conta é a história daquela rocha: calor, água, pressão e tempo.',
        {
          question: question(
            `Um veio dá 1 minério de ouro e volta em ${GOLD_DAYS} dias. Quantos minérios ele dá em ${GOLD_DAYS * GOLD_HARVESTS} dias?`,
            [1, GOLD_HARVESTS, GOLD_DAYS],
            GOLD_HARVESTS,
            `${GOLD_DAYS * GOLD_HARVESTS} dividido por ${GOLD_DAYS} é ${GOLD_HARVESTS}. Bom motivo para continuar plantando enquanto espera.`,
          ),
        },
      ),
    ),
    'cave-manners': chapterText(
      'Modos de visita',
      page(
        'Uma gota cai do teto. Antes de cair, deixa um grãozinho de mineral. Outra gota, outro grãozinho.\n\nAssim cresce uma estalactite, tão devagar que pode levar séculos para ganhar a largura de uma mão. Quem encosta deixa gordura da pele, e ali a pedra pode parar de crescer.',
        { scene: SceneId.CAVE_DRIPS },
      ),
      page(
        'As que descem são estalactites. As que sobem do chão são estalagmites. Quando as duas se encontram, viram coluna. Se você tem pressa, não é nesta fila que deve entrar.',
        { scene: SceneId.CAVE_DRIPS, valley: 'Estalactites, colunas e os cristais grandes da gruta não se quebram. A picareta só serve nos veios e nas pedras.' },
      ),
      page(
        'Água que anda por baixo da terra não acaba na gruta. Ela vai para o poço, para o rio, para a horta de alguém.\n\nQuem muda o caminho da água lá embaixo muda a vida de quem mora em cima.',
        { scene: SceneId.CAVE_DRIPS, life: 'Cavar abaixo do nível da água pode baixar poços e secar nascentes. Por isso, minas de verdade precisam vigiar a água o tempo todo.' },
      ),
      page(
        'Entrar é fácil. A boa visita é a que sabe a hora de sair.\n\nGuarde na memória o caminho de volta antes de escolher o próximo.',
        {
          scene: SceneId.LANTERN,
          valley: 'Toda escada da gruta sobe, com qualquer energia e sem ferramenta. O caminho de volta nunca fecha.',
          life: 'Fora do jogo, gruta só com guia. E nunca entre em mina abandonada: o teto pode cair e o ar pode faltar. No Brasil, as cavernas são protegidas por lei.',
        },
      ),
    ),
  },
});
