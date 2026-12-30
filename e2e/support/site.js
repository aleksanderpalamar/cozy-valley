import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const TYPES = {
  '': 'text/plain',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
};
const API = '/api/avisos';

const forward = async (request, response, service) => {
  const chunks = await request.toArray();
  const answer = await fetch(service + request.url.slice(API.length), {
    method: request.method,
    headers: { 'content-type': request.headers['content-type'] ?? '' },
    body: chunks.length > 0 ? Buffer.concat(chunks) : undefined,
  });
  response.writeHead(answer.status, { 'content-type': 'application/json' });
  response.end(Buffer.from(await answer.arrayBuffer()));
};

export const startSite = async (t, { root, version, service = null }) => {
  const site = { version, breaks: () => false };

  const respond = async (request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    if (site.breaks(pathname)) return request.socket.destroy();
    if (pathname.startsWith(API) && service) return forward(request, response, service);
    const path = normalize(pathname === '/' ? '/index.html' : pathname);
    try {
      const content = await readFile(join(root, site.version, path));
      response.writeHead(200, {
        'content-type': TYPES[extname(path)] ?? 'application/octet-stream',
        'cache-control': 'no-cache',
      });
      return response.end(content);
    } catch {
      return response.writeHead(404).end();
    }
  };

  const server = createServer((request, response) =>
    respond(request, response).catch(() => request.socket.destroy()),
  );
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });
  return Object.assign(site, { origin: `http://localhost:${server.address().port}` });
};
