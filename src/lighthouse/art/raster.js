import { part } from '../../people/pixelGrid.js';

export const raster = (x, y, width, height, inkAt) =>
  part(
    x,
    y,
    Array.from({ length: height }, (_, row) =>
      Array.from({ length: width }, (_, column) => inkAt(column, row) ?? '.').join(''),
    ),
  );

export const disc = (centerX, centerY, radiusX, radiusY, inkAt) =>
  raster(centerX - radiusX, centerY - radiusY, radiusX * 2 + 1, radiusY * 2 + 1, (column, row) => {
    const x = column - radiusX;
    const y = row - radiusY;
    const reach = (x / (radiusX + 0.4)) ** 2 + (y / (radiusY + 0.4)) ** 2;
    return reach <= 1 ? inkAt({ x, y, reach: Math.sqrt(reach) }) : null;
  });
