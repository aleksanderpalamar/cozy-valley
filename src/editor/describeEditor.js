import { FAILURE_MESSAGES } from '../failureMessages.js';
import { describeFailure } from '../library/lessonGuide.js';
import { nameFurniture } from '../home/furnitureNames.js';
import { residenceOf } from '../domain/home/residences.js';
import { EditorAction, EditorMode } from './editRequests.js';

const { CONFIRM, TURN, STOW, CANCEL, EXPAND, ADD } = EditorAction;
const GOOD = '✓';
const BAD = '✕';

const button = (action, label, key, isReady = true) => ({ action, label, key, isReady });

const HINTS = Object.freeze({
  [EditorMode.BROWSE]: 'Setas ou mouse: escolher um lugar. O tempo fica parado enquanto você arruma.',
  [EditorMode.CARRY]: 'Setas ou mouse: mudar o lugar. Nada é gasto antes de confirmar.',
  [EditorMode.EXPAND]: 'Nada é gasto antes de confirmar. O que está dentro da casa fica como está.',
});

const describeFound = (found, yard) =>
  yard.canTurn(found)
    ? `${yard.nameOf(found)}: dá para mudar de lugar e girar.`
    : `${yard.nameOf(found)}: dá para mudar de lugar. ${yard.turnNote(found)}`.trim();

const describeBrowse = ({ found }, { yard }) => ({
  title: yard.title,
  notice: {
    mark: null,
    text:
      found === null
        ? 'Aponte para algo que já existe e pegue, ou traga uma peça nova.'
        : describeFound(found, yard),
  },
  buttons: [
    ...(found === null ? [] : [button(CONFIRM, 'Pegar', 'E')]),
    ...(found !== null && yard.canTurn(found) ? [button(TURN, 'Girar', 'R')] : []),
    button(ADD, 'Novo', 'N'),
    button(EXPAND, 'Ampliar casa', 'X'),
    button(CANCEL, 'Sair', 'Esc'),
  ],
});

const describeSize = ({ width, depth, height }) => `${width}×${depth ?? height ?? 1}`;

const describeCarry = ({ item, check, canTurn, stowing }, { yard, state }) => ({
  title: `${item.id === null ? 'Colocar' : 'Mudar de lugar'}: ${yard.nameOf(item)} (${describeSize(yard.sizeOf(item))})`,
  notice: check.ok
    ? { mark: GOOD, text: item.id === null ? 'Cabe aqui.' : 'Cabe aqui. Mudar de lugar não custa nada.' }
    : { mark: BAD, text: describeFailure(state, check) },
  cost: yard.costOf(item),
  buttons: [
    button(CONFIRM, 'Colocar aqui', 'E', check.ok),
    ...(canTurn ? [button(TURN, 'Girar', 'R')] : []),
    ...(stowing === null ? [] : [button(STOW, 'Guardar', 'G', stowing.ok)]),
    button(CANCEL, 'Cancelar', 'Esc'),
  ],
});

const countSpaces = (count) => `${count} ${count === 1 ? 'espaço' : 'espaços'}`;

const listObstacles = (obstacles) =>
  [...new Set(obstacles.map(({ reason }) => reason))].map((reason) => {
    const count = obstacles.filter((obstacle) => obstacle.reason === reason).length;
    return `${BAD} ${countSpaces(count)} ao lado da casa: ${FAILURE_MESSAGES[reason]}`;
  });

const listMisplaced = (misplaced) =>
  misplaced.map((piece) => `${BAD} ${nameFurniture(piece)}: mude de lugar antes da obra.`);

const describeComplete = ({ state }) => ({
  title: residenceOf(state.home).name,
  notice: { mark: GOOD, text: 'A casa já está do maior tamanho.' },
  buttons: [button(CANCEL, 'Voltar', 'Esc')],
});

const describeExpansion = ({ plan }, context) => {
  const { residence, check, obstacles, misplaced, ingredients } = plan;
  if (residence === null) return describeComplete(context);
  return {
    title: `Ampliar casa: ${residence.name}`,
    notice: check.ok
      ? { mark: GOOD, text: `${residence.text} Tudo pronto para a obra.` }
      : { mark: BAD, text: `${residence.text} ${describeFailure(context.state, check)}` },
    pictures: context.drawExpansion(),
    lines: [...listObstacles(obstacles), ...listMisplaced(misplaced)],
    cost: { ingredients, coins: residence.cost.coins },
    buttons: [
      button(CONFIRM, 'Ampliar agora', 'E', check.ok),
      button(CANCEL, 'Voltar', 'Esc'),
    ],
  };
};

const DESCRIBERS = Object.freeze({
  [EditorMode.BROWSE]: describeBrowse,
  [EditorMode.CARRY]: describeCarry,
  [EditorMode.EXPAND]: describeExpansion,
});

export const describeEditor = (view, context) =>
  view && {
    mode: view.mode,
    hint: HINTS[view.mode],
    cost: null,
    pictures: [],
    lines: [],
    ...DESCRIBERS[view.mode](view, context),
  };
