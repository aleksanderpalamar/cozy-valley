import { CaseId, EvidenceId, SketchId } from '../../inquiry/inquiryIds.js';
import { NpcId } from '../../npcs.js';
import { Prop } from '../../props.js';
import { RegionId } from '../../regionIds.js';
import { FactId } from '../factIds.js';
import { heardFrom, inside, readOnStone, recorded, seen } from './describeInquiry.js';

const { STANDING } = CaseId;
const DURING = Object.freeze({ investigating: [STANDING] });

export const STANDING_EVIDENCE = Object.freeze({
  [EvidenceId.LONE_STONE]: readOnStone(STANDING, FactId.STANDING_STONE, {
    title: 'A pedra em pé',
    text: 'No Alto da Saudade há uma pedra em pé mais velha que a vila. A placa tem duas palavras: “Já estava.” Ela não combina com as lápides nem com as colunas das ruínas.',
    context: 'Alto da Saudade, lado oeste',
    relatedIds: [EvidenceId.HILL_NOTCHES, EvidenceId.FIRST_CARD],
  }),
  [EvidenceId.HILL_NOTCHES]: seen(STANDING, RegionId.CEMETERY, [8, 8], {
    isOpening: true,
    title: 'Cinco talhos na quina',
    host: inside(Prop.STANDING_STONE, 'Pedra em pé, de lado'),
    caption: 'De lado, a quina mostra uns cortes pequenos.',
    text: 'Vista de lado, a pedra em pé tem cinco talhos curtos na quina esquerda, um embaixo do outro. Em volta do pé dela há pedrinhas de rio, socadas. Rio, aqui em cima, não tem: alguém as trouxe.',
    context: 'Alto da Saudade, lado oeste',
    relatedIds: [EvidenceId.LONE_STONE, EvidenceId.FOREST_NOTCHES, EvidenceId.EMPTY_SOCKET],
  }),
  [EvidenceId.FOREST_NOTCHES]: seen(STANDING, RegionId.FOREST, [60, 10], {
    title: 'Talhos nas pedras da mata',
    caption: 'Numa lasca de pedra alguém copiou uns risquinhos.',
    text: 'Um papel do Nilo, preso embaixo de uma pedra, copia a quina esquerda de cada pedra da mata. Pouso Velho: um talho. Pedra do Alto: dois. Pedra da entrada: três. No fim, ele escreveu: “E depois da entrada?”',
    context: 'Mata dos Pousos, Pedra do Alto',
    sketches: [SketchId.NOTCHES],
    relatedIds: [EvidenceId.HILL_NOTCHES, EvidenceId.REUSED_STEP],
  }),
  [EvidenceId.EMPTY_SOCKET]: seen(STANDING, RegionId.FOREST, [18, 29], {
    title: 'Cova forrada',
    caption: 'Entre duas pedras da roda há uma cova vazia.',
    text: 'Na roda há uma sexta cova, sem pedra. O fundo está forrado de pedrinhas de rio, socadas com cuidado. Não há lasca nem marca de queda. A pedra desta cova nunca chegou, ou saiu inteira.',
    context: 'Mata dos Pousos, roda das cinco pedras',
    relatedIds: [EvidenceId.HILL_NOTCHES],
  }),
  [EvidenceId.REUSED_STEP]: seen(STANDING, RegionId.RUINS, [23, 31], {
    title: 'Degrau diferente',
    caption: 'Um degrau solto não combina com os outros.',
    text: 'Uma pedra comprida virou degrau. As outras têm a beirada chanfrada, do jeito de Alto-Lume. Esta não tem. Na quina esquerda há quatro talhos, gastos de tanto pé. Quem a usou de degrau deixou os talhos para cima, à vista.',
    context: 'Ruínas de Alto-Lume, lado oeste',
    sketches: [SketchId.NOTCHES],
    relatedIds: [EvidenceId.FOREST_NOTCHES, EvidenceId.NILO_EDGES],
  }),
  [EvidenceId.OLDER_MARK]: seen(STANDING, RegionId.CAVE, [9, 17], {
    title: 'Sinal embaixo dos nomes',
    host: inside(Prop.NAME_WALL, 'Parede dos nomes', 3),
    caption: 'Embaixo dos nomes há um sinal mais fundo que os outros.',
    text: 'Na parede da gruta há um galho aberto, muito mais gasto que os nomes de Alto-Lume. As letras fazem uma curva para não passar por cima dele. Quem escreveu depois viu, não sabia de quem era e desviou.',
    context: 'Gruta dos Ecos, parede dos nomes',
    sketches: [SketchId.FORK],
    relatedIds: [EvidenceId.REUSED_STEP],
  }),
  [EvidenceId.FIRST_CARD]: recorded(STANDING, RegionId.LIBRARY, [13, 14], {
    title: 'Ficha do Ano 19',
    host: inside(Prop.TABLE, 'Fichário do acervo', 2),
    caption: 'No fundo da última gaveta há uma ficha antiga.',
    text: 'Letra pequena, sem ponto final: “Ano 19, subimos a ladeira para abrir o jardim. A pedra já estava. Quiseram tirar. A Quitéria colocou um prato de comida na frente dela e perguntou quem ia pedir licença. Ninguém tirou”',
    context: 'Biblioteca, fichas antigas',
    relatedIds: [EvidenceId.LONE_STONE],
  }),
  [EvidenceId.NILO_EDGES]: heardFrom(STANDING, NpcId.NILO, RegionId.RUINS, {
    title: 'O jeito da beirada',
    when: DURING,
    text: 'Alto-Lume tira a quina de toda pedra. Toda! Para ninguém se machucar. A pedra do cemitério tem quina viva. A da mata também. É outra mão, mais antiga. E quem veio depois sabia disso, senão tinha lixado.',
    context: 'Conversa nas ruínas',
    relatedIds: [EvidenceId.REUSED_STEP, EvidenceId.LONE_STONE],
  }),
});
