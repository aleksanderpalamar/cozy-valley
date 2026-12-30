import { CaseId } from '../../inquiry/inquiryIds.js';
import { NpcId } from '../../npcs.js';

const said = (text, when) => Object.freeze({ text, when: Object.freeze(when) });
const ended = (caseId, endingId) => ({ ended: { [caseId]: endingId } });
const { WIND, RIVER, STONES, DEPTHS, CHAIR, BANKS, STEPS, PATH, STANDING, FERRY } = CaseId;

export const INQUIRY_LINES = Object.freeze({
  [NpcId.BENTO]: Object.freeze([
    said('Então não teve onda? Nem umazinha? Vou contar do jeito certo, prometo. Só vou deixar um pouco de espuma.', { finished: [FERRY] }),
    said('O fiscal passou hoje. Achou uma meia e quis saber de quem era. Fez três perguntas para cada freguês. Vendi em dobro!', ended(WIND, 'together')),
    said('O amendoim do caixote some toda tarde. Eu não olho quem leva. Se eu olhar, perde a graça.', ended(WIND, 'wonder')),
    said('Li o quadro de novo, {nome}. “Pegou” é uma palavra curta para uma história comprida, não acha?', ended(WIND, 'board')),
    said('Treze pessoas largaram ouro no chão, e o meu avô estava certo. Coloquei uma jarra de água aqui na barraca. De graça! Não espalhe.', { finished: [DEPTHS] }),
    said('Banco, caixote, balde virado. Coloquei uma cadeira também, com o preço embaixo, por costume. Hoje cedo eu tirei o preço.', ended(CHAIR, 'invite')),
    said('A Cora passou aqui e deixou uma garrafa de sopa. “Para a próxima travessia”, disse. Eu nem tenho barco!', ended(BANKS, 'together')),
    said('Contei a história do meu bisavô hoje, e desta vez ela terminou no banco. O freguês ficou até o fim. Levou duas abóboras.', ended(BANKS, 'bench')),
  ]),
  [NpcId.AMORA]: Object.freeze([
    said('Agora, quando eu digo a frase da minha avó na porta, eu olho para o batente. A vida toda repetindo a frase, e ela estava escrita ali.', { finished: [STONES] }),
    said('Fui ao poço hoje e disse obrigada para baixo. O Tico achou que eu tinha derrubado o balde.', { finished: [DEPTHS] }),
    said('Tem uma cadeira na minha porta. Se eu não estiver, sente. Se eu estiver, sente também.', ended(CHAIR, 'sit')),
  ]),
  [NpcId.TICO]: Object.freeze([
    said('A plaquinha da ponte diz “de noite, pergunte a quem estiver com você”. Eu estava sozinho! Perguntei para a bolsa.', ended(RIVER, 'share')),
    said('A Celina me deu uma ficha: “noite sem vento: sem explicação”. Com o meu nome! Eu sou fonte oficial!', { finished: [RIVER] }),
    said('Pergunta oficial: quantas cadeiras uma pessoa pode usar numa ronda só? Ontem eu usei nove.', ended(CHAIR, 'invite')),
    said('Hoje eu fiz a ronda sem sentar. A placa é bem grande, né? Dá para ler de longe.', ended(CHAIR, 'claim')),
  ]),
  [NpcId.CELINA]: Object.freeze([
    said('A ficha da pedra em pé é a única com mais perguntas do que respostas. Coloquei-a na frente de todas.', ended(STANDING, 'leave')),
    said('O Nilo gravou a linha nova na placa. Errou uma letra e quis recomeçar. Pedi que deixasse. Também é de alguém que cuidou.', ended(STANDING, 'add')),
    said('Hoje uma criança me perguntou quem colocou a pedra lá. Eu disse: não sabemos. Ela disse: que legal! Nenhum nome bonito teria feito melhor.', ended(STANDING, 'name')),
    said('Alguém pediu emprestado o livro dos sinais. Saiu com “faltam muitos” na primeira página, e ninguém reclamou. Estou reconsiderando várias coisas.', ended(STONES, 'publish')),
    said('Mantenho a ficha: “Existe mais, e está em boas mãos.” Às vezes eu a releio. É a minha favorita, para constar.', ended(STONES, 'family')),
    said('Tentei escrever “espera” com um galho aberto. Saiu torto. Quem usa uma língua erra nela. Vou me acostumar.', ended(STONES, 'answer')),
    said('Arquivei a história da galeria com duas etiquetas: “Água” e “Discordar”. Nunca tinha usado a segunda.', ended(DEPTHS, 'tell')),
    said('Fiz uma ficha nova: “Costume sem autor”. A primeira entrada é uma cadeira. Já tenho outras três suspeitas.', { finished: [CHAIR] }),
  ]),
  [NpcId.JASMIM]: Object.freeze([
    said('Me contaram do barco que virou casa. Fiquei pensando em que cor se pinta uma sombra com peixe dentro. Ainda estou pensando.', { finished: [FERRY] }),
    said('Pintei a ponte de novo. Desta vez pintei as taquaras também. E deixei um pedaço em branco, para a voz que só o Tico ouviu.', { finished: [RIVER] }),
  ]),
  [NpcId.NILO]: Object.freeze([
    said('Limpei mais um palmo hoje. Com a escova. A do Bento custou caro e veio sem cerda. É de treino, ele disse.', ended(PATH, 'brush')),
    said('Andei descalço na calçada inteira! Sabe o que eu descobri? Que ela é fria. Sete anos de estudo, e isso não estava em nenhum caderno.', ended(PATH, 'walk')),
    said('O xaxim que tombou está firme. Visito toda semana. Levo água e notícia. Ele parece preferir a água.', ended(PATH, 'dig')),
    said('Três gomos, caminho! Eu passei sete anos chamando de “três pãezinhos”. Não conte para a Celina. Ela já sabe, mas não conte.', { finished: [STONES] }),
    said('Continuo sem prova da luz no céu. Mas repare: a lenda também manda parar. Há mais de um jeito de guardar um aviso!', { finished: [DEPTHS] }),
  ]),
  [NpcId.CORA]: Object.freeze([
    said('Passei na ponte ontem. O nó está firme. O meu lado, quero dizer. O seu até que ficou bom também.', ended(RIVER, 'renew')),
    said('A corda velha ainda está lá. Todo dia eu digo que é hoje que ela cai. Todo dia ela me desmente.', ended(RIVER, 'keep')),
    said('Meu lado do rio, seu lado do rio. Agora, quando marco encontro, eu digo o nome da árvore.', { finished: [BANKS] }),
    said('Contei a história do barco ontem, na areia. Vieram onze pessoas e um cachorro. O cachorro ficou até o fim.', ended(FERRY, 'tell')),
    said('A folha voltou para o diário. Agora ele fecha direito. Nunca tinha reparado que não fechava.', ended(FERRY, 'page')),
    said('O pote está de volta no fundo, com o dono dentro. Na praça ficou a marca dele. Gosto mais assim.', { ...ended(FERRY, 'jar'), reconciled: [FERRY] }),
    said('Riram da minha avó na praça, ouvi dizer. Ela riria também. Depois ia querer saber quem começou.', ended(BANKS, 'blame')),
  ]),
  [NpcId.PINGO]: Object.freeze([
    said('Eu sou FISCAL! Tenho crachá! Achei uma pena, e a pena era de uma galinha, e a galinha não quis de volta.', ended(WIND, 'together')),
    said('O amendoim do caixote? Não sei quem come. Pode ser o Saci. Ele gosta com casca. Eu acho. Alguém me disse.', ended(WIND, 'wonder')),
    said('Agora está escrito “guardou”. Eu li sozinho! Demorei, mas li.', { ...ended(WIND, 'board'), reconciled: [WIND] }),
  ]),
  [NpcId.BREU]: Object.freeze([
    said('Dobrei uns galhinhos do seu lado da trilha também. Você é de outra altura.', ended(STEPS, 'join')),
    said('Você passou por fora do meu rastro ontem. Eu notei. Fazia tempo que ninguém tomava cuidado com o meu pé.', ended(STEPS, 'keep')),
    said('Tiraram foto da placa, me disseram. Foto não. Desenho. O Tico me desenhou de costas. Ficou parecido.', ended(STEPS, 'announce')),
    said('Fui ver a pedra de sentar. De dia. Com óculos. Sentei, esperei e olhei a luz. Igual está escrito nela.', { finished: [STONES] }),
    said('Tirei o pó das picaretas. Treze. A menor cabe na minha mão. Coloquei de volta no lugar dela.', ended(DEPTHS, 'rest')),
    said('Vieram umas crianças ver a plaquinha. Leram em voz alta. O eco leu junto.', ended(DEPTHS, 'tell')),
    said('O cristal que quebrou não volta. Mas do lado tem outro, começando. Desse tamanhinho. Daqui a mil anos vai estar bonito.', ended(DEPTHS, 'hurry')),
  ]),
});
