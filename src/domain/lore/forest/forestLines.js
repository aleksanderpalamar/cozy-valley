import { CaseId } from '../../inquiry/inquiryIds.js';
import { EncounterId } from '../../legends/legendIds.js';
import { LessonId } from '../../library/libraryIds.js';
import { NpcId } from '../../npcs.js';
import { RegionId } from '../../regionIds.js';
import { FactId } from '../factIds.js';

const said = (text, when) => Object.freeze({ text, when: Object.freeze(when) });
const here = (text, when = {}) => said(text, { regionId: RegionId.FOREST, ...when });
const knowing = (...facts) => ({ facts });
const NONE = Object.freeze([]);

export const FOREST_LINES = Object.freeze({
  [NpcId.BENTO]: Object.freeze([
    said('Você anda por aquela mata sem comprar uma lanterna minha? Está certo. Está certo! Mas saiba que ela existe e tem desconto.', knowing(FactId.REST_PATH)),
  ]),
  [NpcId.AMORA]: Object.freeze([
    said('Se for à mata no frio, repare embaixo dos pinheiros. Pinhão que cai é presente. Pinhão que você derruba é pressa.', knowing(FactId.REST_HEARTH)),
  ]),
  [NpcId.TICO]: Object.freeze([
    said('Fiz um mapa da mata! Tem a árvore grande, a água, a clareira e um lugar escrito “aqui eu me perdi, mas foi bom”.', knowing(FactId.OLD_IMBUIA)),
  ]),
  [NpcId.CELINA]: Object.freeze([
    said('Você leu sobre as camadas da mata. Agora repare: uma biblioteca também tem dossel. É a prateleira que ninguém alcança.', { knows: [LessonId.FOREST_LAYERS] }),
  ]),
  [NpcId.JASMIM]: Object.freeze([
    here('Vim pintar a clareira. A luz muda de lugar, e eu mudo atrás dela. No fim do dia, o quadro tem cinco horas ao mesmo tempo.'),
    here('Não vou levar nenhuma bromélia para a loja. Lá ela seria bonita. Aqui ela é casa de alguém.', { knows: [LessonId.LIVING_FOREST] }),
  ]),
  [NpcId.NILO]: Object.freeze([
    here('Estou medindo a roda com passos. Já deu doze, treze e onze e meio. O meio passo foi um espirro.'),
    here('Escuta! Três batidas na raiz e silêncio. Pode ser pica-pau. Pode ser. Eu respondi com duas, por via das dúvidas.', { met: [EncounterId.ROOT_KNOCKS] }),
  ]),
  [NpcId.CORA]: Object.freeze([
    said('Água de mata é fria até no verão. Beba devagar e não suje. O córrego de lá é o rio daqui, só que mais novo.', knowing(FactId.REST_PATH)),
  ]),
  [NpcId.PINGO]: NONE,
  [NpcId.BREU]: Object.freeze([
    here('Venho ver a árvore. Só isso. Ela não pergunta nada. Eu também não.'),
    here('Hoje você foi embora de costas. Eu vi. Quase tropeçou. No começo eu também quase tropeçava.', { finished: [CaseId.STEPS] }),
  ]),
});
