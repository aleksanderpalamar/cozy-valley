import { SourceState } from './sourceRevision.js';

const ENTITIES = Object.freeze({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' });

const escapeHtml = (text) => text.replace(/[&<>"]/g, (character) => ENTITIES[character]);

const describeCommit = (repository, commit) => {
  const address = escapeHtml(`${repository}/tree/${commit}`);
  return `<a href="${address}">${address}</a>`;
};

const describeSource = ({ state, commit }, repository) => {
  switch (state) {
    case SourceState.EXACT:
      return `Código-fonte desta versão, com tudo o que é preciso para gerar o build: ${describeCommit(repository, commit)}`;
    case SourceState.CHANGED:
      return `Este build tem mudanças que ainda não estão em um commit. Ele partiu de ${describeCommit(repository, commit)}. Peça a fonte completa a quem o distribuiu.`;
    default:
      return 'Este build foi gerado fora do Git e não sabe de qual commit saiu. Peça a fonte completa a quem o distribuiu.';
  }
};

const describeDocument = ({ title, text }) =>
  `<h2>${escapeHtml(title)}</h2>\n<pre>${escapeHtml(text)}</pre>`;

export const createLicensePage = ({ version, repository, source, documents }) => `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Licenças de Cozy Valley</title>
<link rel="stylesheet" href="./licencas/licencas.css">
</head>
<body>
<h1>Licenças de Cozy Valley ${escapeHtml(version)}</h1>
<ul>
<li>Código-fonte do jogo: <a href="./licencas/GPL-3.0.txt">GNU GPL versão 3</a> (GPL-3.0-only)</li>
<li>Conteúdo criativo original: <a href="./licencas/CC-BY-SA-4.0.txt">CC BY-SA 4.0</a> (CC-BY-SA-4.0)</li>
<li>Materiais de terceiros e obras históricas: termos próprios ou domínio público, como explicado abaixo</li>
</ul>
<p>O programa vem sem nenhuma garantia, nos limites da lei.</p>
<p>${describeSource(source, repository)}</p>
<p><a href="./">Voltar ao jogo</a></p>
${documents.map(describeDocument).join('\n')}
</body>
</html>
`;
