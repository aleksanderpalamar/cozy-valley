import { ItemId } from '../items.js';
import { SpeciesId } from '../livestock.js';
import { NpcId } from '../npcs.js';
import { QuestId } from '../questIds.js';
import { RegionId } from '../regionIds.js';
import { DayPeriod } from '../time/dayPeriod.js';
import { FactId } from './factIds.js';

const said = (text, when = {}) => Object.freeze({ text, when });
const after = (...completed) => ({ completed });
const afterBell = Object.freeze({ facts: [FactId.BELL_VOICE] });
const afterLight = Object.freeze({ facts: [FactId.GENTLE_LIGHT] });
const during = (...periods) => ({ periods });
const afterDark = during(DayPeriod.NIGHT, DayPeriod.LATE_NIGHT);

export const VILLAGER_LINES = Object.freeze({
  [NpcId.BENTO]: Object.freeze({
    intro:
      'Opa! Gente nova, que beleza! Sou o Bento. Vendo semente boa e compro colheita fresca. Pechincha? Só em dia de chuva! E você, como se chama?',
    idle: Object.freeze([
      said('O cogumelo no meu chapéu avisa quando vai chover. Hoje ele só quer cochilar. Vai levar alguma coisa, {nome}?'),
      said(
        'A vila inteira sentiu o cheiro daquela sopa! Agora todo mundo quer rabanete. Obrigado pela propaganda!',
        after(QuestId.SOUP),
      ),
      said(
        'Vi a lanterna do Tico brilhando ontem à noite. Brilhava tanto que quase comecei a vender óculos escuros!',
        after(QuestId.SOUP, QuestId.LANTERN),
      ),
      said(
        'Desde que o sino voltou, aparece gente na praça no fim da tarde. Movimento! Se achar coisa da praia ou da gruta, eu compro.',
        afterBell,
      ),
      said('De noite o vale fica num silêncio tão bom! Se desse para vender silêncio, eu ficava rico.', afterDark),
      said(
        'Como vão as galinhas? Ovo da fazenda some da prateleira antes do meio-dia. Se faltar ração, rabanete picado resolve.',
        { raises: SpeciesId.HEN },
      ),
    ]),
  }),
  [NpcId.AMORA]: Object.freeze({
    intro:
      'Ora, então é você que veio para a fazenda! Eu sou a Amora. Seu avô e eu dividimos muita sopa nesta cantina. Você tem o mesmo jeito teimoso dele{folhinha?, e a mesma folhinha na cabeça|}. Como gosta que chamem você?',
    idle: Object.freeze([
      said('Sente um pouco, {querida|querido|meu bem}. Horta e panela têm o mesmo segredo: paciência.'),
      said(
        'A sopa ficou com gosto de antigamente. Seu avô ia pedir o terceiro prato, como sempre.',
        after(QuestId.SOUP),
      ),
      said(
        'O Tico não larga aquela lanterna. Você faz bem para esta vila, sabia?',
        after(QuestId.SOUP, QuestId.LANTERN),
      ),
      said('A lua já está na janela. Fique o tempo que quiser, {querida|querido|meu bem}, aqui ninguém conta as horas.', afterDark),
      said('Olhe só quem veio ver a tia! A Jasmim diz que é pelas flores do balcão. Eu finjo que acredito.', {
        near: NpcId.JASMIM,
      }),
    ]),
  }),
  [NpcId.TICO]: Object.freeze({
    intro:
      'Alto aí! Ah, é você, a pessoa nova da fazenda! Eu sou o Tico, o maior explorador da vila. Tá, o menor também. Que nome eu escrevo no mapa?',
    idle: Object.freeze([
      said(
        'Tem alguma coisa piscando na mata de noite. Eu ia lá ver... mas a Dona Amora está sem sopa, e ninguém explora de barriga vazia!',
      ),
      said(
        'Barriga cheia, mapa na mão! Só falta coragem. E luz. Principalmente luz.',
        after(QuestId.SOUP),
      ),
      said(
        'Com a lanterna, contei doze vaga-lumes e uma coruja brava. A melhor noite da minha vida!',
        after(QuestId.SOUP, QuestId.LANTERN),
      ),
      said('Fico de olho na mata até as nove. Já vi três vaga-lumes e um que era só o poste.', afterDark),
      said('Reunião do Clube dos Exploradores! O Pingo trouxe a ata. A ata é uma concha.', {
        near: NpcId.PINGO,
      }),
    ]),
  }),
  [NpcId.CELINA]: Object.freeze({
    intro:
      'Silêncio, por gen… ah, uma visita! Perdão, é o costume. Celina, bibliotecária. Você veio da fazenda, não é? Seu avô devolvia os livros em dia. Espero que seja de família. A quem devo a visita?',
    idle: Object.freeze([
      said('Um boato é só um fato que ainda não preencheu a ficha. Se descobrir alguma coisa por aí, venha me contar.'),
      said('À noite eu leio com uma vela só. O livro rende mais quando a gente não corre.', afterDark),
      said('Vim conferir as letras da fonte. A chuva apaga um tiquinho por ano, então eu copio antes dela.', {
        regionId: RegionId.VILLAGE,
      }),
      said('Um instante. O Nilo trouxe outro tijolo e insiste que é um parágrafo.', {
        near: NpcId.NILO,
      }),
    ]),
  }),
  [NpcId.JASMIM]: Object.freeze({
    intro:
      'Oi! Cuidado com o balde! Eu sou a Jasmim. Cuido das flores e, nas horas vagas, das cores. {folhinha?Sua folhinha é linda, sabia? Está com cara de quem quer sol.|Seu cabelo é lindo, sabia? Está com cara de quem quer sol.} Como você se chama?',
    idle: Object.freeze([
      said('Cada flor tem uma hora em que fica com a cor certa. O difícil é estar olhando bem nessa hora.'),
      said('No escuro toda flor é azul. Tentei pintar isso e gastei a tinta azul inteira.', afterDark),
      said('Vim atrás de lavanda-do-mar. Ela só cresce onde o vento é salgado. Colha com carinho, que ela volta.', {
        regionId: RegionId.BEACH,
      }),
      said('Trouxe flores para o balcão. A tia Amora vai reclamar, e depois vai colocar no melhor vaso.', {
        regionId: RegionId.CANTINA,
      }),
    ]),
  }),
  [NpcId.NILO]: Object.freeze({
    intro:
      'Epa, olhe onde pisa! Brincadeira, pode pisar, essa pedra eu já catalogei. Nilo, restaurador! Boas-vindas a Alto-Lume. Seu avô falava tanto de você que quase levantei uma coluna em sua homenagem. Diga o seu nome, para eu não errar a placa.',
    idle: Object.freeze([
      said('Cada pedra caída tem um lugar de onde sente falta. Eu só ajudo a voltar.'),
      said(
        'Sabe os braseiros? Acenderam sozinhos com o toque! Fiquei parado no meio da praça feito uma coluna. Uma coluna que chora.',
        afterBell,
      ),
      said('De noite as colunas parecem de pé outra vez. Eu venho só para acreditar um pouco.', afterDark),
      said('Vim resolver uma discussão com a Celina. Trouxe provas! Bom, trouxe uma. É pesada.', {
        regionId: RegionId.LIBRARY,
      }),
      said('Fale baixinho, o Breu veio até a luz do dia. É quase um feriado.', { near: NpcId.BREU }),
    ]),
  }),
  [NpcId.CORA]: Object.freeze({
    intro:
      'Pode chegar, a areia não morde. Sou a Cora, cuido deste farol, ou ele cuida de mim. Você anda do mesmo jeito que o seu avô: olhando para tudo, menos para o chão. Que nome eu digo ao mar?',
    idle: Object.freeze([
      said('Maré vazante, bom dia para conchas. Maré cheia, bom dia para histórias. Pode escolher.'),
      said('O farol e o sino conversam a noite toda. Parecem dois velhos amigos que se encontraram. Nem consigo reclamar do barulho.', afterBell),
      said('Noite boa é a que não pede nada. Sente aí, o mar faz a conversa.', afterDark),
      said('Ontem subi, acendi e fiquei um tempo. Hoje talvez não. O farol não faz cara feia, e eu também não.', afterLight),
      said('Esta sala é a mais alta da praia. Trinta anos aqui, e eu só olhava para a lamparina. Venha ver o resto, {nome}.', {
        regionId: RegionId.LANTERN_ROOM,
      }),
      said('Este menino traz metade da praia para dentro de casa, um bolso por vez. Não é, Pingo?', {
        near: NpcId.PINGO,
      }),
    ]),
  }),
  [NpcId.PINGO]: Object.freeze({
    intro:
      'Você é a pessoa nova da fazenda! O Tico me contou! Eu sou o Pingo e tenho cento e doze conchas. Cento e treze. Achei uma agora, enquanto falava! Qual é o seu nome?',
    idle: Object.freeze([
      said('Se você encostar a concha no ouvido, dá para ouvir o mar. Se encostar no mar, dá para ouvir a concha. Eu testei.'),
      said('O colar ficou pronto! A vovó Cora disse que é o mais bonito que já viu, e ela já viu dois!', after(QuestId.NECKLACE)),
      said('Eu não estou com sono! As conchas é que estão.', afterDark),
      said('A luz passa na minha cama e faz cócegas! Contei vinte e sete voltas e dormi. Hoje eu chego em trinta!', afterLight),
      said('Vim à vila em missão oficial! Vovó Cora mandou voltar antes da maré. Faltam muitas ondas ainda.', {
        regionId: RegionId.VILLAGE,
      }),
    ]),
  }),
  [NpcId.BREU]: Object.freeze({
    intro:
      'Ah. Oi. Não ouvi você chegar… e eu ouço tudo. Sou o Breu. Cuido das lâmpadas daqui. Pode falar baixo? O eco repete, e depois eu fico com vergonha por nós dois. O seu nome… também pode ser baixinho.',
    idle: Object.freeze([
      said('Escuta… a água pinga em três notas. Hoje ela está contente.'),
      said('O túnel ficou bonito. Os morcegos agradeceram. Do jeito deles.', after(QuestId.TUNNEL)),
      said('Lá fora escureceu, não foi? O ar muda. Agora o vale inteiro fala baixo.', afterDark),
      said('Picareta… Pode bater nas pedras com risco de cobre. Elas crescem de novo. Só peça licença antes.', {
        carries: ItemId.PICKAXE,
      }),
      said('É claro demais aqui fora. Mas o Nilo gosta quando eu venho. Então eu venho.', {
        regionId: RegionId.RUINS,
      }),
    ]),
  }),
});
