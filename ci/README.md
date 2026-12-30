# Quality Gate

O workflow `.github/workflows/quality-gate.yml` valida todos os PRs, os pushes na branch principal e,
por `workflow_call`, outros workflows, como o de release. O check final tem o nome estável
**Quality Gate** e exige `success` de todos os jobs: falha, cancelamento ou job pulado reprovam.

| Verificação | O que confere |
|---|---|
| Convenções | actionlint, testes do próprio gate, espaços no diff, tamanho dos arquivos, branch e checklist do PR |
| Node | `npm ci`, `npm test`, `npm run test:e2e` e `npm run build` no Node 22.12, a versão mínima do projeto |
| Segurança | Credenciais, dependências e análise estática. Ver [SECURITY-GATE.md](SECURITY-GATE.md) |

Arquivos antigos acima do limite de linhas podem ficar do mesmo tamanho ou diminuir, mas não crescer.
Arquitetura, adequação dos testes e impacto SemVer dependem de revisão humana: o checklist registra
essa avaliação, não a prova.

## Configuração

`ci/gate.toml` guarda branch, limite de linhas, extensões, pastas de terceiros, checklist, jobs
obrigatórios e grupos de revisão. Ao mudar o checklist, mude também o template do PR. Ao criar ou
remover um job, atualize `needs` do `quality-gate` e `jobs_obrigatorios`. Ao renomear um check
obrigatório, atualize o ruleset, ou os PRs ficarão esperando um check que não existe.

## Execução local

Requer Python 3.11 ou superior e Git. As ferramentas são baixadas em versão fixa e conferidas por SHA-256.

```bash
export RUNNER_TEMP=/tmp/quality-gate PYTHONDONTWRITEBYTECODE=1
python3 -m unittest discover -s ci/tests
python3 -m ci.check --base origin/main --worktree
python3 -m ci.security audit --base origin/main
bash ci/actionlint.sh
bash ci/gitleaks.sh
bash ci/osv-scanner.sh
bash ci/semgrep.sh "$RUNNER_TEMP/semgrep" javascript python typescript yaml/github-actions
python3 -m ci.security sarif "$RUNNER_TEMP/semgrep"
```

## Release

Enviar uma tag `vX.Y.Z` inicia `.github/workflows/release.yml`. Ele confere se a tag coincide com
`package.json` e `package-lock.json`, se existe `docs/versoes/X.Y.Z.md` e se o commit está na `main`, repete o Quality Gate, gera o build
e publica a release com três arquivos:

| Arquivo | Conteúdo |
|---|---|
| `cozy-valley.tar.gz` | O site pronto, com `index.html` e `VERSION` na raiz |
| `VERSION` | O número da versão |
| `SHA256SUMS` | Os resumos dos outros dois |

O servidor que hospeda o jogo lê esses nomes na última release: não os mude sem atualizá-lo. Uma
release criada na página do GitHub também funciona, porque cria a tag, e recebe os arquivos no fim do
workflow. Arquivos já publicados não são substituídos: corrija com uma nova PATCH.

Se a publicação parar no meio, rode de novo o job que falhou: arquivos iguais são aproveitados, e só um
rascunho pode ter arquivos trocados. As publicações acontecem uma por vez, e uma versão só vira
*Latest* se nenhuma maior já estiver publicada. O GitHub guarda só uma publicação na fila: com três
tags ao mesmo tempo, uma pode ser cancelada e precisar ser rodada de novo.

O job **Avisar jogadores** espera a versão chegar à produção, confere os arquivos e pede ao serviço de
avisos que notifique quem se inscreveu. Ele não repete avisos já enviados, então pode ser rodado de novo.
Ver [Avisos e atualização](../docs/atualizacoes.md).

```bash
git tag -a vX.Y.Z <commit-na-main> -m 'Cozy Valley X.Y.Z'
git push origin vX.Y.Z
```
