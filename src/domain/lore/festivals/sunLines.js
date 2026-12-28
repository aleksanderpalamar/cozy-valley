import { ActivityId, FestivalId } from '../../festival/festivalIds.js';
import { QuestId } from '../../questIds.js';
import { NpcId } from '../../npcs.js';
import { linesOf } from './festiveLine.js';

const { before, during, after } = linesOf(FestivalId.SUN_ARRIVAL);

export const SUN_LINES = Object.freeze({
  [NpcId.BENTO]: Object.freeze([
    before('Dia 5 a vila inteira desce para a praia! Eu fecho a barraca mais cedo e digo que é estratégia comercial. Mentira. É por causa da melancia.'),
    during('Eu vim só pela sombra. E pela melancia. E pelo pôr do sol. Está bem: eu vim por tudo.'),
    after('Achei areia na gaveta do troco. Dei um pouco junto com as moedas, sem querer. O freguês riu e devolveu a areia.'),
  ]),
  [NpcId.AMORA]: Object.freeze([
    before('Vou levar tapioca e melancia para a praia no dia 5. Comida gelada, conversa quente. E um guarda-sol, que eu não sou lagarto.'),
    during('Minha mãe dizia que no primeiro calor a gente come com a mão, para lembrar que tem mão. Pegue uma fatia, vá.'),
    during('A Cora e eu brigávamos por causa de sal nesta mesma areia. Ela ganhava, porque o mar ajudava.', { completed: [QuestId.TABLE] }),
    after('Lavei o tabuleiro da tapioca três vezes e ainda sai areia. Tempero de festa.'),
  ]),
  [NpcId.TICO]: Object.freeze([
    before('Dia 5 é a Festa da Chegada do Sol! Eu perguntei de onde ele chega. A Celina disse que ele não chega, a gente é que vira. Vou assim mesmo.'),
    during('Mapa da festa: melancia ao norte, mosaico no meio, Pingo por toda parte.'),
    after('Desenhei a praia de memória. Ficou cheia de gente. Não coube o mar.'),
  ]),
  [NpcId.CELINA]: Object.freeze([
    before('Na praia, dia 5, eu chego no fim da tarde, depois de fechar a biblioteca. Levo um chapéu, um livro e nenhuma intenção de ler.'),
    during('Abri o livro na página dez faz meia hora. Ainda não virei a página. A culpa é desta vista.'),
    after('Caiu areia de dentro do meu livro. Vou deixar. Marca o lugar melhor do que fita.'),
  ]),
  [NpcId.JASMIM]: Object.freeze([
    before('Vou à festa da praia no dia 5, depois do ateliê. Quero ver que cor o sol escolhe. Ele nunca me avisa antes.'),
    during('Olhe a beirada da nuvem: não é laranja, é laranja com saudade de rosa. Não sei pintar isso. Por isso eu volto.'),
    after('Tentei pintar o fim da tarde da festa. Saiu outra tarde. Também é bonita, coitada.'),
  ]),
  [NpcId.NILO]: Object.freeze([
    before('Dia 5, praia! Vou ver o mosaico de areia. Uma obra que a maré leva na mesma noite! Para quem restaura pedra, é quase um desaforo. Adoro!'),
    during('Estudei o mosaico. Um lado repete o outro! Em Alto-Lume há um piso assim. É como se alguém tivesse dobrado o desenho no meio.'),
    after('A maré levou o mosaico. Fiquei esperando ficar triste. Não fiquei! Preciso contar isso às pedras.'),
  ]),
  [NpcId.CORA]: Object.freeze([
    before('Dia 5 é a Chegada do Sol. A festa é na minha areia, então as regras são duas: concha volta para o chão, e ninguém entra na água.'),
    during('As conchas do mosaico são emprestadas. No fim, voltam todas. Tem bicho que mora de aluguel numa delas e ainda não sabe qual.'),
    during('Meu pai, o Tomé, encostava o barco e dizia: “hoje ninguém atravessa, hoje todo mundo já chegou”. Era assim que a festa abria.'),
    after('Praia varrida, concha no lugar. O mar passou a noite conferindo.'),
  ]),
  [NpcId.PINGO]: Object.freeze([
    before('Dia 5 tem festa NA MINHA PRAIA! Eu já separei as conchas do mosaico. Separei por cor! E por cheiro, mas isso ninguém pediu.'),
    during('Cada concha tem que voltar, viu? A vovó Cora contou. Eu contei também. Deu diferente. Ela disse que o número dela é o certo.'),
    during('Você fez o mosaico! De cima da pedra dá para ver ele INTEIRO! Eu subi. Só um pouquinho. Na pedra baixa.', { joined: [ActivityId.MOSAIC] }),
    after('Um caranguejo achou casa nova! Estava tudo devolvido! Ele entrou de ré, muito educado.'),
  ]),
  [NpcId.BREU]: Object.freeze([
    before('Festa do sol… Eu e o sol combinamos de não nos encontrar muito. Mas ele tem direito à festa dele.'),
    during('Hoje, com todos na praia, a gruta ouviu o mar. De longe. As gotas pararam para escutar.'),
    after('A Cora mandou areia num vidro. Brilha perto da lâmpada, parece sol moído. Coloquei na prateleira.'),
  ]),
});
