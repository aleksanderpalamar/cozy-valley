import { ActivityId } from '../../domain/festival/festivalIds.js';

const texts = (details) => Object.freeze(details);

export const GAME_TEXTS = Object.freeze({
  [ActivityId.BOUQUET]: texts({
    start: 'Fazer um arranjo',
    watch:
      'Jasmim segura duas flores contra a luz, troca uma pela outra e troca de novo. Alguém ao lado diz “assim”. Outra pessoa diz “assim também”. As duas têm razão.',
    done: 'O seu arranjo está na mesa da praça, entre os outros. De vez em quando alguém para, inclina a cabeça e continua andando mais devagar.',
    replay: 'Montar outro, só por gosto',
  }),
  [ActivityId.MOSAIC]: texts({
    start: 'Completar o desenho',
    watch:
      'Pingo anda em volta do desenho sem pisar na linha. Põe uma concha, vai para o outro lado, confere, volta e vira a concha dois dedos. Ninguém tem pressa, nem a maré.',
    done: 'O mosaico está inteiro na areia. Quem chega dá a volta completa antes de dizer qualquer coisa.',
    replay: 'Desenhar outro, só por gosto',
  }),
  [ActivityId.BASKETS]: texts({
    start: 'Arrumar as cestas',
    watch:
      'Bento conta nabos em voz alta. Alguém pergunta as horas, ele responde “sete” e continua contando do sete. A cesta sai com mais do que devia, e ninguém reclama.',
    done: 'As cestas estão prontas na mesa da feira, cada uma com o nome da casa. Tico já escolheu qual vai levar primeiro.',
    replay: 'Arrumar mais uma leva, só por gosto',
  }),
  [ActivityId.LANTERNS]: texts({
    start: 'Pendurar lanternas',
    watch:
      'Jasmim pendura uma lanterna, dá dois passos para trás e olha a fila de olhos meio fechados. “Assim a cor aparece antes da forma”, ela explica, sem abrir os olhos.',
    done: 'As fileiras estão acesas. A luz de uma lanterna pinta a vizinha, e a neve em volta fica de quatro cores.',
    replay: 'Arrumar outra fileira, só por gosto',
  }),
});
