import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

export const WORKER_FILE = 'sw.js';

const SHELL_FILE = 'index.html';
const SHELL_PATH = '';
const VERSION_LENGTH = 12;

const listFiles = async (directory) => {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile())
    .map(({ parentPath, name }) => relative(directory, join(parentPath, name)).split(sep).join('/'))
    .filter((path) => path !== WORKER_FILE);
};

const describeFile = async (directory, path) => {
  const content = await readFile(join(directory, path));
  return {
    path: path === SHELL_FILE ? SHELL_PATH : path,
    integrity: `sha256-${createHash('sha256').update(content).digest('base64')}`,
  };
};

const compareText = (first, second) => {
  if (first === second) return 0;
  return first < second ? -1 : 1;
};

export const describeBuild = async (directory, packageVersion) => {
  const paths = await listFiles(directory);
  const files = await Promise.all(paths.map((path) => describeFile(directory, path)));
  files.sort((first, second) => compareText(first.path, second.path));
  const digest = createHash('sha256').update(JSON.stringify(files)).digest('hex');
  return { version: `${packageVersion}-${digest.slice(0, VERSION_LENGTH)}`, files };
};
