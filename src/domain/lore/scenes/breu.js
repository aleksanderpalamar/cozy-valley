import { NpcId } from '../../npcs.js';
import { Virtue, createScenes, reply } from '../describeScene.js';

const { EMPATHY, RESPECT, LOVE, HASTE } = Virtue;
const scene = createScenes(NpcId.BREU);

export const BREU_SCENES = Object.freeze([
  scene('loud-visit', {
    text: 'Vieram visitantes ontem. Falaram alto. Bateram palma para ouvir o eco. Os cogumelos fecharam. Eu… não falei nada. Devia ter falado.',
    hint: 'Ele se culpa por ter ficado calado. Um puxão de orelha pesaria demais.',
    answers: {
      [EMPATHY]: reply(
        'Às vezes a voz não sai na hora.',
        'Não sai. Ela sai depois, no túnel vazio. Fica boa, até. …Obrigado. Achei que só a minha fosse assim.',
      ),
      [LOVE]: reply(
        'Fico aqui com você até eles abrirem de novo.',
        'Vai demorar. …Você ficou mesmo assim. Olhe. O pequeno, ali na ponta. Está abrindo. Ele sempre abre primeiro para quem espera.',
      ),
      [HASTE]: reply(
        'Você precisa aprender a falar mais alto.',
        '…Todos dizem. Vou ver a lâmpada do fundo.',
      ),
    },
    forgiveness: 'Coloquei uma plaquinha na entrada: “Fale baixo, por favor.” É a minha voz, só que de madeira. A ideia veio depois que você voltou para pedir desculpas. Baixinho.',
  }),
  scene('hat-off', {
    text: 'Hoje tirei o capacete perto da saída. A luz era clara demais. Coloquei de novo. Fiquei com vergonha das lâmpadas. Elas viram.',
    hint: 'Um passo pequeno também é um passo. Ele não quer aplauso.',
    answers: {
      [EMPATHY]: reply(
        'Foi muita luz de uma vez.',
        'Foi. Era como barulho, só que nos olhos. Você entende. …Talvez amanhã eu tire só a aba.',
      ),
      [RESPECT]: reply(
        'No seu ritmo. Ou em ritmo nenhum.',
        'Ritmo nenhum. Não sabia que esse existia. É o meu preferido. Vou contar às lâmpadas.',
      ),
      [HASTE]: reply(
        'Tire de vez que você acostuma.',
        'Com a mina também me acostumei. Não era bom. …Desculpe. Preciso ficar quieto.',
      ),
    },
    forgiveness: 'Você falou baixo desta vez. E ficou longe da lâmpada, para não fazer sombra. Eu reparo nessas coisas. Está tudo bem. Já estava, desde que ouvi você chegar.',
  }),
  scene('missed', {
    text: 'Se eu ficasse três dias sem acender as lâmpadas, alguém ia notar o escuro. Fico pensando se iam notar que era eu.',
    hint: 'Ele não pergunta das lâmpadas.',
    answers: {
      [RESPECT]: reply(
        'Posso vir de vez em quando, sem ser pelas lâmpadas?',
        'Pode. Tem uma pedra lisa, ali. Não é de ninguém. …Agora é sua. Se quiser. Quando quiser. Não precisa avisar.',
      ),
      [LOVE]: reply(
        'Eu notaria você no primeiro dia.',
        'No primeiro. …Vou acender mais uma, então. Não para o túnel. Para você saber que eu estou.',
      ),
      [HASTE]: reply(
        'Notariam, sim, o túnel é perigoso no escuro.',
        'O túnel. Sim. É perigoso. …Vou pôr mais óleo.',
      ),
    },
    forgiveness: 'Você voltou para dizer que era de mim que estava falando? …As lâmpadas estão tremendo. Não é vento. Desculpe. Eu fico assim quando é bom.',
  }),
]);
