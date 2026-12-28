export const splitByOpening = (box, opening) => {
  if (opening <= 0) return [box];
  const middle = (box.left + box.right) / 2;
  const [first, second] = [middle - opening / 2, middle + opening / 2];
  if (first <= box.left) return [];
  return [
    { ...box, right: first },
    { ...box, left: second },
  ];
};
