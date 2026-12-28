import { ClueId, EncounterId, LegendId } from '../../legends/legendIds.js';
import { NpcId } from '../../npcs.js';
import { Stance } from '../stance.js';
import { account, intimate, told } from './describeAccount.js';

const { WITNESS, BELIEVES, DOUBTS } = Stance;
const { MULA, CORPO_SECO, CUCA } = LegendId;
const knowing = (...legends) => ({ legends });
const after = (...met) => ({ met });

export const NIGHT_ACCOUNTS = Object.freeze([
  account(NpcId.BENTO, MULA, BELIEVES, { fromDay: 3 },
    told('Meu pai jurava: de noite, na estrada para o leste, passam cascos sem bicho nenhum. É a Mula sem Cabeça. Ele contava baixinho, com a porta trancada. Eu ficava com mais medo da cara dele do que da mula.'),
  ),
  account(NpcId.AMORA, MULA, DOUBTS, knowing(MULA),
    told('Sempre me contaram que era uma moça castigada. E sempre era a moça! Eu perguntava à minha avó: “e o resto do povo, vó, fez o quê?” Ela mexia a panela e dizia: “falou, minha filha. Falou demais.”'),
    told('Você ouviu os cascos? E eu deixando a cuia lá esse tempo todo, achando que era só o cachorro de alguém… Se corre a noite toda, sente sede. Isso eu entendo sem precisar de lenda.', after(EncounterId.FAR_HOOVES)),
  ),
  account(NpcId.NILO, MULA, DOUBTS, knowing(MULA),
    told('O som corre na pedra! Uma carroça lá longe chega aqui como se estivesse do lado. Expliquei isso ao Bento, com desenho e tudo. Ele agradeceu e trancou a porta duas vezes.'),
  ),
  account(NpcId.BREU, CORPO_SECO, BELIEVES, { clues: [ClueId.FIRST_PAGE] },
    told('Há um canto nas ruínas, para o norte. Nada nasce. Contam que é de um homem que foi duro com todo mundo e acabou sem ninguém. Corpo-Seco. Eu não tenho medo. Arrumo as pedrinhas. Alguém tem que passar lá.'),
    told('Você foi ao lugar que espera. Ele ficou menos quieto. Quieto e calado não são a mesma coisa. Eu levei vinte anos para saber a diferença.', after(EncounterId.BARE_GROUND)),
    intimate('Vou dizer uma vez. Quando fiquei sozinho na gruta, pensei que ia virar essa história. Aí seu avô desceu com pão. Não falou nada. Sentou. É por isso que eu cuido das pedras.', { met: [EncounterId.BARE_GROUND] }),
  ),
  account(NpcId.AMORA, CORPO_SECO, DOUBTS, knowing(CORPO_SECO),
    told('Terra que não dá nada, eu já vi muita. Falta de adubo, falta de água. E, às vezes, falta de visita. O povo conta de um homem ruim que secou. Eu conheci gente seca que melhorou com três almoços.'),
  ),
  account(NpcId.AMORA, CUCA, BELIEVES, {},
    told('Minha avó cantava para eu dormir, e na cantiga morava a Cuca. Ninguém nunca me disse como ela era. Velhinha? Sombra? Eu achava que era o cansaço, vindo buscar quem não queria deitar. Ainda acho.'),
    intimate('Quando a Jasmim veio morar comigo, ela não dormia. Cantei a cantiga inteira, e no lugar da Cuca eu colocava a sopa. “Dorme, que a sopa vem.” Não é a letra certa. Funcionou.'),
  ),
  account(NpcId.PINGO, CUCA, WITNESS, knowing(CUCA),
    told('A Cuca foi lá em casa! Eu estava de olho fechado, então não vi, mas ouvi: ela ronca igualzinho à vovó. Deixei uma concha para ela. De manhã a concha estava na mesa da vovó. As duas devem ser amigas.'),
  ),
]);
