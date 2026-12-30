import { readFile } from 'node:fs/promises';
import { createService } from './createService.js';
import { readSettings } from './settings.js';

const HOST = '127.0.0.1';

const { keysFile, port, ...settings } = readSettings(process.env);
const keys = JSON.parse(await readFile(keysFile, 'utf8'));
const service = await createService({ ...settings, keys });

process.on('SIGTERM', () => service.close());
service.listen(port, HOST, () => console.log(`Avisos prontos em ${HOST}:${port}.`));
