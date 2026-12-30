# Segurança e integridade

Este documento diz o que o jogo protege, o que ele não consegue proteger e onde fica a fronteira de confiança de um futuro multiplayer.

## O que esperar

Cozy Valley roda inteiro no navegador de quem joga. Quem controla o navegador controla o código, a memória e o IndexedDB. Por isso, as proteções locais servem para:

- perceber arquivos corrompidos e edições casuais;
- impedir que um erro do jogo estrague uma partida boa;
- não executar nem exibir conteúdo hostil vindo de um backup.

Elas **não** são um anti-cheat. Uma pessoa decidida consegue alterar a própria partida, e em um jogo para uma pessoa só isso não prejudica mais ninguém.

## Integridade dos saves

| Etapa | O que acontece | Onde |
|---|---|---|
| Resumo | SHA-256 sobre uma representação com as chaves em ordem fixa | `src/saves/integrity.js`, `canonicalJson.js`, `sha256.js` |
| Validação | Tipos, limites, catálogos, referências e regras de progressão | `src/saves/saveSchema.js`, `progressSchema.js` |
| Gravação | Uma partida inconsistente não é gravada; o último save bom continua no lugar | `src/saves/saveVault.js` |
| Transação | Save atual, cópia anterior e cópia danificada mudam juntos ou não mudam | `src/saves/indexedDbStorage.js` |
| Leitura | Resumo, migração e validação antes de qualquer dado entrar no jogo | `src/saves/saveCodec.js` |

O resumo **não é uma assinatura**. Não há segredo envolvido: quem altera os dados pode recalcular o SHA-256. Guardar uma chave no JavaScript não mudaria isso, porque ela estaria à vista. Saves das versões de formato 1 a 8 usam a soma antiga, mais fraca, e continuam sendo aceitos para não invalidar partidas; ao salvar de novo, passam para SHA-256.

O SHA-256 é próprio e síncrono porque `crypto.subtle` não existe em HTTP comum e não cabe dentro de uma transação do IndexedDB. Os testes o comparam com o do Node.

### Quando algo está errado

- **Save atual danificado, cópia anterior boa**: o jogo oferece continuar da cópia. O original danificado fica guardado à parte e pode ser baixado em **Exportar backup**.
- **Os dois danificados**: nada muda até você escolher. Dá para baixar os dados.
- **Slot alterado em outra aba**: a aba atrasada para de gravar. Substituir ou excluir também é recusado se o slot mudou depois de ter sido mostrado.

O jogo nunca apaga uma partida, reinicia o progresso ou aplica punição por conta própria. Só fica guardada a cópia danificada mais recente de cada slot, e excluir o slot apaga tudo o que há nele.

### Ao criar regras novas

O calendário e o clima também são conferidos: a semente é um inteiro de 32 bits, os dias de hoje e amanhã acompanham o relógio, e cada bloco tem um tempo e uma intensidade conhecidos. A validação não exige que o tempo bata com a semente, para que as chances possam mudar em versões futuras sem recusar partidas.

O nome da personagem aceita até 16 letras, números, espaço, hífen, ponto e apóstrofo, e a aparência só aceita opções do catálogo. Essas regras valem na criação, na revisão e na leitura do save, inclusive de backups. O nome é sempre escrito como texto, nunca como HTML, e nunca é lido como marca de fala.

A memória dos moradores guarda só o assunto contado, não uma cópia do valor. Um save em que alguém sabe algo sem ter conhecido a personagem, ou sabe algo que ela não informa, é recusado.

Uma regra de validação errada bloqueia partidas legítimas. Não crie tetos para riqueza ou tempo de jogo. `tests/economyIntegrity.test.js` joga milhares de ações aleatórias e exige que o resultado sempre possa ser salvo: inclua ali cada operação nova que altere itens, moedas ou progresso. Se a regra puder recusar um save já existente, corrija-o em uma migração.

## Economia

As operações ficam em `src/domain` e devolvem um estado novo inteiro ou uma recusa, sem aplicar metade. Preços, ingredientes, recompensas e o item de cada ponto de coleta vêm dos catálogos, não da interface nem do save. O navegador trata um evento por vez, então cliques repetidos são avaliados em sequência, cada um sobre o estado deixado pelo anterior.

## Página

O build inclui uma Content Security Policy (`build/contentSecurityPlugin.js`) que só aceita código, estilo e conexões do próprio endereço. O servidor de desenvolvimento não a usa, porque o Vite precisa de recursos que ela bloqueia. O jogo monta a interface com texto, nunca com HTML, não tem telemetria e não faz conexões externas. Quem ativa as notificações registra uma inscrição no próprio endereço do jogo, e o navegador recebe os avisos pelo serviço de push dele. O que é guardado e quem pode enviar estão em [Avisos e atualização](atualizacoes.md).

As ferramentas de desenvolvedor e os atalhos do navegador não são bloqueados: isso não protegeria nada.

## Publicar em casa

Use HTTPS. Sem ele, o modo offline e a instalação não funcionam, e qualquer ponto da rede pode trocar o código do jogo. Alguns cabeçalhos só o servidor pode enviar. Exemplo para o bloco `server` do nginx:

```nginx
add_header Content-Security-Policy "frame-ancestors 'none'" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "no-referrer" always;
add_header Cross-Origin-Opener-Policy "same-origin" always;

location = /sw.js { expires -1; }
```

Um `add_header` dentro de um `location` cancela os de fora; por isso o exemplo usa `expires` ali. Ative HSTS só depois de confirmar que o HTTPS está estável.

Publique o jogo em um endereço só dele. Outra aplicação na mesma origem (mesmo protocolo, domínio e porta) consegue ler e alterar os saves.

## Riscos que continuam

- Quem joga pode editar a memória ou recalcular o resumo de um save.
- A validação reconhece o impossível, não o improvável: uma quantia alta, mas possível, é aceita.
- Um save pode ser trocado por outro mais antigo e válido.
- Limpar os dados do navegador, ou o navegador liberar espaço, apaga as partidas. O backup exportado é a única cópia fora dele.
- Extensões do navegador têm acesso à página.
- O servidor que entrega o jogo é de confiança: quem o controla controla o código.

## Fronteira para um futuro multiplayer

Nada disto está implementado. São as condições para que o multiplayer possa existir sem confiar no navegador.

```text
navegador                             servidor (fonte da verdade)
intenção: "comprar nabo"      ──▶     confere identidade, saldo e estoque
                                      aplica a regra de domínio
mostra o resultado            ◀──     estado novo, com a sua revisão
```

- **O servidor decide** inventário, moedas, recompensas, transações e reputação compartilhada, além de tempo, sorteios e posição quando afetarem outras pessoas.
- **O navegador envia intenções**, nunca resultados: "colher este canteiro", e não "ganhei três nabos".
- **Cada intenção tem um identificador único**, para que uma repetição da rede não pague duas vezes, e a revisão do estado que a originou.
- **As regras podem ser reaproveitadas**: `src/domain` não depende de Phaser, DOM nem IndexedDB. O servidor deve executar a própria cópia delas.
- **Saves locais não provam nada.** A progressão online começa separada da local. Se algum dia houver importação, ela precisa de regras próprias no servidor e deve se limitar ao que não afeta outras pessoas.
- **O modo local continua inteiro**, offline e sem conta.
