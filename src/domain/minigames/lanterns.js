import { createFillGame } from './fillGame.js';

export const Lantern = Object.freeze({ AMBER: 'amber', ROSE: 'rose', BLUE: 'blue', GREEN: 'green' });
export const LANTERNS_PER_LINE = 8;

const LANTERNS = Object.freeze({ a: Lantern.AMBER, r: Lantern.ROSE, b: Lantern.BLUE, g: Lantern.GREEN });

const line = (pattern, clue, hint) => Object.freeze({ pattern, clue, hint });

const hang = (...lines) => {
  const marks = [...lines.map(({ pattern }) => pattern).join('')];
  return Object.freeze({
    lines: Object.freeze(lines),
    cells: Object.freeze(marks.map((mark) => LANTERNS[mark.toLowerCase()])),
    blanks: Object.freeze(marks.flatMap((mark, index) => (mark === mark.toUpperCase() ? [index] : []))),
  });
};

export const LANTERN_ROUNDS = Object.freeze([
  hang(
    line('araRarAr', 'Uma de cada, sempre trocando.', 'Olhe a vizinha da esquerda: esta é da outra cor.'),
    line('bbgbBgbB', 'Duas iguais, uma diferente, e recomeça.', 'Conte de três em três. A terceira é sempre a verde.'),
    line('abaabAaa', 'Entre uma azul e a próxima, há sempre uma âmbar a mais do que antes.', 'Uma âmbar, azul, duas âmbar, azul, três âmbar.'),
  ),
  hang(
    line('gagaGagA', 'Uma de cada, sempre trocando.', 'Olhe a vizinha da esquerda: esta é da outra cor.'),
    line('rabrAbRa', 'Três cores em fila, sempre na mesma ordem.', 'Rosa, âmbar, azul. Depois, tudo de novo.'),
    line('abrggRbA', 'Quem vai até o meio volta igual, como num espelho.', 'A primeira combina com a última, a segunda com a penúltima.'),
  ),
  hang(
    line('aabbaABb', 'De duas em duas.', 'Forme pares: âmbar, azul, âmbar, azul.'),
    line('grrgRrgR', 'Uma diferente, duas iguais, e recomeça.', 'Conte de três em três. A primeira é sempre a verde.'),
    line('babbabBb', 'Entre uma âmbar e a próxima, há sempre uma azul a mais do que antes.', 'Uma azul, âmbar, duas azuis, âmbar, três azuis.'),
  ),
]);

export const lanterns = createFillGame({
  rounds: LANTERN_ROUNDS,
  symbols: Object.freeze(Object.values(Lantern)),
});
