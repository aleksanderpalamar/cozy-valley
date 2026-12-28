export const FOUNDING = 1;

const FOUNDED_YEARS_AGO = 109;

export const toFountainYear = (yearsAgo) => FOUNDING + FOUNDED_YEARS_AGO - yearsAgo;

export const bornIn = ({ arrivedAged, bornYear }) =>
  arrivedAged === null ? bornYear : FOUNDING - arrivedAged;

export const ageIn = (person, year) => year - bornIn(person);

export const describeLife = (person) => {
  const { arrivedAged, lastYear } = person;
  if (arrivedAged === null) return `Do Ano ${bornIn(person)} ao Ano ${lastYear} da Fonte.`;
  return `Chegou com ${arrivedAged} anos, no Ano ${FOUNDING}. Viveu até o Ano ${lastYear}.`;
};
