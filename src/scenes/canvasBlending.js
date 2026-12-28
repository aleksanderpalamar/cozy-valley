const MULTIPLY_OPERATION = 'multiply';

const canMultiply = (context) => {
  const before = context.globalCompositeOperation;
  context.globalCompositeOperation = MULTIPLY_OPERATION;
  const isKnown = context.globalCompositeOperation === MULTIPLY_OPERATION;
  context.globalCompositeOperation = before;
  return isKnown;
};

export const enableMultiply = ({ gameContext, blendModes }, mode) => {
  if (!gameContext || !canMultiply(gameContext)) return;
  blendModes[mode] = MULTIPLY_OPERATION;
};
