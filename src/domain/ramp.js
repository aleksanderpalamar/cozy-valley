export const readRamp = (points, position) => {
  const nextIndex = points.findIndex(({ at }) => at > position);
  if (nextIndex === 0) return points[0].value;
  if (nextIndex === -1) return points.at(-1).value;
  const from = points[nextIndex - 1];
  const to = points[nextIndex];
  const progress = (position - from.at) / (to.at - from.at);
  return from.value + (to.value - from.value) * progress;
};
