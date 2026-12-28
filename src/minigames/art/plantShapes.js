import { BouquetPlant } from '../../domain/minigames/bouquet.js';
import { sprite } from '../../library/art/brushes.js';

export const PLANT_SHAPES = Object.freeze({
  [BouquetPlant.SUNFLOWER]: sprite(
    '....y.y.y....', '..y.yyyyy.y..', '...yyooeyyy..', '.yyyoeeeoyyy.', '..yoeedeeoy..', '.yyoedeeeoyy.', '..yoeeedeoy..', '.yyyoeeeoyyy.', '...yyoooyy...', '..y.yyyyy.y..', '......g......', '.lll..g......', '..llg.g.lll..', '....ggggll...', '......g......', '......g......', '......g......',
  ),
  [BouquetPlant.LAVENDER]: sprite(
    '..v...v...v..', '.vvv.vvv.vvv.', '..v...vi..v..', '.viv.vvv.vvv.', '..v...v...v..', '.vvv.viv.viv.', '..v...v...v..', '.vvv.vvv.vvv.', '..g...g...g..', '..g...g...g..', '...g..g..g...', '...g..g..g...', '....g.g.g....', '....g.g.g....', '.....ggg.....', '......g......', '......g......',
  ),
  [BouquetPlant.PLUME]: sprite(
    '......p......', '..p..ppp..p..', '.ppp.pwp.ppp.', '.pwp.ppp.pwp.', '.ppp.pwp.ppp.', '.pwp.ppp.pwp.', '.ppp.pwp.ppp.', '..p...p...p..', '..l...l...l..', '..l...l...l..', '...l..l..l...', '...l..l..l...', '....l.l.l....', '....l.l.l....', '.....lll.....', '......l......', '......l......',
  ),
  [BouquetPlant.DAISY]: sprite(
    '....w.w......', '..w.www.w....', '...wwyww.....', '..wwyoyww....', '...wwyww..w..', '..w.www.wwyww', '....wgw..www.', '.....g..wgw..', '.....g...g...', '..ll.g..g....', '...lgg.g.....', '.....gg......', '.....g..ll...', '.....gll.....', '.....g.......',
  ),
  [BouquetPlant.ROSE]: sprite(
    '.....rrr.....', '....rrirr....', '...rrirrrr...', '...rirrirr...', '...rrriirr...', '....rrrrr....', '.....tgt.....', '......g......', '..ll..g......', '.lllgg.......', '......g..ll..', '......ggglll.', '......g..ll..', '......g......', '......g......',
  ),
  [BouquetPlant.HYDRANGEA]: sprite(
    '....ssuss....', '..ssuswsuss..', '.suswsusuwsu.', '.sswsuuswssu.', 'suswsswsuswsu', 'ssuusuwssuusu', '.uswssuswssu.', '..suussuusu..', '....uusuu....', '...ll.g.ll...', '..lllggglll..', '.lll..g..lll.', '......g......', '......g......',
  ),
  [BouquetPlant.HONEY_BLOSSOM]: sprite(
    '..oo.....oo..', '.oyyo.o.oyyo.', '.oywyoyoywyo.', '..oyooyyoyo..', '...g.oywo.g..', '...g..oo..g..', '....g..g.g...', '..ll.g.gg....', '...llggg..ll.', '......g.ll...', '......gg.....', '......g......', '......g......',
  ),
  [BouquetPlant.FERN]: sprite(
    '......l......', '..l...l...l..', '...lglglgl...', '.l..lglgl..l.', '..lg.lgl.gl..', 'l..lglglgl..l', '.lg.lglgl.gl.', '..lglglglgl..', 'l..lg.g.gl..l', '.lgl..g..lgl.', '..lgg.g.ggl..', '....gggggl...', '......g......', '......g......', '......g......',
  ),
});

export const VASE_SHAPES = Object.freeze({
  clay: sprite(
    '...oooooooooooo...', '..oyoooooooooodd..', '...oooooooooodd...', '....yoooooood.....', '...oyoooooooodd...', '..oyooooooooooodd.', '.oyoooooooooooodd.', '.ooiiooiiooiiooddd', '.ooooooooooooooddd', '.oooooooooooooodd.', '..oooooooooooddd..', '...ooooooooddd....', '....dddddddd......',
  ),
  blue: sprite(
    '...ssssssssssss...', '..swsssssssssuuu..', '....uuuuuuuuun....', '....uwssuuuuun....', '...uwsuuuuuuunn...', '..uwsuuwwuuuuunn..', '..uwuuwuuwuuuunn..', '..uuuuuwwuuuuunn..', '..uuuuuuuuuuuunn..', '...uuuuuuuuuunn...', '....uuuuuuuunn....', '....nnnnnnnnnn....',
  ),
  basket: sprite(
    '.bybybybybybybyby.', 'bybybybybybybybybd', '.dddddddddddddddd.', '.bbybbybbybbybbyd.', '.ybbybbybbybbybbd.', '.bbybbybbybbybbyd.', '..ybbybbybbybbyd..', '..bbybbybbybbybd..', '..ybbybbybbybbyd..', '...bybbybbybbyd...', '...dddddddddddd...',
  ),
});
