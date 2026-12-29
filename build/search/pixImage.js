const MARGIN = 4;

export const createPixSvg = (rows) => {
  const size = rows.length + MARGIN * 2;
  const cells = rows.flatMap((row, y) =>
    row.flatMap((isDark, x) => (isDark ? [`M${x + MARGIN} ${y + MARGIN}h1v1h-1z`] : [])),
  );
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">`,
    `<path fill="#fff8e2" d="M0 0h${size}v${size}H0z"/>`,
    `<path fill="#3a2a3d" d="${cells.join('')}"/>`,
    '</svg>',
    '',
  ].join('\n');
};
