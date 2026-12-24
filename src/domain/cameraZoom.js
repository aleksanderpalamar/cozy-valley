const MIN_VISIBLE_AREA = Object.freeze({ width: 384, height: 216 });
const DEFAULT_MIN_ZOOM = 1;

export const resolveCameraZoom = (viewport, world, minZoom = DEFAULT_MIN_ZOOM) => {
  const preferredZoom = Math.floor(
    Math.min(viewport.width / MIN_VISIBLE_AREA.width, viewport.height / MIN_VISIBLE_AREA.height),
  );
  const coveringZoom = Math.ceil(
    Math.max(viewport.width / world.width, viewport.height / world.height),
  );
  return Math.max(minZoom, preferredZoom, coveringZoom);
};
