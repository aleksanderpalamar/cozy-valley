const RECEIVED_SHADE = 0.75;
const OCCLUSION_DEPTH = 0.5;
const VEIL_UV = Object.freeze([0, 0, 1, 1]);

const drawGround = ({ gl, painter, programs, textures }, { rectangle, shared, world, blur }) => {
  gl.disable(gl.BLEND);
  programs.ground.use({ ...shared, uOcclusion: 3, uWorld: world, uDepth: OCCLUSION_DEPTH, uBlur: blur });
  painter.bind([textures.shade, textures.glow, textures.occlusion]);
  painter.rectangle(rectangle);
  painter.flush();
  gl.enable(gl.BLEND);
};

const drawStanding = ({ gl, painter, programs, blank }, { figures, walls, shared }) => {
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  programs.standing.use({ ...shared, uSprite: 0 });
  const drawWall = (wall) => {
    painter.dress(blank);
    painter.rectangle(wall, VEIL_UV, [wall.base, 1, 0, 0]);
  };
  let next = 0;
  figures.forEach((figure) => {
    while (walls[next]?.base <= figure.depth) {
      drawWall(walls[next]);
      next += 1;
    }
    painter.dress(figure.texture);
    painter.rectangle(figure, figure.uv, [figure.base, figure.alpha, RECEIVED_SHADE, (figure.left + figure.right) / 2]);
  });
  walls.slice(next).forEach(drawWall);
  painter.flush();
};

export const drawLight = (kit, { figures, walls, area, rectangle, world, tint, sky, blur }) => {
  const shared = { uArea: area, uView: area, uFlip: 1, uShade: 1, uGlow: 2, uTint: tint, uDirect: sky.strength };
  kit.surfaces.light.open();
  drawGround(kit, { rectangle, shared, world, blur });
  drawStanding(kit, { figures, walls, shared });
};

export const drawVeil = ({ gl, painter, programs, surfaces }, { rectangle, screen }) => {
  gl.blendFunc(gl.DST_COLOR, gl.SRC_COLOR);
  programs.veil.use({ uSprite: 0, uArea: screen, uFlip: -1 });
  painter.dress(surfaces.light.texture);
  painter.rectangle(rectangle);
  painter.flush();
};
