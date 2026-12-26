import { resolvePage } from '../domain/conditions.js';
import { POINTS } from '../domain/points.js';
import { PointAction, closeOption, createOption } from './pointOptions.js';

const turnTo = (label, pointId, page) => createOption(label, PointAction.LEAF, { pointId, page });

export const offerLeaves = (text, pointId) => ({
  text,
  options: [turnTo('Folhear os cadernos', pointId, 0), closeOption()],
});

export const readLeaf = (state, { pointId, page }) => {
  const { leaves } = POINTS[pointId];
  const options = [
    ...(page + 1 < leaves.length ? [turnTo('Virar a página', pointId, page + 1)] : []),
    ...(page > 0 ? [turnTo('Página anterior', pointId, page - 1)] : []),
    closeOption(),
  ];
  return { pointId, text: resolvePage(state, leaves[page]).text, options };
};
