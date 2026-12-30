import { CaseId, EvidenceId, SketchId } from '../../inquiry/inquiryIds.js';
import { LessonId } from '../../library/libraryIds.js';
import { NpcId } from '../../npcs.js';
import { RegionId } from '../../regionIds.js';
import { heardFrom, readInBook, seen } from './describeInquiry.js';

const { PATH } = CaseId;
const DURING = Object.freeze({ investigating: [PATH] });

export const PATH_EVIDENCE = Object.freeze({
  [EvidenceId.FITTED_PAVING]: seen(PATH, RegionId.FOREST, [13, 15], {
    isOpening: true,
    title: 'Calçada encaixada',
    caption: 'Embaixo do musgo há pedras encaixadas uma na outra.',
    text: 'Pedras encaixadas sem barro, as maiores nas beiradas e as menores no meio, um pouco mais alto para a chuva escorrer. Não são restos caídos: é uma calçada. Embaixo dela só há areia limpa, sem cinza e sem casca.',
    context: 'Mata dos Pousos, trilha do Pouso Velho',
    relatedIds: [EvidenceId.STUMP_ON_STONE, EvidenceId.ASH_LAYERS],
  }),
  [EvidenceId.STUMP_ON_STONE]: seen(PATH, RegionId.FOREST, [32, 34], {
    title: 'Árvore em cima da calçada',
    caption: 'Um tronco caído mostra os anéis da madeira.',
    text: 'Um pinheiro nasceu em cima da calçada, cresceu e um dia o vento o deitou. As raízes ainda abraçam as pedras. Dá para contar mais de trezentos anéis, um por ano. Quando ele era broto, já não passava ninguém por aqui.',
    context: 'Mata dos Pousos, trilha do pinhal',
    relatedIds: [EvidenceId.FITTED_PAVING],
  }),
  [EvidenceId.ASH_LAYERS]: seen(PATH, RegionId.FOREST, [11, 12], {
    title: 'Três camadas de cinza',
    caption: 'Um barranquinho mostra camadas de cor diferente.',
    text: 'O barranco mostra três faixas. Embaixo, muita cinza com casca de pinhão, pousada nas pedras da calçada. No meio, um palmo de terra de folhas. Em cima, um risco fino de carvão com um caco de cristal, como os das lanternas das ruínas.',
    context: 'Mata dos Pousos, Pouso Velho',
    relatedIds: [EvidenceId.FITTED_PAVING, EvidenceId.AMORA_ROAST],
  }),
  [EvidenceId.SHADOW_MARKS]: seen(PATH, RegionId.FOREST, [12, 26], {
    title: 'Riscos no chão da roda',
    caption: 'No meio da roda há três riscos fundos.',
    text: 'Ao sul da pedra maior há três riscos no chão, um atrás do outro: um bem perto dela, um no meio e um longe. O do meio é duas vezes mais gasto que os outros. Todos ficam onde a sombra da pedra cai ao meio-dia.',
    context: 'Mata dos Pousos, roda das cinco pedras',
    relatedIds: [EvidenceId.OLD_PATHS_CHAPTER],
  }),
  [EvidenceId.WATER_LETTERS]: seen(PATH, RegionId.FOREST, [51, 25], {
    title: 'Letras de água',
    caption: 'Uma laje na beira do córrego tem riscos quase apagados.',
    text: 'Seca, a laje parece só arranhada. Você molha com a mão, e três sinais escurecem. Do lado do córrego, dois anéis. Do lado da trilha, três gomos. No meio, em cima de um rebaixo liso onde cabe uma pessoa sentada, um galho aberto.',
    context: 'Mata dos Pousos, beira do córrego',
    sketches: [SketchId.RINGS, SketchId.FORK, SketchId.BEADS],
    relatedIds: [EvidenceId.OLD_PATHS_CHAPTER],
  }),
  [EvidenceId.NILO_PACES]: heardFrom(PATH, NpcId.NILO, RegionId.RUINS, {
    title: 'Os passos do Nilo',
    when: DURING,
    text: 'Andei no passo de quem leva carga. Da pedra da entrada à Pedra do Alto: meia hora. Dali à do Pouso Velho: outra meia hora. Sempre igual! E os barqueiros antigos diziam que esse caminho levava duas horas, de ponta a ponta.',
    context: 'Conversa nas ruínas',
    relatedIds: [EvidenceId.FITTED_PAVING],
  }),
  [EvidenceId.AMORA_ROAST]: heardFrom(PATH, NpcId.AMORA, RegionId.CANTINA, {
    title: 'Sapecada de pinhão',
    when: DURING,
    text: 'Casca preta e cinza de grimpa? É sapecada, meu bem. Ninguém faz isso para uma pessoa só: dá trabalho e junta gente. Se tem muita casca no mesmo lugar, tinha muita gente voltando para o mesmo lugar.',
    context: 'Conversa na cantina',
    relatedIds: [EvidenceId.ASH_LAYERS],
  }),
  [EvidenceId.CORA_MAST]: heardFrom(PATH, NpcId.CORA, RegionId.BEACH, {
    title: 'A sombra do mastro',
    when: DURING,
    text: 'Relógio de barqueira é sombra de mastro. Ao meio-dia de verão ela cabe dentro do barco. No inverno ela pula a borda e vai parar na água. Nas outras duas estações fica no meio, uma vez indo e outra voltando.',
    context: 'Conversa na praia',
    relatedIds: [EvidenceId.SHADOW_MARKS],
  }),
  [EvidenceId.OLD_PATHS_CHAPTER]: readInBook(PATH, LessonId.OLD_PATHS, {
    title: 'Ler um caminho antigo',
    text: 'O livro ensina três coisas: o que está embaixo chegou antes; sinal se lê junto com o lugar em que ele está; e, no sul do Brasil, a sombra do meio-dia é curta no verão e comprida no inverno.',
    context: 'Caminhos que o mato guardou, capítulo 1',
    relatedIds: [EvidenceId.SHADOW_MARKS, EvidenceId.WATER_LETTERS, EvidenceId.ASH_LAYERS],
  }),
});
