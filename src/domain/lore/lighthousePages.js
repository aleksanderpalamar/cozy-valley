import { RepairId } from '../lighthouse/repairIds.js';

const mending = (offer, done) => Object.freeze({ offer, done });

export const REPAIR_PAGES = Object.freeze({
  [RepairId.STAIRS]: mending(
    'Consertar a escada',
    'O último degrau entra no lugar com um estalo satisfeito. Você pula em cima, só para ter certeza. A escada aguenta, e agora dá para subir.',
  ),
  [RepairId.GEARS]: mending(
    'Consertar as engrenagens',
    'A forja do canto ainda acende. O dente novo encaixa no velho, e a roda dá meia-volta sozinha, como quem se espreguiça.',
  ),
  [RepairId.LENS]: mending(
    'Consertar a lente',
    'Você lixa o quartzo com areia fina até ele sumir de tão claro. No lugar da rachadura agora passa o mar, de cabeça para baixo.',
  ),
  [RepairId.LAMP]: mending(
    'Abastecer a lamparina',
    'O óleo da sardinha-maré já brilha um pouco dentro do vidro, antes de qualquer fósforo. O pavio de fibra bebe devagar.',
  ),
});

export const KINDLE_OPTION = 'Acender a luz';

export const FIRST_LIGHT_PAGES = Object.freeze([
  'A chama pega no pavio, do tamanho de uma unha. Aí a lente encontra a chama, e a sala inteira fica dourada.',
  'No andar de baixo, as engrenagens suspiram e começam a girar. Uma faixa de luz passa pela areia, pelas ondas, e vai embora sem pressa. Já volta.',
  'Ao lado da lamparina, o cristal azul acende também. Só um pouco, como quem dá lugar no banco. Ninguém sabe quem o deixou ali. A luz não parece se importar.',
]);

export const FIRST_LIGHT_FAREWELL = 'Boa noite, farol';
