import { Doing } from '../agendaBlocks.js';
import { NpcId } from '../npcs.js';

const day = ({ work, meal, leisure, home }) =>
  Object.freeze({
    [Doing.WORK]: work,
    [Doing.MEAL]: meal,
    [Doing.LEISURE]: leisure,
    [Doing.HOME]: home,
  });

export const DAY_LINES = Object.freeze({
  [NpcId.BENTO]: day({
    work: 'Expediente! Fico na barraca enquanto o sol deixa, e depois no balcão do empório, até as oito da noite.',
    meal: 'Negócio fechado, barriga aberta. A essa hora eu só compro sopa.',
    leisure: 'Folga! Comerciante de folga só olha a vitrine dos outros.',
    home: 'Vou contar as moedas e dormir. Às vezes durmo antes de chegar na terceira.',
  }),
  [NpcId.AMORA]: day({
    work: 'Panela cedo, panela tarde. Só às três da tarde eu deixo o fogo sozinho e vou ver a praça.',
    meal: 'Eu como em pé, provando. Cozinheira nunca sabe dizer se almoçou.',
    leisure: 'Esta hora é minha. Sento perto da fonte e não faço nada, com muito capricho.',
    home: 'O fogo já dormiu, e eu vou atrás. Amanhã às seis tem café.',
  }),
  [NpcId.TICO]: day({
    work: 'Dia de carteiro! Separo tudo no correio, entrego de porta em porta e ainda sobra um pouco de tarde.',
    meal: 'Pausa para o salário! Eu recebo em bolinho, e o de hoje veio com recheio.',
    leisure: 'Agora eu não sou carteiro, sou explorador. É o mesmo chapéu, mas a cara é outra.',
    home: 'Explorador também dorme. Com uma luzinha acesa. Para os mapas, claro.',
  }),
  [NpcId.CELINA]: day({
    work: 'Das nove às seis e meia a biblioteca é de todos. Os livros não têm pressa, e eu tento aprender com eles.',
    meal: 'Jantar é o único assunto que aceito sem fonte escrita.',
    leisure: 'Horário livre. Leio o que quero, na ordem errada, e não anoto nada. Não conte a ninguém.',
    home: 'Fechei a última página de hoje. As outras esperam até amanhã.',
  }),
  [NpcId.JASMIM]: day({
    work: 'De manhã cedo eu desço à praia, e das dez às cinco e meia cuido do ateliê. As flores é que marcaram o horário.',
    meal: 'Almoço na tia Amora! Pago em pétalas.',
    leisure: 'Fim de tarde é a hora em que as cores mudam de ideia. Vim só olhar.',
    home: 'As flores já fecharam. Vou copiar o exemplo delas.',
  }),
  [NpcId.NILO]: day({
    work: 'Uma pedra de manhã, outra à tarde. Alto-Lume levou anos para cair, não vou levantar tudo numa tarde só.',
    meal: 'Pão na mochila, vista para as colunas. Nenhum restaurante tem um salão deste.',
    leisure: 'Ferramenta guardada! Agora é hora de boa companhia e teoria sem prova.',
    home: 'Vou para a barraca. Durmo ouvindo as pedras não dizerem nada.',
  }),
  [NpcId.CORA]: day({
    work: 'Ando a praia de ponta a ponta. A maré tem o horário dela, e eu só acompanho.',
    meal: 'Hora de comer com o Pingo. Ele conta as conchas, eu conto as garfadas.',
    leisure: 'O sol vai, o farol fica. É a parte do dia de que eu mais gosto.',
    home: 'Vou para o farol dormir. Se precisar de mim, me procure amanhã cedo.',
  }),
  [NpcId.PINGO]: day({
    work: 'Estou trabalhando! Catar concha é trabalho sério. De tarde eu vou à vila.',
    meal: 'Não posso falar de boca cheia. Mas é peixe!',
    leisure: 'Agora é hora de brincar! Já terminei tudo. Quase tudo. Um pouco.',
    home: 'A vovó Cora disse que é hora de dormir. Eu disse que não. Ela ganhou.',
  }),
  [NpcId.BREU]: day({
    work: 'Trabalho quando os outros dormem. As lâmpadas gostam. Eu também.',
    meal: 'Como devagar. O eco mastiga junto.',
    leisure: 'Subo quando o sol já está indo embora. Assim nós dois não ficamos sem jeito.',
    home: 'De manhã eu durmo, até o meio-dia. Aqui embaixo ninguém repara.',
  }),
});
