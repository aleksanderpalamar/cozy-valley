const REFLECTED = 0.62;
const LOST_AT = 74;
const LAMP_STREAK = Object.freeze({ width: 5, height: 24, strength: 0.75 });
const VISIBLE_DEPTH = 80;

const fadeAt = (height) => REFLECTED * Math.max(0, 1 - height / LOST_AT);

const drawMirror = (painter, { left, top, right, bottom, base, alpha, uv: [u0, v0, u1, v1] }) => {
  const foot = Math.min(1, (base - top) / (bottom - top));
  const footV = v0 + (v1 - v0) * foot;
  const height = base - top;
  const [near, far] = [fadeAt(0) * alpha, fadeAt(height) * alpha];
  const place = (x, y, u, v, fade) => painter.vertex(x, y, u, v, fade, 0, 0, 0);
  place(left, base, u0, footV, near);
  place(right, base, u1, footV, near);
  place(left, base + height, u0, v0, far);
  place(right, base, u1, footV, near);
  place(right, base + height, u1, v0, far);
  place(left, base + height, u0, v0, far);
};

const drawStreak = (painter, { x, headY, y, color, strength }) => {
  const middle = y + (y - headY);
  const { width, height } = LAMP_STREAK;
  const place = (across, down) =>
    painter.vertex(x + across * width, middle + down * height, across, down, ...color, strength * LAMP_STREAK.strength);
  [[-1, -1], [1, -1], [-1, 1], [1, -1], [1, 1], [-1, 1]].forEach(([across, down]) => place(across, down));
};

export const drawReflections = ({ gl, painter, programs, surfaces }, { figures, lights, area, isNearWater }) => {
  surfaces.mirror.open();
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  programs.mirror.use({ uSprite: 0, uArea: area, uFlip: 1 });
  figures
    .filter(({ left, right, base, top, isImmersed }) =>
      !isImmersed && isNearWater({ left, right, top: base, bottom: base + Math.min(VISIBLE_DEPTH, base - top) }))
    .forEach((figure) => {
      painter.dress(figure.texture);
      drawMirror(painter, figure);
    });
  painter.flush();
  gl.blendFunc(gl.ONE, gl.ONE);
  programs.fan.use({ uArea: area, uFlip: 1 });
  lights
    .filter(({ x, y, isCarried, lift }) =>
      !isCarried && isNearWater({ left: x - 8, right: x + 8, top: y, bottom: y + lift + LAMP_STREAK.height }))
    .forEach((light) => drawStreak(painter, light));
  painter.flush();
};

export const drawWater = (kit, { area, rectangle, screen, world, water }) => {
  const { gl, painter, programs, surfaces, textures } = kit;
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  programs.water.use({
    uSprite: 0,
    uWater: 1,
    uArea: screen,
    uView: area,
    uWorld: world,
    uFlip: -1,
    uSky: water.sky,
    uShine: water.shine,
    uSkyShare: water.skyShare,
    uWave: water.wave,
    uGlint: water.glint,
    uShineX: water.shineX,
    uTime: water.time,
  });
  painter.bind([textures.water]);
  painter.dress(surfaces.mirror.texture);
  painter.rectangle(rectangle);
  painter.flush();
};
