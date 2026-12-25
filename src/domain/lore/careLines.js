import { NpcId } from '../npcs.js';

const care = (satiety, hydration) => Object.freeze({ satiety, hydration });

export const CARE_LINES = Object.freeze({
  [NpcId.BENTO]: care(
    'Sua barriga falou “bom dia” antes de você! Tem pão no balcão, se der vontade. Hoje ele saiu bem redondo.',
    'Você veio andando nesse sol? O poço fica logo ali. Eu guardo o seu lugar na fila. Não tem fila, mas eu guardo.',
  ),
  [NpcId.AMORA]: care(
    'Conheço essa carinha, é cara de quem esqueceu o almoço. Acontece com gente ocupada e com gente distraída. Eu já fui as duas.',
    'Bebeu água hoje, {querida|querido|meu bem}? Eu pergunto a todos, até ao vaso da janela. Só ele me responde sempre.',
  ),
  [NpcId.TICO]: care(
    'Todo explorador para no lanche! Está no regulamento. Eu escrevi o regulamento, então tenho certeza.',
    'Eu bebo água em toda ponte. Assim eu paro em toda ponte. E aí vejo os peixes!',
  ),
  [NpcId.CELINA]: care(
    'Nota de rodapé: as melhores páginas que li vieram depois de um pedaço de pão. Pode ser coincidência.',
    'Há um copo limpo ao lado do atlas. Longe do atlas. Bem longe do atlas.',
  ),
  [NpcId.JASMIM]: care(
    'Quando eu pinto demais, esqueço de comer, e aí tudo fica com cor de abóbora. A gente também precisa de terra boa.',
    'As flores murchinhas só querem água e um cantinho de sombra. Às vezes eu também. E você?',
  ),
  [NpcId.NILO]: care(
    'Obra nenhuma cai porque a gente parou para comer! Eu testei. Várias vezes. Hoje mesmo.',
    'Beba um gole, sente um pouco. Estas pedras esperam há um século e ainda não reclamaram.',
  ),
  [NpcId.CORA]: care(
    'O mar também recua para voltar cheio. Coma alguma coisa quando puder, {menina|menino|criança}.',
    'A água daqui é só para olhar. Para beber, sobe o rio. O corpo da gente é um barquinho de água doce.',
  ),
  [NpcId.PINGO]: care(
    'Sua barriga fez um barulho de baleia! Faz de novo! …Ou come alguma coisa, também serve.',
    'A vovó diz que quem brinca no sol tem que beber água. Eu bebo correndo, para não perder a brincadeira!',
  ),
  [NpcId.BREU]: care(
    'Eu como devagar, ouvindo a água. É companhia. Se quiser comer aqui, eu não faço barulho.',
    'Tem água boa ali na frente, a que pinga. Ela não tem pressa. Você também não precisa ter.',
  ),
});
