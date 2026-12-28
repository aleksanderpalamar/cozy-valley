import { arePieces, clearPiece, createPieces, placePiece, selectPiece, stepPiece } from './pieces.js';
import { isPlayOf, roundOf } from './playChecks.js';

export const BouquetPlant = Object.freeze({
  SUNFLOWER: 'sunflower',
  LAVENDER: 'lavender',
  PLUME: 'plume',
  DAISY: 'daisy',
  ROSE: 'rose',
  HYDRANGEA: 'hydrangea',
  HONEY_BLOSSOM: 'honey-blossom',
  FERN: 'fern',
});

export const Tone = Object.freeze({ WARM: 'warm', COOL: 'cool', CALM: 'calm' });
export const VASES = Object.freeze(['clay', 'blue', 'basket']);
export const BOUQUET_SIZE = 5;

const FEWEST_PIECES = 3;
const BACK = Object.freeze([0, 1]);
const FRONT = Object.freeze([3, 4]);

const plant = (tone, { isTall = false, isLeaf = false } = {}) => Object.freeze({ tone, isTall, isLeaf });

export const PLANTS = Object.freeze({
  [BouquetPlant.SUNFLOWER]: plant(Tone.WARM, { isTall: true }),
  [BouquetPlant.LAVENDER]: plant(Tone.COOL, { isTall: true }),
  [BouquetPlant.PLUME]: plant(Tone.CALM, { isTall: true, isLeaf: true }),
  [BouquetPlant.DAISY]: plant(Tone.CALM),
  [BouquetPlant.ROSE]: plant(Tone.WARM),
  [BouquetPlant.HYDRANGEA]: plant(Tone.COOL),
  [BouquetPlant.HONEY_BLOSSOM]: plant(Tone.WARM),
  [BouquetPlant.FERN]: plant(Tone.CALM, { isLeaf: true }),
});

const listPlants = ({ filled }) => filled.filter((plantId) => plantId !== null).map((plantId) => PLANTS[plantId]);

const describeColors = (tones) => {
  if (tones.has(Tone.WARM) && tones.has(Tone.COOL)) {
    return 'Quente ao lado de frio: uma cor acorda a outra, e as duas aparecem mais.';
  }
  if (tones.has(Tone.WARM)) return 'Só cores de fogão aceso. Vistas de longe, parecem uma flor grande.';
  if (tones.has(Tone.COOL)) return 'Cores de fim de tarde. Este é para olhar sem pressa.';
  return 'Quase tudo claro. Quem passa depressa não vê; quem para, não esquece.';
};

const isTallAt = ({ filled }, places) => places.some((index) => PLANTS[filled[index]]?.isTall);

const describeHeights = (play) => {
  if (isTallAt(play, FRONT)) return 'As altas ficaram na frente, brincando de esconder as outras.';
  if (isTallAt(play, BACK)) return 'As altas ficaram atrás, e as baixinhas agradecem a vista.';
  return 'Todas da mesma altura, como gente em volta de uma mesa.';
};

const describeLeaves = (plants) =>
  plants.some(({ isLeaf }) => isLeaf)
    ? 'A folhagem dá um respiro entre uma flor e outra.'
    : 'Nenhuma folha para dividir a conversa: aqui todas as flores falam juntas.';

export const bouquet = Object.freeze({
  start: (turn) => ({ variant: roundOf(VASES, turn), ...createPieces(BOUQUET_SIZE) }),
  changeVase: (play) => ({ ...play, variant: (play.variant + 1) % VASES.length }),
  place: placePiece,
  clear: clearPiece,
  select: selectPiece,
  step: stepPiece,
  isReady: (play) => listPlants(play).length >= FEWEST_PIECES,
  isPlay: (play) => isPlayOf(play, VASES) && arePieces(play, BOUQUET_SIZE, Object.values(BouquetPlant)),
  remarksOf(play) {
    const plants = listPlants(play);
    return [
      describeColors(new Set(plants.map(({ tone }) => tone))),
      describeHeights(play),
      describeLeaves(plants),
    ];
  },
});
