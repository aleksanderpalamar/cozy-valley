import { EvidenceId, Mechanic, PuzzleFamily, PuzzleId } from '../../inquiry/inquiryIds.js';
import { need, puzzle } from './describeInquiry.js';

const { LONE_STONE, HILL_NOTCHES, FOREST_NOTCHES, EMPTY_SOCKET, REUSED_STEP, OLDER_MARK, FIRST_CARD, NILO_EDGES } = EvidenceId;
const HILL_LEAD = 'No Alto da Saudade, olhe a pedra em pé de lado.';
const FOREST_LEAD = 'Na mata, perto da pedra mais alta, alguém deixou uma cópia dos talhos.';
const STEP_LEAD = 'Nas ruínas, um degrau não combina com os vizinhos.';
const CAVE_LEAD = 'Na gruta, embaixo dos nomes da parede, há um sinal mais velho que as letras.';
const CARD_LEAD = 'O fichário da biblioteca guarda fichas da época em que o jardim foi aberto.';

export const STANDING_PUZZLES = Object.freeze({
  [PuzzleId.NOTCH_ROAD]: puzzle({
    family: PuzzleFamily.EXPLORATION,
    mechanic: Mechanic.ORDER,
    prompt: 'Siga os talhos. Em que ordem o caminho passava por estes lugares?',
    needs: [need(FOREST_LEAD, FOREST_NOTCHES), need(STEP_LEAD, REUSED_STEP), need(HILL_LEAD, HILL_NOTCHES)],
    pieces: {
      hill: 'Alto da Saudade',
      gate: 'Entrada da mata',
      old: 'Pouso Velho',
      ruins: 'Ruínas de Alto-Lume',
      high: 'Pedra do Alto',
    },
    size: 5,
    solutions: [['old', 'high', 'gate', 'ruins', 'hill']],
    hints: [
      'Cada pedra tem um número na quina. Conte os talhos.',
      'A mata tem um, dois e três.',
      'O degrau tem quatro. A pedra do jardim tem cinco.',
    ],
    miss: 'Um dos lugares ficou fora da fila. Conte de novo os talhos de cada pedra.',
    solved: 'Pouso Velho, Pedra do Alto, entrada, ruínas, Alto da Saudade. A pedra em pé era o quinto pouso de um caminho só.',
  }),
  [PuzzleId.SAME_HANDS]: puzzle({
    family: PuzzleFamily.OBSERVATION,
    mechanic: Mechanic.PICK,
    prompt: 'Quais dois sinais ligam a pedra do jardim à gente da mata?',
    needs: [need(HILL_LEAD, HILL_NOTCHES), need('Na roda de pedras falta alguma coisa. Olhe entre as que ficaram.', EMPTY_SOCKET)],
    pieces: {
      bed: 'O pé forrado de pedrinhas de rio',
      notches: 'Os talhos na quina esquerda',
      height: 'A altura da pedra',
      moss: 'O musgo do lado sul',
      flowers: 'As flores em volta',
    },
    size: 2,
    solutions: [['bed', 'notches']],
    hints: [
      'Procure o que alguém fez de propósito.',
      'Musgo e altura acontecem com qualquer pedra.',
      'Um sinal está na quina. O outro está embaixo do chão.',
    ],
    miss: 'Isso poderia acontecer com qualquer pedra. Procure um gesto repetido.',
    solved: 'A mesma conta na quina e o mesmo cuidado no pé. Foi a mesma gente, ou gente que aprendeu com ela.',
  }),
  [PuzzleId.THREE_RESPECTS]: puzzle({
    family: PuzzleFamily.LOGIC,
    mechanic: Mechanic.MATCH,
    prompt: 'O que cada lugar fez com o que encontrou?',
    needs: [need(CAVE_LEAD, OLDER_MARK), need(STEP_LEAD, REUSED_STEP), need(CARD_LEAD, FIRST_CARD)],
    slots: { cave: 'Na parede da gruta', ruins: 'No degrau das ruínas', hill: 'No Alto da Saudade' },
    pieces: {
      around: 'Desviou para não cobrir',
      used: 'Deu outro uso e deixou a marca à vista',
      asked: 'Pediu licença e deixou como estava',
      erased: 'Apagou e escreveu por cima',
    },
    accepts: { cave: ['around'], ruins: ['used'], hill: ['asked'] },
    hints: [
      'Uma das quatro respostas não aconteceu em lugar nenhum.',
      'Na gruta as letras fazem uma curva.',
      'Na ladeira houve um prato de comida e uma pergunta.',
    ],
    miss: 'Um lugar ficou com o gesto de outro. Releia o que você viu em cada um.',
    solved: 'Ninguém sabia de quem era. Mesmo assim, três vezes alguém tomou cuidado.',
  }),
  [PuzzleId.WHAT_CAN_BE_SAID]: puzzle({
    family: PuzzleFamily.INTERPRETATION,
    mechanic: Mechanic.PICK,
    prompt: 'Quais duas frases as pistas sustentam?',
    after: [PuzzleId.NOTCH_ROAD],
    needs: [need('Quem conhece encaixe de pedra sabe distinguir uma mão da outra.', NILO_EDGES), need('Leia a placa da pedra em pé, no Alto da Saudade.', LONE_STONE)],
    pieces: {
      road: 'Havia um caminho com pousos, da mata até a ladeira',
      before: 'Essa gente passou antes de Alto-Lume',
      name: 'Sabemos como essa gente se chamava',
      fear: 'Foram embora com medo de alguma coisa',
      grave: 'A pedra marca o lugar de alguém que partiu',
    },
    size: 2,
    solutions: [['road', 'before']],
    hints: [
      'Fique só com o que dá para mostrar com o dedo.',
      'Nenhuma pista traz um nome nem um motivo.',
      'Uma frase fala de lugar. A outra fala de tempo.',
    ],
    miss: 'Uma dessas frases é bonita, mas ninguém deixou pista dela.',
    solved: 'Um caminho com pousos, mais velho que Alto-Lume. O resto fica em aberto, e aberto também é uma resposta.',
  }),
});
