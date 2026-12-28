import { PRODUCE, Produce, RuleKind, baskets, countIn } from '../../domain/minigames/baskets.js';
import { SoundCue } from '../../domain/soundscape/soundCues.js';
import { createBasketBoard } from '../art/basketBoard.js';
import { MoveKind, REVIEW_DONE, askAgain, count, createTool } from '../moves.js';

const WORDS = Object.freeze({
  [Produce.PUMPKIN]: Object.freeze({ label: 'Abóbora', one: 'abóbora', many: 'abóboras' }),
  [Produce.TURNIP]: Object.freeze({ label: 'Nabo', one: 'nabo', many: 'nabos' }),
  [Produce.KALE]: Object.freeze({ label: 'Couve', one: 'couve', many: 'couves' }),
});
const PARTS = Object.freeze({ 2: 'metade', 3: 'um terço', 4: 'um quarto' });

const manyOf = (kind) => WORDS[kind].many;
const joinNames = (kinds) => kinds.map(manyOf).join(' e ');

const describeRule = (rule) => {
  switch (rule.type) {
    case RuleKind.PART:
      return `${PARTS[rule.divisor]} de ${manyOf(rule.kind)}`;
    case RuleKind.TIMES:
      return `${count(rule.by, WORDS[rule.kind].one, WORDS[rule.kind].many)} para cada ${WORDS[rule.of].one}`;
    case RuleKind.SAME:
      return `${joinNames(rule.kinds)} na mesma quantidade`;
    default:
      return `sem ${WORDS[rule.kind].one}`;
  }
};

const describeWish = ({ name, size, rules }) => `${name}: ${size} ao todo, ${rules.map(describeRule).join('; ')}.`;

const explainRule = (rule, size) => {
  switch (rule.type) {
    case RuleKind.PART:
      return `Reparta ${size} em ${rule.divisor} montes iguais: um monte é de ${manyOf(rule.kind)}, com ${size / rule.divisor}.`;
    case RuleKind.TIMES:
      return `Pegue em grupinhos: 1 ${WORDS[rule.of].one} e ${count(rule.by, WORDS[rule.kind].one, WORDS[rule.kind].many)} de cada vez.`;
    case RuleKind.SAME:
      return `Ponha uma rodada por vez, um de cada: ${joinNames(rule.kinds)}. Assim ninguém fica na frente.`;
    default:
      return `Esta vai sem ${WORDS[rule.kind].one}. Quem vai receber não come, e a cesta foi pensada para essa casa.`;
  }
};

const readWish = (play) => baskets.wishesOf(play)[play.cursor];

const listHints = (play) => {
  const { size, rules } = readWish(play);
  return rules.map((rule) => explainRule(rule, size));
};

const apply = (play, { kind, pieceId }) => {
  switch (kind) {
    case MoveKind.ADD:
      return baskets.add(play, pieceId);
    case MoveKind.EMPTY:
      return baskets.empty(play);
    default:
      return play;
  }
};

const listTools = (play) => {
  const left = baskets.leftOf(play);
  return [
    ...PRODUCE.map((kind) =>
      createTool(WORDS[kind].label, MoveKind.ADD, {
        pieceId: kind,
        owned: left[kind],
        isAvailable: left[kind] > 0,
      }),
    ),
    createTool('Esvaziar esta cesta', MoveKind.EMPTY, {
      isAvailable: countIn(play.baskets[play.cursor]) > 0,
    }),
  ];
};

export const basketDesk = Object.freeze({
  game: baskets,
  title: 'Cestas da colheita',
  instructions:
    'Três cestas para encher: uma vai para o farol, outra para as ruínas, e a terceira fica na praça, para quem passar. Cada casa pediu do seu jeito.\n\nTudo o que está na mesa é da comunidade. Nada sai da sua mochila.',
  cue: SoundCue.PICKUP,
  checkLabel: 'Conferir as cestas',
  finishLabel: 'Entregar assim mesmo',
  createBoard: createBasketBoard,
  listTools,
  apply,
  describePlace: (play) => describeWish(readWish(play)),
  hint: (play, given) => {
    const hints = listHints(play);
    return hints[given % hints.length];
  },
  review(play) {
    const mistakes = baskets.findMistakes(play);
    if (mistakes.length === 0) return REVIEW_DONE;
    const { name } = baskets.wishesOf(play)[mistakes[0]];
    return {
      ...askAgain(`${name}: ainda não está do jeito que a casa pediu. Dá para ajeitar com calma ou entregar assim mesmo.`),
      play: baskets.select(play, mistakes[0]),
    };
  },
  conclude: (_play, { isRight }) =>
    isRight
      ? 'As três cestas ficaram do jeito que cada casa pediu, e a mesa ficou vazia na medida. Bento amarrou os laços e perdeu a conta dos nós.'
      : 'As cestas seguiram viagem. Bento completou uma daqui, trocou um nabo dali e disse que cesta boa é a que chega.',
});
