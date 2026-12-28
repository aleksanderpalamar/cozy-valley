import { ActivityId, FestivalId } from '../../festival/festivalIds.js';
import { QuestId } from '../../questIds.js';
import { NpcId } from '../../npcs.js';
import { linesOf } from './festiveLine.js';

const { before, during, after } = linesOf(FestivalId.LIGHTS);

export const LIGHT_LINES = Object.freeze({
  [NpcId.BENTO]: Object.freeze([
    before('Dia 5, a partir das três da tarde: Festa das Luzes! Tem caldo, tem lanterna e tem roda. Eu danço mal, mas danço muito.'),
    during('O Isidoro tocava esta moda e errava sempre no mesmo lugar. Hoje todo mundo erra junto, de propósito. É a melhor parte da música.'),
    during('Está vendo o Breu ali? Perguntei se podia ficar perto da lanterna dele. Ele disse que podia. Olhe só: eu perguntei!', { completed: [QuestId.BOX] }),
    after('Ainda estou com a roda nas pernas. Fui pesar farinha e pesei no compasso.'),
  ]),
  [NpcId.AMORA]: Object.freeze([
    before('Na festa do dia 5 o caldeirão fica aceso na cantina e a porta não fecha. Vento entra, gente entra. O caldo dá conta dos dois.'),
    during('Você está com frio? Então está no lugar certo. Não está com frio? Também.'),
    during('Tem ano em que eu danço. Tem ano em que eu seguro os casacos. Os dois são dançar, só que um é sentado.'),
    after('O caldeirão da festa já está areado. Fiquei com cheiro de pinhão no cabelo e não vou lavar hoje.'),
  ]),
  [NpcId.TICO]: Object.freeze([
    before('Dia 5 vai ter lanterna na praça INTEIRA! Aí eu posso ir até o fim da rua à noite. Não que antes eu não fosse. Ia. Correndo.'),
    during('Com tanta luz, a noite nem parece tão grande. Olha, eu nem estou segurando a lanterna com força.'),
    during('Você pendurou as cores na ordem! Eu descobri a regra da segunda fila sozinho. O Pingo descobriu antes. Mas eu descobri sozinho.', { joined: [ActivityId.LANTERNS] }),
    after('Guardei uma lanterna da festa na bolsa das cartas. Apagada. É para o caso de precisar.'),
  ]),
  [NpcId.CELINA]: Object.freeze([
    before('A festa do dia 5 é a mais nova das quatro. Nasceu num inverno em que faltou óleo e cada casa trouxe a luz que tinha para a praça.'),
    during('No inverno do Ano 31 havia luz para uma casa de cada vez. Então escolheram um lugar só. Está escrito: “couberam todos”.'),
    during('A professora Leopoldina ensinava padrão com lanterna: uma, duas, uma. Eu errei a terceira. Ela disse que eu não tinha errado, só começado outro padrão.'),
    after('Choveu cera no meu caderno durante a festa. Ficou um círculo perfeito em volta da palavra “noite”. Não vou limpar.'),
  ]),
  [NpcId.JASMIM]: Object.freeze([
    before('Estou pintando papel para as lanternas do dia 5. Âmbar, rosa, azul e verde. No escuro, cor faz companhia.'),
    during('Quer entrar na roda? Se não quiser, também é bom olhar daqui. Roda precisa de quem olhe, senão gira para ninguém.'),
    during('A tia Amora disse que eu danço igual à minha bisavó Celestina. Nunca vi a Celestina dançar. Agora vi um pouco.'),
    after('Dormi com a roda ainda rodando. Sonhei que as estrelas davam a mão.'),
  ]),
  [NpcId.NILO]: Object.freeze([
    before('Festa das Luzes, dia 5! Subo com o Breu, devagar, no passo dele. Conversamos sobre lâmpadas. Quer dizer, eu converso.'),
    during('Ao redor da fonte o chão é gasto em círculo! Sabe o que gasta pedra assim? Pé! Dançam aqui há muito mais tempo do que a ata conta.'),
    after('Voltei contando os passos da roda. Quatro para um lado, um tempo parado, quatro de novo. Vou procurar esse desenho nos pisos das ruínas!'),
  ]),
  [NpcId.CORA]: Object.freeze([
    before('No dia 5 eu acendo o farol cedo e subo com o Pingo. Da praça dá para ver o facho passar. É o meu jeito de estar nos dois lugares.'),
    during('A cada volta do farol, a praça clareia um tiquinho. Repare. Essa lanterna é minha.'),
    during('Já dancei esta roda com seu avô de um lado e a Amora do outro. Os dois me puxavam para tempos diferentes. Eu seguia o do mar.'),
    after('Subi, dancei, desci e o farol continuou aceso. Fiquei contente com ele. E comigo.'),
  ]),
  [NpcId.PINGO]: Object.freeze([
    before('No dia 5 eu posso ficar acordado até TARDE! Até oito e meia! A vovó Cora assinou um papel. Eu que escrevi o papel.'),
    during('A roda é fácil! Se errar, a pessoa do lado puxa. Eu errei seis vezes e ninguém contou. Eu contei.'),
    after('Dormi no caminho de volta. Acordei em casa. A vovó disse que foi a maré que me trouxe.'),
  ]),
  [NpcId.BREU]: Object.freeze([
    before('Dia 5 eu subo. Uma vez por ano. A noite chega cedo no inverno, então dá para ficar um pouco na vila.'),
    during('Trouxe doze lâmpadas da gruta. Lá embaixo, uma basta. Aqui, juntas, elas parecem conversar. Eu fico ouvindo.'),
    during('Não danço. Seguro a luz para quem dança. Se você quiser ficar em silêncio aqui também, cabe.'),
    after('Voltei para a gruta com uma lanterna de papel. Não ilumina quase nada. É a minha preferida.'),
  ]),
});
