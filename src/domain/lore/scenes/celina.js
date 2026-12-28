import { NpcId } from '../../npcs.js';
import { Virtue, createScenes, reply } from '../describeScene.js';

const { EMPATHY, RESPECT, LOVE, HASTE } = Virtue;
const scene = createScenes(NpcId.CELINA);

export const CELINA_SCENES = Object.freeze([
  scene('noise', {
    text: 'Hoje conversaram alto na sala de leitura por uma hora. Pedi silêncio duas vezes. Riram. Não de mim, creio. Pelos indícios, não de mim.',
    hint: 'Ela não está brava. Sentiu-se invisível.',
    answers: {
      [EMPATHY]: reply(
        'Isso deve ter doído um pouco.',
        '“Doer” é impreciso. “Incomodar no peito” seria… Está bem. Doeu. Um pouco. Registre-se.',
      ),
      [LOVE]: reply(
        'Posso ficar lendo aqui, em silêncio, até você fechar?',
        'Pode. Cadeira da janela, luz da esquerda. …É a primeira vez que o silêncio de alguém me parece companhia. Vou lhe emprestar o marcador bom.',
      ),
      [HASTE]: reply(
        'É só uma biblioteca, eles estavam se divertindo.',
        '“Só” uma biblioteca. Compreendo. O horário de visitas está quase no fim.',
      ),
    },
    forgiveness: 'Aceito as desculpas. Reconheço também que, ontem, eu mesma ri alto entre as estantes. De um trocadilho. Não conte a ninguém.',
  }),
  scene('stained-page', {
    text: 'Alguém devolveu um livro com um pingo de geleia na página quarenta. Não sei quem foi. Ou melhor: sei. A letra do bilhete é a mesma do pingo.',
    hint: 'Ela já decidiu perdoar. Procura um jeito de fazer isso sem humilhar ninguém.',
    answers: {
      [EMPATHY]: reply(
        'Você já não está zangada, está?',
        'Como você… Não estou. A página quarenta é a do piquenique. Um pingo de geleia ali é quase uma ilustração. Zanguei-me por hábito.',
      ),
      [RESPECT]: reply(
        'Dá para conversar a sós, sem expor a pessoa.',
        'Exato. Discrição. Deixarei um guardanapo dentro do próximo empréstimo, sem assinatura. Quem precisar entender entenderá.',
      ),
      [HASTE]: reply(
        'Ponha o nome na parede, para aprenderem.',
        'Na parede? Uma parede com nomes de culpados? Eu esperava outra coisa de você. Boa tarde.',
      ),
    },
    forgiveness: 'Também já quis pregar nomes em paredes. Aos vinte anos. Voltar atrás é uma forma de errata, e eu respeito muito as erratas.',
  }),
  scene('late-light', {
    text: 'Os vizinhos perguntam por que a luz da biblioteca fica acesa até tarde. Eu digo “inventário”. O inventário terminou em março.',
    hint: 'Ela não quer ser arrancada dali. Quer que o convite exista.',
    answers: {
      [RESPECT]: reply(
        'Você não precisa explicar a sua luz.',
        'Obrigada. As pessoas confundem silêncio com pedido de socorro. O meu, às vezes, é só silêncio. E às vezes não. Hoje era só silêncio.',
      ),
      [LOVE]: reply(
        'Quando não for inventário, pode me chamar.',
        'Isso é… um convite sem data. Não sei como arquivar. Vou deixá-lo em cima da mesa, onde eu o veja.',
      ),
      [HASTE]: reply(
        'Você devia sair mais de casa.',
        'Devia. Todos têm uma lista do que eu devia. Vou anexar a sua.',
      ),
    },
    forgiveness: 'Retirei a sua frase da lista. Ficou um espaço em branco, e gostei dele. Quer sentar aqui um pouco? Não é inventário.',
  }),
]);
