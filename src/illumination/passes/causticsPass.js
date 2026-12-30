const OPEN_WATER = 0.12;

export const drawCaustics = ({ gl, painter, programs, textures }, frame) => {
  const { area, rectangle, world, caustics } = frame;
  if (caustics === null || caustics.strength <= 0) return;
  gl.blendFunc(gl.ONE, gl.ONE);
  programs.caustics.use({
    uSprite: 0,
    uShade: 1,
    uOcclusion: 2,
    uArea: area,
    uView: area,
    uFlip: 1,
    uWorld: world,
    uShine: caustics.color.map((channel) => channel * caustics.strength),
    uHaze: OPEN_WATER,
    uTime: caustics.time,
  });
  painter.bind([textures.shade, textures.occlusion]);
  painter.dress(caustics.texture);
  painter.rectangle(rectangle);
  painter.flush();
};
