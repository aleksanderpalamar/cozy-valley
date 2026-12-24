# Cozy Valley

RPG de fazenda em pixel art para navegador, feito com [Phaser](https://phaser.io/).

## Requisitos

Node.js 22.12 ou superior.

## Comandos

| Comando | Função |
|---|---|
| `npm install` | Instala as dependências |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm test` | Executa os testes do domínio |
| `npm run build` | Gera os arquivos estáticos em `dist/` |
| `npm run preview` | Serve o build localmente |

## Controles

WASD ou setas movem o personagem.

## Organização

- `src/domain`: regras do jogo, sem dependência do Phaser.
- `src/scenes`: cenas e montagem do mundo.
- `src/player`: sprite, animações e movimento do personagem.
- `src/input`: leitura dos controles.
- `public/assets`: tiles de 16 × 16 e sprite sheet do personagem (quadros de 16 × 20).
