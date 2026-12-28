const SOLID_ALPHA = 153;
const CHANNELS = 4;
const THIN_PIXELS = 110;

export const NO_SILHOUETTE = Object.freeze({ foot: 0, isThin: true });

export const readSilhouette = ({ data, width, height }) => {
  let foot = 0;
  let solid = 0;
  for (let row = 0; row < height; row += 1) {
    for (let column = 0; column < width; column += 1) {
      if (data[(row * width + column) * CHANNELS + 3] < SOLID_ALPHA) continue;
      solid += 1;
      foot = row + 1;
    }
  }
  return { foot, isThin: solid < THIN_PIXELS };
};
