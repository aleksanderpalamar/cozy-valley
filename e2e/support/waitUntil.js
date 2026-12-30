const STEP_MS = 100;
const LIMIT_MS = 20_000;

export const waitUntil = async (check, description, explain = async () => '') => {
  const limit = Date.now() + LIMIT_MS;
  while (Date.now() < limit) {
    const result = await check();
    if (result) return result;
    await new Promise((resolve) => setTimeout(resolve, STEP_MS));
  }
  throw new Error(`Esperei demais por: ${description}. ${await explain()}`);
};
