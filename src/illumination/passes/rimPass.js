import { NO_RIM, readRim } from '../../domain/illumination/rimLight.js';

const VEIL_UV = Object.freeze([0, 0, 1, 1]);
const NO_STEP = Object.freeze([0, 0]);

const frameOf = ([u0, v0, u1, v1]) => [Math.min(u0, u1), v0, Math.max(u0, u1), v1];

const rimOf = ({ isPerson, left, right, base }, lights) =>
  isPerson ? readRim({ x: (left + right) / 2, y: base }, lights) : NO_RIM;

const createBrush = ({ painter, programs, blank }, area) => {
  let worn = null;

  const wear = (rim, uniforms) => {
    if (rim === NO_RIM && worn === NO_RIM) return;
    painter.flush();
    programs.rim.use({ ...uniforms, uSprite: 0, uArea: area, uFlip: 1, uLeft: rim.left, uRight: rim.right, uTop: rim.top });
    worn = rim;
  };

  return {
    drawFigure(figure, rim) {
      wear(rim, { uFrame: frameOf(figure.uv), uStep: figure.texel });
      painter.dress(figure.texture);
      painter.rectangle(figure, figure.uv);
    },
    drawWall(wall) {
      wear(NO_RIM, { uFrame: VEIL_UV, uStep: NO_STEP });
      painter.dress(blank);
      painter.rectangle(wall, VEIL_UV);
    },
  };
};

const drawFigures = (kit, { figures, walls, area }, rims) => {
  const first = rims.findIndex((rim) => rim !== NO_RIM);
  const brush = createBrush(kit, area);
  const covering = walls.filter(({ base }) => base > figures[first].depth);
  let next = 0;
  figures.slice(first).forEach((figure, index) => {
    while (covering[next]?.base <= figure.depth) {
      brush.drawWall(covering[next]);
      next += 1;
    }
    brush.drawFigure(figure, rims[first + index]);
  });
  covering.slice(next).forEach(brush.drawWall);
  kit.painter.flush();
};

export const drawRims = (kit, frame) => {
  const { gl, surfaces } = kit;
  const rims = frame.figures.map((figure) => rimOf(figure, frame.lights));
  if (rims.every((rim) => rim === NO_RIM)) return false;
  surfaces.rim.open();
  gl.disable(gl.BLEND);
  drawFigures(kit, frame, rims);
  gl.enable(gl.BLEND);
  return true;
};

export const drawRimLight = ({ gl, painter, programs, surfaces }, { rectangle, screen }) => {
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  programs.copy.use({ uSprite: 0, uArea: screen, uFlip: -1 });
  painter.dress(surfaces.rim.texture);
  painter.rectangle(rectangle);
  painter.flush();
};
