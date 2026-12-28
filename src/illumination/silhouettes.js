import { NO_SILHOUETTE, readSilhouette } from '../domain/illumination/silhouette.js';

export const createSilhouettes = () => {
  const known = new WeakMap();
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });

  const measure = ({ source, cutX, cutY, cutWidth: width, cutHeight: height }) => {
    if (width === 0 || height === 0) return NO_SILHOUETTE;
    Object.assign(canvas, { width, height });
    context.drawImage(source.image, cutX, cutY, width, height, 0, 0, width, height);
    return readSilhouette(context.getImageData(0, 0, width, height));
  };

  return (frame) => {
    if (!known.has(frame)) known.set(frame, measure(frame));
    return known.get(frame);
  };
};
