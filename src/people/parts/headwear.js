import { Direction } from '../../domain/direction.js';
import { Headwear } from '../../domain/protagonist/lookCatalog.js';
import { part } from '../pixelGrid.js';

const HAT = part(3, 2, [
  '.......BBCCCCCn.......',
  '......BBCCCCCCCn......',
  '.....BBCCCCCCCCCn.....',
  '.....BCCCCCCCCCCn.....',
  '.....zyyyyyyyyyyx.....',
  '.....yyyyyyyyyyxx.....',
  '..BBBCCCCCCCCCCCCCnn..',
  'BBCCCCCCCCCCCCCCCCCCnn',
  '..nnnnnnnnnnnnnnnnnn..',
]);

const CAP = part(6, 3, [
  '......yyyy......',
  '...zzzyyyyyyy...',
  '..zzyyyyyyyyyy..',
  '.zzyyyAAAAyyyyx.',
  '.zyyyyAAAAyyyyx.',
  '.yyyyyyyyyyyyxx.',
  '.xxxxxxxxxxxxxx.',
  '.zzzzyyyyyyyyyy.',
  '..zyyyyyyyyyyx..',
]);

const CAP_SIDE = part(5, 3, [
  '......yyyy.........',
  '...zzzyyyyyy.......',
  '..zzzyyyyyyyy......',
  '.zzzyyyyyyyyyA.....',
  '.zzyyyyyyyyyyA.....',
  '.yyyyyyyyyyyyyx....',
  '.xxxxxxxxxxxzzzzzz.',
  '.............yyyyyy',
]);

const CAP_BACK = part(6, 3, [
  '......yyyy......',
  '...zzzyyyyyyy...',
  '..zzyyyyyyyyyy..',
  '.zzyyyyyyyyyyyx.',
  '.zyyyyyyyyyyyyx.',
  '.yyyyy....yyyxx.',
  '.xxxxxxxxxxxxxx.',
]);

const BOW = part(14, 3, [
  'zy....yy',
  'zyy..yyx',
  'yyyzyyyx',
  'yyxyxyyx',
  'yx....xx',
]);

const wornFrom = (front, side, back) =>
  Object.freeze({
    [Direction.DOWN]: front,
    [Direction.RIGHT]: side,
    [Direction.UP]: back,
  });

export const HEADWEAR = Object.freeze({
  [Headwear.NONE]: null,
  [Headwear.HAT]: wornFrom([HAT], [HAT], [HAT]),
  [Headwear.CAP]: wornFrom([CAP], [CAP_SIDE], [CAP_BACK]),
  [Headwear.BOW]: wornFrom([BOW], [{ ...BOW, x: 7 }], [{ ...BOW, x: 6 }]),
});

const COVERING = Object.freeze([Headwear.HAT, Headwear.CAP]);

export const coversHair = (headwear) => COVERING.includes(headwear);
