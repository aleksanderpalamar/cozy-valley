import { NpcId } from '../../npcs.js';
import { Virtue, createScenes, reply } from '../describeScene.js';

const { EMPATHY, RESPECT, LOVE, HASTE } = Virtue;
const scene = createScenes(NpcId.JASMIM);

export const JASMIM_SCENES = Object.freeze([
  scene('ugly-bouquet', {
    text: 'Fiz um buquê e ficou feio. Feio de verdade! Aí todo mundo passou e disse “que lindo”. Você também vai dizer que está lindo?',
    hint: 'Ela não quer elogio. Quer que alguém olhe junto.',
    answers: {
      [EMPATHY]: reply(
        'O que você queria que ele fosse?',
        'Um dia de vento! Eu queria vento, e saiu um vaso parado. …Ei! Se eu tirar metade das flores, talvez passe o vento. Obrigada por perguntar antes de elogiar.',
      ),
      [RESPECT]: reply(
        'A amarela parece brigar com as outras.',
        'Parece! Eu sabia que era ela! Todo mundo foi gentil, e ninguém me contou da amarela. Gosto de quem confia que eu aguento.',
      ),
      [HASTE]: reply(
        'Está lindo, não se preocupe.',
        'Está. Todo mundo acha. Tá bom, então. Vou… pôr na vitrine.',
      ),
    },
    forgiveness: 'Você voltou para falar a verdade sobre o buquê? É feio, né? HA! Finalmente! Vou guardar uma flor dele para você. A amarela.',
  }),
  scene('withered', {
    text: 'A begônia da janela murchou. Eu reguei, conversei, mudei de lugar. Fiz tudo certo e ela foi embora mesmo assim. É só uma planta. Eu sei que é só uma planta.',
    hint: 'Quem diz “é só” duas vezes está pedindo licença para ficar triste.',
    answers: {
      [EMPATHY]: reply(
        'Não era só uma planta para você.',
        'Não era. Ela abriu no dia em que eu cheguei nesta casa. …Obrigada. Agora eu posso chorar por uma begônia sem me sentir boba.',
      ),
      [LOVE]: reply(
        'Quer enterrar a begônia no canteiro? Eu ajudo.',
        'Quero. Aí ela ajuda as próximas flores a crescer. Segura a pazinha? Pronto. Ficou um lugar bonito. Ela ia gostar da vista.',
      ),
      [HASTE]: reply(
        'Compre outra, tem igual na feira.',
        'Igual não tem. Tem outra. Não é a mesma coisa, e eu achei que você soubesse.',
      ),
    },
    forgiveness: 'Eu comprei outra, sabia? Não é igual. É outra, e tudo bem. Ela precisava de um nome, e eu estava esperando fazer as pazes com você para escolher.',
  }),
  scene('advice', {
    text: 'Hoje três pessoas me disseram o que fazer da minha vida. Uma antes do café! Todas com muito carinho. Eu fico cheia de carinho e sem nenhum espaço.',
    hint: 'Uma quarta opinião seria demais. Ela quer respirar.',
    answers: {
      [RESPECT]: reply(
        'Não vou opinar. Quer só sentar no canteiro?',
        'Quero! Olha, uma joaninha. Ela não sabe nada da minha vida. Você e ela são as minhas pessoas favoritas de hoje.',
      ),
      [LOVE]: reply(
        'Gosto de você em qualquer uma dessas vidas.',
        'Em qualquer uma? Até na que eu desisto de tudo e viro pastora de abelha? …Era isso. Era só isso que eu queria ouvir antes do café.',
      ),
      [HASTE]: reply(
        'Sabe o que eu faria no seu lugar?',
        'Quatro. Agora são quatro. Preciso regar umas coisas. Lá longe.',
      ),
    },
    forgiveness: 'Você veio sem conselho nenhum hoje? Nem um pequenininho? Então entra! A joaninha perguntou por você.',
  }),
]);
