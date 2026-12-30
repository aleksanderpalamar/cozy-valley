import { SceneId } from '../art/sceneIds.js';
import { bookText, chapterText, page } from '../page.js';

export const FOREST_LEGENDS_BOOK = bookText({
  title: 'Lendas da mata',
  description: 'Saci, Curupira e Boitatá: de onde vêm e como mudam de um lugar para outro.',
  chapters: {
    saci: chapterText(
      'O Saci e o vento',
      page(
        'O vento gira num lugar só. As folhas sobem, e alguém diz: “olha o Saci!”.\n\nContam que ele tem uma perna só, usa um gorro vermelho e adora uma travessura. A perna é o jeito dele, e com ela ele é mais rápido do que todo mundo.',
        { scene: SceneId.SACI },
      ),
      page(
        'Em 1917, um jornal de São Paulo pediu aos leitores que contassem o que sabiam do Saci. Vieram dezenas de relatos, e nenhum era igual ao outro.\n\nEm alguns ele é amigo, em outros atrapalha, em outros só quer rir.',
        { scene: SceneId.STORY_CIRCLE, life: 'Alguns textos daquela época desenhavam o Saci com preconceito contra pessoas negras. Dá para gostar da história e contar melhor.' },
      ),
      page(
        'Saci Cererê, Saterê, Siriri… São muitos nomes, e vários imitam canto de passarinho.\n\nTalvez a lenda tenha nascido assim: alguém ouviu um assobio no mato, não viu ninguém e criou uma história para explicar.',
        { scene: SceneId.SACI, valley: 'No vale, dizem que ele aparece no capim da estrada, de dia e sem chuva. Essa parte é invenção deste jogo.' },
      ),
    ),
    curupira: chapterText(
      'O Curupira e a floresta',
      page(
        'É uma das lendas mais antigas que alguém escreveu no Brasil. Uma carta de 1560 conta que povos indígenas deixavam penas, leques e flechas nos caminhos do mato, como oferta ao Curupira.',
        { scene: SceneId.CURUPIRA, life: 'Quem escreveu a carta foi um padre, com o olhar dele. As histórias já eram dos povos indígenas havia muito tempo.' },
      ),
      page(
        'Contam que é pequeno e tem os pés virados para trás. Quem segue o rastro acaba andando para o lado errado.\n\nTambém dizem que bate nas raízes grandes para saber se as árvores aguentam a tempestade.',
        { scene: SceneId.CURUPIRA },
      ),
      page(
        'Em muitos relatos, ele não é contra quem precisa da mata para viver. Ele se zanga com quem derruba e estraga sem precisar.\n\nPor isso muita gente vê nessa lenda um aviso para cuidar da floresta.',
        { scene: SceneId.CURUPIRA, valley: 'Na Mata dos Pousos há quem escute batidas nas raízes. Essa parte é invenção deste jogo.' },
      ),
    ),
    boitata: chapterText(
      'O Boitatá e a luz no campo',
      page(
        'Uma luz corre rente ao chão, vira, volta e some. A mesma carta de 1560 a chama de “baetatá, cousa de fogo”. E o padre termina com uma frase honesta: o que é, ainda não se sabe com certeza.',
        { scene: SceneId.BOITATA },
      ),
      page(
        'No sul contam que houve uma noite que não acabava mais. Uma cobra grande guardou dentro de si tantos restos da luz do dia que ficou toda acesa.\n\nEm outros lugares, ela protege o campo de quem põe fogo nele.',
        { scene: SceneId.BOITATA },
      ),
      page(
        'Há quem explique a luz por gases que saem do brejo. Há quem prefira a cobra. A primeira é uma tentativa de explicação. A segunda é a lenda.',
        { scene: SceneId.BOITATA, valley: 'Dizem que uma luz passa pelo campo das ruínas, em noite sem chuva. É invenção deste jogo.', life: 'Fogo no mato é perigoso de verdade. Se vir um, afaste-se, avise uma pessoa adulta e ligue para os bombeiros: 193.' },
      ),
    ),
  },
});

export const WATER_LEGENDS_BOOK = bookText({
  title: 'Lendas de água doce',
  description: 'Iara e Boto, dos rios e igarapés. Nenhum dos dois mora no mar.',
  chapters: {
    iara: chapterText(
      'A Iara e o canto',
      page(
        'Hoje a Iara canta, penteia os cabelos e mora no fundo do rio. Mas nem sempre foi assim.\n\nHá mais de quatrocentos anos, os viajantes escreviam sobre Ipupiara, um ser das águas que dava medo. Ele não cantava nada.',
        { scene: SceneId.IARA },
      ),
      page(
        'Com o tempo, as histórias dos povos indígenas se encontraram com as de sereias e mouras encantadas, que vieram de longe. No século 19, poetas juntaram tudo.\n\nFoi assim que a Iara ganhou a aparência que conhecemos hoje.',
        { scene: SceneId.IARA },
      ),
      page(
        'Em alguns lugares da Amazônia, Iara e Mãe-d’água são duas. Em outros, são a mesma. Se você perguntar a três pessoas, talvez ouça quatro respostas.',
        { scene: SceneId.IARA, valley: 'No vale, contam que o rio canta perto da ponte ao anoitecer. É invenção deste jogo.', life: 'Rio pede cuidado até quando está calmo. Fique na margem e entre na água só com uma pessoa adulta por perto.' },
      ),
    ),
    boto: chapterText(
      'O Boto e o chapéu',
      page(
        'O boto-cor-de-rosa existe: é um golfinho de rio que vive na Amazônia. É curioso, esperto e chega perto dos barcos.\n\nA partir dele surgiu a lenda do Boto.',
        { scene: SceneId.BOTO },
      ),
      page(
        'Contam que, em noite de festa, ele sai do rio como um rapaz de roupa branca. Dança melhor do que todo mundo e nunca tira o chapéu, para ninguém ver o buraquinho por onde o boto respira.',
        { scene: SceneId.BOTO },
      ),
      page(
        'Na ilha do Marajó, também contam histórias em que o Boto assusta e pede distância. Nem todo mundo que sabe dançar é boa companhia.\n\nLenda serve para rir, para avisar e, às vezes, para falar do que é difícil.',
        { scene: SceneId.BOTO, valley: 'Aqui só chegam os cartões-postais. O Boto é de rio da Amazônia e não aparece na nossa praia.', life: 'O boto de verdade está ameaçado. Observe de longe e não dê comida.' },
      ),
    ),
  },
});
