import { NpcId } from '../../npcs.js';
import { QuestId } from '../../questIds.js';
import { FactId } from '../factIds.js';
import { ChapterId, ChoiceId } from '../storyIds.js';
import { createChapters } from './createChapter.js';

const { chapter, aside } = createChapters(NpcId.CORA);

export const CORA_STORY = Object.freeze([
  chapter({
    id: ChapterId.CORA_LIGHT,
    title: 'Uma noite sem serviço',
    summary: 'Quando o óleo acabou, Cora não pediu mais. Quis saber quem era numa noite sem serviço.',
    pages: [
      'Acendi este farol trinta anos seguidos. Quando o óleo acabou, os barcos já tinham mudado de rota, e eu não mandei buscar mais. Disseram por aí que eu desisti.',
      'Eu estava cansada de ser necessária, {menina|menino|criança}. Quis saber quem eu era numa noite sem serviço. Achei uma velha que gosta de olhar onda. Estamos nos dando bem.',
    ],
  }),
  chapter({
    id: ChapterId.CORA_THREE_SEATS,
    title: 'Três bancos',
    summary: 'Seu avô, Amora e Cora prometeram atravessar o mar juntos, e a lua certa nunca chegou.',
    facts: [FactId.THREE_SEATS],
    pages: [
      'Aquele barco tem três bancos: do seu avô, da Amora e meu. Tínhamos vinte e poucos anos e um plano. Íamos ver o outro lado do mar na lua seguinte.',
      'Veio a colheita dele. Depois a cantina dela. Depois a minha luz. Toda lua tinha um motivo, e os motivos eram todos bons. O banco da Amora está novo até hoje.',
      'E olhe, não me dói não ter ido. Eu gosto daqui. Me dói termos passado quarenta anos dizendo “na próxima lua”, em vez de olhar um para o outro e dizer: “estamos bem aqui, não estamos?”',
    ],
  }),
  chapter({
    id: ChapterId.CORA_LAST_WALK,
    title: 'A última caminhada',
    summary: 'Na última madrugada, seu avô sentou na areia e disse que estava cheio, não cansado.',
    facts: [FactId.LAST_WALK],
    pages: [
      'Na última madrugada seu avô saiu pelo túnel da gruta, com pó até na orelha, e sentou comigo na areia. Perguntei se estava cansado. “Estou é cheio, Cora. Como depois do almoço.”',
      'A Amora acha que o morro levou o seu avô. Eu acho que o morro devolveu. Ele correu uns sessenta anos e andou devagar catorze. E jurava para mim que os catorze tinham sido os mais compridos.',
    ],
  }),
  chapter({
    id: ChapterId.CORA_OARS,
    title: 'Um remo pequeno',
    summary: 'Com a resposta do mar, o barco voltou a olhar torto para a Cora.',
    when: { facts: [FactId.BELL_VOICE] },
    choiceId: ChoiceId.THIRD_SEAT,
    pages: [
      'Desde que o sino tocou e responderam lá do fundo, o barco anda me olhando torto. O Pingo já perguntou se fabricam remo de tamanho pequeno.',
      'Com setenta anos, não preciso provar nada para o mar. Mas também não quero ficar na areia só porque me chamam de velha. Vou ou fico? Pode falar, eu não obedeço a ninguém mesmo.',
    ],
  }),
  chapter({
    id: ChapterId.CORA_OTHER_LIGHT,
    title: 'Outra luz',
    summary: 'O farol acendeu sem ser obrigação, e Cora viu a luz de baixo pela primeira vez.',
    when: { facts: [FactId.GENTLE_LIGHT] },
    pages: [
      'Vi da areia. Uma volta de luz, depois outra. O Pingo gritava, e eu não achei nada para dizer. Fiquei com raiva um minuto, sabia? Trinta anos subindo, e a luz não tinha sentido a minha falta.',
      'Depois passou. Trinta anos eu acendi porque precisavam. Desta vez alguém acendeu porque quis, e eu olhei daqui de baixo, com chá. É outra luz, {nome}. Essa eu acho que subo para ver, qualquer noite.',
    ],
  }),
  aside({
    id: ChapterId.CORA_INVITE,
    title: 'Entregar o convite da Amora',
    summary: 'Cora devolvia a vasilha da sopa com uma concha dentro. A concha era um convite.',
    when: { active: [QuestId.TABLE] },
    pages: [
      'A Amora mandou me convidar? Para almoçar? Sentada, com prato na mesa e tudo?',
      'Que duas bobas. A sopa dela chegava, e eu devolvia a vasilha lavada, com uma concha dentro. Eu achava que a concha era um convite. Vai ver ela achava que a sopa era.',
      'Diga a ela que eu vou. E que levo o menino, e que o menino come por dois.',
    ],
  }),
]);
