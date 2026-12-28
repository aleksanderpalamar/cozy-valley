import { LegendId } from '../../legends/legendIds.js';
import { NpcId } from '../../npcs.js';
import { Stance } from '../stance.js';
import { account, intimate, told } from './describeAccount.js';

const { BELIEVES, DOUBTS } = Stance;
const { MAE_DO_OURO } = LegendId;
const knowing = Object.freeze({ legends: [MAE_DO_OURO] });

export const MINE_ACCOUNTS = Object.freeze([
  account(NpcId.BREU, MAE_DO_OURO, BELIEVES, {},
    told('Os mais velhos da mina deixavam um gole de café na entrada. Para a Mãe do Ouro. Não era medo. Era pedir licença. Quem pede licença anda mais devagar, e quem anda devagar vê a pedra solta.'),
    intimate('Uma noite eu vi a luz. Correu por cima do morro e sumiu. No dia seguinte pedi as contas. Pode ter sido um meteoro. Eu já queria ir embora. Precisava que alguém concordasse.'),
  ),
  account(NpcId.NILO, MAE_DO_OURO, DOUBTS, knowing,
    told('Uma bola de fogo que risca o céu e cai atrás do morro? Meteoro! Bonito, rápido e sem dono. Mas repare: ninguém faz uma lenda sobre meteoro. Fazem sobre o morro que não querem ver furado.'),
  ),
  account(NpcId.BENTO, MAE_DO_OURO, BELIEVES, knowing,
    told('A Mãe do Ouro mostra onde está o ouro só para quem não sai contando. Por isso nunca me mostrou! Eu, com um segredo desses, aguento até a hora do almoço. Ela sabe. É muito sabida.'),
  ),
]);
