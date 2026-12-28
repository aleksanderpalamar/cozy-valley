import { CaseId } from '../../inquiry/inquiryIds.js';
import { NpcId } from '../../npcs.js';
import { RegionId } from '../../regionIds.js';

const here = (text, when = {}) => Object.freeze({ text, when: Object.freeze({ regionId: RegionId.CEMETERY, ...when }) });
const NONE = Object.freeze([]);

export const VISIT_LINES = Object.freeze({
  [NpcId.BENTO]: Object.freeze([
    here('Hoje eu não trouxe nada para vender. Trouxe só o amendoim. E as notícias da semana, que eles sempre gostaram de ouvir.'),
    here('Eu sento deste lado, ela senta daquele. A gente nem conversa tanto. É o combinado do banco.', { finished: [CaseId.BANKS] }),
  ]),
  [NpcId.AMORA]: Object.freeze([
    here('Vim contar o cardápio para as duas. Minha avó ia pôr mais sal. Minha mãe ia dizer que está bom assim.'),
    here('Não precisa falar baixo por minha causa, {nome}. Aqui já teve até casamento. O Isidoro errou no mesmo lugar.'),
  ]),
  [NpcId.TICO]: NONE,
  [NpcId.CELINA]: Object.freeze([
    here('Releio as pedras de tempos em tempos. Não é para conferir. É para elas não ficarem muito tempo sem leitura.'),
  ]),
  [NpcId.JASMIM]: Object.freeze([
    here('Só um instante, estou no meio de uma muda. …Pronto. Quer pôr a terra? Aperte de leve, como quem cobre o pé de alguém que dorme.'),
    here('Tem dia em que eu venho e falo com a Otília. Tem dia em que só rego. Ela não reclama de nenhum dos dois.'),
  ]),
  [NpcId.NILO]: Object.freeze([
    here('Vim escorar um degrau e fiquei para olhar a pedra em pé. Ela continua sem me contar nada. Que classe!'),
  ]),
  [NpcId.CORA]: Object.freeze([
    here('Hoje eu vim ficar quieta. Pode ficar também, se quiser. Cabe mais de um silêncio aqui.'),
    here('Refiz o nó. Está firme. Da próxima vez trago o Pingo, que ele quer aprender.'),
  ]),
  [NpcId.PINGO]: NONE,
  [NpcId.BREU]: Object.freeze([
    here('Três lanternas estavam apagadas. Agora não estão. De longe, da estrada, parece que a vila tem um pedaço a mais.'),
  ]),
});
