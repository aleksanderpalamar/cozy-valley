import { MealTime } from '../dining/mealTimes.js';
import { ItemId } from '../items.js';
import { NpcId } from '../npcs.js';
import { QuestId } from '../questIds.js';
import { Season } from '../time/calendar.js';
import { FactId } from './factIds.js';

const said = (text, when = {}) => Object.freeze({ text, when: Object.freeze(when) });
const at = (...mealTimes) => ({ mealTimes });
const dish = (...dishes) => ({ dishes });
const withHost = Object.freeze({ near: NpcId.AMORA });

export const HOST_GREETINGS = Object.freeze([
  said('“Chegue mais, {querida|querido|meu bem}. A mesa está posta, e a pressa ficou lá fora.”'),
  said('“Bom dia! O pão acabou de sair. Quem acorda com fome já fez metade do trabalho.”', at(MealTime.BREAKFAST)),
  said('“Hora boa. No almoço a cantina inteira fala ao mesmo tempo, e todo mundo se entende.”', at(MealTime.LUNCH)),
  said('“Meio da tarde pede coisa pequena: um bolinho, um chá, dez minutos de cadeira.”', at(MealTime.SNACK)),
  said('“Sente perto da lareira. O dia já fez o que podia, e você também.”', at(MealTime.DINNER)),
  said('“Hoje a janela está aberta. Prove o que nasceu esta semana.”', { seasons: [Season.SPRING] }),
  said('“No verão eu cozinho pouco e corto muito. O fogo também merece folga.”', { seasons: [Season.SUMMER] }),
  said('“Outono é tempo de abóbora. Tem dos jeitos de sempre e de um jeito novo.”', { seasons: [Season.AUTUMN] }),
  said('“Tire a neve das botas e venha. O caldo está quente, e o seu lugar está guardado.”', { seasons: [Season.WINTER] }),
]);

export const HONOR_GREETINGS = Object.freeze([
  said('Um bilhete no balcão: “Já volto. A panela está quente e o cardápio é este. Sirva-se e deixe as moedas no pote. Confio. Amora”.'),
]);

export const TABLE_LINES = Object.freeze([
  said('A colher bate no prato, a lareira estala. Por alguns minutos, não há mais nada para resolver.'),
  said('Num guardanapo antigo, a letra do seu avô: antes de olhar o que há no prato, olhe com quem você se senta.'),
  said('Alguém deixou o banco ao lado puxado. Aqui sempre cabe mais um.'),
  said('A Dona Amora passa, vê o prato e só diz: “Sem pressa”.', withHost),
  said('“Comida é um jeito de perguntar como foi o seu dia”, diz a Dona Amora, enxugando um copo.', withHost),
  said('A primeira luz entra pela janela e para bem no meio da mesa.', at(MealTime.BREAKFAST)),
  said('Lá fora escurece. Aqui dentro, cada prato tem a sua luzinha.', at(MealTime.DINNER)),
  said('A janela aberta traz cheiro de terra e de flor. Combina com quase tudo.', { seasons: [Season.SPRING] }),
  said('O copo sua, a cigarra canta. Verão também se descansa sentado.', { seasons: [Season.SUMMER] }),
  said('Uma folha entrou com o vento e ficou na mesa. Ninguém teve coragem de varrer.', { seasons: [Season.AUTUMN] }),
  said('O vapor do prato embaça a janela. Dá vontade de desenhar uma casinha com o dedo.', { seasons: [Season.WINTER] }),
  said('A sopa que seu avô dividia aqui. O sal mudou, a panela é a mesma.', { ...dish(ItemId.SOUP), facts: [FactId.THIRD_PLATE] }),
  said('Rabanete da horta, nabo da feira. Dá para sentir as mãos que trouxeram cada um.', dish(ItemId.SOUP)),
  said('É a receita que você também sabe fazer. Comer a de outra pessoa é um jeito de conversar.', dish(ItemId.JAM, ItemId.WINTER_BROTH)),
  said('O chá esfria no tempo dele. Você espera junto, e já é descanso.', dish(ItemId.HERB_TEA, ItemId.HONEY_TEA, ItemId.PINE_TEA)),
  said('Um gole azul. No reflexo da colher, a sua língua ficou azul também.', dish(ItemId.BERRY_JUICE)),
  said('O Bento conta as moedas do dia, para e empurra o pão na sua direção. “Este não entra na conta.”', { near: NpcId.BENTO }),
  said('O Tico mostra no mapa o caminho da colher até a boca. “Trecho curto, vista ótima.”', { near: NpcId.TICO }),
  said('A Celina lê com o prato ao lado. Vira a página só depois de engolir: respeito pelos dois.', { near: NpcId.CELINA }),
  said('A Jasmim troca a flor do vaso para combinar com o seu prato. Não diz nada. Sorri.', { near: NpcId.JASMIM }),
  said('O Nilo equilibra três pãezinhos em arco. Quando cai, ele divide os pedaços com você.', { near: NpcId.NILO }),
  said('A Cora prova o caldo e pede mais sal só para ver a cozinha reclamar. É amizade antiga.', { near: NpcId.CORA, completed: [QuestId.TABLE] }),
  said('O Pingo guarda a última garfada para dividir com você. É a melhor, ele explica.', { near: NpcId.PINGO }),
]);
