import { writeFile } from 'node:fs/promises';
import { createVapidKeys } from './vapid.js';

const [path] = process.argv.slice(2);

if (path === undefined) {
  console.error('uso: node server/createKeys.js <arquivo>');
  process.exitCode = 2;
} else {
  await writeFile(path, JSON.stringify(createVapidKeys()), { mode: 0o600, flag: 'wx' });
  console.log(`Chaves criadas em ${path}.`);
}
