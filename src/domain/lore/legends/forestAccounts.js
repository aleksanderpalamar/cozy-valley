import { EncounterId, LegendId } from '../../legends/legendIds.js';
import { NpcId } from '../../npcs.js';
import { Stance } from '../stance.js';
import { account, intimate, told } from './describeAccount.js';

const { WITNESS, BELIEVES, DOUBTS } = Stance;
const { SACI, CURUPIRA, BOITATA, NEGRINHO } = LegendId;
const knowing = (...legends) => ({ legends });
const after = (...met) => ({ met });

export const FOREST_ACCOUNTS = Object.freeze([
  account(NpcId.TICO, SACI, WITNESS, {},
    told('O Saci? Eu nunca vi, mas ele já me viu! Dei três nós no cadarço e cheguei com dezessete. Ele gosta do capim aberto lá da estrada, de tarde, sem chuva. Se o vento girar só num lugar… é visita.'),
    told('Você viu?! As folhas girando e o assobio junto? Eu SABIA! Vou marcar no mapa: “aqui venta diferente”. Ele levou alguma coisa sua? Não? Então gostou de você.', after(EncounterId.WHIRLWIND)),
  ),
  account(NpcId.BENTO, SACI, BELIEVES, knowing(SACI),
    told('Some troco, some tampa, some o lápis que estava NA MINHA ORELHA. Minha avó dizia que era o Saci e deixava uma prenda na janela para ele devolver. Devolvia! No lugar errado, mas devolvia.'),
    intimate('Vou contar baixinho: metade do que eu culpo no Saci fui eu que perdi. Mas, quando ponho a culpa nele, a gente ri. Quando ponho em mim, eu fico bravo o dia inteiro. Ele nunca reclamou do serviço.'),
  ),
  account(NpcId.CELINA, SACI, DOUBTS, knowing(SACI),
    told('Em 1917, um jornal pediu a leitores que contassem o que sabiam do Saci. Chegaram dezenas de cartas, e elas não combinam entre si. Para mim, o mistério é esse: não o vento, mas tanta gente com vontade de contar.'),
  ),
  account(NpcId.JASMIM, CURUPIRA, BELIEVES, { fromDay: 2 },
    told('O Curupira não gosta de quem tira da mata sem precisar. Aprendi uma coisa com ele: antes de colher, eu peço. E nunca levo a última flor. Se ninguém estiver olhando, a planta agradece do mesmo jeito.'),
  ),
  account(NpcId.BREU, CURUPIRA, WITNESS, knowing(CURUPIRA),
    told('Trabalhei numa serra longe daqui. Antes de cortar madeira para a mina, o mais velho deixava um presente na trilha. Diziam que ali morava um menino de pés virados para trás. Nunca o vi. Nunca cortamos demais.'),
    told('Você ouviu bater. É. Na serra eram três também. O mais velho dizia que não é aviso nem bronca. É só alguém cuidando das árvores enquanto a gente dorme.', after(EncounterId.ROOT_KNOCKS)),
  ),
  account(NpcId.NILO, CURUPIRA, DOUBTS, knowing(CURUPIRA),
    told('Pés virados para trás? Engenhoso! Você segue o rastro e chega aonde ele esteve, não aonde ele vai. Se foi alguém que inventou, eu contratava. Na Mata dos Pousos já segui um rastro assim. Cheguei à minha própria tenda.'),
    told('Três batidas na raiz? Eu também ouvi! Medi o intervalo: igualzinho nas três. Pica-pau não é tão pontual. Vento também não. Escrevi “autor desconhecido” e sublinhei duas vezes, de contente.', after(EncounterId.ROOT_KNOCKS)),
  ),
  account(NpcId.NILO, BOITATA, WITNESS, {},
    told('Eu durmo nas ruínas, então vejo coisas. Em noite sem chuva, corre uma luz comprida no campo do lado direito da praça. Não queima nada! Já corri atrás com um caderno. Ela é melhor corredora.'),
    told('Você também viu a luz! E havia uma brasa? Ai. Era do meu café. Faz sete anos que eu digo que apago tudo direito. Pelo visto, tem alguém conferindo.', after(EncounterId.LOW_LIGHT)),
  ),
  account(NpcId.CORA, BOITATA, DOUBTS, knowing(BOITATA),
    told('Luz que anda no brejo? Já me explicaram que é gás, que é bicho, que é reflexo. Os barqueiros diziam Boitatá e apagavam a fogueira antes de dormir. Pode chamar como quiser, desde que apague a fogueira.'),
  ),
  account(NpcId.BENTO, NEGRINHO, BELIEVES, knowing(SACI),
    told('Um tropeiro do sul me ensinou: perdeu alguma coisa? Acenda um toco de vela, num lugar seguro, e peça ao Negrinho do Pastoreio. É a história de um menino que sofreu uma injustiça enorme e hoje ajuda os outros a achar.'),
    intimate('Eu acendi uma vela para ele uma vez. Não era por moeda. Tinha perdido o jeito de falar com um amigo. Demorou, mas achei. Coisa grande demora mais para ser achada, eu acho.'),
  ),
  account(NpcId.CELINA, NEGRINHO, DOUBTS, knowing(NEGRINHO),
    told('Essa lenda nasceu no tempo da escravidão, e isso não pode virar rodapé. Conto o nome do gênero, lenda, e conto o fato, injustiça. O menino é inventado. O que fizeram com meninos como ele, não.'),
  ),
]);
