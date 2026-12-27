import { CaseId } from '../../inquiry/inquiryIds.js';
import { NpcId } from '../../npcs.js';

const said = (text, when) => Object.freeze({ text, when: Object.freeze(when) });
const ended = (caseId, endingId) => ({ ended: { [caseId]: endingId } });
const { WIND, RIVER, STONES, DEPTHS } = CaseId;

export const INQUIRY_LINES = Object.freeze({
  [NpcId.BENTO]: Object.freeze([
    said('O fiscal passou hoje. Achou uma meia e quis saber de quem era. Fez três perguntas para cada freguês. Vendi em dobro!', ended(WIND, 'together')),
    said('O amendoim do caixote some toda tarde. Eu não olho quem leva. Olhar estraga.', ended(WIND, 'wonder')),
    said('Li o quadro de novo, {nome}. “Pegou” é uma palavra curta para uma história comprida, não acha?', ended(WIND, 'board')),
    said('Treze pessoas largaram ouro no chão, e o meu avô estava certo. Pus uma jarra de água aqui na barraca. De graça! Não espalhe.', { finished: [DEPTHS] }),
  ]),
  [NpcId.AMORA]: Object.freeze([
    said('Agora, quando eu digo a frase da minha avó na porta, eu olho para o batente. A vida toda falando com uma parede que respondia.', { finished: [STONES] }),
    said('Fui ao poço hoje e disse obrigada para baixo. O Tico achou que eu tinha derrubado o balde.', { finished: [DEPTHS] }),
  ]),
  [NpcId.TICO]: Object.freeze([
    said('A plaquinha da ponte diz “de noite, pergunte a quem estiver com você”. Eu estava sozinho! Perguntei para a bolsa.', ended(RIVER, 'share')),
    said('A Celina me deu uma ficha: “noite sem vento: sem explicação”. Com o meu nome! Eu sou fonte oficial!', { finished: [RIVER] }),
  ]),
  [NpcId.CELINA]: Object.freeze([
    said('Alguém pediu emprestado o livro dos sinais. Saiu com “faltam muitos” na primeira página, e ninguém reclamou. Estou reconsiderando várias coisas.', ended(STONES, 'publish')),
    said('Mantenho a ficha: “Existe mais, e está em boas mãos.” Às vezes eu a releio. É a minha favorita, para constar.', ended(STONES, 'family')),
    said('Tentei escrever “espera” com um galho aberto. Saiu torto. Quem usa uma língua erra nela. Vou me acostumar.', ended(STONES, 'answer')),
    said('Arquivei a história da galeria com duas etiquetas: “Água” e “Discordar”. Nunca tinha usado a segunda.', ended(DEPTHS, 'tell')),
  ]),
  [NpcId.JASMIM]: Object.freeze([
    said('Pintei a ponte de novo. Desta vez pus as taquaras. E deixei um pedaço sem tinta, para a noite do Tico.', { finished: [RIVER] }),
  ]),
  [NpcId.NILO]: Object.freeze([
    said('Três gomos, caminho! Eu passei sete anos chamando de “três pãezinhos”. Não conte para a Celina. Ela já sabe, mas não conte.', { finished: [STONES] }),
    said('Continuo sem prova da luz no céu. Mas repare: a lenda também manda parar. Há mais de um jeito de guardar um aviso!', { finished: [DEPTHS] }),
  ]),
  [NpcId.CORA]: Object.freeze([
    said('Passei na ponte ontem. O nó está bom. O meu lado, digo. O seu também serve.', ended(RIVER, 'renew')),
    said('A corda velha ainda está lá. Todo dia eu digo que é hoje que ela cai. Todo dia ela me desmente.', ended(RIVER, 'keep')),
  ]),
  [NpcId.PINGO]: Object.freeze([
    said('Eu sou FISCAL! Tenho crachá! Achei uma pena, e a pena era de uma galinha, e a galinha não quis de volta.', ended(WIND, 'together')),
    said('O amendoim do caixote? Não sei quem come. Pode ser o Saci. Ele gosta com casca. Eu acho. Alguém me disse.', ended(WIND, 'wonder')),
    said('Agora está escrito “guardou”. Eu li sozinho! Demorei, mas li.', { ...ended(WIND, 'board'), reconciled: [WIND] }),
  ]),
  [NpcId.BREU]: Object.freeze([
    said('Fui ver a pedra de sentar. De dia. Com óculos. Espera, luz. Fiquei um pouco nas duas.', { finished: [STONES] }),
    said('Tirei o pó das picaretas. Treze. A menor cabe na minha mão. Coloquei de volta no lugar dela.', ended(DEPTHS, 'rest')),
    said('Vieram umas crianças ver a plaquinha. Leram em voz alta. O eco leu junto.', ended(DEPTHS, 'tell')),
    said('O cristal que quebrou não volta. Mas do lado tem outro, começando. Desse tamanhinho. Daqui a mil anos vai estar bonito.', ended(DEPTHS, 'hurry')),
  ]),
});
