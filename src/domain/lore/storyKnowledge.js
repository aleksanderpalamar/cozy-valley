import { NpcId } from '../npcs.js';
import { FactId } from './factIds.js';
import { Stance, knows } from './stance.js';

const { WITNESS, BELIEVES, DOUBTS } = Stance;

export const STORY_KNOWLEDGE = Object.freeze({
  [NpcId.BENTO]: Object.freeze({
    [FactId.HOUR_LEDGERS]: knows(WITNESS, 'Meu pai adorava esses cadernos! Pedia emprestado para aprender. Os dois sentavam aqui, no domingo, somando. Nenhum levantava os olhos. Eu brincava embaixo do balcão.'),
    [FactId.DRY_YEAR]: knows(WITNESS, 'Que ano! Banca vazia, praça quieta. O curioso é que é o ano de que todo mundo mais tem história. A gente não tinha nada para vender, então conversava.'),
    [FactId.STORED_LIGHT]: knows(BELIEVES, 'Estoque parado! Guardaram, guardaram e nunca acharam o dia bom para usar. Eu entendo. Tenho um queijo assim.'),
    [FactId.THREE_AGREEMENTS]: knows(BELIEVES, '“Pedir licença antes de ajudar.” Essa me pegou! Eu vivo enfiando desconto em quem só queria olhar. Agora pergunto: “quer ajuda ou quer companhia?” Quase todo mundo quer companhia.'),
    [FactId.FOURTH_AGREEMENT]: knows(BELIEVES, '“Se falhar, volte.” Eu falhei com o Breu por causa de uma caixinha e levei anos para voltar. A estrada até a gruta nem é comprida. Comprida era a vergonha.'),
  }),
  [NpcId.AMORA]: Object.freeze({
    [FactId.HOUR_LEDGERS]: knows(WITNESS, 'Conheço os cadernos. Uma vez procurei a página de um domingo em que ele quase veio almoçar. Estava lá: “12h, capinar, rendeu 10”. Chorei em cima do 10.'),
    [FactId.THREE_SEATS]: knows(WITNESS, 'O barco! Eu tinha até costurado um chapéu. A gente falava tanto da viagem que hoje eu me lembro dela. Tinha golfinhos. Olhe que coisa: nunca fomos, e eu me lembro dos golfinhos.'),
    [FactId.THIRD_PLATE]: knows(WITNESS, 'Todo dia eu ponho a mesa e conto três pratos sem querer. Antes eu guardava um. Agora chamo alguém que esteja passando.'),
    [FactId.LAST_WALK]: knows(BELIEVES, 'Dizem que ele estava contente. Eu acredito. Mas eu vi aquele homem cansado e não me deixam ter visto. As duas coisas estavam ali, {querida|querido|meu bem}, sentadas à mesa.'),
    [FactId.LAST_SUPPER]: knows(BELIEVES, '“Sete lanternas desceram o morro, uma para cada panela.” Então a música era a sobra da festa! Minha avó cantava um jantar inteiro, e eu dormia no meio.'),
    [FactId.FARM_ROOTS]: knows(WITNESS, 'A avó dele! Lembro de uma senhora na varanda, ao fim da tarde, com as mãos paradas no colo. A gente passava correndo e gritava boa-tarde. Ela sempre respondia, um pouquinho depois.'),
    [FactId.THREE_AGREEMENTS]: knows(WITNESS, 'Minha avó batia na mesa com a colher, três vezes: escute, peça licença, fique. O primeiro eu aprendi. O segundo, mais ou menos. O terceiro é o mais difícil quando a panela chama.'),
    [FactId.FOURTH_AGREEMENT]: knows(WITNESS, 'Perdoar não é dizer que não doeu. Doeu! É só parar de cobrar o que já não dá para pagar. E, às vezes, é a si mesma que a gente estava cobrando.'),
  }),
  [NpcId.TICO]: Object.freeze({
    [FactId.THIRD_PLATE]: knows(BELIEVES, 'Então é por isso que a Dona Amora põe dois bolinhos quando eu digo que só tenho cinco minutos? Ei! Funciona mesmo!'),
    [FactId.FAR_SHORE]: knows(BELIEVES, 'Uma letra que passa de avó para neta… É a rota de entrega mais comprida que existe! Cem anos, e não perderam nenhuma.'),
    [FactId.LAST_NAME]: knows(BELIEVES, 'Ela conferiu TODO mundo antes de ir? Uma por uma? Quero ser esse tipo de explorador. O que vai por último e apaga a luz.'),
    [FactId.THREE_AGREEMENTS]: knows(BELIEVES, 'Escutar antes de responder? Todo mundo consegue isso? Eu tentei ontem. Fiquei quietinho até o fim! A pessoa me contou uma coisa que nunca tinha contado.'),
  }),
  [NpcId.CELINA]: Object.freeze({
    [FactId.STORED_LIGHT]: knows(DOUBTS, 'Dizer que a nascente secou por causa dos nichos é precipitado. Coincidência não é causa. Dito isso… ontem usei o papel bom, que eu guardava desde que cheguei. É só um papel bom.'),
    [FactId.LAST_SUPPER]: knows(BELIEVES, 'A lista e os pratos conferem. Dezenove anos aquela folha ficou na gaveta errada. Os fatos também precisam de companhia para dizer alguma coisa.'),
    [FactId.LAST_NAME]: knows(BELIEVES, 'Uma sineira. Quem toca o sino é sempre quem não aparece no registro. Acrescentei o nome dela à primeira linha, não à última.'),
    [FactId.FARM_ROOTS]: knows(BELIEVES, 'Isso explica o documento mais antigo da fazenda, assinado só com um V. Eu supunha que fosse um pássaro. Está corrigido. A tinta.'),
    [FactId.THREE_AGREEMENTS]: knows(DOUBTS, 'Três regras numa mesa não provam que alguém as cumpriu. Mas reparei que, quando pergunto “posso anotar?”, me contam mais. O respeito é um método excelente.'),
  }),
  [NpcId.JASMIM]: Object.freeze({
    [FactId.FARM_ROOTS]: knows(BELIEVES, 'Então era para ela a flor que ele levava! Eu escolhia uma que durasse a viagem sem saber que a viagem tinha cem anos.'),
    [FactId.THREE_SEATS]: knows(BELIEVES, 'A Cora me contou, olhando para o barco. Fiquei pensando nos meus dois envelopes. Acho que vou resolver isso antes que eles virem enfeite, como aquele barco.'),
    [FactId.THREE_AGREEMENTS]: knows(BELIEVES, 'O terceiro combinado, o de ficar, eu aprendi com a tia Amora. Quando eu chorava, ela não dizia nada, só descascava batatas do meu lado. Demorei para perceber que aquilo tinha nome.'),
  }),
  [NpcId.NILO]: Object.freeze({
    [FactId.STORED_LIGHT]: knows(WITNESS, 'Medi os nichos: cabiam mil cristais! Luz para uma vida, encostada na parede, e as pessoas jantando no escuro para economizar. Eu também guardo martelo novo, não vou falar nada.'),
    [FactId.LAST_SUPPER]: knows(WITNESS, 'A mesa ia da fonte até a torre, achei as marcas dos pés! Uma mesa torta, emendada, de porta e tábua. É a melhor obra de Alto-Lume, e durou uma noite.'),
    [FactId.LAST_WALK]: knows(WITNESS, 'Ele passou por aqui naquela noite. Apoiou a mão na coluna que levantamos juntos e disse: “ficou boa”. Eu respondi que ainda faltava o acabamento. Queria ter respondido só “ficou”.'),
    [FactId.LAST_NAME]: knows(BELIEVES, 'A sineira! Então quem soltou o badalo foi ela, com aquele cuidado todo. Achei a marca de um banquinho embaixo da torre. Ela era baixinha!'),
    [FactId.THREE_AGREEMENTS]: knows(BELIEVES, 'Em obra é igual! Você escuta a pedra, pede licença ao terreno e fica até a argamassa secar. Quem pula uma das três constrói rachadura.'),
    [FactId.FOURTH_AGREEMENT]: knows(BELIEVES, 'Toda obra boa tem remendo! O segredo é não esconder. Remendo à vista quer dizer que alguém se importou o bastante para voltar.'),
  }),
  [NpcId.CORA]: Object.freeze({
    [FactId.DRY_YEAR]: knows(WITNESS, 'No Ano Seco seu avô apareceu na praia sem enxada. Nunca tinha visto as mãos dele vazias. Ele também não. Ficou olhando para elas como quem acha dinheiro no bolso.'),
    [FactId.THREE_SEATS]: knows(WITNESS, 'Quarenta anos de “próxima lua”. A gente ria tanto planejando… Se somar as noites de plano, acho que deu para ir e voltar umas três vezes.'),
    [FactId.THIRD_PLATE]: knows(BELIEVES, 'Ele batizou o barco de “Terceiro Prato” no ano em que aprendeu a ficar sentado. Eu achava que era gula. Era agradecimento.'),
    [FactId.LAST_WALK]: knows(WITNESS, 'Vimos o sol nascer. Ele comeu metade do meu pão, disse “que noite comprida e boa” e foi para casa pela estrada, sem pressa. Eu não vi ninguém cansado. Mas eu também não perguntei.'),
    [FactId.FAR_SHORE]: knows(BELIEVES, 'A mesma letra por cem anos… Sempre achei que era uma pessoa só, muito velha e muito teimosa. É uma família. Dá na mesma.'),
    [FactId.THREE_AGREEMENTS]: knows(BELIEVES, 'Pedir licença, sim. Muita gente quis me consolar de morar sozinha, e eu nem estava triste. Gosto de quem pergunta antes de ter pena.'),
    [FactId.FOURTH_AGREEMENT]: knows(BELIEVES, 'Seu avô me pediu desculpas pela viagem também. Eu disse que a maré não guarda rancor. Era mentira, a maré era eu, e guardei um pouquinho. Depois passou.'),
  }),
  [NpcId.PINGO]: Object.freeze({
    [FactId.THREE_SEATS]: knows(BELIEVES, 'Se eles não vão usar o terceiro banco, eu uso! Já testei. Meu pé quase chega no chão.'),
    [FactId.FAR_SHORE]: knows(BELIEVES, 'Lá também tem uma avó e uma criança! Aposto que ela também tem concha com nome. Aposto que a número um dela é meio quebrada.'),
    [FactId.THREE_AGREEMENTS]: knows(BELIEVES, 'Eu sei os três! Escutar a concha, pedir para o caranguejo e ficar até a vovó acordar da soneca. O do caranguejo é o mais importante.'),
  }),
  [NpcId.BREU]: Object.freeze({
    [FactId.DRY_YEAR]: knows(WITNESS, 'A água ficou bem baixinha naquele ano. Um dia ouvi passos. Era seu avô, seguindo o fio de água para trás. Ele sentou e perguntou: “posso só ficar?” Ninguém tinha me perguntado isso.'),
    [FactId.LAST_NAME]: knows(WITNESS, 'Vésper. É o nome da estrela que aparece no fim da tarde, me disseram. Eu nunca vi. Mas gosto que ela apareça quando o serviço acaba.'),
    [FactId.LAST_WALK]: knows(WITNESS, 'Na última vez ele não trouxe pedra nenhuma, já não tinha pedra. Sentou do mesmo jeito. Disse: “olha só, Breu, eu vim por nada”. Estava orgulhoso.'),
    [FactId.STORED_LIGHT]: knows(BELIEVES, 'Cristal guardado apaga igual. Só que ninguém vê. Eu deixo os meus acesos.'),
    [FactId.THREE_AGREEMENTS]: knows(BELIEVES, 'Ficar quando não há mais o que fazer… Seu avô fazia isso. Sentava aqui sem consertar nada. Foi a coisa que mais me consertou.'),
    [FactId.FOURTH_AGREEMENT]: knows(BELIEVES, 'Quem pisa num cogumelo sem querer pode voltar. Eu mostro onde pisar. O cogumelo também volta. Leva três dias.'),
  }),
});
