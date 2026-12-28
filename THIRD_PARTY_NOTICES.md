# Avisos de terceiros

Os materiais abaixo não são do Cozy Valley e continuam sob as licenças dos seus autores. A GPL e a CC BY-SA do projeto não mudam esses termos.

Conferido na versão 0.58.0, no `package-lock.json` e nos arquivos instalados.

## O que vai junto com o jogo

| Material | Licença | Como chega ao build |
| --- | --- | --- |
| phaser 3.90.0 | MIT | Motor do jogo, inteiro |
| eventemitter3 5.0.4 | MIT | Dentro do Phaser |
| Matter.js | MIT | Dentro do Phaser |
| Earcut 2.2.4 | ISC | Dentro do Phaser |
| Simplify.js | BSD de 2 cláusulas | Dentro do Phaser |
| Conversão de caminhos SVG, de Gavin Kistner | Própria, no estilo BSD | Dentro do Matter.js |
| vite 8.4.6 | MIT | Trecho pequeno que o Vite acrescenta ao JavaScript |
| rolldown 1.6.0 | MIT | Trecho pequeno que o Rolldown acrescenta ao JavaScript |

A Free Software Foundation lista MIT (Expat), ISC e BSD de 2 cláusulas como compatíveis com a GPLv3 ([lista oficial](https://www.gnu.org/licenses/license-list.html)). A licença de Gavin Kistner não está nessa lista. O texto dela permite uso, mudança e redistribuição, e pede aviso e descrição das mudanças; o jogo não usa essa função. O jogo não traz fontes tipográficas, gravações, samples, bibliotecas de sons nem pacotes de arte de terceiros.

## O que só é usado para desenvolver

Não vai no jogo. A lista completa, com versões, está em `package-lock.json`, e o texto de cada licença, na pasta do pacote em `node_modules`.

| Licença declarada | Pacotes |
| --- | --- |
| Apache-2.0 | `detect-libc` 2.1.2, `fake-indexeddb` 6.2.9 |
| BSD-3-Clause | `source-map-js` 1.3.0 |
| ISC | `picocolors` 1.1.1 |
| MIT | `@oxc-project/types` 0.164.0, `@rolldown/binding-*` 1.6.0, `@rolldown/pluginutils` 1.1.2, `fdir` 6.5.0, `fsevents` 2.3.3, `nanoid` 3.3.20, `napi-windows-process-start-time` 0.2.0, `picomatch` 4.0.7, `postcss` 8.5.35, `rolldown` 1.6.0, `tinyglobby` 0.2.17, `vite` 8.4.6 |
| MPL-2.0 | `lightningcss` 1.33.0, `lightningcss-*` 1.33.0 |

## Textos das licenças

### phaser 3.90.0

```text
The MIT License (MIT)

Copyright (c) 2024 Richard Davey, Phaser Studio Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

### eventemitter3 5.0.4

```text
The MIT License (MIT)

Copyright (c) 2014 Arnout Kazemier

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Matter.js

```text
The MIT License (MIT)

Copyright (c) Liam Brummitt and contributors.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

### Earcut 2.2.4

```text
ISC License

Copyright (c) 2016, Mapbox

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.
```

### Simplify.js

```text
Copyright (c) 2017, Vladimir Agafonkin
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are
permitted provided that the following conditions are met:

   1. Redistributions of source code must retain the above copyright notice, this list of
      conditions and the following disclaimer.

   2. Redistributions in binary form must reproduce the above copyright notice, this list
      of conditions and the following disclaimer in the documentation and/or other materials
      provided with the distribution.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY
EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE
COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL,
EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION)
HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR
TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS
SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

### Conversão de caminhos SVG, de Gavin Kistner

```text
Copyright (c), Gavin Kistner (!@phrogz.net)
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions
are met:

1) Redistributions of source code must retain the above copyright
   notice verbatim, and this list of conditions and the following
   disclaimer, either verbatim or through the inclusion of this
   file's url.

2) Redistributions in binary form must reproduce the above copyright
   notice, this list of conditions and the following disclaimer in
   the documentation and/or other materials provided with the
   distribution.

3) You must include in the source code a description of any
   modifications made to the code (including bugfixes).

Neither the names of Gavin Kistner, Refinery Inc., Anark Inc.,
NVIDIA Corporation, nor the names of its contributors may be used to
endorse or promote products derived from this software without
specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
"AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS
FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE
COPYRIGHT OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT,
INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING,
BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT
LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN
ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
POSSIBILITY OF SUCH DAMAGE.
```

### vite 8.4.6

```text
MIT License

Copyright (c) 2019-present, VoidZero Inc. and Vite contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### rolldown 1.6.0

```text
MIT License

Copyright (c) 2024-present VoidZero Inc. & Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Outros créditos registrados no código do Phaser

O Phaser também inclui ou adapta trechos menores e guarda estes créditos nos próprios arquivos. Os marcados com “MIT” têm essa licença declarada ali. Nos outros, o Phaser só cita o autor ou o endereço, e a licença original não foi conferida.

- MIT: trecho de *javascript-algorithms*, Copyright (c) Minko Gechev.
- MIT: *poly-decomp*, de Stefan Hedman.
- MIT: *base64-arraybuffer*, de Niklas von Hertzen, com Richard Davey.
- MIT: leitor do PhysicsEditor, copyright 2018 CodeAndWeb GmbH, de Joachim Grill, com Richard Davey.
- MIT: Copyright 2021 RoboWhale, de Vladislav Forsh.
- MIT: *RBush*, de Vladimir Agafonkin.
- MIT: *Two-Screen/stable*, de Angry Bytes e colaboradores.
- “Use permitted”: teste de polígono convexo, Copyright (c) Paul Bourke.
- *gl-matrix*, de toji; *vecmath*, *klasse* e *line-circle-collision*, de Matt DesLauriers.
- Curvas do *three.js*, por zz85, e interpolações do *three.js*.
- *svg.topoly.js*, de wout; *rvfc-polyfill*, de ThaUnknown; *JSTS*, de Björn Harrtell.
- Trechos de Michael Jackson, tylerjpeterson, Mike Reinstein, mutoo e Jonas Raoni Soares Silva.

## Obras e fontes históricas

- **Antonio Vivaldi**, *As Quatro Estações*: obra em domínio público, lida na edição de Le Cène (Amsterdã, 1725). Source gallica.bnf.fr / Bibliothèque nationale de France. O jogo não inclui nenhuma imagem das partituras. Detalhes em [docs/trilha.md](docs/trilha.md).
- **Folclore e costumes brasileiros**: tradições coletivas. As obras consultadas serviram para conferir fatos e pertencem aos seus autores. Fontes em [docs/lendas.md](docs/lendas.md), [docs/cemiterio.md](docs/cemiterio.md) e [docs/festas.md](docs/festas.md).
- **Sêneca**, *Sobre a Brevidade da Vida*: a obra latina está em domínio público. O jogo apresenta as ideias com palavras próprias, sem copiar tradução.
