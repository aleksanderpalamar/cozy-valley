import { NpcId } from '../npcs.js';
import { FactId } from './factIds.js';
import { Stance, knows, volunteers } from './stance.js';

const { WITNESS, BELIEVES } = Stance;
const afterLetter = Object.freeze({ facts: [FactId.GRANDFATHER_LETTER] });
const afterBell = Object.freeze({ facts: [FactId.BELL_VOICE] });

const afterLight = Object.freeze({ facts: [FactId.GENTLE_LIGHT] });

export const WILDS_KNOWLEDGE = Object.freeze({
  [NpcId.NILO]: Object.freeze({
    [FactId.SILENT_BELL]: volunteers(
      WITNESS,
      'Viu o sino? Inteirinho! Só falta o badalo. Procurei debaixo de cada pedra desta praça, e olha que eu conheço todas pelo nome.',
      {
        when: afterBell,
        text: 'Mudo, ele? Agora fala mais do que eu! E olha que isso não é fácil.',
      },
    ),
    [FactId.LAMPLESS_NIGHT]: knows(
      BELIEVES,
      'Foi um desastre, está na cara! As luzes morreram, todo mundo saiu correndo no escuro. A Celina diz que foi mudança. Quem muda deixa uma praça linda destas para trás?',
      {
        when: afterLetter,
        text: 'Cuidado, não medo… Então eles soltaram o badalo com a mão, devagar. Eu olho este gancho há anos e nunca entendi. Vou dever um pedido de desculpas à Celina. Um pequeno.',
      },
    ),
    [FactId.LUMEIROS]: knows(
      BELIEVES,
      'Os lumeiros cortavam pedra como quem corta bolo. Cada braseiro desta praça respondia ao sino: ele tocava, e as chamas azuis subiam. Queria tanto ter visto!',
    ),
    [FactId.FOUNTAIN_STONE]: knows(
      BELIEVES,
      'Levaram a fonte inteira morro abaixo! Isso é amor por uma fonte. Ou muita teimosia. Conheço bem as duas coisas.',
    ),
    [FactId.GRANDFATHER_WALKS]: knows(
      WITNESS,
      'Seu avô me ajudou a levantar três colunas. Sentava naquela pedra, comia um nabo cru e dizia: “isto aqui não acabou, Nilo, só está esperando”.',
    ),
  }),
  [NpcId.CORA]: Object.freeze({
    [FactId.GENTLE_LIGHT]: knows(
      WITNESS,
      'Subi ontem, só para ver. Não levei óleo, não levei pano, não levei nada. Sentei, olhei e desci. Em trinta anos, nunca tinha feito isso.',
    ),
    [FactId.SEA_LANTERN]: volunteers(
      WITNESS,
      'O farol? O óleo acabou faz anos, e eu nunca mais subi para acender. Mesmo assim, tem noite que ele acende. Eu dou boa-noite e vou dormir. Boa educação não faz mal.',
      {
        when: afterLight,
        text: 'Você viu o cristal azul lá em cima? Não fui eu que coloquei, nem meu pai. Deixei onde estava. Quem segurou a luz todos esses anos merece um lugar perto da lamparina.',
      },
    ),
    [FactId.LAMPLESS_NIGHT]: knows(
      BELIEVES,
      'Metade desceu para o vale, metade saiu pelo mar. A minha família sempre contou assim: “dois caminhos, uma despedida só”.',
    ),
    [FactId.BOTTLE_LETTER]: knows(
      BELIEVES,
      'Chega uma dessas a cada tantos anos, sempre com a mesma letra miúda. Seu avô queria atravessar para responder. O barco ainda está ali.',
      {
        when: afterBell,
        text: 'Agora eles já têm a resposta, e ninguém precisou remar. Seu avô ia rir disso até perder o chapéu.',
      },
    ),
    [FactId.GRANDFATHER_WALKS]: knows(
      WITNESS,
      'Ele descia pelo túnel da gruta e aparecia aqui de madrugada, com fome. Dizia que o caminho mais longo era o que tinha mais companhia.',
    ),
  }),
  [NpcId.PINGO]: Object.freeze({
    [FactId.GENTLE_LIGHT]: knows(
      WITNESS,
      'A regra é assim: quem quer, acende. Quem não quer, não acende. Eu sempre quero, mas a lamparina é alta e eu sou pequeno. Por enquanto!',
    ),
    [FactId.SEA_LANTERN]: knows(
      WITNESS,
      'Eu fico acordado para ver! Ele pisca três vezes, para, e pisca três de novo. A vovó Cora diz para eu dormir. Mas ELA também estava olhando!',
      {
        when: afterLight,
        text: 'Agora o farol tem DUAS luzes! A amarela é nossa. A azul é de alguém. Eu dou tchau para as duas, para ninguém ficar triste.',
      },
    ),
    [FactId.BOTTLE_LETTER]: knows(
      WITNESS,
      'Fui eu que achei a garrafa! Deixei no mesmo lugar porque ela é de quem precisar ler. É a regra das conchas também.',
    ),
    [FactId.WOODS_LIGHT]: knows(
      BELIEVES,
      'O Tico diz que é um monstro pequeno e educado. Eu acho que é uma pedra. Mas não falei, para ele não ficar triste.',
    ),
    [FactId.BELL_VOICE]: knows(
      WITNESS,
      'O sino fez BLÉÉÉM, e lá no mar acendeu uma luz! Uma luz de verdade! Eu acenei. Acho que viram.',
    ),
  }),
  [NpcId.BREU]: Object.freeze({
    [FactId.GENTLE_LIGHT]: knows(
      WITNESS,
      'A luz do farol chega até a boca do túnel. Passa, espera e passa de novo. As minhas lâmpadas acharam educado.',
    ),
    [FactId.DEW_SPRING]: volunteers(
      WITNESS,
      'A nascente fica ao norte da gruta. Tinha secado quase toda. Seu avô tirou as pedras, uma por visita. Levou onze anos. Agora ela canta de novo.',
    ),
    [FactId.LAMPLESS_NIGHT]: knows(
      BELIEVES,
      'Foi a água. Quando a nascente enfraquece, os cristais dormem. Não teve monstro nem castigo. Só… sede.',
    ),
    [FactId.NAME_WALL]: knows(
      WITNESS,
      'Eu passo a mão nos nomes, de vez em quando, para o pó não cobrir. O último da lista não tem lanterna. Acho que foi quem riscou as outras.',
    ),
    [FactId.SILENT_BELL]: knows(
      BELIEVES,
      'Um dia o eco trouxe um som de bronze, do lado oeste da gruta. Seu avô estava lá, com um baú. Ele fez sinal de silêncio. Eu guardei segredo. Até agora.',
    ),
    [FactId.GRANDFATHER_LETTER]: knows(
      WITNESS,
      'Ele escreveu aqui, na luz da minha lâmpada. Rasgou quatro folhas antes dessa. Fico contente que você tenha chegado até ela.',
    ),
    [FactId.BELL_VOICE]: knows(
      WITNESS,
      'O eco do sino deu a volta na gruta inteira. Doze vezes. Os cristais acenderam junto. Eu… precisei sentar.',
    ),
  }),
});
