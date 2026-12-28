import { GATHERING_CHOICES } from './gatheringChoices.js';
import { ChoiceId } from './storyIds.js';
import { answer, choice } from './describeChoice.js';

export const CHOICES = Object.freeze({
  [ChoiceId.SUNDAY]: choice({
    open: answer(
      'Se a barraca alegra você, abra.',
      'Alegra! Gosto do barulho da moeda, mas gosto mais do “bom dia” que vem antes dela. Vou abrir. E vou pôr uma cadeira do lado de fora, para quem vier sem querer comprar nada.',
    ),
    close: answer(
      'Feche um domingo e veja o que acontece.',
      'Não acontece nada. É disso que eu tenho medo! …Está bem. Um domingo. Se o mundo acabar, eu ponho na sua conta.',
    ),
  }),
  [ChoiceId.LAST_BOWL]: choice({
    invited: answer(
      'Você convidou. Isso ficou com ele.',
      'Convidei, sim. Toda lua nova, de concha na mão. Engraçado, eu guardei todas as vezes em que ele disse não e esqueci todas em que eu chamei.',
    ),
    happy: answer(
      'Ele era feliz subindo o morro.',
      'Era. Voltava com pó no bigode e cara de menino. Eu brigava com as botas dele. Acho que eram as botas que eu invejava.',
    ),
    both: answer(
      'Talvez as duas coisas sejam verdade.',
      'Talvez. Saudade e zanga cabem na mesma panela, não é? É só não deixar uma queimar a outra. Obrigada, {querida|querido|meu bem}. Eu nunca tinha pensado assim.',
    ),
  }),
  [ChoiceId.FIRST_STEP]: choice({
    go: answer(
      'Vá até onde a luz alcança e olhe de novo.',
      'Cinco passos. Depois cinco. Eu consigo contar até cinco! Hoje à noite eu vou até a pedra que pisca. Se eu gritar, é de alegria. Provavelmente.',
    ),
    wait: answer(
      'Espere até dar mais vontade do que medo.',
      'E isso pode? Ufa. Achei que explorador só tinha uma velocidade. Vou ficar olhando a mata daqui. Olhar com atenção também é explorar, eu acabei de decidir.',
    ),
  }),
  [ChoiceId.FIRST_PAGE]: choice({
    write: answer(
      'Comece. O que falta entra na errata.',
      'Uma página com lugar reservado para o erro… É de uma irresponsabilidade encantadora. Vou apontar o lápis. O lápis, note bem.',
    ),
    listen: answer(
      'Continue perguntando. Isso já é o livro.',
      'Então os onze cadernos seriam o livro? Sem fim, sem capa, cheios de gente falando ao mesmo tempo. Que obra inaceitável. Que alívio.',
    ),
  }),
  [ChoiceId.CITY_LETTER]: choice({
    go: answer(
      'Vá ver a janela. O vale sabe esperar.',
      'Uma estação, então. Vou quando a próxima primavera chegar e volto com a tinta que faltar. Vou deixar o “sim” no correio antes que eu regue o vaso outra vez!',
    ),
    stay: answer(
      'Fique, se é aqui que você quer olhar.',
      'É aqui. Falei em voz alta e não doeu. Vou responder “não” com um desenho da minha janela. É pequena, mas dá para o canteiro inteiro.',
    ),
  }),
  [ChoiceId.LAST_COLUMN]: choice({
    raise: answer(
      'Levante. O dia seguinte você inventa.',
      'Rá! E se no dia seguinte eu só… varrer a praça? Restaurador de poeira. Gostei. Vou preparar a argamassa. Com calma, que ela já esperou dois anos.',
    ),
    rest: answer(
      'Deixe. Deitada ela também faz parte.',
      'Também faz, não é? Tem ninho nela, tem musgo. Vou catalogar assim: “coluna número doze, em repouso”. Olha só, acabei a praça!',
    ),
  }),
  [ChoiceId.THIRD_SEAT]: choice({
    sail: answer(
      'Reme um pouquinho, só para matar a vontade.',
      'Só até onde a água muda de cor. Dá para ir e voltar antes do almoço. Quarenta anos de plano para uma manhã de barco. Vai ser uma beleza de manhã.',
    ),
    shore: answer(
      'Fique. A luz daqui também é uma resposta.',
      'Isso. Alguém tem que ser o lado de cá. Vou pintar o barco assim mesmo, que não é por ficar na areia que ele precisa andar feio.',
    ),
  }),
  [ChoiceId.SHELL_COUNT]: choice({
    count: answer(
      'Conte até onde der vontade.',
      'Só até onde der vontade? Então hoje a vontade acabou no três. Três é um ótimo número! Amanhã eu vejo se ela voltou.',
    ),
    play: answer(
      'Seu pai volta com ou sem monte. Vamos ver o caranguejo!',
      'Com ou sem? Tem certeza? …Então vem, vem, vem! Ele mora perto do guarda-sol. Se a gente ficar bem quieto, ele dança de novo.',
    ),
  }),
  [ChoiceId.DAYLIGHT]: choice({
    morning: answer(
      'Veja uma manhã. As lâmpadas aguentam uma.',
      'Uma. Só uma. Vou pôr óleo em todas antes. E deixar um bilhete para elas. …Não ria. Elas gostam de bilhete.',
    ),
    dark: answer(
      'O escuro também é um bom lugar para viver.',
      'Obrigado. Ninguém fala isso. Todo mundo quer me levar para fora, com carinho. Vou contar ao Nilo como é o amanhecer aqui embaixo. Muda o cheiro da pedra.',
    ),
  }),
  ...GATHERING_CHOICES,
});
