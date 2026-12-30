import { CaseId, EvidenceId, SketchId } from '../../inquiry/inquiryIds.js';
import { LessonId } from '../../library/libraryIds.js';
import { NpcId } from '../../npcs.js';
import { Prop } from '../../props.js';
import { RegionId } from '../../regionIds.js';
import { heardFrom, inside, readInBook, recorded, seen } from './describeInquiry.js';

const { STONES } = CaseId;
const { HOOD, BEADS, RINGS, ARCH, FORK } = SketchId;
const DURING = Object.freeze({ investigating: [STONES] });

export const HOME_STONE_TILE = Object.freeze([36, 4]);

export const STONE_EVIDENCE = Object.freeze({
  [EvidenceId.LAKE_STONE]: seen(STONES, RegionId.RUINS, [46, 32], {
    isOpening: true,
    title: 'Pedra na beira do lago',
    caption: 'Uma pedra riscada fica em pé, rente à água.',
    text: 'Uma pedra em pé, rente à água, com três sinais. De cima para baixo: um telhadinho, três gomos, dois anéis. O de baixo é o mais gasto, como se muita gente começasse por ele.',
    context: 'Ruínas, beira do lago',
    sketches: [HOOD, BEADS, RINGS],
    isStack: true,
    relatedIds: [EvidenceId.TRACING_SHEET, EvidenceId.DOOR_STONE],
  }),
  [EvidenceId.DOOR_STONE]: seen(STONES, RegionId.RUINS, [37, 19], {
    title: 'Batente caído',
    caption: 'Um batente de pedra tem riscos na lateral.',
    text: 'O batente de uma porta que não existe mais. De cima para baixo: um telhadinho, três gomos, um arco fechado embaixo. Na soleira, a pedra afundou de tanto alguém entrar.',
    context: 'Ruínas, perto da praça',
    sketches: [HOOD, BEADS, ARCH],
    isStack: true,
    relatedIds: [EvidenceId.AMORA_SAYING, EvidenceId.LAKE_STONE],
  }),
  [EvidenceId.SEAT_STONE]: seen(STONES, RegionId.RUINS, [27, 37], {
    title: 'Pedra de sentar',
    caption: 'Uma pedra baixa, lisa em cima, olha para a estrada.',
    text: 'Uma pedra baixa, boa de sentar, virada para quem chega. Só dois sinais. De cima para baixo: um telhadinho, um galho aberto em dois. O assento está liso de uso.',
    context: 'Ruínas, subida do sul',
    sketches: [HOOD, FORK],
    isStack: true,
    relatedIds: [EvidenceId.BREU_LAMP],
  }),
  [EvidenceId.TRACING_SHEET]: recorded(STONES, RegionId.LIBRARY, [21, 14], {
    title: 'Folha de decalques',
    host: inside(Prop.TABLE, 'Mesa de leitura', 2),
    caption: 'Entre os papéis da mesa há uma pasta de decalques.',
    text: 'Decalques antigos e uma nota: “Perguntei aos mais velhos como se lê. De baixo para cima, como quem sobe o morro. A pedra do lago fala de três coisas, água, luz e caminho, e começa pelo que está mais perto dela.”',
    context: 'Biblioteca, pasta de decalques',
    relatedIds: [EvidenceId.LAKE_STONE],
  }),
  [EvidenceId.CELINA_READING]: heardFrom(STONES, NpcId.CELINA, RegionId.LIBRARY, {
    title: 'Um erro com data',
    when: DURING,
    text: 'Cuidado com o telhadinho. Todo mundo lê “casa”, inclusive eu, por dezoito anos. Esses sinais não copiam a forma da coisa. A casa está em outro desenho. Foi erro meu, e está anotado, com data.',
    context: 'Celina, corrigindo uma ficha',
    relatedIds: [EvidenceId.DRAWN_CHAPTER, EvidenceId.DOOR_STONE],
  }),
  [EvidenceId.NILO_TRAIL]: heardFrom(STONES, NpcId.NILO, RegionId.RUINS, {
    title: 'Pedra que leva a algum lugar',
    when: DURING,
    text: 'Os três gomos? Só achei em pedra que leva a algum lugar: até o lago, para dentro de casa. Em pedra de ficar parado, nunca! Olhe bem: um, dois, três. Não parecem passos?',
    context: 'Nilo, no meio das pedras',
    relatedIds: [EvidenceId.SEAT_STONE, EvidenceId.LAKE_STONE],
  }),
  [EvidenceId.AMORA_SAYING]: heardFrom(STONES, NpcId.AMORA, RegionId.VILLAGE, {
    title: 'O que se dizia na porta',
    when: DURING,
    text: 'Minha avó, que veio lá de cima, dizia ao entrar: “a casa mostra o caminho com a luz”. Sempre nessa ordem, até com as mãos cheias de panela. Eu achava que era reza. Vai ver era o que estava escrito.',
    context: 'Dona Amora, sobre a avó',
    relatedIds: [EvidenceId.DOOR_STONE],
  }),
  [EvidenceId.BREU_LAMP]: heardFrom(STONES, NpcId.BREU, RegionId.CAVE, {
    title: 'Espera primeiro',
    when: DURING,
    text: 'Tem uma pedra baixa lá fora, de sentar. Um mais velho me leu uma vez. Espera… e luz. Primeiro uma, depois a outra. Eu faço isso toda noite, aqui dentro. Achei bonito alguém ter escrito.',
    context: 'Breu, na gruta',
    relatedIds: [EvidenceId.SEAT_STONE],
  }),
  [EvidenceId.FOLDED_NOTE]: seen(STONES, RegionId.FARM, [34, 9], {
    title: 'Papel dobrado',
    host: inside(Prop.SCARECROW, 'Bolso do espantalho'),
    isTakeable: true,
    caption: 'No bolso do espantalho há um papel dobrado.',
    text: 'A letra é do seu avô: “A beira do lago tem 24 passos, em linha reta. Havia uma lanterna a cada 6 passos, e uma em cada ponta. Deixei meu recado na pedra desse número, na fila do pasto de cima. Conte a partir do lado da casa.”',
    context: 'Fazenda, bolso do espantalho',
    relatedIds: [EvidenceId.LAKE_STONE, EvidenceId.HOME_STONE],
  }),
  [EvidenceId.HOME_STONE]: seen(STONES, RegionId.FARM, HOME_STONE_TILE, {
    title: 'Lasca riscada a canivete',
    label: 'Pedra da fila',
    isQuiet: true,
    text: 'Embaixo desta pedra há uma lasca riscada a canivete, sem pressa. De cima para baixo: um telhadinho, um galho, um arco, três gomos. São os sinais das ruínas, com a mão do seu avô.',
    context: 'Fazenda, fila de pedras do pasto de cima',
    sketches: [HOOD, FORK, ARCH, BEADS],
    isStack: true,
    relatedIds: [EvidenceId.FOLDED_NOTE, EvidenceId.TRACING_SHEET],
  }),
  [EvidenceId.DRAWN_CHAPTER]: readInBook(STONES, LessonId.DRAWN_WORDS, {
    title: 'Desenho que é palavra',
    text: 'O livro diz que um sinal pode mostrar a coisa, lembrar uma ideia ou ser só um acordo entre quem lê. Por isso se compara um sinal com outro, em vez de adivinhar pelo desenho.',
    context: 'Livro “Sinais do caminho”',
  }),
});
