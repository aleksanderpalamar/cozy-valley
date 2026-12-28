import { QuestId } from '../questIds.js';

const lines = (texts) => Object.freeze(texts);

export const BOND_LINES = Object.freeze({
  [QuestId.LOOSE_PAGES]: lines({
    offer:
      'Uma folha do seu avô presa na CERCA? E ela diz que tem mais, espalhadas pelo vale?! Isso é um mapa! Um mapa de histórias! Você acha três? Não precisa ser todas. A graça é procurar.',
    accepted:
      'Eu começaria perguntando. Ou lendo. Ou andando com o olho aberto, que é o meu jeito. Cada pessoa conta diferente, hein? Não vai corrigir ninguém!',
    waiting: 'Achou mais uma? Se não achou, me conta o que ouviu procurando. Isso também vale.',
    ready: 'Três folhas! Posso ver? Eu limpo a mão na calça. Pronto. Limpei.',
    deliver: 'Mostrar as folhas do caderno',
    delivered:
      'Ele escrevia o que NÃO entendia! Eu só anoto o que já sei, por isso o meu mapa é tão pequeno… Guarda elas, {nome}, são suas. Vou marcar no meu mapa: “aqui, perguntar”.',
  }),
  [QuestId.TABLE]: lines({
    offer:
      '{Querida|Querido|Meu bem}, você passa pela praia de vez em quando, não passa? Leve um recado à Cora por mim: tem almoço ao meio-dia, com cadeira. Para ela. Quando ela quiser.',
    accepted: 'Não diga que eu fiquei nervosa. Diga só que a cadeira é confortável.',
    waiting: 'Falou com a Cora? Sem pressa. Já esperei quarenta anos, espero mais uma maré.',
    ready: 'Você está com cheiro de sal. Então foi lá? E ela… o que ela disse?',
    deliver: 'Contar que a Cora vem',
    delivered:
      'Uma concha era um convite, {nome}?! Eu tenho uma gaveta cheia delas! Quantos almoços, minha nossa… Bom. Ao meio-dia são três pratos. E um banquinho alto para o menino.',
  }),
  [QuestId.VERSIONS]: lines({
    offer:
      'Faz um favor para um construtor covarde? Leva um destes pratos para a Celina, na biblioteca. Se ela rir de mim, me conta com jeitinho.',
    accepted: 'Embrulhei no jornal. Cuidado: ele aguentou mais de cem anos, mas nunca andou na sua mochila.',
    waiting: 'Já entregou o prato? Não? Ótimo. Quer dizer, que pena. Quer dizer, sem pressa.',
    ready: 'Você está com cara de quem viu a Celina levantar da cadeira. O que ela disse do meu prato?',
    deliver: 'Contar sobre o jantar',
    delivered:
      'Um jantar… Todas as luzes acesas, a cidade inteira numa mesa só, e depois lavaram a louça. Eles não perderam a luz. Eles gastaram, {nome}. Preciso me sentar. De novo.',
  }),
  [QuestId.BOX]: lines({
    offer:
      'Sobrou uma caixinha daquelas. Vazia. Você vai à gruta às vezes… leva para o Breu? Diz que eu devia ter perguntado antes. E conta das três noites. Ele merece saber das três noites.',
    accepted: 'Se ele não quiser falar nada, tudo bem. Com o Breu, silêncio às vezes é resposta. Aprendi isso tarde.',
    waiting: 'E a caixinha? Não é cobrança! Eu, por incrível que pareça, não estou cobrando nada.',
    ready: 'Você voltou da gruta! Ele… jogou a caixinha longe? Pode falar. Eu sou forte. Mais ou menos.',
    deliver: 'Contar o que o Breu disse',
    delivered:
      'Eu posso voltar, {nome}? E ele vai me mostrar onde pisar? Ora! Aquelas moedas separadas, já sei para que servem: vou comprar pão para comer com ele. Desta vez, sem caixinha nenhuma.',
  }),
  [QuestId.REPLY]: lines({
    offer:
      'O sino tocou, eles piscaram a luz, e ninguém respondeu a CARTA! Isso é falta de educação! Eu lavei a garrafa. Você escreve? A minha letra só eu entendo.',
    accepted: 'Deixei papel e lápis junto da garrafa, na praia. O lápis está um pouquinho mordido. Não fui eu.',
    waiting: 'Já escreveu? Pode ser curtinho! Pode ser uma palavra! Mas tem que ser de verdade.',
    ready: 'A garrafa SUMIU! Foi o mar ou foi você? Foram os dois? O que você escreveu?',
    deliver: 'Contar o que escreveu',
    delivered:
      'Que bonito, {nome}! E olha! OLHA! Já tem outra garrafa na areia, com a mesma letra pequenininha! A vovó Cora disse que não dá tempo. Eu disse que o mar conhece um atalho.',
  }),
  [QuestId.LAST_LANTERN]: lines({
    offer:
      'Vésper era da sua família… Então a parede está esperando você, e não a mim. Quando quiser, vá até lá. O nome dela é o último. Não precisa ser hoje.',
    accepted: 'Tem um prego no chão, perto da parede. Foi do seu avô. Para riscar, se você quiser. Ou não. Também é bom só ficar.',
    waiting: 'O nome não vai embora. Eu fico de olho.',
    ready: 'Eu ouvi você lá. Não o que fez. Só que ficou um tempo.',
    deliver: 'Contar o que fez',
    delivered:
      'Ela esperou todo mundo passar. Seu avô esperou você. E você, {nome}… veio no seu tempo. Acho que é assim que se guarda a luz: passando adiante.',
  }),
  [QuestId.LIGHTHOUSE]: lines({
    offer:
      'Segredo sério, {nome}. Eu queria ver o farol aceso DE VERDADE! A vovó Cora disse que não sobe mais, mas que quem quiser consertar pode entrar. A escada quebrou, as rodas perderam os dentes e a lente tem um risco. Você conserta? Eu ajudo mandando!',
    accepted: 'OBA! A porta fica encostada, é só entrar. A lista está no caderno da vovó, na mesinha. Começa pela escada: tábua, prego e corda. Eu seguro daqui, com o pensamento.',
    waiting: 'Ferro, cobre e quartzo moram na gruta. A sardinha do óleo mora aqui na frente, e ela já vem brilhando! A vovó mandou dizer para não correr, que farol não sai do lugar.',
    ready: 'EU VI! EU VI! A luz passou na areia, passou no mar e passou NA MINHA CARA! Foi você, {nome}?',
    deliver: 'Contar do farol',
    delivered:
      'A vovó viu também. Ficou quieta um tempão e depois me deixou dormir tarde! Toma, são as moedas do óleo que ela nunca comprou. Foi ela que mandou dar. E tem uma regra nova: noite em que ninguém quiser subir, o farol descansa. Farol também tem folga!',
  }),
});
