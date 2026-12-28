import { createElement } from './elements.js';

const listAhead = (ahead) => {
  if (ahead === null) return [];
  const { name, hint } = ahead;
  return [
    createElement('span', 'cave-sign-ahead', name),
    ...(hint === null ? [] : [createElement('span', 'cave-sign-hint', hint)]),
  ];
};

export const createCaveSign = (container) => ({
  render(sign) {
    container.hidden = sign === null;
    if (sign === null) {
      container.replaceChildren();
      return;
    }
    container.replaceChildren(
      createElement('span', 'cave-sign-level', sign.level),
      createElement('strong', 'cave-sign-name', sign.name),
      ...sign.ways.map((way) => createElement('span', 'cave-sign-way', way)),
      ...listAhead(sign.ahead),
    );
  },
});
