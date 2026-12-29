import { createElement } from './elements.js';

const MARGIN = 4;
const LIGHT = '#fff8e2';
const DARK = '#3a2a3d';

export const createQrCanvas = (rows, label) => {
  const size = rows.length + MARGIN * 2;
  const canvas = createElement('canvas', 'qr-code');
  Object.assign(canvas, { width: size, height: size });
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', label);
  const context = canvas.getContext('2d');
  context.fillStyle = LIGHT;
  context.fillRect(0, 0, size, size);
  context.fillStyle = DARK;
  rows.forEach((row, y) =>
    row.forEach((isDark, x) => {
      if (isDark) context.fillRect(x + MARGIN, y + MARGIN, 1, 1);
    }),
  );
  return canvas;
};
