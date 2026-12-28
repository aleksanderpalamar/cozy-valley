import { execFileSync } from 'node:child_process';

export const SourceState = Object.freeze({
  EXACT: 'exact',
  CHANGED: 'changed',
  UNKNOWN: 'unknown',
});

const BUILD_INPUTS = Object.freeze([
  'src',
  'public',
  'build',
  'index.html',
  'package.json',
  'package-lock.json',
  'vite.config.js',
  'LICENSE',
  'LICENSES',
  'LICENSING.md',
  'THIRD_PARTY_NOTICES.md',
]);

const runGit = (...options) =>
  execFileSync('git', options, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });

export const readSource = (git = runGit) => {
  try {
    const commit = git('rev-parse', 'HEAD').trim();
    const changes = git('status', '--porcelain', '--', ...BUILD_INPUTS).trim();
    return { state: changes === '' ? SourceState.EXACT : SourceState.CHANGED, commit };
  } catch {
    return { state: SourceState.UNKNOWN, commit: null };
  }
};
