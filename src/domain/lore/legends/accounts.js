import { FOREST_ACCOUNTS } from './forestAccounts.js';
import { MINE_ACCOUNTS } from './mineAccounts.js';
import { NIGHT_ACCOUNTS } from './nightAccounts.js';
import { WATER_ACCOUNTS } from './waterAccounts.js';

export const ACCOUNTS = Object.freeze(
  Object.fromEntries(
    [...FOREST_ACCOUNTS, ...WATER_ACCOUNTS, ...NIGHT_ACCOUNTS, ...MINE_ACCOUNTS].map((account) => [account.id, account]),
  ),
);
