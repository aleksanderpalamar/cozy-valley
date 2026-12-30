# Avisos e atualização

Como o jogo avisa que saiu uma versão nova e como a pessoa atualiza sem perder nada.

## Regras

1. Quem decide quando atualizar é a pessoa. O jogo nunca recarrega sozinho durante a partida.
2. Atualizar só acontece depois de gravar a partida **e ler a gravação de volta**. Se algo falhar, a versão atual continua aberta.
3. A versão nova só é oferecida quando todos os arquivos dela já estão no aparelho e conferidos.
4. Avisos são opcionais, desligados até a pessoa escolher, e servem só para versões novas. Não há propaganda nem medição de uso.
5. O aviso sai uma vez por versão estável, depois que ela está no ar.

## Visão geral

```text
tag vX.Y.Z → Release (GitHub Actions)
  version → quality → build → publish → notify
                                          │ espera a produção mostrar a versão
                                          │ confere os arquivos do site com os do pacote
                                          ▼
                        POST /api/avisos/versoes (identidade do GitHub)
                                          │
                 serviço de avisos (mesmo servidor e endereço do jogo)
                                          │ Web Push cifrado, assinado com VAPID
                                          ▼
           Google, Mozilla, Apple ou Microsoft → Service Worker → notificação
```

O jogo também procura versão nova ao abrir, ao voltar do segundo plano e quando a internet volta. Quem não ativa os avisos atualiza do mesmo jeito.

| Parte | Onde |
|---|---|
| Convite, ativar e desativar avisos | `src/push` |
| Painel de atualização e gravação segura | `src/update`, `src/saves/autosave.js` |
| Recebimento, toque na notificação e cache | `src/offline` |
| Serviço de inscrições e envio | `server` |
| Conferência da produção e disparo | `ci/production.py`, `ci/notify.py`, `.github/workflows/release.yml` |
| Notas de cada versão | `docs/versoes` |

## No jogo

- **Convite**: aparece no menu inicial quando o jogo está instalado, com **Ativar notificações** e **Agora não**. A permissão do navegador só é pedida depois do primeiro botão. Não depende do evento de instalação: basta abrir o jogo pelo ícone. A resposta fica guardada no aparelho e o convite não se repete.
- **Configurações → Atualizações**: mostra a versão instalada, procura versão nova e liga ou desliga os avisos.
- **Painel**: versão instalada, versão disponível, novidades, **Atualizar agora** e **Mais tarde**. No menu inicial ele abre sozinho uma vez. Durante a partida aparece só um aviso no canto; o painel abre pelas Configurações ou ao tocar na notificação.
- **Mais tarde**: o painel não volta a abrir sozinho. Quando todas as janelas do jogo são fechadas, o próprio navegador troca a versão, e o jogo já abre atualizado da próxima vez. O painel avisa isso.

### Ao tocar em Atualizar agora

1. A partida é gravada, inclusive o que estava na fila.
2. A gravação é lida de volta do IndexedDB e comparada com a partida aberta.
3. O Service Worker novo confere se há outra janela do jogo. Se houver, nada muda e o painel pede para fechá-la: duas janelas em versões diferentes poderiam gravar por cima uma da outra.
4. O Service Worker novo assume e a página recarrega uma vez, já com os arquivos novos do cache.

Uma partida fora dos slots, em conflito com outra aba ou que não pôde ser gravada **impede** a atualização, com o motivo e a opção de tentar de novo.

As partidas ficam no IndexedDB, que o Service Worker não toca. Quando a versão nova muda o formato do save, a migração acontece na leitura, e a cópia anterior continua guardada no slot.

### Sem conexão

Se a internet cair durante o download, o Service Worker novo é descartado e a versão atual segue funcionando. Uma nova busca acontece quando a internet volta ou em **Procurar atualização**.

## Plataformas

| Onde | Avisos |
|---|---|
| Chrome, Edge e outros navegadores baseados no Chromium, no computador e no Android | Sim, com o jogo aberto ou fechado. No computador, o navegador precisa estar em execução |
| Firefox no computador e no Android | Sim. No computador, o navegador precisa estar em execução |
| Safari no Mac, a partir do macOS 13 | Sim |
| iPhone e iPad, a partir do iOS 16.4 | Só com o jogo adicionado à Tela de Início. O jogo explica isso em Configurações |

## Serviço de avisos

Fica em `server`, em Node 20 ou mais novo, sem dependências. Responde só no próprio computador; o nginx do site repassa `/api/avisos/`.

| Pedido | Uso |
|---|---|
| `GET /api/avisos/chave` | Chave pública VAPID |
| `POST /api/avisos/inscricoes` | Guarda ou renova uma inscrição |
| `DELETE /api/avisos/inscricoes` | Remove uma inscrição |
| `POST /api/avisos/versoes` | Envia o aviso da versão. Só a Release do GitHub consegue |

**O que é guardado:** o endereço de entrega criado pelo navegador, as duas chaves públicas que cifram o aviso, o dia da última renovação e a última versão avisada. Nada de nome, conta, partida, IP ou navegador. A inscrição some quando a pessoa desativa os avisos, quando o navegador informa que ela acabou (404 ou 410) ou depois de 180 dias sem abrir o jogo.

**Quem pode disparar:** o pedido leva a identidade temporária que o GitHub assina para cada execução (OIDC). O serviço confere a assinatura, a validade, o destinatário, o repositório, o workflow `release.yml` e a tag. Não há senha para guardar nem para vazar. A versão avisada vem da tag assinada, nunca do corpo do pedido.

**Sem repetição:** cada inscrição guarda a última versão avisada, e uma versão concluída não é enviada de novo. Se o envio parar no meio, rodar o job outra vez continua de onde parou.

**Proteções:** só aceita endereços dos serviços de push conhecidos, limita o tamanho do pedido, a quantidade de inscrições e a frequência, e recusa disparo de uma versão que o site ainda não esteja servindo. Os registros mostram só quantidades.

### Configuração

| Variável | Conteúdo |
|---|---|
| `AVISOS_SITE` | Endereço do jogo, com `https://` |
| `AVISOS_REPOSITORIO` | `dono/projeto` no GitHub |
| `AVISOS_CHAVES` | Arquivo com o par de chaves VAPID |
| `AVISOS_DADOS` | Pasta das inscrições |
| `AVISOS_VERSAO` | Arquivo `VERSION` do site no ar |
| `AVISOS_PORTA` | Porta local. Sem ela, 8787 |

A chave privada fica só no servidor, em um arquivo que apenas o serviço lê. Trocá-la cancela as inscrições: cada pessoa volta a receber avisos quando abrir o jogo de novo.

### Instalar

Exemplos em `server/deploy`. Em um servidor Debian com o site em `/opt/cozyvalley/current`:

```bash
apt install nodejs
useradd --system --home-dir /var/lib/cozyvalley-avisos --shell /usr/sbin/nologin cozyavisos
install -d /opt/cozyvalley-avisos
cp -r server package.json /opt/cozyvalley-avisos/
install -d -o cozyavisos -g cozyavisos -m 0700 /var/lib/cozyvalley-avisos
runuser -u cozyavisos -- node /opt/cozyvalley-avisos/server/createKeys.js /var/lib/cozyvalley-avisos/chaves.json
```

Depois, copie `cozyvalley-avisos.service` para o systemd, trocando o endereço e o repositório se for outra cópia do jogo. No nginx, inclua `nginx-http.conf` no bloco `http` e `nginx-server.conf` no `server` do jogo. Sem a Cloudflare na frente, troque `$http_cf_connecting_ip` por `$binary_remote_addr`. Confira com `curl https://<endereço>/api/avisos/chave`.

O pacote da release não leva o serviço. Quando `server` mudar, copie a pasta de novo e reinicie.

## Release

1. No PR de versão, escreva `docs/versoes/X.Y.Z.md`. Sem esse arquivo, a tag é recusada.
2. O primeiro parágrafo e os itens de **Novidades** entram no painel do jogo. O arquivo inteiro vira o texto da release.
3. Envie a tag. O job **Avisar jogadores** roda depois da publicação, espera até 20 minutos pela versão no ar e confere cada arquivo do site com o pacote.

```markdown
# Cozy Valley vX.Y.Z

Resumo em uma ou duas frases.

## Novidades

- **Nome da mudança (#12):** o que dá para fazer agora.
```

O aviso não sai quando a versão não chega à produção, quando algum arquivo é diferente, quando a release é preliminar ou rascunho ou quando já existe uma versão mais nova no ar. Commits, PRs e builds não têm esse job.

## Testes

```bash
npm test
npm run test:e2e
python3 -m unittest discover -s ci/tests
```

`test:e2e` precisa do Chrome ou do Chromium (`CHROME` indica outro caminho). Ele gera duas versões do jogo, abre a primeira, publica a segunda no mesmo endereço e confere o painel, a gravação, a recarga, a falha ao gravar, a queda de conexão, as duas abas e a chegada do aviso.

### Testar entre duas versões num aparelho de verdade

O Service Worker e os avisos exigem HTTPS ou `localhost`.

1. Abra o jogo publicado, instale e aceite os avisos.
2. Entre em uma partida, mude algo fácil de reconhecer e deixe o jogo fechado.
3. Publique a versão seguinte e espere o job **Avisar jogadores**.
4. Toque na notificação. O jogo deve abrir no painel, com as duas versões e as novidades.
5. Toque em **Atualizar agora** e confira a versão no canto do menu inicial.
6. Abra a partida e confira o que você mudou, a mochila, o lugar, o dia e as missões.
