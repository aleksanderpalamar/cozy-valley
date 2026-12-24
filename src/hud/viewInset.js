export const resolveBottomInset = ({ height, hotbar, stick }) => {
  if (stick === null) return 0;
  const isStacked = stick.bottom <= hotbar.top;
  return height - (isStacked ? stick.top : hotbar.top);
};
