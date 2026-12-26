export const TOLL_EVERY_MS = 2_400;
export const REST_FRAME = 2;

const SETTLE_MS = 3_600;
const WIDEST = 2;

export const isSwinging = (elapsedMs, tolls) => elapsedMs < tolls * TOLL_EVERY_MS + SETTLE_MS;

const strengthAt = (elapsedMs, tolls) =>
  Math.min(1, 1 - (elapsedMs - tolls * TOLL_EVERY_MS) / SETTLE_MS);

export const swingFrame = (elapsedMs, tolls) => {
  if (!isSwinging(elapsedMs, tolls)) return REST_FRAME;
  const swing = Math.sin((elapsedMs / TOLL_EVERY_MS) * 2 * Math.PI);
  return REST_FRAME + Math.round(swing * WIDEST * strengthAt(elapsedMs, tolls));
};
