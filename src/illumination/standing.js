import { Depth } from '../scenes/depth.js';

const FIGURES = Object.freeze(['Image', 'Sprite']);
const LOWEST_ALPHA = 0.05;
const BASE_SLACK = 14;

const isStanding = ({ type, visible, alpha, depth }) =>
  visible && depth > 0 && depth < Depth.CLOUD_SHADOW && alpha > LOWEST_ALPHA && FIGURES.includes(type);

const readFigure = (sprite, measure) => {
  const { frame, flipX } = sprite;
  const [scaleX, scaleY] = [Math.abs(sprite.scaleX), Math.abs(sprite.scaleY)];
  const originX = flipX ? 1 - sprite.originX : sprite.originX;
  const left = sprite.x - frame.realWidth * scaleX * originX + frame.x * scaleX;
  const top = sprite.y - frame.realHeight * scaleY * sprite.originY + frame.y * scaleY;
  const bottom = top + frame.cutHeight * scaleY;
  const { foot: solidRows, isThin } = measure(frame);
  const foot = top + solidRows * scaleY;
  const isGrounded = Math.abs(foot - sprite.depth) <= BASE_SLACK;
  return {
    left,
    top,
    right: left + frame.cutWidth * scaleX,
    bottom,
    depth: sprite.depth,
    base: isGrounded ? foot : sprite.depth,
    isThin,
    alpha: sprite.alpha,
    texture: frame.source.glTexture.webGLTexture,
    uv: flipX ? [frame.u1, frame.v0, frame.u0, frame.v1] : [frame.u0, frame.v0, frame.u1, frame.v1],
  };
};

const mayMatter = ({ x, depth }, { left, top, right, bottom }) =>
  x > left - 70 && x < right + 70 && depth > top - 80 && depth < bottom + 130;

export const listStanding = (scene, view, measure) => {
  const figures = [];
  for (const child of scene.children.list) {
    if (child.depth >= Depth.CLOUD_SHADOW) break;
    if (isStanding(child) && mayMatter(child, view)) figures.push(readFigure(child, measure));
  }
  return figures;
};
