# Iluminação avançada (Ray Tracing 2D)

Opção em **Configurações → Aparência**. Começa desativada em todo aparelho. Com ela desativada, o jogo usa a iluminação original e não cria nenhum recurso extra na placa de vídeo.

A escolha e a qualidade ficam em `localStorage` (`cozy-valley/lighting` e `cozy-valley/lighting-quality`). Valem para os três slots e nunca entram nos saves.

## Como a luz é calculada

O mundo é desenhado como sempre. Depois, um mapa de luz do tamanho da tela, com um ponto por pixel de arte, multiplica o resultado. O traçado de raios roda no processador, em `src/domain/illumination`, e o resto em GLSL, em `src/illumination`.

| Etapa | O que faz | Onde |
|---|---|---|
| Relevo | Lê paredes, rochas, árvores, cercas, construções e móveis como caixas com altura. Esta geometria é separada da colisão | `relief.js`, `bodies.js` |
| Traçado de raios | De cada luz saem raios em volta e mais três por canto de obstáculo. Cada raio para na primeira caixa que encontra. Os pontos formam a área iluminada | `rays.js`, `visibility.js`, `lightTracer.js` |
| Penumbra | Nas qualidades média e alta, a mesma luz é traçada de pontos vizinhos e somada | `lightTracer.js` |
| Sol e lua | A silhueta de cada figura em pé é projetada no chão conforme hora, estação e nuvens | `skyLight.js`, `shadowPass.js` |
| Luz de contorno | Acende 1 pixel na borda da protagonista e dos moradores, do lado de onde vem a luz. Fica por dentro do contorno escuro, some com a distância e para nas paredes | `rimLight.js`, `rimPass.js` |
| Oclusão ambiente | Uma grade de 4 px mede quanto há de obstáculo em volta de cada ponto. Escurece só a luz indireta | `ambientOcclusion.js` |
| Janelas | De dia entra um facho de sol e, à noite, um de lua, que param nos móveis | `windowBeams.js` |
| Água | Espelha figuras e luzes próximas dentro da máscara de água, com ondas, brilho do sol ou da lua e cor do céu | `waterArea.js`, `waterMood.js`, `waterPass.js` |

**Oclusão direta** é o obstáculo que impede a luz de chegar: sombra do sol ou área que o raio não alcança. **Oclusão ambiente** é o canto que recebe menos luz indireta. As duas são calculadas à parte e não se somam na mesma parcela da luz.

Objetos mais baixos que a lâmpada não seguram a luz dela. A lanterna do farol ilumina por cima de tudo. Personagens e animais fazem sombra quando passam perto de uma luz.

### Embaixo da água

`src/domain/illumination/underwaterLight.js` lê hora, tempo, estação e profundidade e devolve a cor, os feixes e a rede de luz. O resto do caminho é o mesmo: os feixes usam o traçado das janelas (`sunwells.js`), a rede é um passo a mais (`causticsPass.js`), e sombras, lanterna e brilhos são os de sempre. Sem a iluminação avançada, `src/sea/light` desenha a versão simples.

## O que é recalculado

- **Obstáculos:** só quando o mapa muda, como ao mover móvel, construir, ampliar a casa ou derrubar árvore. Só as luzes e a parte da oclusão que tocam a mudança são refeitas.
- **Prévias do modo de edição:** não contam como obstáculo. Cancelar não muda nada.
- **Clima e hora:** a cada minuto do jogo.
- **Luz que alguém atravessa:** quando a pessoa anda pelo menos um pixel.

## Qualidade

| | Baixa | Média | Alta |
|---|---|---|---|
| Luzes ao mesmo tempo | 10 | 20 | 36 |
| Raios em volta de cada luz, fora os cantos | 24 | 36 | 56 |
| Pontos por lâmpada (penumbra) | 1 | 2 | 4 |
| Direções da oclusão ambiente | 8 | 12 | 16 |
| Resolução de sombras, luzes e reflexos | metade | inteira | inteira |
| Alcance das luzes | 90% | 100% | 110% |

Aparelhos de toque ou com até 4 núcleos começam na baixa. Se os quadros passarem de 26 ms em média por cerca de 4 segundos, a qualidade desce um nível. Se nem a baixa bastar, volta a iluminação original, com aviso. A escolha guardada não muda.

## Quando não dá para usar

- **Sem WebGL:** a janela explica e não oferece a opção.
- **Shader ou buffer recusado, ou erro ao desenhar:** a iluminação original volta na hora, com aviso.
- **Contexto da placa perdido:** os recursos são soltos e refeitos quando ele volta.

## Limites

- É traçado de raios **em 2D**, para visibilidade e oclusão. Não usa RTX nem extensões da placa.
- Os raios não ricocheteiam. A luz indireta é a cor ambiente do horário, com oclusão ambiente.
- A luz de contorno vem de lampiões, janelas, fogo e cristais. Sol, lua e a luz que a protagonista leva na gruta não acendem bordas, e animais e objetos não a recebem.
- As sombras do sol são silhuetas projetadas, não raios. Elas não sobem pelas paredes: a figura que recebe sombra escurece por inteiro.
- Os reflexos são uma cópia espelhada em 2D. Só aparecem figuras que estão na tela ou bem perto dela.
- O jogo não tem portas que abrem e fecham. Portões, arcos e vãos são sempre passagens, e a luz passa por eles. Paredes e fachadas seguram a luz.
- A abertura do jogo, as viagens e o descanso mantêm a apresentação própria. As aberturas das festas acontecem na praça e usam a luz da vila.

## Desempenho medido

Chrome 153 sem janela, AMD Radeon RX 6600 (Vulkan), 1280×720, mesma câmera, hora e clima nos dois modos.

| Cena | FPS | Quadro completo, p50 / p95 (ms) | Lógica e envio, p50 / p95 (ms) | Memória JS (MB) |
|---|---|---|---|---|
| Fazenda 10h | 60 → 60 | 2,3 / 3 → 3,5 / 4,4 | 2,1 / 2,8 → 2,3 / 3,3 | 87,7 → 89,6 |
| Vila 20h | 60 → 60 | 2,1 / 3,2 → 2,6 / 3 | 4 / 4,7 → 4,3 / 5,4 | 94,7 → 96,8 |
| Praia 16h | 60 → 60 | 2,9 / 3,6 → 3,3 / 4,4 | 2,2 / 2,9 → 2,2 / 2,9 | 95 → 96,6 |
| Estrada 8h | 60 → 60 | 2,7 / 3,4 → 2,9 / 3,6 | 2,4 / 3,1 → 3 / 4,3 | 89,6 → 91,8 |
| Casa 21h | 60 → 60 | 3,8 / 4,1 → 4 / 4,4 | 0,9 / 1,1 → 1 / 1,2 | 82,7 → 83,4 |
| Salão dos Cristais | 60 → 60 | 3,7 / 4,3 → 5,2 / 5,8 | 1,3 / 1,5 → 1,4 / 1,7 | 86,3 → 88,1 |

Cada célula mostra original → avançada, na qualidade média. O intervalo entre quadros ficou em 16,7 ms (p50) e até 16,8 ms (p95) nos dois modos, limitado a 60 FPS. "Quadro completo" é o tempo de desenhar um quadro e esperar a placa terminar (40 amostras por cena). "Lógica e envio" soma atualização e comandos do jogo durante 4 segundos.

- **Recursos na placa, na fazenda:** 7 texturas, 4 framebuffers, 1 buffer e 7 programas a mais com a opção ativada. Após 30 trocas seguidas e a opção desativada, a contagem voltou à inicial.
- **33 segundos andando pela vila:** a contagem de recursos não mudou e a memória ficou entre 95,5 e 96,1 MB.
- **Sem placa de vídeo** (SwiftShader, 1600×900): o jogo já é lento no modo original. A qualidade desceu até a baixa e a iluminação original voltou sozinha.

Celulares físicos, Firefox e placas de outras marcas não foram medidos.
