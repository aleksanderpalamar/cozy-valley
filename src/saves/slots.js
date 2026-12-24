export const SlotId = Object.freeze({
  FIRST: 'slot-1',
  SECOND: 'slot-2',
  THIRD: 'slot-3',
});

export const SLOT_IDS = Object.freeze(Object.values(SlotId));

export const slotNumber = (slotId) => SLOT_IDS.indexOf(slotId) + 1;
