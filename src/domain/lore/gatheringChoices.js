import { answer, choice } from './describeChoice.js';
import { ChoiceId } from './storyIds.js';

export const GATHERING_CHOICES = Object.freeze({
  [ChoiceId.RECORD_TITLE]: choice({
    farewell: answer(
      'Escreva “A despedida”.',
      '“A despedida.” Curto, exato e sem culpados. O Nilo vai dizer que foi ideia dele. Desta vez, deixo que diga.',
    ),
    both: answer(
      'Deixe duas colunas, uma para cada versão.',
      'Duas colunas na mesma ficha? Não há procedimento para isso. …Agora há. A coluna dele será mais larga, ele escreve com letra enorme.',
    ),
  }),
  [ChoiceId.BOTTLE_REPLY]: choice({
    here: answer(
      '“Estamos aqui. A sopa está quente.”',
      'Você enrola o papel e solta a garrafa. A maré leva sem pressa. Dá até para imaginar alguém, do outro lado, sorrindo sem saber por que sentiu fome.',
    ),
    ask: answer(
      '“Como é o fim da tarde aí?”',
      'Você enrola o papel e solta a garrafa. Uma pergunta demora mais que uma resposta, mas faz companhia nos dois sentidos do mar.',
    ),
    thanks: answer(
      '“Que bom que vocês continuaram escutando.”',
      'Você enrola o papel e solta a garrafa. Cento e tantos anos de cartas, e esta é a primeira que vai no outro sentido.',
    ),
  }),
  [ChoiceId.LAST_LANTERN]: choice({
    carve: answer(
      'Riscar uma lanterna para Vésper.',
      'Você risca devagar, uma linha por vez. A pedra solta um pó cinza, igualzinho ao das botas do seu avô. Pronto. Agora a lista está completa: ninguém ficou para trás.',
    ),
    flower: answer(
      'Deixar a parede como está e pôr uma flor.',
      'Você ajeita a flor embaixo do nome, no lugar onde seu avô deixava a dele. O espaço vazio continua ali. Talvez Vésper tenha gostado de ser quem fechou a porta.',
    ),
  }),
  [ChoiceId.TODAY_PAGE]: choice({
    names: answer(
      'Escrever os nomes de quem você viu hoje.',
      'Você escreve os nomes, um embaixo do outro, e lembra do que cada um contou. Ocupam a página inteira. Não rendeu nada. Foi um bom dia.',
    ),
    sky: answer(
      'Escrever que cor tinha o céu.',
      'Você procura a palavra para aquela cor e não acha. Deixa um risquinho no lugar dela. Um dia alguém vai abrir o caderno e entender.',
    ),
    blank: answer(
      'Não escrever nada e ir lá fora.',
      'Você fecha o caderno com a página em branco. Agora sabe o que são todas as outras: não são dias que faltaram. São dias em que ele estava lá fora.',
    ),
  }),
});
