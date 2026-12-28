export const findPiece = ({ furniture }, furnitureId) =>
  furniture.find((piece) => piece.furnitureId === furnitureId) ?? null;

export const updatePiece = (home, furnitureId, changes) => ({
  ...home,
  furniture: home.furniture.map((piece) =>
    piece.furnitureId === furnitureId ? { ...piece, ...changes } : piece,
  ),
});
