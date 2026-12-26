import { EvidenceId, Mechanic, PuzzleFamily, PuzzleId, SketchId } from '../../inquiry/inquiryIds.js';
import { NpcId } from '../../npcs.js';
import { RegionId } from '../../regionIds.js';
import { ending, inquiry, need, puzzle } from './describeInquiry.js';

const { THREE_NOTES, HANGING_REEDS, FERRY_LOG, JASMIM_SONG, TICO_SONG, CORA_SIGNALS, SOUND_CHAPTER } = EvidenceId;
const { LOW_NOTE, MIDDLE_NOTE, HIGH_NOTE, LONG_REED, MIDDLE_REED, SHORT_REED } = SketchId;
const REEDS_LEAD = need('Se alguma coisa canta na ponte, a ponte merece ser olhada de perto, de dia.', HANGING_REEDS);

export const RIVER_CASE = inquiry({
  title: 'A voz da ponte',
  goal: 'Alguma coisa canta no rio quando anoitece. O que dá para explicar, e o que fica em aberto?',
  level: 'Com várias fontes',
  confidantId: NpcId.CORA,
  puzzles: {
    [PuzzleId.REED_VOICES]: puzzle({
      family: PuzzleFamily.MATH,
      mechanic: Mechanic.ORDER,
      prompt: 'Em que ordem as taquaras soam na canção da ponte?',
      needs: [
        need('A canção tem uma ordem. Dá para ouvir ao anoitecer, ou perguntar a quem tentou pintá-la.', THREE_NOTES, JASMIM_SONG),
        REEDS_LEAD,
        need('Falta saber por que uma voz sai grossa e outra sai fina. Um livro ajuda, e uma família de barqueiros também.', SOUND_CHAPTER, CORA_SIGNALS),
      ],
      pieces: { middle: 'A média', long: 'A comprida', short: 'A curta' },
      pieceSketches: { middle: [MIDDLE_REED], long: [LONG_REED], short: [SHORT_REED] },
      size: 3,
      solutions: [['long', 'short', 'middle']],
      hints: [
        'São duas ordens: a do tamanho das taquaras e a das notas da canção.',
        'Ligue cada tamanho a uma voz. Só depois ponha as vozes na ordem da canção.',
        'A primeira nota da canção é a mais grossa das três.',
      ],
      miss: 'Assoprando nessa ordem, sai outra canção. Compare de novo o tamanho e a voz.',
      solved: 'Comprida, curta, média: voz grossa, voz fina, voz do meio.',
    }),
    [PuzzleId.OLD_SIGNALS]: puzzle({
      family: PuzzleFamily.LOGIC,
      mechanic: Mechanic.MATCH,
      prompt: 'O que dizia cada sinal desenhado no livro da balsa?',
      needs: [
        need('Barqueiros anotavam tudo. Papel antigo costuma parar onde as cartas passam.', FERRY_LOG),
        need('Alguém da praia aprendeu os sinais em família.', CORA_SIGNALS),
      ],
      slots: { first: 'Fina, média, fina', second: 'Grossa, fina, média', third: 'Fina, grossa, média' },
      slotSketches: {
        first: [HIGH_NOTE, MIDDLE_NOTE, HIGH_NOTE],
        second: [LOW_NOTE, HIGH_NOTE, MIDDLE_NOTE],
        third: [HIGH_NOTE, LOW_NOTE, MIDDLE_NOTE],
      },
      pieces: { calm: 'Água calma, pode sair', firm: 'Margem firme, pode encostar', high: 'Água cheia, espere' },
      accepts: { first: ['high'], second: ['firm'], third: ['calm'] },
      hints: [
        'Olhe para a primeira e para a última nota de cada sinal.',
        'A Cora deu duas regras. Cada uma serve para um sinal só.',
        'Quando duas regras acham dois sinais, o terceiro sobra sozinho.',
      ],
      miss: 'Uma das regras da Cora não vale nesse arranjo. Confira uma de cada vez.',
      solved: 'A canção da ponte é um sinal antigo: “margem firme, pode encostar”.',
    }),
    [PuzzleId.WHAT_IS_KNOWN]: puzzle({
      family: PuzzleFamily.INTERPRETATION,
      mechanic: Mechanic.MATCH,
      prompt: 'De onde vem cada coisa que você sabe sobre a voz da ponte?',
      needs: [
        REEDS_LEAD,
        need('Falta ouvir quem jura que não eram só três notas.', TICO_SONG),
        need('Barqueiros anotavam tudo. Papel antigo costuma parar onde as cartas passam.', FERRY_LOG),
      ],
      after: [PuzzleId.REED_VOICES, PuzzleId.OLD_SIGNALS],
      slots: {
        reeds: 'Há taquaras penduradas na ponte',
        signals: 'Os barqueiros tinham três sinais',
        tale: 'A Iara canta para quem respeita o rio',
        still: 'Numa noite sem vento, cantaram uma música inteira',
      },
      pieces: {
        seen: 'Vi de perto',
        written: 'Está num registro antigo',
        told: 'É alguém que conta',
        open: 'Ninguém sabe ainda',
      },
      accepts: { reeds: ['seen'], signals: ['written'], tale: ['told', 'open'], still: ['told', 'open'] },
      hints: [
        'Aqui não se pergunta o que é verdade, e sim como você ficou sabendo.',
        'Volte às pistas e veja a etiqueta de cada uma: observado, relato, registro.',
        'O que só uma pessoa ouviu pode ser um relato ou uma pergunta em aberto. As duas formas valem.',
      ],
      miss: 'Uma dessas coisas chegou até você por outro caminho. As etiquetas das pistas ajudam.',
      solved: 'As três notas têm explicação. A música da noite sem vento, por enquanto, tem só quem a conte.',
    }),
  },
  report: 'Você tem cara de quem ficou até tarde na ponte, {nome}. Senta aí. O que foi que o rio contou?',
  epilogue:
    'As três notas são das taquaras. No sinal dos barqueiros, querem dizer: margem firme, pode encostar. Seu avô as pendurou para quem volta no escuro. A música da noite sem vento continua sem dono.',
  traceLabel: 'Taquaras da ponte',
  tracePlace: { regionId: RegionId.ROAD, column: 40, row: 16 },
  endings: {
    renew: ending(
      'Pedir ajuda dela para trocar a corda velha',
      'Então foi ele. Uma vida inteira de conversa, e nunca me contou que tinha posto sinal na ponte. Segura essa ponta. Nó de barqueiro é assim: firme para quem precisa, fácil para quem vai embora.',
      'A corda nova cheira a mar, e o nó é de barqueiro. Ao lado de “para quem volta no escuro”, sobrou espaço na taquara.',
    ),
    keep: ending(
      'Deixar as taquaras como ele deixou',
      'Faz bem. Um dia a corda arrebenta, e o rio leva. Ele sabia disso quando amarrou. Enquanto não leva, quem volta no escuro ainda escuta onde tem chão.',
      'A corda velha segurou mais uma noite. Um passarinho resolveu que a taquara curta é casa.',
    ),
    share: ending(
      'Levar as duas histórias para a roda de causos',
      'As duas? A da taquara e a da moça do rio? Isso. Não deixe uma engolir a outra. Quem quiser dormir com a taquara, dorme. Quem quiser dormir com a Iara, leva um agasalho.',
      'Penduraram uma plaquinha: “De dia, taquara. De noite, pergunte a quem estiver com você.” A letra é da Celina.',
    ),
  },
});
