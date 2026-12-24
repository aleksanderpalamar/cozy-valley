export const FactId = Object.freeze({
  LUMEIROS: 'lumeiros',
  LAMPLESS_NIGHT: 'lampless-night',
  SILENT_BELL: 'silent-bell',
  FOUNTAIN_STONE: 'fountain-stone',
  FOX_STATUE: 'fox-statue',
  GRANDFATHER_WALKS: 'grandfather-walks',
  GRANDFATHER_LETTER: 'grandfather-letter',
  WOODS_LIGHT: 'woods-light',
  SEA_LANTERN: 'sea-lantern',
  DEW_SPRING: 'dew-spring',
  NAME_WALL: 'name-wall',
  BOTTLE_LETTER: 'bottle-letter',
  BELL_VOICE: 'bell-voice',
});

export const FactKind = Object.freeze({
  STORY: 'Histórias',
  PLACE: 'Lugares',
});

const story = (title, summary) => Object.freeze({ title, summary, kind: FactKind.STORY });
const place = (title, summary) => Object.freeze({ title, summary, kind: FactKind.PLACE });

export const FACTS = Object.freeze({
  [FactId.LUMEIROS]: story(
    'Os lumeiros',
    'Um povo antigo viveu em Alto-Lume. Guardava a luz em cristais de orvalho e acendia as lanternas ao toque do sino.',
  ),
  [FactId.LAMPLESS_NIGHT]: story(
    'A Noite sem Lume',
    'Numa só noite, as luzes de Alto-Lume se apagaram, e ninguém voltou a morar lá.',
  ),
  [FactId.SILENT_BELL]: place(
    'O sino mudo',
    'O sino das ruínas está inteiro, mas falta o badalo. Alguém o soltou com cuidado: o gancho não está quebrado.',
  ),
  [FactId.FOUNTAIN_STONE]: place(
    'A pedra da fonte',
    'Na praça das ruínas há uma base vazia, do tamanho exato da fonte de Flora-Lume.',
  ),
  [FactId.FOX_STATUE]: place(
    'A estátua de orelhas pontudas',
    'As estátuas das ruínas têm orelhas de raposa e seguram uma lanterna.',
  ),
  [FactId.GRANDFATHER_WALKS]: story(
    'As caminhadas do avô',
    'Seu avô saía da fazenda na lua nova e voltava com as botas cobertas de pó cinza.',
  ),
  [FactId.GRANDFATHER_LETTER]: story(
    'A carta do avô',
    'Seu avô achou o badalo e o deixou na gruta, para você. “Não foi medo. Foi cuidado.”',
  ),
  [FactId.WOODS_LIGHT]: place(
    'A luz da mata',
    'O que pisca na mata é um marco de pedra morno, no começo da trilha das ruínas.',
  ),
  [FactId.SEA_LANTERN]: place(
    'O farol que acende só',
    'Em algumas noites, o farol da praia se acende sem óleo e sem ninguém.',
  ),
  [FactId.DEW_SPRING]: place(
    'A nascente do orvalho',
    'A água que nasce na gruta corre por baixo da terra até a sua fazenda.',
  ),
  [FactId.NAME_WALL]: place(
    'A parede dos nomes',
    'Na gruta há uma lista de nomes. Ao lado de cada um, uma lanterna riscada com calma.',
  ),
  [FactId.BOTTLE_LETTER]: story(
    'A carta da garrafa',
    'Uma carta sem assinatura diz que, do outro lado do mar, ainda esperam ouvir o sino.',
  ),
  [FactId.BELL_VOICE]: story(
    'A voz do sino',
    'O sino voltou a tocar em Alto-Lume. Naquela noite, uma luz respondeu ao longe, no mar.',
  ),
});
