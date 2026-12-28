import { PointId } from '../pointIds.js';
import { Prop } from '../props.js';
import { RegionId } from '../regionIds.js';
import { at, point, restingPlace } from './describePoint.js';

const seen = (text) => Object.freeze({ text, when: Object.freeze({}), momentId: null });

export const DEPTH_POINTS = Object.freeze({
  [PointId.GALLERIES_CART]: point('Carrinho parado', at(RegionId.CAVE_GALLERIES, Prop.ORE_CART, 22, 28, 2), [
    { text: 'O carrinho está cheio de pedra comum, da que não vale nada. Alguém levou o entulho para fora até o último dia, para ninguém tropeçar.' },
  ]),
  [PointId.CRYSTALS_SHORE]: restingPlace('Cristal da margem', at(RegionId.CAVE_CRYSTALS, Prop.GIANT_CRYSTAL, 38, 24), [
    seen('O lago é tão parado que há dois tetos: um em cima, outro embaixo. Você fica no meio, sem precisar escolher.'),
  ], ['Uma gota cai. O teto de baixo treme e se arruma de novo.', 'O cristal guarda a luz da sua lanterna por um segundo a mais.']),
  [PointId.DEPTHS_CURTAIN]: restingPlace('Cortina de pedra', at(RegionId.CAVE_DEPTHS, Prop.FLOWSTONE, 22, 29, 2), [
    seen('A água desceu por esta parede tantas vezes que a pedra ficou com dobras de pano. Ainda está descendo. Ainda não terminou.'),
  ], ['Um fio de água corre pela dobra da pedra, sem pressa nenhuma.', 'Longe, o rio de baixo conversa com a rocha. Dá para ouvir só o tom.']),
  [PointId.ANCIENT_GAME]: point('Laje com um jogo', at(RegionId.CAVE_ANCIENT, Prop.CARVED_SLAB, 20, 9), [
    { text: 'Três quadrados riscados um dentro do outro, com linhas no meio: é um tabuleiro de trilha. Do lado, nove pedrinhas claras e oito escuras. Alguém ainda está devendo uma.' },
  ]),
  [PointId.ANCIENT_HALL]: restingPlace('Laje em branco', at(RegionId.CAVE_ANCIENT, Prop.CARVED_SLAB, 51, 25), [
    seen('Esta laje foi alisada, e ninguém escreveu nada. Pode ser que tenha faltado tempo. Pode ser que já não faltasse dizer nada.'),
  ], ['O silêncio daqui tem um som, fininho. É o seu ouvido procurando companhia.', 'Um grão de areia escorrega na parede. É a notícia do dia.']),
});
