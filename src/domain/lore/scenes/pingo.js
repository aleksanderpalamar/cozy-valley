import { NpcId } from '../../npcs.js';
import { Virtue, createScenes, reply } from '../describeScene.js';

const { EMPATHY, RESPECT, LOVE, HASTE } = Virtue;
const scene = createScenes(NpcId.PINGO);

export const PINGO_SCENES = Object.freeze([
  scene('broken-shell', {
    text: 'A concha número quatro quebrou! Eu derrubei! Era a que fazia barulho de chuva! …Agora são duas conchas pequenas, mas não é a mesma coisa.',
    hint: 'Ele não quer outra concha. Quer que alguém entenda que a número quatro era importante.',
    answers: {
      [EMPATHY]: reply(
        'Você gostava muito dela, né?',
        'MUITO. Ela era boa de dormir. …Quer ouvir os pedaços? Este faz só um pingo de chuva. Aquele não faz nada, mas ele está triste também.',
      ),
      [LOVE]: reply(
        'Vamos achar um lugar especial para os pedaços?',
        'Vamos! Perto do guarda-sol, com um murinho! E uma placa! Eu falo e você escreve: “Aqui chove baixinho”. Ficou LINDO.',
      ),
      [HASTE]: reply(
        'A praia está cheia de conchas.',
        'Mas nenhuma é a número quatro! Você não entende nada de concha!',
      ),
    },
    forgiveness: 'Você voltou! Eu falei que você não entendia nada de concha, e isso também não foi legal. Toma, pode segurar a número seis. Segura com cuidado, tá?',
  }),
  scene('secret', {
    text: 'Eu tenho um segredo. É grande. Eu quero contar e não quero contar. Faz cócega! O que a gente faz com um segredo que faz cócega?',
    hint: 'Ele está vendo se você sabe esperar.',
    answers: {
      [EMPATHY]: reply(
        'Ele é do tipo feliz ou do tipo que pesa?',
        'Hmmm… feliz! Mas pesa um tiquinho, porque é surpresa para a vovó. Pronto, contei metade! A outra metade já nem faz cócega.',
      ),
      [RESPECT]: reply(
        'Pode guardar. Se quiser, eu escuto outro dia.',
        'Outro dia! Combinado! Você é a primeira pessoa grande que não disse “conta, conta, conta”. Vou contar para você primeiro. Quando der.',
      ),
      [HASTE]: reply(
        'Conta logo! Não vou falar para ninguém.',
        'Você ficou com cara de quem vai falar. Não conto mais. O segredo se escondeu.',
      ),
    },
    forgiveness: 'O segredo saiu do esconderijo! É que eu guardo a minha sobremesa para o papai. Ela estraga, aí eu guardo outra. Só você sabe, tá?',
  }),
  scene('rain-day', {
    text: 'Se eu perguntar uma coisa, você responde de verdade? …E se o papai voltar depois das chuvas e eu tiver crescido e ele não souber quem eu sou?',
    hint: 'É uma pergunta séria. Merece uma resposta do tamanho dela.',
    answers: {
      [EMPATHY]: reply(
        'Você pensa muito nisso, não é?',
        'Só de noite. E quando chove. E quando cai um dente. Você ficou {séria igual a mim|sério igual a mim|com a cara igual à minha}! Aí parece que a pergunta fica menor.',
      ),
      [LOVE]: reply(
        'Quem ama a gente reconhece até crescido.',
        'Até com dente novo? Até com voz grossa? …Então tudo bem crescer um pouco. Mas só um pouco, por garantia.',
      ),
      [HASTE]: reply(
        'Que bobagem, claro que ele vai saber.',
        'Não é bobagem. Eu pedi de verdade. Você respondeu de mentira.',
      ),
    },
    forgiveness: 'Agora você respondeu de verdade! Eu perguntei para a vovó também. Ela disse que o papai me conhece pelo barulho. Eu faço MUITO barulho.',
  }),
]);
