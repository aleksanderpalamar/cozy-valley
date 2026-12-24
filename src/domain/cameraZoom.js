const MIN_VISIBLE_AREA = Object.freeze({ width: 320, height: 180 });
const MIN_ZOOM = 1;

export const resolveCameraZoom = (viewport, world) => {
  const preferredZoom = Math.floor(
    Math.min(viewport.width / MIN_VISIBLE_AREA.width, viewport.height / MIN_VISIBLE_AREA.height),
  );
  const coveringZoom = Math.ceil(
    Math.max(viewport.width / world.width, viewport.height / world.height),
  );
  return Math.max(MIN_ZOOM, preferredZoom, coveringZoom);
};
