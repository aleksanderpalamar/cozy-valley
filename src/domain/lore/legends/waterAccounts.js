import { EncounterId, LegendId } from '../../legends/legendIds.js';
import { NpcId } from '../../npcs.js';
import { Stance } from '../stance.js';
import { account, intimate, told } from './describeAccount.js';

const { WITNESS, BELIEVES, DOUBTS } = Stance;
const { IARA, BOTO, MATINTA, SACI } = LegendId;
const knowing = (...legends) => ({ legends });
const after = (...met) => ({ met });

export const WATER_ACCOUNTS = Object.freeze([
  account(NpcId.CORA, IARA, BELIEVES, {},
    told('A Iara é de rio, não procure no mar. Aqui, dizem que canta perto da ponte quando escurece. Meu avô barqueiro ensinou: escute da margem, com os pés no seco. Quem respeita a água volta para casa.'),
    told('Então você ouviu. Não me diga como era a música. Cada pessoa ouve uma, e a minha eu ainda sei de cor. Ficou na margem? Ótimo. Meu avô ia gostar de você.', after(EncounterId.RIVER_SONG)),
    intimate('Seu avô me contou do canto. Eu contei outro caso, e depois contei o mesmo caso de outro jeito, só para ver a cara dele. Ele anotou os dois. Homem sério! Sinto falta de mentir para ele.', { met: [EncounterId.RIVER_SONG] }),
  ),
  account(NpcId.PINGO, IARA, WITNESS, knowing(IARA),
    told('Eu perguntei para o rio se tinha alguém. O rio fez glub. A vovó disse que é peixe. Mas o peixe fez glub com LETRA MAIÚSCULA. Eu fiquei na margem, tá? Prometi.'),
  ),
  account(NpcId.JASMIM, IARA, DOUBTS, knowing(IARA),
    told('Eu acho que é o rio mesmo. De tardinha a água pega a cor do céu e fica bonita demais para ser só água. Aí a pessoa volta para casa e precisa contar aquilo de algum jeito. Eu pinto. Outros inventam alguém.'),
  ),
  account(NpcId.TICO, BOTO, BELIEVES, knowing(SACI),
    told('Minha mãe escreveu lá do Pará! Diz que, nas festas da beira do rio, às vezes aparece um moço de roupa branca que dança muito bem e não tira o chapéu. Contam que é o Boto. Ela pediu para ver o chapéu. Ele foi dançar mais longe.'),
  ),
  account(NpcId.CORA, BOTO, DOUBTS, knowing(BOTO),
    told('Boto de rio mora lá no Norte. Na nossa praia, não. Os barqueiros de lá têm carinho e têm receio dele. Tem quem conte para rir e tem quem conte porque alguém foi embora sem explicação. Eu escuto antes de rir.'),
  ),
  account(NpcId.TICO, MATINTA, BELIEVES, knowing(BOTO),
    told('Outro cartão da minha mãe: “Aqui, quando assobiam de noite no telhado, a dona da casa grita: venha buscar café amanhã! E de manhã sempre bate alguém na porta. Chamam de Matinta Pereira. Eu bati. Era só fome.”'),
  ),
  account(NpcId.CELINA, MATINTA, DOUBTS, knowing(MATINTA),
    told('Existe um passarinho pardo cujo canto parece dizer “sa-ci”. Em vários lugares ele se chama saci; na Amazônia, também matinta. Uma ave só, duas lendas. Não prova nenhuma das duas. Prova que muita gente escutava de noite.'),
  ),
]);
