const FIRST_TOOLS = Object.freeze({
  hoe: Object.freeze({ durability: 200, price: 50 }),
  'watering-can': Object.freeze({ durability: 300, price: 60 }),
  axe: Object.freeze({ durability: 150, price: 90 }),
  pickaxe: Object.freeze({ durability: 150, price: 110 }),
  'fishing-rod': Object.freeze({ durability: 80, price: 70 }),
});

const isTool = (slot) => slot !== null && Object.hasOwn(FIRST_TOOLS, slot.itemId);

const separate = (slots) => ({
  slots: slots.map((slot) => (isTool(slot) ? { ...slot, quantity: 1 } : slot)),
  extras: slots
    .filter(isTool)
    .flatMap(({ itemId, quantity }) => Array(quantity - 1).fill({ itemId, quantity: 1 })),
});

const fill = (slots, waiting) => {
  const extras = [...waiting];
  return { slots: slots.map((slot) => slot ?? extras.shift() ?? null), extras };
};

const spread = (containers) => {
  const settled = containers.map(separate).map(({ slots, extras }) => fill(slots, extras));
  return settled.reduce(
    ({ containers: done, extras }, { slots }) => {
      const next = fill(slots, extras);
      return { containers: [...done, next.slots], extras: next.extras };
    },
    { containers: [], extras: settled.flatMap(({ extras }) => extras) },
  );
};

const refund = (balance, extras) =>
  extras.reduce(
    (total, { itemId }) => Math.min(Number.MAX_SAFE_INTEGER, total + FIRST_TOOLS[itemId].price),
    balance,
  );

const createIssuer = () => {
  let lastToolId = 0;
  return {
    get lastToolId() {
      return lastToolId;
    },
    issue(slot) {
      if (!isTool(slot)) return slot;
      lastToolId += 1;
      return { ...slot, durability: FIRST_TOOLS[slot.itemId].durability, toolId: `t${lastToolId}` };
    },
  };
};

export const addDurability = (data) => {
  const { buildings } = data.homestead;
  const { containers, extras } = spread([
    data.inventory,
    data.homeChest,
    ...buildings.map(({ storage }) => storage),
  ]);
  const issuer = createIssuer();
  const [inventory, homeChest, ...storages] = containers.map((slots) => slots.map(issuer.issue));
  return {
    ...data,
    inventory,
    homeChest,
    homestead: {
      ...data.homestead,
      buildings: buildings.map((building, index) => ({ ...building, storage: storages[index] })),
    },
    balance: refund(data.balance, extras),
    lastToolId: issuer.lastToolId,
  };
};
