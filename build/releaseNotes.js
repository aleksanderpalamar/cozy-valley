import { readFile } from 'node:fs/promises';

const FOLDER = new URL('../docs/versoes/', import.meta.url);
const NEWS_TITLE = 'Novidades';
const MAX_HIGHLIGHTS = 6;

const toPlainText = (text) =>
  text
    .replace(/\s*\(#\d+(?:, #\d+)*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const readSections = (markdown) => {
  const [opening, ...sections] = markdown.split(/^## /m);
  return {
    summary: opening.replace(/^# .*\n/, '').trim().split(/\n\s*\n/)[0],
    news: sections.find((section) => section.split('\n')[0].trim() === NEWS_TITLE) ?? '',
  };
};

const listItems = (section) =>
  section
    .split(/^- /m)
    .slice(1)
    .map((item) => toPlainText(item.split(/\n\s*\n/)[0]));

export const parseReleaseNotes = (markdown, version) => {
  if (!markdown.startsWith(`# Cozy Valley v${version}\n`)) {
    throw new Error(`As notas da versão ${version} precisam começar com "# Cozy Valley v${version}".`);
  }
  const { summary, news } = readSections(markdown);
  return {
    version,
    summary: toPlainText(summary),
    highlights: listItems(news).slice(0, MAX_HIGHLIGHTS),
  };
};

export const readReleaseNotes = async (version, folder = FOLDER) => {
  try {
    return parseReleaseNotes(await readFile(new URL(`${version}.md`, folder), 'utf8'), version);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return { version, summary: '', highlights: [] };
  }
};
