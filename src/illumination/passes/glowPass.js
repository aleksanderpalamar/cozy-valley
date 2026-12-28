const HALO_RADIUS = 20;
const HALO_STRENGTH = 0.34;
const HALO_SIDES = 14;

const drawFan = (painter, { origin, points }, radius, [red, green, blue], strength) => {
  points.forEach((point, index) => {
    const next = points[(index + 1) % points.length];
    painter.vertex(origin.x, origin.y, 0, 0, red, green, blue, strength);
    [point, next].forEach(({ x, y }) =>
      painter.vertex(x, y, (x - origin.x) / radius, (y - origin.y) / radius, red, green, blue, strength),
    );
  });
};

const drawBeam = (painter, { rays, color, strength }) =>
  rays.slice(1).forEach((ray, index) => {
    const before = rays[index];
    const place = ({ x, y }, share) => painter.vertex(x, y, 0, share, ...color, strength);
    place(before.from, 0);
    place(ray.from, 0);
    place(before.to, before.share);
    place(ray.from, 0);
    place(ray.to, ray.share);
    place(before.to, before.share);
  });

const circleOf = (x, y, radius) => ({
  origin: { x, y },
  points: Array.from({ length: HALO_SIDES }, (_, index) => {
    const angle = (index / HALO_SIDES) * Math.PI * 2;
    return { x: x + Math.cos(angle) * radius, y: y + Math.sin(angle) * radius };
  }),
});

export const drawGlows = ({ gl, painter, programs, surfaces }, { lights, beams, area }) => {
  surfaces.glow.open();
  if (lights.length + beams.length === 0) return;
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
  programs.fan.use({ uArea: area, uFlip: 1 });
  lights.forEach(({ sight, radius, color, strength }) =>
    sight.forEach((view) => drawFan(painter, view, radius, color, strength / sight.length)),
  );
  beams.forEach((beam) => drawBeam(painter, beam));
  painter.flush();
};

export const drawHalos = ({ gl, painter, programs }, { lights, area }) => {
  const shining = lights.filter(({ isCarried }) => !isCarried);
  if (shining.length === 0) return;
  gl.blendFunc(gl.ONE, gl.ONE);
  programs.fan.use({ uArea: area, uFlip: 1 });
  shining.forEach(({ x, headY, radius, color, strength }) => {
    const size = Math.min(HALO_RADIUS, radius * 0.5);
    drawFan(painter, circleOf(x, headY, size), size, color, strength * HALO_STRENGTH);
  });
  painter.flush();
};
