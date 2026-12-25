import { NpcId } from '../../npcs.js';
import { Virtue, createScenes, reply } from '../describeScene.js';

const { EMPATHY, RESPECT, LOVE, HASTE } = Virtue;
const scene = createScenes(NpcId.CORA);

export const CORA_SCENES = Object.freeze([
  scene('alone', {
    text: 'Mais uma pessoa me perguntou se eu não me sinto sozinha no farol. Todo mundo tem tanta certeza da resposta. Já reparou?',
    hint: 'Ela não está triste. Está cansada de que decidam isso por ela.',
    answers: {
      [EMPATHY]: reply(
        'E qual é a resposta de verdade?',
        'Terça, não. Quinta, um pouco, quando o vento muda. No resto, tem tanta coisa no mar que falta é cadeira. Obrigada por perguntar até o fim.',
      ),
      [RESPECT]: reply(
        'Você sabe da sua vida melhor que ninguém.',
        'Sei. E, quando não sei, pergunto à maré. Gosto do seu jeito, {menina|menino|criança}. Você bate na porta antes de ter pena.',
      ),
      [HASTE]: reply(
        'Coitada, deve ser triste mesmo.',
        'Coitada. Essa palavra afunda qualquer barco. A trilha é por ali, a maré já está subindo.',
      ),
    },
    forgiveness: 'Eu fui dura, mas a palavra também foi. Está desfeito. Quem volta remando contra a maré tem direito a uma caneca de chá.',
  }),
  scene('old-rope', {
    text: 'Esta corda está gasta. Era do meu pai. Não amarro mais nada com ela, mas toda manhã eu refaço o nó. As mãos gostam. Você acha perda de tempo?',
    hint: 'O nó não segura nada. Ela é que se segura nele.',
    answers: {
      [EMPATHY]: reply(
        'Parece um jeito de dizer bom-dia a ele.',
        '…É. É exatamente isso. Nunca tinha posto em palavras. Bom dia, pai. O mar está calmo. Pronto, hoje teve testemunha.',
      ),
      [LOVE]: reply(
        'Você me ensina esse nó?',
        'Ensino. Passe por baixo, volte, não puxe com raiva. Assim. Ficou frouxo, e não faz mal. Agora são duas que sabem. Ele ia gostar de saber.',
      ),
      [HASTE]: reply(
        'Uma corda nova seguraria melhor.',
        'Seguraria um barco. Não é um barco que ela segura. …Deixe estar.',
      ),
    },
    forgiveness: 'Pensei no que você disse e comprei a corda nova. Para o barco. A velha fica com o nó. As duas têm serviço, veja só. Venha, vou lhe mostrar.',
  }),
  scene('low-tide', {
    text: 'Na maré baixa aparece uma pedra em que gravamos três nomes, há muito tempo. Hoje fui lá. O sal comeu o meu. Só o meu. O mar tem um humor…',
    hint: 'Ela brinca para testar se você aguenta a parte séria.',
    answers: {
      [RESPECT]: reply(
        'Quer que eu fique ou quer um tempo com a pedra?',
        'Um tempo. Você pergunta bem. Fique por perto, ali na areia, onde eu possa não olhar para você. Assim. É uma companhia muito boa, essa.',
      ),
      [LOVE]: reply(
        'Eu lembro do seu nome por aquela pedra.',
        'Lembra, é? Então o sal que se canse. …Já me disseram coisa bonita, {menina|menino|criança}, mas na maré baixa foi a primeira vez.',
      ),
      [HASTE]: reply(
        'É só gravar de novo.',
        'É só. Sempre é só. Já está ficando tarde para você voltar pela estrada, não está?',
      ),
    },
    forgiveness: 'Não gravei de novo. Olhei bem e ainda dá para sentir com o dedo. Quer sentir? Aqui. Quem volta merece saber onde fica.',
  }),
]);
