# Licenciamento do Cozy Valley

Copyright (C) 2026 Aleksander Palamar

O Cozy Valley usa duas licenças. Cada uma cobre uma parte, e uma não substitui a outra:

| Parte | Licença | Identificador SPDX | Texto |
| --- | --- | --- | --- |
| Código-fonte próprio | GNU General Public License, somente a versão 3 | `GPL-3.0-only` | [LICENSE](LICENSE) |
| Conteúdo criativo original | Creative Commons Atribuição-CompartilhaIgual 4.0 Internacional | `CC-BY-SA-4.0` | [LICENSES/CC-BY-SA-4.0.txt](LICENSES/CC-BY-SA-4.0.txt) |
| Materiais de terceiros e obras históricas | As dos seus autores, ou domínio público | – | [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) |

*In English: the game's own source code is GPL-3.0-only; its original creative content (art, maps, texts, characters, lore, music and sounds) is CC-BY-SA-4.0; third-party and public domain materials keep their own terms.*

As licenças dão permissões; não transferem a titularidade. Elas valem na medida em que o projeto tem direitos sobre cada material. Em caso de diferença, valem os textos oficiais, não este resumo.

## O que você pode fazer

As duas licenças permitem usar, estudar, copiar, modificar e redistribuir, **inclusive para fins comerciais**.

- **Código:** quem recebe de você uma versão do jogo, modificada ou não, tem direito ao código-fonte correspondente, sob a GPLv3. Entregar o jogo pelo navegador também é distribuir, porque o JavaScript vai para o aparelho de quem joga.
- **Conteúdo criativo:** ao compartilhar, dê o crédito, aponte a licença e diga o que mudou. Adaptações compartilhadas usam a mesma licença ou uma compatível.
- **Uso privado:** mudar o jogo só para você, sem distribuir nem compartilhar, não obriga a publicar nada.

Sugestão de crédito: “Cozy Valley, de Aleksander Palamar, https://github.com/aleksanderpalamar/cozy-valley, CC BY-SA 4.0”, com a lista do que você mudou.

## O que cada licença cobre

A extensão do arquivo não decide a licença. O que decide é o papel do conteúdo.

### GPL-3.0-only

| Onde | O quê |
| --- | --- |
| `src/` | Regras, telas, sistemas de desenho e de luz, shaders, sintetizadores, geradores de pixel art e de som, estilos |
| `build/`, `vite.config.js` | Ferramentas que geram o jogo |
| `ci/`, `.github/`, `.gitignore` | Verificações de qualidade |
| `tests/` | Testes e seus dados |
| `index.html`, `public/manifest.webmanifest`, `package.json`, `package-lock.json` | Página e metadados |
| `README.md`, `AGENTS.md`, `LICENSING.md`, `THIRD_PARTY_NOTICES.md` | Documentos que acompanham o código, menos os textos de terceiros |

### CC-BY-SA-4.0

| Onde | O quê |
| --- | --- |
| `public/assets/`, `public/icons/` | Sprites, terrenos, objetos, ícones e logotipo, com os mapas de recorte em `.json` |
| `public/divulgacao/`, textos de `build/search/` | Capturas do jogo e textos da página de apresentação |
| `docs/` | Textos dos documentos. Trechos de código dentro deles são `GPL-3.0-only` |
| Imagens, músicas e sons que o jogo gera ao rodar | O resultado, não o programa que o gera |
| Conteúdo criativo guardado dentro de `src/` | Veja a seguir |

## Arquivos com as duas partes

Parte da arte, dos textos e da música está escrita em arquivos JavaScript. Nesses arquivos, **o código é `GPL-3.0-only`** (funções, estruturas, importações e formato dos dados) e **a expressão criativa é `CC-BY-SA-4.0`** (as frases, o desenho formado pelos pixels e cores, a planta do lugar, a melodia).

| Conteúdo criativo | Onde está, principalmente |
| --- | --- |
| Falas, história, moradores e lendas | `src/domain/lore/`, `src/domain/legends/`, `src/domain/prologue/`, `src/domain/inquiry/`, `src/domain/festival/`, `src/domain/dining/tableTalk.js` |
| Livros | `src/library/books/` |
| Mapas | arquivos `*Rows.js` e pastas `rows/` e `layouts/` em `src/domain/`, `src/domain/home/homeMap.js` |
| Desenhos em dados ou em instruções de pintura | pastas `art/` em `src/`, `src/people/`, `src/flora/`, `src/sleep/` |
| Músicas | `src/music/scores/`, `src/audio/score.js` |
| Efeitos e ambientes sonoros | `src/audio/valley/recipes/`, `src/audio/valley/bedRecipes.js` |

A regra vale para frases, desenhos e mapas originais que estejam em outros arquivos de `src/` e em `index.html`. Nomes técnicos, mensagens de erro, números de equilíbrio e regras do jogo fazem parte do código.

**Combinar as duas partes.** A Creative Commons declara a CC BY-SA 4.0 [compatível com a GPLv3 em um só sentido](https://creativecommons.org/share-your-work/licensing-considerations/compatible-licenses/): uma adaptação de material CC BY-SA 4.0 pode ser licenciada sob a GPLv3, mas código GPLv3 não pode passar para CC BY-SA. Quem modifica o jogo inteiro pode se apoiar nisso. Quem só aproveita a arte ou os textos segue a CC BY-SA 4.0.

## Origem e autoria

- O histórico do Git registra uma única pessoa como autora de commits. Não há contribuições de outras pessoas, e o repositório não tinha licença antes da versão 0.58.0. Nenhuma permissão anterior foi alterada.
- O código, a arte, os textos e a música foram feitos com ajuda de IA (Claude, da Anthropic), sob a direção do mantenedor, como registram os commits. A proteção autoral de material feito assim varia entre países. O projeto não afirma ter exclusividade sobre todo resultado.
- As imagens de `public/assets/` e `public/icons/` foram desenhadas por scripts feitos para o projeto, que não estão no repositório. Os arquivos PNG são a forma que o projeto mantém e edita hoje. Nenhum pacote de arte de terceiros foi usado.

## Música

- **Vivaldi.** *As Quatro Estações* está em domínio público, e o projeto não reivindica nada sobre a obra. Só as contribuições próprias dos arranjos em 8 bits (cortes, vozes acrescentadas, timbres e percussão), na medida em que são protegíveis, são `CC-BY-SA-4.0`. São as oito peças `spring*`, `summer*`, `autumn*` e `winter*` de `src/music/scores/`. A fonte histórica está em [docs/trilha.md](docs/trilha.md).
- **Peças originais do projeto.** O tema da abertura (`src/audio/score.js`), *Alto da Saudade* (`src/music/scores/cemetery.js`) e a roda da festa de inverno (`src/music/scores/communityDance.js`) são `CC-BY-SA-4.0`.
- Os sintetizadores e o tocador são `GPL-3.0-only`.

## Folclore e história

Saci, Curupira, Iara e as outras lendas são tradições coletivas. Costumes, fatos históricos e obras em domínio público também não pertencem ao projeto. A licença cobre só a redação, os desenhos e a ficção criados para o jogo. As fontes estão em [docs/lendas.md](docs/lendas.md), [docs/cemiterio.md](docs/cemiterio.md) e [docs/festas.md](docs/festas.md).

## Nome e logotipo

As licenças autorais não concedem direitos de marca. Se houver direitos de marca sobre o nome ou o logotipo Cozy Valley, eles não fazem parte destas permissões. O projeto não declara nenhum registro.

## Distribuir o jogo

O build leva tudo isto para `licencas.html` e para a pasta `licencas/`: os dois textos oficiais, este documento, os avisos de terceiros e o endereço do commit de onde ele saiu. O Service Worker guarda esses arquivos com o jogo, e eles abrem sem internet. Não os retire do servidor.

A branch `main` muda, por isso ela não serve como fonte de uma versão publicada. Ao publicar:

1. Faça o commit de tudo e crie uma tag com a versão, como `v0.58.0`.
2. Envie o commit e a tag para o repositório público.
3. Gere o build a partir da tag, com `npm ci` e `npm run build`. Se houver mudanças sem commit, o build avisa.
4. Abra `licencas.html` no endereço publicado e confira se o link do código-fonte funciona.
5. Mantenha o commit disponível enquanto a versão estiver no ar.

Se você distribui uma versão modificada, troque `repository.url` em `package.json` pelo endereço do seu código e informe as suas mudanças.

O campo `license` do `package.json` descreve só o código. Ele não classifica a arte, os textos nem a música.
