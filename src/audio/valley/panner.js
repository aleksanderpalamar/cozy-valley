export const createPanner = (context, pan) => {
  if (typeof context.createStereoPanner !== 'function') {
    return { node: context.createGain(), moveTo() {} };
  }
  const node = context.createStereoPanner();
  node.pan.value = pan;
  return {
    node,
    moveTo: (next, seconds) => node.pan.setTargetAtTime(next, context.currentTime, seconds),
  };
};
