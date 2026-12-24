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

| Tecla | Ação |
|---|---|
| WASD ou setas | Move o personagem |
| 1 a 9 (ou clique) | Escolhe o item do inventário |
| Espaço ou E | Usa o item no tile à frente ou conversa com quem está perto |
| Clique em um morador | Conversa, se você estiver perto |
| W/S ou setas, E ou Enter, Esc | Escolhe, confirma e sai, nos diálogos e na loja |

## Cultivo

1. Prepare a terra do canteiro com a enxada.
2. Escolha as sementes e plante.
3. Regue: a planta só cresce enquanto a terra está molhada. Quando ela clarear, regue de novo.
4. Com a planta madura, use qualquer item nela para colher.

## Vila

Siga o caminho a leste da fazenda.

- **Bento**, comerciante: vende sementes e compra a colheita.
- **Dona Amora**, cozinheira: pede rabanetes para a sopa.
- **Tico**, explorador: precisa de uma abóbora, depois da sopa pronta.

O balão `!` indica missão nova e o `✔`, entrega pronta.

O progresso ainda não é salvo ao recarregar a página.

## Organização

- `src/domain`: regras do jogo, sem dependência do Phaser.
- `src/scenes`: cenas e montagem do mundo.
- `src/player`: sprite, animações e movimento do personagem.
- `src/farming`: sessão de cultivo e sua representação visual.
- `src/village`: moradores, conversas, loja e missões.
- `src/hud`: inventário, carteira, missões e painel de conversa.
- `src/gameStore.js`: estado único do jogo.
- `src/input`: leitura dos controles.
- `public/assets`: terreno em tiles de 16 × 16 (`terrain.png`: linha 0 com a grama e, nas demais, os 47 formatos de borda de cada terreno), atlas de objetos (`props`) e personagem (`player.png`, quadros de 28 × 34).
