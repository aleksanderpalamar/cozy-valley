import { NpcId } from '../../npcs.js';
import { ChapterId, ChoiceId, MomentId } from '../storyIds.js';
import { createChapters } from './createChapter.js';

const { chapter } = createChapters(NpcId.JASMIM);

export const JASMIM_STORY = Object.freeze([
  chapter({
    id: ChapterId.JASMIM_COLOR,
    title: 'A cor que foge',
    summary: 'Jasmim pintou quarenta vezes o lilás do fim da tarde e nunca acertou.',
    pages: [
      'Pintei o mesmo canteiro quarenta vezes e nunca acertei o lilás do fim da tarde. Ele dura o tempo de misturar a tinta. Quando a tinta fica pronta, ele já foi embora.',
      'Faz uma coisa por mim, sem pressa nenhuma? Um dia, senta no tronco da praia quando o sol estiver descendo. Depois me conta que cor era. Não precisa trazer nada, não.',
    ],
  }),
  chapter({
    id: ChapterId.JASMIM_CITY,
    title: 'Duas cartas debaixo do vaso',
    summary: 'A escola de pintura da cidade chamou a Jasmim, e ela escreveu um sim e um não.',
    pages: [
      'Chegou uma carta da escola de pintura da cidade. Eles têm uma vaga, uma janela enorme e uma professora famosa. Li tantas vezes que a dobra rasgou.',
      'Eu já respondi, sabia? Duas vezes. Tem um “sim” e um “não” debaixo daquele vaso. Toda manhã eu rego a planta e finjo que não estou vendo os envelopes.',
    ],
  }),
  chapter({
    id: ChapterId.JASMIM_ANSWERS,
    title: 'Saudade dos dois lados',
    summary: 'Jasmim percebeu que qualquer resposta deixaria saudade da outra.',
    choiceId: ChoiceId.CITY_LETTER,
    pages: [
      'Perguntei à Celina, e ela me deu um livro. Perguntei à tia Amora, e ela me deu sopa. Os dois estavam ótimos e nenhum era uma resposta.',
      'Se eu for, perco a primavera daqui. Se eu ficar, nunca vou saber como era a janela. Acho que as duas cartas vêm com saudade dentro. O que você faria?',
    ],
  }),
  chapter({
    id: ChapterId.JASMIM_SIX,
    title: 'Que cor era?',
    summary: 'Você contou a cor da tarde, e a Jasmim resolveu ver uma sem levar as tintas.',
    when: { moments: [MomentId.BEACH_DUSK] },
    pages: [
      'Você foi! Não, não fala ainda. Fecha o olho. …Está vendo de novo? Então ela não fugiu.',
      'Eu passo a hora mais bonita do dia olhando para o papel. Você foi lá e só olhou. Hoje eu vou sair sem as tintas. Que esquisito. Que vontade!',
    ],
  }),
]);
