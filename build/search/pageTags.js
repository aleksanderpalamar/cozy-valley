import { AUTHOR, SCREENSHOTS, SHARE_IMAGE, SITE_NAME } from './siteIdentity.js';

const property = (name, content) => ({ tag: 'meta', attrs: { property: name, content } });

const named = (name, content) => ({ tag: 'meta', attrs: { name, content } });

const addressOf = (homepage, { path }) => new URL(path, homepage).href;

export const createPageTags = (homepage, page) => {
  const address = addressOf(homepage, page);
  return [
    { tag: 'link', attrs: { rel: 'canonical', href: address } },
    property('og:type', 'website'),
    property('og:site_name', SITE_NAME),
    property('og:locale', 'pt_BR'),
    property('og:url', address),
    property('og:title', page.title),
    property('og:description', page.description),
    property('og:image', addressOf(homepage, SHARE_IMAGE)),
    property('og:image:type', SHARE_IMAGE.type),
    property('og:image:width', String(SHARE_IMAGE.width)),
    property('og:image:height', String(SHARE_IMAGE.height)),
    property('og:image:alt', SHARE_IMAGE.alt),
    named('twitter:card', 'summary_large_image'),
  ];
};

const describeGame = ({ homepage, version }, { path, description }) => ({
  '@context': 'https://schema.org',
  '@type': ['VideoGame', 'WebApplication'],
  name: SITE_NAME,
  url: addressOf(homepage, { path }),
  description,
  image: addressOf(homepage, SHARE_IMAGE),
  screenshot: Object.values(SCREENSHOTS).map((image) => addressOf(homepage, image)),
  inLanguage: 'pt-BR',
  genre: ['Simulação', 'RPG', 'Fazenda'],
  playMode: 'SinglePlayer',
  gamePlatform: 'Navegador',
  applicationCategory: 'GameApplication',
  operatingSystem: 'Qualquer um com navegador atual',
  softwareVersion: version,
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'BRL' },
  author: { '@type': 'Person', name: AUTHOR },
});

export const createGameData = (packageInfo, page) => ({
  tag: 'script',
  attrs: { type: 'application/ld+json' },
  children: JSON.stringify(describeGame(packageInfo, page)).replaceAll('<', '\\u003c'),
});

export const renderTag = ({ tag, attrs }) => {
  const list = Object.entries(attrs).map(([name, value]) => `${name}="${value}"`);
  return `<${[tag, ...list].join(' ')}>`;
};
