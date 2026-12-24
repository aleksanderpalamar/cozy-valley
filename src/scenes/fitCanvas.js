const isFitted = ({ canvas, parentSize }) =>
  canvas.width === Math.floor(parentSize.width) && canvas.height === Math.floor(parentSize.height);

export const fitCanvas = (scale) => {
  scale.getParentBounds();
  if (!isFitted(scale)) scale.refresh();
};

export const watchCanvasSize = (game, container) => {
  const observer = new ResizeObserver(() => {
    if (game.isBooted) fitCanvas(game.scale);
  });
  observer.observe(container);
  return () => observer.disconnect();
};
