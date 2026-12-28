import { editionOf } from '../../domain/festival/editions.js';
import { currentFestival } from '../../domain/festival/festivalClock.js';
import { FestivalId } from '../../domain/festival/festivalIds.js';
import { FESTIVALS } from '../../domain/festival/festivals.js';
import { takeKeepsake } from '../../domain/festival/keepsakes.js';
import { ITEM_CATALOG } from '../../itemCatalog.js';
import { StationAction, choose, describeRefusal, leaveOption } from '../stationView.js';

const KEEPSAKES = Object.freeze({
  [FestivalId.FIRST_FLOWERS]: 'um quadrinho de flores prensadas',
  [FestivalId.SUN_ARRIVAL]: 'um vidro com areia de três cores',
  [FestivalId.HARVEST]: 'uma guirlanda de folhas secas',
  [FestivalId.LIGHTS]: 'uma lanterna de papel, dessas que cabem na mão',
});

export const createKeepsakeStation = ({ state, update, show }) => {
  const describe = () => {
    const { festivalId } = currentFestival(state());
    const { name, gift } = FESTIVALS[festivalId];
    return {
      page: 'keepsake',
      title: 'Cesta das lembranças',
      text: `Tem uma para cada pessoa que passou, dançando ou só olhando. A sua é ${KEEPSAKES[festivalId]}, para pôr em casa, e ${gift.quantity} × ${ITEM_CATALOG[gift.itemId].name}.\n\n“${name}”, diz a etiqueta. “Que bom que você veio.”`,
      options: [choose('Guardar a lembrança', StationAction.TAKE), leaveOption('Pegar depois')],
    };
  };

  const open = () => {
    if (!editionOf(state(), currentFestival(state())).hasKeepsake) return show(describe());
    return show({
      page: 'keepsake-taken',
      title: 'Cesta das lembranças',
      text: 'Você já pegou a sua lembrança deste ano. A cesta continua cheia para quem ainda vai chegar.',
      options: [leaveOption('Aproveitar a festa')],
    });
  };

  const take = () => {
    const result = takeKeepsake(state());
    if (!result.ok) return show(describeRefusal(describe(), result));
    update(result.state);
    return show({
      page: 'keepsake-taken',
      title: 'Cesta das lembranças',
      text: `${ITEM_CATALOG[result.gift.itemId].name} na mochila. A outra parte o Tico faz questão de entregar: quando você chegar em casa, ela já vai estar na parede da sala.`,
      options: [leaveOption('Que bonito')],
    });
  };

  return { open, perform: ({ type }) => (type === StationAction.TAKE ? take() : open()) };
};
