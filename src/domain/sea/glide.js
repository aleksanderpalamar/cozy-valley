const STILL = 1;

export const glide = (velocity, wanted, { grip, drag }, seconds) => {
  const isPushing = wanted.x !== 0 || wanted.y !== 0;
  const share = 1 - Math.exp(-(isPushing ? grip : drag) * seconds);
  const next = {
    x: velocity.x + (wanted.x - velocity.x) * share,
    y: velocity.y + (wanted.y - velocity.y) * share,
  };
  return !isPushing && Math.hypot(next.x, next.y) < STILL ? { x: 0, y: 0 } : next;
};
