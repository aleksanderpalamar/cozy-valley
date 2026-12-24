export const tileKey = ({ column, row }) => `${column},${row}`;

export const reachableTiles = (map) => {
  const visited = new Set();
  const pending = [map.spawn];
  while (pending.length > 0) {
    const { column, row } = pending.pop();
    const key = tileKey({ column, row });
    if ((map.solid[row]?.[column] ?? true) || visited.has(key)) continue;
    visited.add(key);
    pending.push(
      { column: column + 1, row },
      { column: column - 1, row },
      { column, row: row + 1 },
      { column, row: row - 1 },
    );
  }
  return visited;
};
