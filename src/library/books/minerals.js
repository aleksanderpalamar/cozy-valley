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
  title: 'Rochas, cristais e metais',
  description: 'Como reconhecer cada mineral e onde extrair na gruta.',
  chapters: {
    'rock-or-mineral': chapterText(
      'Rocha ou mineral?',
      page(
        'Pegue uma pedra do chão e olhe de perto. Há pintas claras, pintas escuras, um brilhinho no canto?\n\nCada pinta é um mineral. A pedra inteira, com todos juntos, é a rocha. Uma rocha pode ter vários minerais ou quase só um.',
        { scene: SceneId.ROCK_KINDS },
      ),
      page(
        'O granito, por exemplo, costuma juntar três minerais: quartzo, feldspato e mica. O quartzo parece vidro, o feldspato é mais opaco, e a mica brilha em folhinhas.',
        { scene: SceneId.ROCK_KINDS, life: 'Muita pia, bancada e calçada é de granito. Dá para procurar os três minerais neles.' },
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
          life: 'De verdade, o ferro sai do minério em fornos quentíssimos. No vale essa etapa não existe.',
        },
      ),
      page(
        'Antes de descer à gruta, calcule quanto minério você precisa. Assim você não carrega peso à toa.',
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
        'Um cristal é feito de partículas pequenas demais para ver. Elas se encaixam sempre do mesmo jeito, camada por camada, e isso define a forma dele.\n\nPor isso o quartzo costuma ter seis lados, mesmo sem ninguém lapidar.',
        { scene: SceneId.CRYSTAL_KINDS },
      ),
      page(
        'A ametista é um quartzo roxo. A cor vem de um pouquinho de ferro e de muito tempo perto da radiação natural das rochas.\n\nÀs vezes ela cresce dentro de uma pedra oca, o geodo. Por fora, ele parece uma pedra comum.',
        { scene: SceneId.CRYSTAL_KINDS, life: 'O Rio Grande do Sul é um dos lugares do mundo com mais ametistas. Há até uma cidade chamada Ametista do Sul.' },
      ),
      page(
        'A turmalina pode ser verde, rosa ou azul, e às vezes tem duas cores no mesmo cristal. Ela é comprida e tem linhas finas ao longo do corpo.\n\nO topázio imperial é dourado, alaranjado ou rosado. O mais famoso vem da região de Ouro Preto, em Minas Gerais.',
        { scene: SceneId.CRYSTAL_KINDS },
      ),
      page(
        'Cristal duro também quebra. Dureza é resistir ao risco. Não é resistir à pancada.\n\nBata na rocha em volta, nunca no cristal, para ele sair inteiro.',
        {
          scene: SceneId.VEINS,
          valley: describeVeins(Prop.ROSE_QUARTZ_VEIN, Prop.AMETHYST_VEIN, Prop.TOURMALINE_VEIN, Prop.TOPAZ_VEIN),
        },
      ),
      page(
        'Os cristais podem ser vendidos, dados de presente ou usados em enfeites e joias.',
        {
          scene: SceneId.CRYSTAL_KINDS,
          valley: `${describeRecipe(RecipeId.AMETHYST_PENDANT)}\n${describeRecipe(RecipeId.TOURMALINE_BROOCH)}`,
          life: 'Pedra bonita não cura doença. Ela serve de enfeite e de objeto de estudo.',
        },
      ),
    ),
    'metal-veins': chapterText(
      'Veios de metal',
      page(
        'Embaixo da terra, água muito quente passa pelas rachaduras da rocha com minerais dissolvidos. Quando ela esfria, esses minerais ficam presos ali.\n\nCom o tempo a rachadura se enche, e aparece uma faixa de outra cor: o veio.',
        { scene: SceneId.VEINS },
      ),
      page(
        'O ouro quase não reage com nada. Não enferruja, não escurece. Por isso às vezes aparece puro, em fios ou grãos.\n\nUm mineral chamado pirita também é amarelo e brilha. Por ser confundida com ouro, ficou conhecida como ouro de tolo.',
        { scene: SceneId.VEINS },
      ),
      page(
        'A prata pode aparecer em fios enrolados, mas quase sempre está escondida em outros minerais, como a galena, que é cinza e pesada.',
        {
          scene: SceneId.VEINS,
          valley: `${describeVeins(Prop.SILVER_VEIN, Prop.GOLD_VEIN)}\n${describeRecipe(RecipeId.GOLD_FILIGREE)}`,
          life: 'Filigrana é a arte de torcer fios de metal para formar desenhos vazados. Natividade, no Tocantins, é conhecida por ela.',
        },
      ),
      page(
        'No Brasil dos anos 1700, quem tirou o ouro da terra foram, em grande parte, pessoas escravizadas. Muitas vinham de regiões da África onde já se sabia minerar e trabalhar metais.\n\nBoa parte do ouro das igrejas daquele tempo foi extraída por elas.',
        { scene: SceneId.LANTERN, life: 'Isto aconteceu de verdade. A gruta do vale, com os veios dela, é invenção deste jogo.' },
      ),
      page(
        'Na gruta do vale, cada nível guarda minerais diferentes. É uma regra deste jogo.\n\nNa natureza, descer mais não garante achar coisa mais rara. O que conta é como aquela rocha se formou: o calor, a água, a pressão e o tempo.',
        {
          question: question(
            `Um veio dá 1 minério de ouro e volta em ${GOLD_DAYS} dias. Quantos minérios ele dá em ${GOLD_DAYS * GOLD_HARVESTS} dias?`,
            [1, GOLD_HARVESTS, GOLD_DAYS],
            GOLD_HARVESTS,
            `${GOLD_DAYS * GOLD_HARVESTS} dividido por ${GOLD_DAYS} é ${GOLD_HARVESTS}. A cada ${GOLD_DAYS} dias, um minério.`,
          ),
        },
      ),
    ),
    'cave-manners': chapterText(
      'Como visitar uma gruta',
      page(
        'A água que pinga do teto da gruta traz mineral dissolvido. Cada gota deixa um pouco dele antes de cair.\n\nAssim cresce uma estalactite. Ela pode levar séculos para ganhar a largura de uma mão. Quem encosta deixa gordura da pele, e ali a pedra pode parar de crescer.',
        { scene: SceneId.CAVE_DRIPS },
      ),
      page(
        'As que descem são estalactites. As que sobem do chão são estalagmites. Quando as duas crescem até se juntar, formam uma coluna. Isso leva milhares de anos.',
        { scene: SceneId.CAVE_DRIPS, valley: 'Estalactites, colunas e os cristais grandes da gruta não se quebram. A picareta só serve nos veios e nas pedras.' },
      ),
      page(
        'A água que passa pela gruta continua por baixo da terra e abastece poços, nascentes e rios.\n\nSe alguém desvia essa água lá embaixo, pode faltar água para quem mora em cima.',
        { scene: SceneId.CAVE_DRIPS, life: 'Cavar abaixo do nível da água pode baixar poços e secar nascentes. Por isso, minas de verdade precisam vigiar a água o tempo todo.' },
      ),
      page(
        'Antes de entrar em uma galeria nova, repare no caminho de volta.\n\nSaia enquanto ainda tiver energia, comida e espaço na mochila.',
        {
          scene: SceneId.LANTERN,
          valley: 'Toda escada da gruta sobe, com qualquer energia e sem ferramenta. O caminho de volta nunca fecha.',
          life: 'Fora do jogo, gruta só com guia. E nunca entre em mina abandonada: o teto pode cair e o ar pode faltar. No Brasil, as cavernas são protegidas por lei.',
        },
      ),
    ),
  },
});
