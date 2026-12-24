# Cozy Valley

RPG de fazenda em pixel art para navegador, feito com [Phaser](https://phaser.io/).

## Requisitos

Node.js 22.12 ou superior.

## Comandos

| Comando | Função |
|---|---|
| `npm install` | Instala as dependências |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm test` | Executa os testes do domínio e do armazenamento |
| `npm run build` | Gera os arquivos estáticos em `dist/` |
| `npm run preview` | Serve o build localmente |

## Controles

| Tecla | Ação |
|---|---|
| WASD ou setas | Move o personagem |
| 1 a 9, 0, - e = (ou clique) | Escolhe o item do inventário |
| Espaço ou E | Usa o item no tile à frente, conversa com quem está perto, examina, coleta ou usa a porta |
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
4. **Ruínas de Alto-Lume**: ao norte da estrada, com a praça antiga, o mural e o sino.
5. **Gruta dos Ecos**: ao norte das ruínas, escura, com cristais, cogumelos-lume e a nascente.
6. **Praia da Maré Mansa**: a leste da vila e na outra ponta da gruta, com o farol, conchas e lavanda.

A casa da fazenda e as cinco casas da vila têm interior: cantina, empório, correio, biblioteca e ateliê. Perto de uma porta, use **E** para entrar ou sair.

As regiões se ligam pelas saídas nas bordas do mapa, sempre nos dois sentidos, e formam uma volta: estrada, ruínas, gruta, praia e vila. Inventário, plantas, moedas e missões são mantidos nas viagens, e a plantação continua crescendo em qualquer região.

## Vila

O Bento fica na barraca, a Dona Amora na cantina e o Tico entrega cartas de porta em porta. Os outros moradores andam entre as regiões e se encontram pelo caminho. Todos param quando você chega perto.

- **Bento**, comerciante: vende sementes e compra a colheita.
- **Dona Amora**, cozinheira: pede rabanetes para a sopa.
- **Tico**, carteiro e explorador: precisa de uma abóbora, depois da sopa pronta.

- **Celina**, bibliotecária; **Jasmim**, florista; **Nilo**, restaurador das ruínas; **Cora**, guardiã do farol; **Pingo**, catador de conchas; **Breu**, lampioneiro da gruta.

Em **Conversar**, cada morador fala dos vizinhos que conhece e dos assuntos que você já descobriu, com a própria opinião.

O balão `!` indica missão nova e o `✔`, entrega pronta.

## Exploração

- Um brilho marca o que ainda não foi examinado. Chegue perto e use **E**.
- Conchas, lavanda-do-mar, cogumelos-lume e cristais de orvalho podem ser colhidos e nascem de novo depois de alguns minutos.
- As descobertas viram anotações no **caderno do avô**, na estante de casa. Não há ordem certa.

### Ampliar a história

- `src/domain/lore/facts.js`: o que pode ser descoberto.
- `src/domain/lore/relations.js`: quem conhece quem, com a visão dos dois lados.
- `src/domain/lore/*Knowledge.js`: o que cada morador sabe e se viu, acredita ou duvida.
- `src/domain/lore/*Points.js`: objetos que podem ser examinados.
- `src/domain/npcSchedules.js`: paradas da rotina; o caminho entre elas é calculado.

Os testes acusam morador citando quem não conhece, fato sem origem e rota bloqueada.

## Progresso

O menu inicial tem **Novo jogo** e **Continuar**, com três slots independentes. Cada slot mostra onde a partida parou, quando foi salva e as moedas, e pode ser excluído.

Durante a partida, o jogo salva sozinho no slot ativo, em IndexedDB: logo após cada mudança importante, a cada 5 segundos e ao sair da página. Ao continuar, a partida volta à mesma região e posição. As plantas não crescem enquanto o jogo está fechado.

O botão abaixo das moedas mostra o estado do salvamento e abre o menu para salvar em um slot, exportar e importar backups ou voltar ao menu inicial. Salvar em outro slot faz dele o slot ativo. Limpar os dados do navegador apaga a partida, então guarde um backup de vez em quando.

- **Cópia anterior**: se o save atual estiver danificado, o jogo recupera o anterior.
- **Save único das versões anteriores**: vai para o primeiro slot ao abrir o jogo.
- **Save ilegível ou de versão mais nova**: nada é apagado sem a sua confirmação.
- **Duas abas no mesmo slot**: só a que salvou por último continua gravando; a outra avisa.

### Mudar o formato

- **Save** (`src/saves/saveMigrations.js`): aumente `SAVE_VERSION` e registre em `SAVE_MIGRATIONS`, com o número da versão antiga, a função que converte os dados para a seguinte.
- **Banco** (`src/saves/databaseSchema.js`): acrescente uma função ao fim de `DATABASE_UPGRADES`; a versão do banco é o tamanho da lista.

## Sem internet

Depois da primeira visita com conexão, quando o menu inicial mostrar **Pronto para jogar sem internet**, o jogo inteiro abre e funciona offline. O navegador só permite isso em `localhost` ou em um endereço **HTTPS**; em HTTP comum, o jogo funciona, mas precisa do servidor.

- **Atualizações**: a versão nova é baixada em segundo plano e só fica disponível completa. O botão **Atualizar agora** aparece no menu inicial, nunca durante a partida, e exige que as outras abas do jogo estejam fechadas. Fechar todas as abas também aplica a atualização na próxima visita.
- **Falhas**: se a atualização não baixar inteira, o jogo segue na versão atual.
- **Saves**: ficam no IndexedDB, separados do cache do jogo. Atualizar ou apagar o cache não mexe neles.

O Service Worker só existe no build de produção. Para testar, use `npm run build` e `npm run preview`.

Ao publicar, envie todo o conteúdo de `dist/` sem alterar os arquivos: cada um é conferido por assinatura antes de entrar no cache. Evite que o servidor mande guardar o `sw.js` por muito tempo.

## Organização

- `src/domain`: regras do jogo, sem dependência do Phaser.
- `src/scenes`: cenas e montagem do mundo.
- `src/player`: sprite, animações e movimento do personagem.
- `src/farming`: sessão de cultivo e sua representação visual.
- `src/world`: passagem entre regiões e interações.
- `src/exploration`: pontos de interesse, coletas e caderno.
- `src/village`: moradores, conversas, loja e missões.
- `src/hud`: inventário, carteira, missões e painel de conversa.
- `src/saves`: formato, validação, migração e gravação da partida.
- `src/offline`: Service Worker, cache versionado e avisos de atualização.
- `build`: plugin do Vite que gera o `sw.js` com a lista de arquivos do build.
- `src/gameStore.js`: estado único do jogo.
- `src/input`: leitura dos controles.
- `public/assets`: terreno em tiles de 16 × 16 (`terrain.png`: linha 0 com a grama e, nas demais, os 47 formatos de borda de cada terreno), atlas de objetos (`props`) e personagem (`player.png`, quadros de 28 × 34).
