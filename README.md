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
| Espaço ou E | Usa o item no tile à frente, conversa com quem está perto ou usa a porta |
| Clique em um morador | Conversa, se você estiver perto |
| W/S ou setas, E ou Enter, Esc | Escolhe, confirma e sai, nos diálogos e na loja |

## Cultivo

1. Prepare a terra do canteiro com a enxada.
2. Escolha as sementes e plante.
3. Regue: a planta só cresce enquanto a terra está molhada. Quando ela clarear, regue de novo.
4. Com a planta madura, use qualquer item nela para colher.

## Regiões

1. **Fazenda do Orvalho**: casa, canteiro e lago.
2. **Estrada para Flora-Lume**: bosque, riacho e ponte.
3. **Vila de Flora-Lume**: praça, casas e moradores.

A casa da fazenda e as cinco casas da vila têm interior: cantina, empório, correio, biblioteca e ateliê. Perto de uma porta, use **E** para entrar ou sair.

As regiões se ligam pelas saídas a leste e a oeste. Inventário, plantas, moedas e missões são mantidos nas viagens, e a plantação continua crescendo em qualquer região.

## Vila

O Bento fica na barraca, a Dona Amora na cantina e o Tico entrega cartas de porta em porta. Eles param quando você chega perto.

- **Bento**, comerciante: vende sementes e compra a colheita.
- **Dona Amora**, cozinheira: pede rabanetes para a sopa.
- **Tico**, carteiro e explorador: precisa de uma abóbora, depois da sopa pronta.

O balão `!` indica missão nova e o `✔`, entrega pronta.

O progresso ainda não é salvo ao recarregar a página.

## Organização

- `src/domain`: regras do jogo, sem dependência do Phaser.
- `src/scenes`: cenas e montagem do mundo.
- `src/player`: sprite, animações e movimento do personagem.
- `src/farming`: sessão de cultivo e sua representação visual.
- `src/world`: passagem entre regiões.
- `src/village`: moradores, conversas, loja e missões.
- `src/hud`: inventário, carteira, missões e painel de conversa.
- `src/gameStore.js`: estado único do jogo.
- `src/input`: leitura dos controles.
- `public/assets`: terreno em tiles de 16 × 16 (`terrain.png`: linha 0 com a grama e, nas demais, os 47 formatos de borda de cada terreno), atlas de objetos (`props`) e personagem (`player.png`, quadros de 28 × 34).
