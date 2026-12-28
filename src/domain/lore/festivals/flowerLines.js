import { ActivityId, FestivalId } from '../../festival/festivalIds.js';
import { NpcId } from '../../npcs.js';
import { linesOf } from './festiveLine.js';

const { before, during, after } = linesOf(FestivalId.FIRST_FLOWERS);

export const FLOWER_LINES = Object.freeze({
  [NpcId.BENTO]: Object.freeze([
    before('Dia 6 tem Festa das Primeiras Flores na praça! Eu cuido das bandeirolas. Cuidar é modo de dizer. Eu seguro a escada.'),
    during('Meu avô Firmino jurava que uma flor desta praça já deu bom-dia para ele. A vó Eulália dizia: “deu mesmo, porque ele deu primeiro”.'),
    during('Hoje semente não tem preço. Eu olho para a mesa da troca e a minha mão procura a etiqueta. Hábito, viu? Já passa.'),
    after('Ainda tem pétala dentro da balança. Pesei. Não deu nada. Mas ficou bonito o prato.'),
  ]),
  [NpcId.AMORA]: Object.freeze([
    before('No dia 6 a praça floresce de uma vez. Venha com as mãos vazias, se quiser. Mão vazia é a que mais ajuda.'),
    during('A Otília começou isto com três vasos e uma teimosia. No primeiro ano veio um cachorro e a minha mãe. No segundo, veio todo mundo.'),
    during('Está vendo o canteiro do meio? Cada um põe uma muda e ninguém lembra qual é a sua. É assim que ele fica de todos.'),
    after('Os arranjos da festa foram para as mesas da cantina. O seu ficou perto da janela. Ele gosta de ver quem passa.', { joined: [ActivityId.BOUQUET] }),
  ]),
  [NpcId.TICO]: Object.freeze([
    before('Entreguei convite para a vila inteira! Até para a pedra das ruínas. O Nilo pediu. É a Festa das Primeiras Flores, dia 6!'),
    during('Botei uma semente no canteiro e NÃO sei qual é. É de propósito! Assim eu tenho que visitar todas.'),
    during('Está vendo o caroço de manga? Trouxe para trocar. Ninguém quis. Eu também não queria trocar, então deu certo.'),
    after('Achei uma pétala no meio das cartas. Carimbei. Não sei para quem vai, mas alguém vai gostar.'),
  ]),
  [NpcId.CELINA]: Object.freeze([
    before('A festa do dia 6 tem registro desde que a Otília cuidava do jardim. A ata do primeiro ano diz: “compareceram poucos, todos contentes”.'),
    during('Muita semente daqui passou de mão em mão, e nunca por um livro. Trocar é também um jeito de guardar: se a sua falhar, a vizinha tem.'),
    during('Pergunte à Jasmim por que as flores altas vão atrás. Existe um capítulo sobre isso, mas ela explica com as mãos, e é melhor.'),
    after('Pus a minha flor da festa para secar dentro de um dicionário. Na letra S. Não vou explicar.'),
  ]),
  [NpcId.JASMIM]: Object.freeze([
    before('Dia 6, das dez às seis! Eu levo os vasos e a mesa. Você leva o olho. Arranjo não tem certo, tem o que a gente enxerga.'),
    during('Quando eu era pequena, a Otília punha uma flor na minha mão e perguntava: “quem é a vizinha dela?”. Foi assim que eu aprendi cor.'),
    during('Pode misturar tudo! Flor não briga. Quem briga é a gente, e hoje nem isso.'),
    during('O seu ficou com cara de janela aberta. Passei por ele três vezes, fingindo que ia buscar água.', { joined: [ActivityId.BOUQUET] }),
    after('A praça já varreu as pétalas, mas o canteiro ficou com as mudas. Eu rego. Pode deixar.'),
  ]),
  [NpcId.NILO]: Object.freeze([
    before('Vou à festa das flores, sim! Já escolhi a minha: uma que nasceu no meio de uma escada de Alto-Lume. Sem terra nenhuma! Que audácia!'),
    during('A minha flor de pedra ganhou um vaso só dela. A Jasmim perguntou onde eu achei. Falei: no sétimo degrau, sem pedir licença a ninguém.'),
    after('Voltei para as ruínas com pólen no chapéu. As abelhas me seguiram até o arco. Que cortejo!'),
  ]),
  [NpcId.CORA]: Object.freeze([
    before('Na vila vai ter flor na praça, dia 6. Eu fico com o farol, alguém precisa. O Pingo vai por nós dois.'),
    during('Mandei lavanda-do-mar pelo Pingo. Se chegou amassada, foi porque ele correu. Se chegou inteira, desconfie.'),
    after('O Pingo voltou da festa com um vaso maior que ele. Está na janela do farol. Navio nenhum reclamou.'),
  ]),
  [NpcId.PINGO]: Object.freeze([
    before('Vai ter FESTA DAS FLORES! Eu vou levar a lavanda da vovó Cora. Andando. Ela mandou ir andando.'),
    during('Cheguei andando! Quase! A lavanda é da vovó, mas quem cheirou primeiro fui eu.'),
    during('O Tico disse que a semente dele é segredo. Eu sei qual é. Não conto. Tá, é girassol.'),
    after('Plantei uma sementinha na areia para ver se nasce praia florida. Ainda não. Vou ver de novo depois do lanche.'),
  ]),
  [NpcId.BREU]: Object.freeze([
    before('Vai ter flores na vila… Aqui embaixo não chega cor. Se sobrar uma, pode me contar como era.'),
    during('De dia, a luz lá fora é muita para mim. O Nilo prometeu descer com uma pétala. Eu guardo perto da lâmpada.'),
    after('O Nilo trouxe a pétala. Amarela. Fiquei olhando até entender. Bom presente.'),
  ]),
});
