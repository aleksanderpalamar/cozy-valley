import { ActivityId, FestivalId } from '../../festival/festivalIds.js';
import { CaseId } from '../../inquiry/inquiryIds.js';
import { NpcId } from '../../npcs.js';
import { linesOf } from './festiveLine.js';

const { before, during, after } = linesOf(FestivalId.HARVEST);

export const HARVEST_LINES = Object.freeze({
  [NpcId.BENTO]: Object.freeze([
    before('Festa da Colheita, dia 5, na praça! Vai ter mesa comprida. Traga o que quiser, inclusive nada. Nada também come.'),
    during('Mutirão é assim: um chama, vem todo mundo, e no fim o dono da roça dá a janta. Meu avô chamava até quando não tinha roça.'),
    during('A vó Eulália montava estas cestas de cabeça: metade disto, o dobro daquilo. Eu uso os dedos. Os meus e os dos vizinhos.'),
    during('A Cora e eu sentamos na mesma ponta da mesa. Os nossos mais velhos iam achar graça. Ou já sabiam.', { finished: [CaseId.BANKS] }),
    after('Sobrou uma abóbora da festa. Deram para mim, porque eu contei a história do galo. Duas vezes. Acho que era para eu parar.'),
  ]),
  [NpcId.AMORA]: Object.freeze([
    before('Dia 5 a cantina sai para a rua. Cozinho na praça e cada um põe o que tem. O caldo nunca perguntou quem trouxe mais.'),
    during('Minha avó Quitéria tinha uma regra para a mesa da colheita: primeiro serve quem não trouxe nada. Quem trouxe já sabe o gosto.'),
    during('Seu avô chegava com a terra ainda nas unhas e um nabo torto. Todo ano. Eu guardava o torto para mim.'),
    after('A mesa da colheita voltou para dentro, mas sobrou sopa para três dias. Isso não é sobra. É visita comprida.'),
  ]),
  [NpcId.TICO]: Object.freeze([
    before('No dia 5 eu levo as cestas da festa para quem mora longe: farol, ruínas e quem mais precisar. É a melhor entrega do ano!'),
    during('A do farol, a das ruínas e a da praça! Se eu trocar, o Nilo ganha peixe e a Cora ganha tijolo. Brincadeira. Foi uma vez só.'),
    during('Você ajudou nas cestas? Estão certinhas! Conferi todas. Com a boca não, com os olhos. Quase todas com os olhos.', { joined: [ActivityId.BASKETS] }),
    after('Entreguei todas as cestas! O Nilo me deu uma pedra de agradecimento. Pesada, a gratidão dele.'),
  ]),
  [NpcId.CELINA]: Object.freeze([
    before('Dia 5 é a Festa da Colheita. Fecho a biblioteca à tarde e deixo um bilhete na porta: “fomos ler a terra”. O Nilo achou poético. Era literal.'),
    during('Ano após ano, a lista da mesa comprida diz o que cada casa trouxe. Há uma linha que se repete: “veio, e bastou”.'),
    after('Anotei a festa. Escrevi quantos pratos, quantas casas e que ventou. Só não soube em que coluna anotar as risadas.'),
  ]),
  [NpcId.JASMIM]: Object.freeze([
    before('Estou juntando folha seca para a festa do dia 5. Só as que já caíram. As outras ainda estão decidindo.'),
    during('Outono é uma cor que se come. Olhe aquela abóbora perto da couve. Se eu pintasse assim, iam dizer que exagerei.'),
    after('Fiz uma coroa com as folhas da festa. Elas vão ficar marrons. Tudo bem. Marrom é laranja descansando.'),
  ]),
  [NpcId.NILO]: Object.freeze([
    before('Dia 5, colheita! Eu não planto nada. Levo a minha fome, que é muito bem cultivada!'),
    during('Em Alto-Lume há uma mesa de pedra com doze lugares gastos e um novo. Um novo! Estavam sempre esperando mais alguém. Que gente!'),
    after('Comi tanto na festa que tirei um cochilo no degrau que ia consertar. Não consertei nada, e foi um ótimo dia de trabalho!'),
  ]),
  [NpcId.CORA]: Object.freeze([
    before('Vou à vila no dia 5. Levo peixe seco. A Amora vai dizer que está salgado. Está. É para isso que serve o sal.'),
    during('No tempo da minha avó Damiana, a colheita do outro lado vinha de barco. A primeira cesta era sempre de quem remou. Depois é que se contava.'),
    after('A cesta do farol durou quatro noites. O Pingo diz que durou duas. Agora sei quem come de madrugada.'),
  ]),
  [NpcId.PINGO]: Object.freeze([
    before('Dia 5 tem festa de COMIDA na praça! Eu treinei a semana inteira. Treinei comendo.'),
    during('Pulei no monte de folhas e saí do outro lado! O Tico marcou o tempo. Depois pulou também. Para conferir.'),
    after('Trouxe uma folha da festa para cada concha minha. Agora elas têm cobertor.'),
  ]),
  [NpcId.BREU]: Object.freeze([
    before('No dia 5 chega cesta aqui também. O Tico deixa na boca da gruta e assobia. O eco agradece antes de mim.'),
    during('A cesta chegou. Tinha couve, nabo e um bilhete: “coma quente”. Reconheci a letra. E o tom.'),
    after('Guardei uma abóbora da festa perto da lâmpada. Fica parecendo outra lâmpada. Uma mais calma.'),
  ]),
});
