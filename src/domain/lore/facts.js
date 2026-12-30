import { FactId } from './factIds.js';

export { FactId };

export const FactKind = Object.freeze({
  STORY: 'Histórias',
  PLACE: 'Lugares',
});

const story = (title, summary) => Object.freeze({ title, summary, kind: FactKind.STORY });
const place = (title, summary) => Object.freeze({ title, summary, kind: FactKind.PLACE });

export const FACTS = Object.freeze({
  [FactId.LUMEIROS]: story(
    'Os lumeiros',
    'Um povo antigo viveu em Alto-Lume. Guardava a luz em cristais de orvalho e acendia as lanternas ao toque do sino.',
  ),
  [FactId.LAMPLESS_NIGHT]: story(
    'A Noite sem Lume',
    'Numa só noite, as luzes de Alto-Lume se apagaram, e ninguém voltou a morar lá.',
  ),
  [FactId.SILENT_BELL]: place(
    'O sino mudo',
    'O sino das ruínas está inteiro, mas falta o badalo. Alguém o soltou com cuidado: o gancho não está quebrado.',
  ),
  [FactId.FOUNTAIN_STONE]: place(
    'A pedra da fonte',
    'Na praça das ruínas há uma base vazia, do tamanho exato da fonte de Flora-Lume.',
  ),
  [FactId.FOX_STATUE]: place(
    'A estátua da lanterna',
    'As estátuas das ruínas seguram a lanterna com as duas mãos, do jeito que a sua família ainda segura.',
  ),
  [FactId.GRANDFATHER_WALKS]: story(
    'As caminhadas do avô',
    'Seu avô saía da fazenda na lua nova e voltava com as botas cobertas de pó cinza.',
  ),
  [FactId.GRANDFATHER_LETTER]: story(
    'A carta do avô',
    'Seu avô achou o badalo e o deixou na gruta, para você. “Não foi medo. Foi cuidado.”',
  ),
  [FactId.WOODS_LIGHT]: place(
    'A luz da mata',
    'O que pisca na mata é um marco de pedra morno, no começo da trilha das ruínas.',
  ),
  [FactId.SEA_LANTERN]: place(
    'O farol que acende sozinho',
    'Em algumas noites, o farol da praia se acende sem óleo e sem ninguém.',
  ),
  [FactId.GENTLE_LIGHT]: place(
    'A luz da Maré Mansa',
    'O farol voltou a acender: escada, engrenagens, lente e óleo. O cristal azul ficou, ao lado da lamparina.',
  ),
  [FactId.DEW_SPRING]: place(
    'A nascente do orvalho',
    'A água que nasce na gruta corre por baixo da terra até a sua fazenda.',
  ),
  [FactId.NAME_WALL]: place(
    'A parede dos nomes',
    'Na gruta há uma lista de nomes. Ao lado de cada um, uma lanterna riscada com calma.',
  ),
  [FactId.BOTTLE_LETTER]: story(
    'A carta da garrafa',
    'Uma carta sem assinatura diz que, do outro lado do mar, ainda esperam ouvir o sino.',
  ),
  [FactId.BELL_VOICE]: story(
    'A voz do sino',
    'O sino voltou a tocar em Alto-Lume. Naquela noite, uma luz respondeu ao longe, no mar.',
  ),
  [FactId.HOUR_LEDGERS]: story(
    'O livro das horas',
    'Seu avô encheu catorze cadernos anotando o que cada hora rendia. No último, escreveu que não se lembrava de nenhuma delas.',
  ),
  [FactId.DRY_YEAR]: story(
    'O Ano Seco',
    'Há catorze anos a água quase sumiu, e não houve colheita. Sem ter o que fazer, seu avô subiu o morro pela primeira vez.',
  ),
  [FactId.THREE_SEATS]: story(
    'A viagem de três',
    'Seu avô, Amora e Cora planejaram atravessar o mar “na próxima lua”. Passaram quarenta anos planejando.',
  ),
  [FactId.THIRD_PLATE]: story(
    'O terceiro prato',
    'O terceiro prato de sopa era a desculpa do seu avô para ficar mais um pouco.',
  ),
  [FactId.LAST_WALK]: story(
    'A última caminhada',
    'Na última noite, seu avô jantou com a Amora, subiu o morro e viu a madrugada com a Cora. Cada um guarda um pedaço dessa noite, e os pedaços não dizem a mesma coisa.',
  ),
  [FactId.STORED_LIGHT]: place(
    'Os nichos do “um dia”',
    'Os lumeiros enchiam nichos de pedra com luz guardada para um dia especial. Enquanto isso, a nascente enfraquecia.',
  ),
  [FactId.LAST_SUPPER]: story(
    'O jantar das lanternas',
    'Na Noite sem Lume, Alto-Lume acendeu de uma vez toda a luz guardada e jantou junto, numa mesa só, antes de partir.',
  ),
  [FactId.LAST_NAME]: story(
    'Vésper, a sineira',
    'O último nome da parede é Vésper. Ela conferiu a passagem de todos, e ninguém ficou para riscar a lanterna dela.',
  ),
  [FactId.FARM_ROOTS]: story(
    'A primeira casa do orvalho',
    'Vésper seguiu a água morro abaixo e fez a casa onde você mora. Era a avó do seu avô.',
  ),
  [FactId.FAR_SHORE]: story(
    'A outra margem',
    'Do outro lado do mar, cada guardião ensina a mesma letra miúda ao seguinte. Assim a carta nunca envelhece.',
  ),
  [FactId.THREE_AGREEMENTS]: story(
    'Os três combinados',
    'No jantar de despedida, Alto-Lume levou só três combinados: escutar antes de responder, pedir licença antes de ajudar e ficar quando não houver mais o que fazer.',
  ),
  [FactId.FOURTH_AGREEMENT]: story(
    'O quarto combinado',
    'Embaixo da mesa da Amora, seu avô riscou um combinado a mais: “Se falhar, volte.” Foi no domingo em que ele finalmente veio almoçar.',
  ),
  [FactId.MEMORY_GARDEN]: place(
    'O Alto da Saudade',
    'Em cima da vila fica o antigo cemitério de Flora-Lume. Lá os anos se contam pela fonte: o Ano 1 é o da chegada.',
  ),
  [FactId.FIRST_HOUSES]: story(
    'As casas do começo',
    'As primeiras famílias colocavam um sinal na porta: corda, panela, remo. O mural do cemitério guarda os sinais e deixa espaço para quem faltou.',
  ),
  [FactId.ROPE_HOUSE]: story(
    'A casa da corda',
    'Zeferino, Eulália e Firmino cuidaram da barraca antes do pai do Bento. Firmino contava as histórias da família, até as que não viu.',
  ),
  [FactId.POT_HOUSE]: story(
    'A casa da panela',
    'Quitéria cozinhou para a vila inteira, e a filha, Celestina, remendou as roupas. São a avó e a mãe da Dona Amora.',
  ),
  [FactId.OAR_HOUSE]: story(
    'A casa do remo',
    'Damiana levava a vila de uma margem à outra. O filho, Tomé, ficou com o barco. São a avó e o pai da Cora.',
  ),
  [FactId.GARDENER]: story(
    'A jardineira Otília',
    'Otília plantou as árvores do Alto da Saudade sabendo que a sombra seria dos outros. Alguém ainda rega as flores dela.',
  ),
  [FactId.SEED_TRAVELER]: story(
    'O viajante das sementes',
    'Alguém passou por Flora-Lume no Ano 19 com sementes de ipê no bolso. Ninguém soube o nome.',
  ),
  [FactId.STANDING_STONE]: place(
    'A pedra que já estava',
    'No Alto da Saudade há uma pedra em pé mais velha que a vila. A placa só diz: “Já estava.” Ninguém sabe quem a colocou ali.',
  ),
  [FactId.MIDWIFE]: story(
    'A parteira Rosalina',
    'Rosalina chegou com 17 anos e andou de porta em porta, de noite, até o Ano 44. A pedra dela tem uma cadeira gravada.',
  ),
  [FactId.STONE_CHAIR]: story(
    'A cadeira de pedra',
    'No Alto da Saudade há uma cadeira de pedra vazia, com sete portas no encosto e a marca do Ano 41.',
  ),
  [FactId.WOODWORKER]: story(
    'O marceneiro Anacleto',
    'A pedra do Anacleto diz que ele fez “a primeira” no Ano 41 e não cobrou.',
  ),
  [FactId.OAR_STONE]: story(
    'Um remo na pedra do feirante',
    'Zeferino vendia na feira e nunca teve barco. Mesmo assim, pediu um remo na pedra.',
  ),
  [FactId.SCALE_STONE]: story(
    'Uma balança na pedra da barqueira',
    'Damiana levava gente de uma margem à outra. Na pedra dela há uma balança de feira.',
  ),
  [FactId.SHARED_BENCH]: story(
    'O banco gasto nas pontas',
    'Embaixo do banco está escrito: “Z e D, Ano 35. Combinado: sempre deste lado.”',
  ),
  [FactId.REST_PATH]: place(
    'O caminho dos pousos',
    'Pedras em pé marcam um caminho calçado que atravessa a mata. É mais velho que Alto-Lume, e ninguém sabe o nome de quem o fez.',
  ),
  [FactId.REST_HEARTH]: place(
    'O fogão do Pouso Velho',
    'Uma roda de pedras queimadas guarda cinza e casca de pinhão de muitas refeições.',
  ),
  [FactId.STONE_RING]: place(
    'A roda das cinco pedras',
    'Na clareira da mata há cinco pedras em roda e riscos fundos no chão.',
  ),
  [FactId.SEA_MARKS]: place(
    'As pedras do fundo do mar',
    'No fundo da Maré Mansa há pedras em pé, com dois sinais: telhadinhos e galho aberto. Ninguém sabe quem as gravou, nem se já ficaram no seco.',
  ),
  [FactId.SUNKEN_FERRY]: place(
    'O barco do Jardim das Âncoras',
    'Um barco de travessia está pousado na areia do fundo, com riscos de muitas idas e voltas no banco.',
  ),
  [FactId.OLD_IMBUIA]: place(
    'A imbuia velha',
    'Uma árvore larga como uma casa, com bromélias nos galhos e um oco na raiz. É mais velha que as pedras da mata.',
  ),
});
