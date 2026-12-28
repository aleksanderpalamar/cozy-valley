import { BouquetPlant, VASES } from '../../domain/minigames/bouquet.js';
import { OUTLINE_INK } from '../../library/art/inks.js';
import { compose, outline, part } from '../../people/pixelGrid.js';

export const TABLE_BOUQUET_FRAME = Object.freeze({ width: 20, height: 24 });

const INKS = Object.freeze({
  [BouquetPlant.SUNFLOWER]: 'ye',
  [BouquetPlant.LAVENDER]: 'vi',
  [BouquetPlant.PLUME]: 'pw',
  [BouquetPlant.DAISY]: 'wy',
  [BouquetPlant.ROSE]: 'ri',
  [BouquetPlant.HYDRANGEA]: 'su',
  [BouquetPlant.HONEY_BLOSSOM]: 'oy',
  [BouquetPlant.FERN]: 'lg',
});
const VASE_INKS = Object.freeze({ clay: 'od', blue: 'un', basket: 'bd' });
const PLACES = Object.freeze([[5, 2], [11, 2], [2, 7], [8, 7], [14, 7]]);
const STEMS = part(5, 6, ['g...g...g', '.g..g..g.', '.g..g..g.', '..g.g.g..', '..g.g.g..', '...ggg...', '...ggg...']);

const drawBloom = (plantId, index) => {
  const [petal, heart] = INKS[plantId];
  const [x, y] = PLACES[index];
  return part(x, y, [`.${petal}${petal}.`, `${petal}${heart}${petal}${petal}`, `${petal}${petal}${heart}${petal}`, `.${petal}${petal}.`]);
};

const drawVase = (variant) => {
  const [light, shade] = VASE_INKS[VASES[variant]];
  const row = light.repeat(6) + shade.repeat(2);
  return part(6, 13, [row, `.${row.slice(1, 7)}.`, row, row, `${light}${row.slice(1)}`, `.${light.repeat(4)}${shade.repeat(2)}.`]);
};

export const drawTableBouquet = ({ variant, filled }) =>
  outline(
    compose(TABLE_BOUQUET_FRAME, [
      STEMS,
      ...filled.flatMap((plantId, index) => (plantId === null ? [] : [drawBloom(plantId, index)])),
      drawVase(variant),
    ]),
    OUTLINE_INK,
  );
