const SITEMAP = 'sitemap.xml';

const createRobots = (homepage) =>
  `User-agent: *\nAllow: /\n\nSitemap: ${new URL(SITEMAP, homepage).href}\n`;

const createSitemap = (homepage, pages) => {
  const entries = pages.map(({ path }) => `  <url><loc>${new URL(path, homepage).href}</loc></url>`);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
};

export const createCrawlerFiles = (homepage, pages) => ({
  'robots.txt': createRobots(homepage),
  [SITEMAP]: createSitemap(homepage, pages),
});
