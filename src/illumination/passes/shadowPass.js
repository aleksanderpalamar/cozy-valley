const TALLEST = 72;
const SHORTEST = 16;
const BROAD = 22;
const MAX_CLIFF = 30;

const drawFigure = (painter, { left, top, right, bottom, base, alpha, uv }, lean) => {
  const rise = Math.min(TALLEST, Math.max(0, base - top));
  const [headX, headY] = [lean.x * rise, base + lean.y * rise];
  const foot = Math.min(1, (base - top) / (bottom - top));
  const [u0, v0, u1, v1] = uv;
  const footV = v0 + (v1 - v0) * foot;
  const place = (x, y, u, v) => painter.vertex(x, y, u, v, alpha, 0, 0, 0);
  place(left + headX, headY, u0, v0);
  place(right + headX, headY, u1, v0);
  place(left, base, u0, footV);
  place(right + headX, headY, u1, v0);
  place(right, base, u1, footV);
  place(left, base, u0, footV);
};

const drawWall = (painter, { left, right, top, base }, lean) =>
  drawFigure(
    painter,
    { left, right, top: Math.max(top, base - MAX_CLIFF), bottom: base, base, alpha: 1, uv: [0, 0, 1, 1] },
    lean,
  );

const isCaster = ({ base, top, left, right, isThin }) => !isThin && (base - top >= SHORTEST || right - left >= BROAD);

export const drawShadows = ({ gl, painter, programs, surfaces, blank }, { figures, walls, area, sky }) => {
  surfaces.shade.open();
  if (sky.strength <= 0) return;
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  programs.silhouette.use({ uSprite: 0, uArea: area, uFlip: 1 });
  figures.filter(isCaster).forEach((figure) => {
    painter.dress(figure.texture);
    drawFigure(painter, figure, sky.lean);
  });
  painter.dress(blank);
  walls.forEach((wall) => drawWall(painter, wall, sky.lean));
  painter.flush();
};
