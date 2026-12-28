import { NpcId } from '../../npcs.js';
import { Virtue, createScenes, reply } from '../describeScene.js';

const { EMPATHY, RESPECT, LOVE, HASTE } = Virtue;
const scene = createScenes(NpcId.AMORA);

export const AMORA_SCENES = Object.freeze([
  scene('burnt-pot', {
    text: 'Queimei a sopa hoje. Cinquenta anos de fogão! Raspei a panela escondida, para ninguém ver. Agora estou aqui, sorrindo com cheiro de fumaça.',
    hint: 'Não é pela sopa. Ela está cansada e não quer dar trabalho.',
    answers: {
      [EMPATHY]: reply(
        'Você parece cansada, Dona Amora.',
        'Pareço, é? …Estou, {querida|querido|meu bem}. Estou cansada desde terça. Que alívio falar isso em voz alta. A panela já sabia.',
      ),
      [LOVE]: reply(
        'Eu raspo a panela. Sente um pouco.',
        'Você raspar? De jeito ne… Está bem. Só enquanto o chá esfria. Olhe só, a visita lavando e a dona sentada. Minha avó ia adorar ver.',
      ),
      [HASTE]: reply(
        'Acontece! É só fazer outra.',
        'É. É só fazer outra. É sempre só fazer outra, não é? Deixe, {querida|querido|meu bem}. Eu faço.',
      ),
    },
    forgiveness: 'Voltou por causa da panela? Ah, {menina|menino|criança}. Eu também já disse “é só fazer outra” para muita gente. Venha, prove esta. Ficou melhor que a queimada.',
  }),
  scene('recipe', {
    text: 'Pediram a receita da minha avó para pôr na parede. Eu disse que perdi. Não perdi, está aqui no avental. É que tem a letra dela. É só isso que tem.',
    hint: 'Ela não quer convencimento. Quer que a letra fique perto.',
    answers: {
      [EMPATHY]: reply(
        'Como era a letra dela?',
        'Redonda! O “s” de sal parecia um patinho. Ela escrevia “um tanto” em vez da medida. Um tanto de quê, vó? …Ai, fazia tempo que eu não ria disso.',
      ),
      [RESPECT]: reply(
        'Então fica no avental. Ninguém precisa saber.',
        'Fica. Você guarda bem um segredo, dá para ver nos olhos. Se um dia eu quiser mostrar, mostro. Se não quiser, tudo bem: quem prova a sopa já conhece um pouco da minha avó.',
      ),
      [HASTE]: reply(
        'É só copiar e pendurar a cópia.',
        'Copiar. Pois é. Copio a receita, {querida|querido|meu bem}, mas quem copia o patinho? …Deixe para lá.',
      ),
    },
    forgiveness: 'Eu fui ríspida, e você só queria ajudar. Olhe, vou lhe mostrar o patinho. Aqui. Viu? Agora você entende por que cópia não servia.',
  }),
  scene('full-table', {
    text: 'A cantina ficou cheia hoje. Todos rindo. Servi, servi, servi… e aí me deu uma saudade no meio da festa, com a bandeja na mão. Que hora mais boba.',
    hint: 'Saudade em festa pesa mais. Ela não quer que passe, só não quer carregar sozinha.',
    answers: {
      [RESPECT]: reply(
        'Não é boba. Quer ficar um pouco na cozinha?',
        'Quero. Só um pouquinho, com a porta encostada. Obrigada por não me empurrar para a festa. Daqui a pouco eu volto. A sobremesa não anda sozinha.',
      ),
      [LOVE]: reply(
        'Eu fico aqui com você.',
        'Então segure esta ponta da bandeja. Pronto. Não precisa dizer nada. …Engraçado. A saudade ficou do mesmo tamanho, mas a bandeja ficou mais leve.',
      ),
      [HASTE]: reply(
        'Anime-se! Hoje é dia de festa.',
        'É dia de festa, sim. Está bem. Estou sorrindo, viu? Vá, que a sua sopa esfria.',
      ),
    },
    forgiveness: 'Naquele dia eu sorri para você e não era de verdade. Hoje é. Quem volta para perguntar da tristeza da gente merece o sorriso certo.',
  }),
]);
