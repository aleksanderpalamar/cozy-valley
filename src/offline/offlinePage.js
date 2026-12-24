const SERVICE_UNAVAILABLE = 503;

const OFFLINE_HTML = `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Cozy Valley</title>
    <style>
      body { display: grid; min-height: 100vh; margin: 0; place-items: center; background: #234f36; }
      main { box-sizing: border-box; width: min(440px, 100vw - 32px); padding: 20px; border: 3px solid #83543f; box-shadow: 0 0 0 3px #3a2a3d; background: #f8e8c4; color: #5f3b38; font: 700 14px/1.5 ui-monospace, monospace; }
      h1 { margin: 0; font-size: 18px; }
      a { display: block; padding: 8px 12px; border: 2px solid #a9744a; background: #f3bb5d; color: inherit; text-align: center; text-decoration: none; }
    </style>
  </head>
  <body>
    <main>
      <h1>O vale está sem conexão</h1>
      <p>O jogo ainda não está guardado neste navegador. Conecte-se à internet uma vez para baixá-lo; depois, dá para jogar sem ela. Suas partidas salvas continuam aqui.</p>
      <a href="">Tentar de novo</a>
    </main>
  </body>
</html>`;

export const createOfflinePage = () =>
  new Response(OFFLINE_HTML, {
    status: SERVICE_UNAVAILABLE,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  });
