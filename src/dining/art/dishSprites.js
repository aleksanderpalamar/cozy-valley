import { ItemId } from '../../domain/items.js';
import { sprite } from '../../library/art/brushes.js';

const bowl = (...filling) =>
  sprite(
    ...filling,
    'bbbbbbbbbbbbbb',
    'byyyyyyyyooooo',
    '.byooooooooob.',
    '..booooooooo..',
    '...dddddddd...',
  );

const plate = (...food) =>
  sprite(...food, 'whwwwwwwwwwwhw', '.hwwwwwwwwwwh.', '...aaaaaaaa...');

const mug = (drink, garnish) =>
  sprite(
    garnish,
    `.${drink.repeat(9)}....`,
    '.wwwwwwwwwww..',
    '.wwwwwwwwh.wh.',
    '.wwwwwwwwh.wh.',
    '.wwwwwwwwhwh..',
    '..wwwwwwh.....',
    'hwwwwwwwwwh...',
  );

export const DISH_SPRITES = Object.freeze({
  [ItemId.SOUP]: bowl('..ii.ppp.ii...', '.irripppirril.', 'pplpiippplpiip'),
  [ItemId.FISH_STEW]: bowl('.uu...........', '.uuu.uuuuu....', '..uuussssku...', 'rruusssssuurrl', 'orrlooirrooloo'),
  [ItemId.STUFFED_PUMPKIN]: plate('......tt......', '....yyttyy....', '...yooooooo...', '..l.lyyylg....', '.oyooylooyooo.', 'oyoooyoooyoood', 'oyoooyoooyoood', 'oyoooyoooyoood', '.ooooyoooyodd.'),
  [ItemId.MUSHROOM_PIE]: plate('....yyyyyy....', '..yysysyysyyy.', '.ysuyyuysyuyyb', 'ybybybybybybyb', '.ybbbbbbbbbbd.', '.dbbbbbbbbbbd.'),
  [ItemId.STRAWBERRY_SALAD]: bowl('....l....l....', '...rrr..rrr...', '.lriwr.rwirl..', 'llrrrrlrrrryy.', 'glrrglllrrgyyl', 'lgllrrglllgllg'),
  [ItemId.TOMATO_SALAD]: plate('.....ll.......', '....rrrr.ll...', '..rrriirrrrg..', '.rriirrriirrr.', '.yrrrrrrrrrry.', 'yppyypppyyppyb', '.bbbbbbbbbbbb.'),
  [ItemId.PUMPKIN_CREAM]: bowl('....ww..yy....', '..oowwwoyyyoo.', 'yooooowwoooooy'),
  [ItemId.WINTER_BROTH]: bowl('..gg..pp..gg..', '.gllgpppbglgl.', 'plgpppbbppgppp'),
  [ItemId.EGG_TOAST]: plate('....wwwwww....', '..wwwyyywwww..', '.wwwyywyywwww.', '.wwwwyyywwwww.', 'ybwwwwwwwwwwyb', 'yppppwwppppppb', '.bbbbbbbbbbbb.'),
  [ItemId.MUFFIN]: plate('......r.......', '....yyyyy.....', '..yyypoyyyy...', '.yyoyyyyyoyyo.', '.oyyyoyyyyyoo.', '..ibibibibib..', '..ibibibibib..', '...bibibibi...'),
  [ItemId.JAM]: sprite('.rwrwrwrwr.', 'rwrwrwrwrwr', '.aaaaaaaaa.', '.riirrrrrr.', 'riirrrrrrrr', 'rirppppppvr', 'rrrpprrppvr', 'rrrpprrppvr', 'rrrppllppvr', 'rrrppppppvr', 'rrrrrrrrrrr', '.rrrrrrrrr.'),
  [ItemId.HERB_TEA]: mug('v', '...vv.l.......'),
  [ItemId.HONEY_TEA]: mug('y', '....yoy.l.....'),
  [ItemId.BERRY_JUICE]: sprite('.......rr.', '......r...', '..ww..r...', '.swwvvrvs.', '.suuvvrvs.', '.suvvvvvs.', '.sivvvvvs.', '.sivvvvvs.', '..svvvvs..', '..svvvvs..', '..svvvvs..', '..hssssh..'),
  [ItemId.PINE_TEA]: mug('b', '...dbd..t.....'),
});

export const HOT_DISHES = Object.freeze([
  ItemId.SOUP,
  ItemId.FISH_STEW,
  ItemId.MUSHROOM_PIE,
  ItemId.PUMPKIN_CREAM,
  ItemId.WINTER_BROTH,
  ItemId.HERB_TEA,
  ItemId.HONEY_TEA,
  ItemId.PINE_TEA,
]);
