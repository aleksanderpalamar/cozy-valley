import { NpcId } from '../npcs.js';
import { FactId } from './factIds.js';
import { Stance, knows, volunteers } from './stance.js';

const { WITNESS, BELIEVES, DOUBTS } = Stance;
const afterLetter = Object.freeze({ facts: [FactId.GRANDFATHER_LETTER] });
const afterBell = Object.freeze({ facts: [FactId.BELL_VOICE] });

export const VILLAGE_KNOWLEDGE = Object.freeze({
  [NpcId.BENTO]: Object.freeze({
    [FactId.LAMPLESS_NIGHT]: knows(
      DOUBTS,
      'Noite misteriosa, nada! Vila que fecha é vila sem freguês. Mudaram para onde tinha movimento. Eu faria o mesmo.',
      {
        when: afterLetter,
        text: 'Cuidado, é? Hum. Então não foi falta de freguês. Vou precisar de outra teoria, essa eu usava muito.',
      },
    ),
    [FactId.FOUNTAIN_STONE]: knows(
      BELIEVES,
      'Meu bisavô contava que ajudou a rolar uma pedra enorme até a praça. Achei que era história de velho contador. Aposto que era a fonte!',
    ),
    [FactId.DEW_SPRING]: knows(
      BELIEVES,
      'Água da gruta? Isso explica por que nabo da sua fazenda dura mais na barraca. Eu achava que era o meu carisma.',
    ),
    [FactId.BELL_VOICE]: knows(
      WITNESS,
      'Tomei um susto tão grande que dei troco a mais! Mas pode tocar de novo. Fica bonito com o fim da tarde.',
    ),
  }),
  [NpcId.AMORA]: Object.freeze({
    [FactId.GRANDFATHER_WALKS]: volunteers(
      WITNESS,
      'Toda lua nova seu avô calçava as botas e subia para as ruínas. Voltava coberto de pó cinza, pedia o terceiro prato e só dizia: “Quase, Amora. Quase.”',
      {
        when: afterLetter,
        text: 'Então era isso o “quase”… Ele achou o que procurava e guardou para você. Aquele teimoso. Me passe o pano, {querida|querido|meu bem}, foi a cebola.',
      },
    ),
    [FactId.LUMEIROS]: knows(
      BELIEVES,
      'Minha avó cantava uma música de ninar: “sete lanternas desceram o morro, uma para cada panela”. Sempre achei que falava dos primeiros moradores daqui.',
    ),
    [FactId.FOX_STATUE]: knows(
      BELIEVES,
      'Segura a lanterna igual a você? Seu avô dizia que a família dele morava aqui “desde antes de aqui ser aqui”. A gente ria.',
    ),
    [FactId.GRANDFATHER_LETTER]: knows(
      BELIEVES,
      'Leia de novo para mim? Só o final. “Não foi medo. Foi cuidado.” Essa letra torta… Ele escrevia assim quando queria parecer calmo.',
    ),
    [FactId.BELL_VOICE]: knows(
      WITNESS,
      'Quando o sino tocou, desliguei o fogo e fiquei ouvindo. Pus três pratos na mesa sem perceber.',
    ),
  }),
  [NpcId.TICO]: Object.freeze({
    [FactId.WOODS_LIGHT]: volunteers(
      WITNESS,
      'Tem uma coisa que pisca na mata, ao norte da estrada, perto da trilha! Eu cheguei a dez passos. Tá, a vinte. Vai lá e me conta?',
      {
        when: { facts: [FactId.WOODS_LIGHT] },
        text: 'Um marco de pedra que pisca? E quentinho? Isso é MELHOR que monstro! Já desenhei no mapa, com uma estrela.',
      },
    ),
    [FactId.LAMPLESS_NIGHT]: knows(
      BELIEVES,
      'Eu acho que as sombras ficaram com ciúme das lanternas e assopraram todas. Fuuu! Ninguém provou que não.',
    ),
    [FactId.NAME_WALL]: knows(
      BELIEVES,
      'Uma lista com TODOS os nomes? Então eles se contaram antes de sair. É o que explorador de verdade faz!',
    ),
    [FactId.BOTTLE_LETTER]: knows(
      WITNESS,
      'Uma carta sem remetente, sem selo e molhada. É a entrega mais importante que eu nunca fiz!',
    ),
    [FactId.BELL_VOICE]: knows(
      WITNESS,
      'Ouvi do meio da rua e contei as batidas! Depois contei de novo porque me emocionei e perdi a conta.',
    ),
  }),
  [NpcId.CELINA]: Object.freeze({
    [FactId.GENTLE_LIGHT]: knows(
      BELIEVES,
      'Farol aceso, com óleo, pavio e testemunhas. Enfim uma luz que cabe num relatório. A azul eu deixei numa nota de rodapé.',
    ),
    [FactId.LUMEIROS]: volunteers(
      BELIEVES,
      'Há um registro, um só: “os do Alto-Lume guardam a luz em pedra de orvalho”. Era um povo organizado: acendiam as lanternas todos os dias, ao toque de um sino.',
    ),
    [FactId.LAMPLESS_NIGHT]: knows(
      BELIEVES,
      'O Nilo dirá que foi uma catástrofe. Eu digo que foi mudança planejada: quem foge correndo não apaga o fogão. E todos os fogões das ruínas foram limpos.',
      {
        when: afterLetter,
        text: 'Planejada, como eu dizia. Só não imaginei que fosse tão… gentil. Vou corrigir a ficha. A lápis, por enquanto.',
      },
    ),
    [FactId.FOUNTAIN_STONE]: knows(
      BELIEVES,
      'As medidas conferem ao milímetro, eu mesma verifiquei com a fita. Os fundadores de Flora-Lume trouxeram a fonte. Portanto, sabiam para onde vinham.',
    ),
    [FactId.SEA_LANTERN]: knows(
      DOUBTS,
      'Farol não acende sozinho. Deve ser reflexo da lua no vidro. Quando houver um relatório com data e hora, eu mudo de ideia.',
      {
        when: afterBell,
        text: 'Recebi um relatório com data, hora e uma concha colada. Muito bem. O farol acende sozinho. Não conte ao Nilo que eu cedi tão rápido.',
      },
    ),
    [FactId.NAME_WALL]: knows(
      BELIEVES,
      'Uma lista conferida, nome por nome! Isso é um documento. Em pedra, o que é pouco prático, mas é um documento.',
    ),
  }),
  [NpcId.JASMIM]: Object.freeze({
    [FactId.DEW_SPRING]: knows(
      BELIEVES,
      'Eu sabia que a água daqui era diferente! As flores da sua fazenda abrem viradas para o norte. Para a gruta.',
    ),
    [FactId.FOX_STATUE]: knows(
      WITNESS,
      'Fui desenhar aquela estátua e, sem querer, desenhei você. Fiquei olhando o papel um tempão.',
    ),
    [FactId.SEA_LANTERN]: knows(
      WITNESS,
      'Eu vi! Fui atrás de lavanda-do-mar, escureceu, e o farol acendeu azul. Não me deu medo. Parecia que ele estava esperando alguém.',
    ),
    [FactId.GRANDFATHER_WALKS]: knows(
      WITNESS,
      'Seu avô sempre levava uma flor daqui quando subia. Nunca disse para quem. Eu escolhia uma que durasse a viagem.',
    ),
  }),
});
