export const NpcId = Object.freeze({
  BENTO: 'bento',
  AMORA: 'amora',
  TICO: 'tico',
  CELINA: 'celina',
  JASMIM: 'jasmim',
  NILO: 'nilo',
  CORA: 'cora',
  PINGO: 'pingo',
  BREU: 'breu',
});

const resident = (name, role, interest, { isMerchant = false } = {}) =>
  Object.freeze({ name, role, interest, isMerchant });

export const NPCS = Object.freeze({
  [NpcId.BENTO]: resident('Bento', 'Comerciante', 'prever chuva', { isMerchant: true }),
  [NpcId.AMORA]: resident('Dona Amora', 'Cozinheira', 'receitas antigas'),
  [NpcId.TICO]: resident('Tico', 'Carteiro e explorador', 'mapas'),
  [NpcId.CELINA]: resident('Celina', 'Bibliotecária', 'documentos e provas'),
  [NpcId.JASMIM]: resident('Jasmim', 'Florista', 'flores e tintas'),
  [NpcId.NILO]: resident('Nilo', 'Restaurador das ruínas', 'pedras antigas'),
  [NpcId.CORA]: resident('Cora', 'Guardiã do farol', 'marés e barcos'),
  [NpcId.PINGO]: resident('Pingo', 'Catador de conchas', 'coleções'),
  [NpcId.BREU]: resident('Breu', 'Lampioneiro da gruta', 'ecos e silêncio'),
});

const TALK_DISTANCE = 28;

export const isWithinReach = (npc, position) =>
  Math.hypot(npc.x - position.x, npc.y - position.y) <= TALK_DISTANCE;
