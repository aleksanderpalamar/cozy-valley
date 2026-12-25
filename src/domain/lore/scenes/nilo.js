import { NpcId } from '../../npcs.js';
import { Virtue, createScenes, reply } from '../describeScene.js';

const { EMPATHY, RESPECT, LOVE, HASTE } = Virtue;
const scene = createScenes(NpcId.NILO);

export const NILO_SCENES = Object.freeze([
  scene('cracked-arch', {
    text: 'O arco que eu levantei na primavera rachou! Bem no meio! Ri alto, contei para todo mundo, fiz até piada. Ha! …É uma rachadura feia, sabe?',
    hint: 'Quanto mais alto ele ri, mais precisa que alguém escute o resto.',
    answers: {
      [EMPATHY]: reply(
        'E como você ficou, depois da piada?',
        'Depois? …Fiquei sentado embaixo dele até anoitecer. Você é a primeira a perguntar da parte de depois. Obrigado. Já não preciso contar a piada amanhã.',
      ),
      [LOVE]: reply(
        'Eu seguro a escada enquanto você remenda.',
        'Segura mesmo? Trabalho a dois não fica mais rápido. Fica melhor! Traga o chapéu, que cai pó. E conversa, que a argamassa gosta.',
      ),
      [HASTE]: reply(
        'Talvez você tenha feito rápido demais.',
        'Rápido. É. Logo eu. Ha. …Essa entrou na rachadura certinha.',
      ),
    },
    forgiveness: 'Olhei com calma, e a pedra já veio trincada. Não foi a pressa. Mas eu fiquei bravo com você porque, no fundo, também tinha pensado aquilo. Estamos bem!',
  }),
  scene('quiet-lunch', {
    text: 'Hoje comi meu pão sem falar nada. Nem com a coluna! Se perguntarem, foi para poupar a voz. Ninguém perguntou, então estou contando.',
    hint: 'Ele fala muito para não reparar no silêncio. Hoje reparou.',
    answers: {
      [RESPECT]: reply(
        'Quer conversar ou quer continuar quieto?',
        'Hmm. Quieto. Mas quieto acompanhado, se não for incômodo. …Escuta. Tem um passarinho ali que eu nunca tinha escutado. Coitado, com um vizinho feito eu!',
      ),
      [LOVE]: reply(
        'Amanhã eu como o meu lanche aqui com você.',
        'Amanhã? Aqui? Vou limpar uma pedra para você. A melhor! Tem encosto, tem vista e tem mil anos. Lugar reservado.',
      ),
      [HASTE]: reply(
        'Que milagre, você quieto!',
        'Ha! É, milagre. Pois é. …Bom. Vou ali contar os degraus.',
      ),
    },
    forgiveness: 'Milagre foi você subir esse morro todo para pedir desculpas! Sente. Hoje eu falo e você come. Amanhã a gente troca.',
  }),
  scene('old-drawing', {
    text: 'Achei um desenho de quando eu era jovem: uma torre altíssima, cheia de assinatura. Que torre metida! …Não sei se rasgo ou se emolduro.',
    hint: 'Ele tem vergonha de quem foi. Aquele rapaz também merece gentileza.',
    answers: {
      [EMPATHY]: reply(
        'O que aquele Nilo queria com a torre?',
        'Que olhassem para ela. Para ele, vá. Queria ser visto de longe. …Coitado do rapaz. Bastava alguém chegar perto. Vou guardar o desenho.',
      ),
      [RESPECT]: reply(
        'Não precisa decidir hoje.',
        'Não preciso, não é? Fica na gaveta. Nem rasgado, nem na parede. Em repouso, como certas colunas. Obrigado por não me apressar com o meu próprio passado.',
      ),
      [HASTE]: reply(
        'Rasgue, você já não é assim.',
        'Hm. Eu era, sim. Era eu quem estava ali. Acho que vou descer sozinho hoje.',
      ),
    },
    forgiveness: 'Emoldurei! Está torto na parede, de propósito. E pus o seu nome atrás, embaixo da data em que você voltou. Todo mundo pode melhorar o projeto.',
  }),
]);
