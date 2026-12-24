export const selectedItemOf = ({ inventory, selectedSlot }) =>
  inventory[selectedSlot]?.itemId ?? null;
