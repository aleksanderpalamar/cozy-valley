import { STRUCTURE_CATALOG } from '../building/structureCatalog.js';
import { LESSONS } from '../domain/library/lessons.js';
import { LessonId } from '../domain/library/libraryIds.js';
import { joinWords } from './wording.js';
import { ITEM_CATALOG } from '../itemCatalog.js';

const entry = (title, learned, use) => Object.freeze({ title, learned, use });

const listStructures = (lessonId) =>
  joinWords(LESSONS[lessonId].structures.map((kind) => STRUCTURE_CATALOG[kind].name.toLowerCase()));

const projects = (lessonId) => `Liberado em Mochila → Construir: ${listStructures(lessonId)}.`;

const listFurniture = (lessonId) =>
  joinWords(LESSONS[lessonId].furniture.map((kind) => ITEM_CATALOG[kind].name.toLowerCase()));

const furnishings = (lessonId) => `Liberado em Mochila → Construir: ${listFurniture(lessonId)}.`;

const LEGEND_USE = 'Abre a página da lenda no caderno do seu avô e pode render novas conversas.';

export const LESSON_CATALOG = Object.freeze({
  [LessonId.FISHING_BASICS]: entry('Fundamentos da pesca', 'Você aprendeu os fundamentos da pesca.', 'Agora dá para pescar com a vara em qualquer água com peixes.'),
  [LessonId.FISH_HABITS]: entry('Hábitos dos peixes', 'Você aprendeu os hábitos dos peixes.', 'Ajuda a escolher o lugar, a hora e a estação.'),
  [LessonId.BUILDING_BASICS]: entry('Fundamentos da construção', 'Você aprendeu os fundamentos da construção.', 'Abre os próximos capítulos do manual: cercas, baús e construções maiores.'),
  [LessonId.SIMPLE_STRUCTURES]: entry('Estruturas simples', 'Você aprendeu a fazer cercas e portões.', projects(LessonId.SIMPLE_STRUCTURES)),
  [LessonId.STORAGE]: entry('Armazenamento', 'Você aprendeu a fazer baús.', projects(LessonId.STORAGE)),
  [LessonId.RURAL_BUILDINGS]: entry('Edificações rurais', 'Você aprendeu a erguer construções rurais.', projects(LessonId.RURAL_BUILDINGS)),
  [LessonId.STONE_CRAFT]: entry('Pedra, luz e enfeite', 'Você aprendeu a construir com ferro e cristal.', projects(LessonId.STONE_CRAFT)),
  [LessonId.CARPENTRY]: entry('Marcenaria', 'Você aprendeu a marcenaria de quintal.', furnishings(LessonId.CARPENTRY)),
  [LessonId.FURNITURE_MAKING]: entry('Móveis da casa', 'Você aprendeu a fazer móveis maiores.', furnishings(LessonId.FURNITURE_MAKING)),
  [LessonId.HOME_PLANNING]: entry('Planejamento de espaços', 'Você aprendeu a planejar os espaços da casa.', 'Agora dá para ampliar a casa em Mochila → Construir → Ampliar casa.'),
  [LessonId.DIVING_BASICS]: entry('Mergulho livre', 'Você aprendeu a mergulhar com um fôlego só.', 'Agora dá para mergulhar: entre na água pelo píer da praia ou use o barco.'),
  [LessonId.DIVING_GEAR]: entry('Equipamento de mergulho', 'Você aprendeu a usar o cilindro de ar.', 'Agora dá para ir mais fundo, com máscara, traje e cilindro na mochila.'),
  [LessonId.SEA_FLOORS]: entry('Do raso ao vale fundo', 'Você aprendeu como o mar muda com a profundidade.', 'Ajuda a escolher onde mergulhar e o que levar.'),
  [LessonId.SEA_CARE]: entry('Deixar como estava', 'Você aprendeu a mergulhar sem estragar o fundo.', 'Ajuda a ver mais bichos. O que você observa entra no diário.'),
  [LessonId.SEA_STORIES]: entry('Histórias da areia', 'Você conheceu histórias de quem vive perto do mar.', 'Novas conversas podem aparecer com os moradores.'),
  [LessonId.MINERALS]: entry('Rochas e minerais', 'Você aprendeu a reconhecer rochas e minerais.', 'Agora dá para reconhecer e extrair ferro e quartzo na gruta.'),
  [LessonId.CRYSTALS]: entry('Cristais', 'Você aprendeu a reconhecer cristais.', 'Agora dá para extrair quartzo-rosa, ametista, turmalina e topázio imperial.'),
  [LessonId.METAL_VEINS]: entry('Veios de metal', 'Você aprendeu a reconhecer veios de metal.', 'Agora dá para extrair prata e ouro na gruta.'),
  [LessonId.CAVE_CARE]: entry('Como visitar uma gruta', 'Você aprendeu como a água forma uma gruta.', 'Ajuda a ler marcas de água e a visitar sem estragar.'),
  [LessonId.SOIL_CARE]: entry('Cuidado com o solo', 'Você aprendeu a preparar e regar a terra.', 'Ajuda a saber quando regar e quanto plantar.'),
  [LessonId.HARVEST_TIMES]: entry('Épocas de plantio', 'Você aprendeu as épocas de plantio.', 'Ajuda a escolher sementes. O Almanaque completa com a previsão.'),
  [LessonId.ANIMAL_CARE]: entry('Cuidado com galinhas', 'Você aprendeu a cuidar de galinhas.', 'Ajuda a planejar galinheiro, ração e ovos.'),
  [LessonId.SEASON_SIGNS]: entry('Sinais das estações', 'Você aprendeu os sinais das estações.', 'Ajuda a perceber o que muda no vale ao longo do ano.'),
  [LessonId.SKY_SIGNS]: entry('Sinais do tempo', 'Você aprendeu os sinais de mudança do tempo.', 'Ajuda a planejar o dia com o Quadro do tempo.'),
  [LessonId.TOOL_CARE]: entry('Ferramentas e carga', 'Você aprendeu a cuidar das ferramentas e do peso.', 'Ajuda a perceber cedo o desgaste e a sair com a mochila leve.'),
  [LessonId.SELF_CARE]: entry('Comer, beber e descansar', 'Você aprendeu a cuidar de quem trabalha.', 'Ajuda a fazer o descanso render mais.'),
  [LessonId.QUANTITIES]: entry('Grupos e partilhas', 'Você praticou grupos e partilhas.', 'Ajuda a calcular materiais e dividir a colheita.'),
  [LessonId.SPACES]: entry('Área e perímetro', 'Você praticou área e perímetro.', 'Ajuda a planejar hortas e cercas.'),
  [LessonId.BUDGETS]: entry('Orçamento', 'Você praticou orçamento.', 'Ajuda a comparar custo, venda e ganho.'),
  [LessonId.PROPORTIONS]: entry('Proporções', 'Você praticou proporções.', 'Ajuda a multiplicar receitas e entender as barrinhas.'),
  [LessonId.TIME_SUMS]: entry('Contas de tempo', 'Você praticou contas de tempo.', 'Ajuda a prever regas, colheitas e estações.'),
  [LessonId.ATTENTION]: entry('Atenção ao presente', 'Você leu sobre prestar atenção no que faz.', 'Novas conversas e pensamentos podem aparecer pelo vale.'),
  [LessonId.WORK_AND_REST]: entry('Trabalho e descanso', 'Você leu sobre equilibrar trabalho e descanso.', 'Novas conversas e pensamentos podem aparecer pelo vale.'),
  [LessonId.LISTENING]: entry('Ouvir e perguntar', 'Você leu sobre empatia e respeito.', 'Novas conversas podem aparecer com os moradores.'),
  [LessonId.MENDING]: entry('Errar e pedir desculpas', 'Você leu sobre consequência, desculpa e perdão.', 'Novas conversas podem aparecer com os moradores.'),
  [LessonId.VILLAGE_ROOTS]: entry('Começo da vila', 'Você conheceu relatos de Flora-Lume.', 'Novas conversas podem aparecer com os moradores.'),
  [LessonId.LOAN_CARD]: entry('A ficha do avô', 'Você conheceu a ficha de empréstimos do seu avô.', 'Celina talvez tenha algo a dizer sobre isso.'),
  [LessonId.RED_PRIEST]: entry('Antonio Vivaldi', 'Você conheceu Antonio Vivaldi.', 'Uma curiosidade para lembrar quando a música tocar.'),
  [LessonId.SEASON_MUSIC]: entry('Música das estações', 'Você aprendeu a escutar as estações.', 'Ajuda a reconhecer a trilha de cada época.'),
  [LessonId.SACI_TALES]: entry('O Saci', 'Você conheceu histórias sobre o Saci.', LEGEND_USE),
  [LessonId.CURUPIRA_TALES]: entry('O Curupira', 'Você conheceu histórias sobre o Curupira.', LEGEND_USE),
  [LessonId.BOITATA_TALES]: entry('O Boitatá', 'Você conheceu histórias sobre o Boitatá.', LEGEND_USE),
  [LessonId.IARA_TALES]: entry('A Iara', 'Você conheceu histórias sobre a Iara.', LEGEND_USE),
  [LessonId.BOTO_TALES]: entry('O Boto', 'Você conheceu histórias sobre o Boto.', LEGEND_USE),
  [LessonId.STORY_KEEPING]: entry('Quem conta um causo', 'Você aprendeu por que cada lugar conta uma versão.', 'Ajuda a ouvir versões diferentes sem precisar escolher uma.'),
  [LessonId.MATINTA_TALES]: entry('A Matinta Pereira', 'Você conheceu histórias sobre a Matinta Pereira.', LEGEND_USE),
  [LessonId.CUCA_TALES]: entry('A Cuca', 'Você conheceu histórias sobre a Cuca.', LEGEND_USE),
  [LessonId.MULA_TALES]: entry('A Mula sem Cabeça', 'Você conheceu histórias sobre a Mula sem Cabeça.', LEGEND_USE),
  [LessonId.CORPO_SECO_TALES]: entry('O Corpo-Seco', 'Você conheceu histórias sobre o Corpo-Seco.', LEGEND_USE),
  [LessonId.NEGRINHO_TALES]: entry('O Negrinho do Pastoreio', 'Você conheceu histórias sobre o Negrinho do Pastoreio.', LEGEND_USE),
  [LessonId.MAE_DO_OURO_TALES]: entry('A Mãe do Ouro', 'Você conheceu histórias sobre a Mãe do Ouro.', LEGEND_USE),
  [LessonId.VALLEY_VOICES]: entry('Três vezes o mesmo vento', 'Você conheceu um causo de Flora-Lume.', 'Um bom assunto para quando ventar.'),
  [LessonId.WIND_SIGNS]: entry('Sinais do vento', 'Você aprendeu o que o vento consegue carregar.', 'Ajuda a ler coisas fora do lugar.'),
  [LessonId.WATER_SOUNDS]: entry('Sons da água', 'Você aprendeu como o som anda perto da água.', 'Ajuda a escutar com mais atenção.'),
  [LessonId.DRAWN_WORDS]: entry('Sinais desenhados', 'Você aprendeu a comparar sinais.', 'Ajuda a ler desenhos antigos sem adivinhar.'),
  [LessonId.STORY_CIRCLE]: entry('Regras da roda', 'Você conheceu as regras da roda de causos.', 'Quem conta não precisa provar. Quem escuta não precisa acreditar.'),
  [LessonId.FOUNTAIN_YEARS]: entry('Anos da fonte', 'Você aprendeu a contar os anos da fonte.', 'Ajuda a ler as datas do Alto da Saudade.'),
  [LessonId.FIRST_FAMILIES]: entry('As primeiras casas', 'Você conheceu as famílias que começaram a vila.', 'Ajuda a ligar os nomes das pedras aos moradores de hoje.'),
  [LessonId.FAREWELL_CUSTOMS]: entry('Jeitos de lembrar', 'Você conheceu costumes de memória e despedida.', 'Ajuda a entender por que um gesto continua sem explicação.'),
  [LessonId.FOREST_LAYERS]: entry('As camadas da mata', 'Você conheceu as árvores e plantas da mata de araucária.', 'Ajuda a reconhecer quem vive em cada altura da floresta.'),
  [LessonId.PINE_NUTS]: entry('O pinhão', 'Você aprendeu quando o pinhão cai e quem depende dele.', 'Ajuda a colher na época certa e a deixar para a mata.'),
  [LessonId.LIVING_FOREST]: entry('Plantas que crescem devagar', 'Você conheceu bromélias, xaxins e imbuias.', 'Ajuda a entender por que há plantas que ninguém leva.'),
  [LessonId.OLD_PATHS]: entry('Ler caminhos', 'Você aprendeu a ler camadas, sinais e sombras.', 'Ajuda a entender um lugar antigo sem mexer nele.'),
  [LessonId.FOREST_PEOPLES]: entry('Quem caminhava por aqui', 'Você leu sobre povos que vivem com a mata de araucária.', 'Ajuda a separar o que é história do Brasil do que é invenção do vale.'),
  [LessonId.MANY_VERSIONS]: entry('Duas versões', 'Você aprendeu três perguntas para comparar relatos.', 'Ajuda quando duas pessoas lembram a mesma coisa de jeitos diferentes.'),
});
