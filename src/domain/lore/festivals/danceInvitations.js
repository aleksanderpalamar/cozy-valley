import { Reputation } from '../../bondLevels.js';
import { NpcId } from '../../npcs.js';

const invitation = ({ accepts, declines = null, from = Reputation.ACQUAINTANCE }) =>
  Object.freeze({ accepts, declines, from: from.from });

export const DANCE_INVITATIONS = Object.freeze({
  [NpcId.BENTO]: invitation({
    accepts: 'Comigo? Aviso logo: eu piso. Mas piso com alegria. Vamos!',
  }),
  [NpcId.AMORA]: invitation({
    accepts: 'Ora, vamos. O avental dança junto, ele já conhece a música.',
    declines: 'Hoje eu fico com os casacos, meu bem. Joelho também tira folga. Vá, que eu bato palma daqui, no tempo certo.',
    from: Reputation.NEIGHBOR,
  }),
  [NpcId.TICO]: invitation({ accepts: 'Quero! Eu sei o passo do explorador: é o normal, só que olhando para os lados.' }),
  [NpcId.CELINA]: invitation({
    accepts: 'Nunca encontrei um manual para isto. Que alívio. Vamos.',
    declines: 'Agradeço muito o convite. Hoje eu prefiro olhar: há uma volta da roda que só se entende de fora. Conto para você depois.',
    from: Reputation.FRIEND,
  }),
  [NpcId.JASMIM]: invitation({ accepts: 'Vamos! Se a gente se perder, segue a cor da manga de quem está na frente.' }),
  [NpcId.NILO]: invitation({ accepts: 'Com muito prazer! Conte os passos comigo, que eu quero medir o círculo!' }),
  [NpcId.CORA]: invitation({
    accepts: 'Vamos. Deixe o corpo ir como barco: nem empurra, nem segura.',
    declines: 'Esta eu escuto parada, olhando o facho do farol. Não é tristeza. É descanso. Dance por mim uma volta.',
    from: Reputation.NEIGHBOR,
  }),
  [NpcId.PINGO]: invitation({ accepts: 'EU! Eu vou! Só não solta quando a roda corre, tá?' }),
  [NpcId.BREU]: invitation({
    accepts: 'Uma volta… devagar. Eu levo a lanterna no meio de nós.',
    declines: 'Eu seguro a luz. Alguém precisa ficar parado para a roda saber onde é o meio. Obrigado por ter vindo perguntar.',
    from: Reputation.DEAR,
  }),
});
