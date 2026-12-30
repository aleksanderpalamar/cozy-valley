export const createRateLimit = ({ limit, windowMs, now = Date.now }) => {
  let startedAt = -Infinity;
  let count = 0;

  return () => {
    if (now() - startedAt >= windowMs) {
      startedAt = now();
      count = 0;
    }
    count += 1;
    return count <= limit;
  };
};
