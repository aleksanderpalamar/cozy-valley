import { LegendId } from '../../legends/legendIds.js';

const variant = (text, ...sources) => Object.freeze({ text, sources: Object.freeze(sources) });

const tradition = ({ variants, valley, hint }) =>
  Object.freeze({ variants: Object.freeze(variants), valley, hint });

export const TRADITIONS = Object.freeze({
  [LegendId.SACI]: tradition({
    variants: [
      variant('Um inquérito de 1917 reuniu dezenas de relatos, sobretudo do Sudeste. Neles o Saci faz travessuras, vem no redemoinho e tem muitos nomes, vários tirados de canto de passarinho.', 'SACI_CENTENNIAL'),
      variant('Num livro do sul, de 1913, ele pula na garupa de quem viaja e gosta das encruzilhadas de sombra.', 'SOUTHERN_LEGENDS'),
    ],
    valley: 'No vale, ele dá nós em barbantes e cadarços e parece gostar de quem sabe rir de si.',
    hint: 'Capim aberto da estrada, de manhã ou de tarde, sem chuva.',
  }),
  [LegendId.CURUPIRA]: tradition({
    variants: [
      variant('Uma carta de 1560 já fala dele: povos indígenas deixavam penas, leques e flechas nos caminhos do mato, como oferta.', 'ANCHIETA'),
      variant('No século 19, foi descrito como pequeno, de pés virados para trás, protetor da floresta contra quem a estraga sem precisar.', 'SELVAGEM'),
    ],
    valley: 'Na Mata dos Pousos há rastros virados e batidas nas raízes. Ninguém viu quem bate.',
    hint: 'Trilha larga perto da imbuia velha, ao amanhecer ou ao entardecer.',
  }),
  [LegendId.BOITATA]: tradition({
    variants: [
      variant('A mesma carta de 1560 chama de “baetatá, cousa de fogo” uma luz que corria de um lado para outro. E avisa: não se sabe com certeza o que é.', 'ANCHIETA'),
      variant('No sul contam de uma cobra grande que comeu os olhos de muitos bichos e guardou neles a última luz do dia antes de uma noite muito longa.', 'SOUTHERN_LEGENDS'),
    ],
    valley: 'No vale, a luz dá voltas em brasas esquecidas até alguém reparar.',
    hint: 'Campo à direita da praça das ruínas, de noite, sem chuva.',
  }),
  [LegendId.IARA]: tradition({
    variants: [
      variant('Cronistas dos séculos 16 e 17 falavam de Ipupiara, um ser das águas que dava medo e não cantava.', 'ANCHIETA', 'IARA_LEGEND'),
      variant('A Iara que canta e encanta ganhou forma no século 19, quando histórias daqui se misturaram às de mouras e sereias vindas de longe.', 'IARA_LEGEND'),
    ],
    valley: 'No vale, ela canta perto da ponte e não chama ninguém para a água.',
    hint: 'Margem do rio, perto da ponte, ao entardecer ou à noite.',
  }),
  [LegendId.BOTO]: tradition({
    variants: [
      variant('Na Amazônia, contam que o Boto vira um rapaz de branco nas festas da beira do rio, dança muito bem e nunca tira o chapéu.', 'BOTO_ECHOES'),
      variant('Moradores da ilha do Marajó contam também um lado que pede cuidado: quem chega perto demais pode adoecer.', 'BOTO_MARAJO'),
    ],
    valley: 'No vale só chegaram os cartões da mãe do Tico, que viaja pelo Pará.',
    hint: 'Vive em rios da Amazônia, longe daqui. Nunca na praia.',
  }),
  [LegendId.MATINTA]: tradition({
    variants: [
      variant('Em Bragança, no Pará, contam de um assobio na noite. Prometem café ou outra oferta, e de manhã alguém vem buscar.', 'MATINTA_IMAGES'),
      variant('Não há uma forma só: pode ser ave, bicho ou pessoa, jovem ou velha, homem ou mulher. Há quem prefira dizer “Matintas”.', 'MATINTA_IMAGES', 'MATINTA_WONDER'),
    ],
    valley: 'No vale se ouve só um assobio na mata. Pode muito bem ser o passarinho saci.',
    hint: 'É história de vilas da Amazônia. Aqui, só o assobio, de noite, na mata da estrada.',
  }),
  [LegendId.MULA]: tradition({
    variants: [
      variant('Contam de uma mulher que vira mula e corre a noite toda, soltando fogo onde haveria a cabeça.', 'MATINTA_WONDER'),
      variant('Em muitas versões ela é castigada por um amor proibido. A culpa costuma cair só sobre a mulher, e hoje muita gente pergunta por quê.', 'MATINTA_WONDER'),
    ],
    valley: 'No vale se ouvem os cascos, e alguém deixa uma cuia de água na estrada.',
    hint: 'Estrada a leste do rio, de noite.',
  }),
  [LegendId.CORPO_SECO]: tradition({
    variants: [
      variant('Em Londrina, no Paraná, contam de alguém que a terra não aceitou e que ficou num pedaço de mato onde o chão secou.', 'CORPO_SECO_TALES'),
      variant('As razões mudam: uma promessa não cumprida, um fazendeiro cruel. Uma pessoa disse que ele não tem interesse em fazer mal a ninguém.', 'CORPO_SECO_TALES'),
    ],
    valley: 'No vale ninguém o vê. Existe um canto onde nada nasce, e o Breu cuida das pedras.',
    hint: 'Canto noroeste das ruínas, de dia.',
  }),
  [LegendId.CUCA]: tradition({
    variants: [
      variant('Veio com cantigas de Portugal e da Espanha, onde se chamava Coca. Em algumas línguas africanas há palavras parecidas que querem dizer “pessoa velha”.', 'CUCA_HISTORY'),
      variant('Nas cantigas de ninar ela quase nunca tem forma. A imagem mais famosa de hoje veio de livros e da televisão, no século 20.', 'CUCA_HISTORY'),
    ],
    valley: 'No vale ela mora na cantiga da avó da Dona Amora, e só ali.',
    hint: 'Não se procura. Aparece em cantiga, na hora de dormir.',
  }),
  [LegendId.NEGRINHO]: tradition({
    variants: [
      variant('No Rio Grande do Sul contam de um menino escravizado, tratado com crueldade, que hoje cruza os campos a cavalo e ajuda a achar o que se perdeu.', 'SOUTHERN_LEGENDS'),
      variant('Quem perdeu alguma coisa acende um toco de vela e repete: “foi por aí que eu perdi”.', 'SOUTHERN_LEGENDS'),
    ],
    valley: 'No vale, um tropeiro ensinou a história ao Bento, que vive perdendo coisas.',
    hint: 'É história dos campos do sul, longe daqui.',
  }),
  [LegendId.MAE_DO_OURO]: tradition({
    variants: [
      variant('No Rio Grande do Sul, contam que as serras já foram vivas. Trovoada em certos cerros é a Mãe do Ouro pedindo sossego; quando ela se muda, uma luz corre à noite.', 'SOUTHERN_LEGENDS'),
      variant('Em Goiás, a Madre de Ouro mora no fundo de um poço de rio, perto de minas velhas, e atravessa o céu como um risco de fogo.', 'GOLD_AND_WATER'),
      variant('Em Mato Grosso, é uma mulher de cabelos de fogo que ajuda um homem escravizado a achar o ouro que exigiam dele, e pede segredo.', 'GOLD_AND_WATER'),
    ],
    valley: 'No vale, ela é um dos motivos que contam para a gruta ter parado de ser cavada. Ninguém diz que a viu.',
    hint: 'História de mina velha e de morro. Pergunte a quem já trabalhou debaixo da terra.',
  }),
});
