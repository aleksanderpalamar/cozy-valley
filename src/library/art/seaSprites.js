import { sprite } from './brushes.js';

export const DIVER = sprite('....................yy..', '..................eccyy.', 'nn....uuuuuuuuuuuucccc..', '.nnuuuuuuuuuuuuuucsssc..', 'nnuuuu....cc.uuu...cc...', '...........ccc..........').map((row) => row.replaceAll('c', 'i'));
export const ROWBOAT = sprite('...........d...........', '...........d...........', 'oooooooooooooooooooooo.', 'obbbbbbbbbbbbbbbbbbbbo.', '.obyyyyyyyyyyyyyyyybo..', '..obbbbbbbbbbbbbbbbo...', '...oooooooooooooooo....');
export const CORAL = sprite('r..r..r', 'rr.r.rr', '.rrrrr.', '..rrr..', '...r...', '..rrr..');
export const BRAIN = sprite('..yyyyy..', '.yoyoyoy.', 'yyoyoyoyy', 'yoyoyoyoy', 'yyyyyyyyy');
export const FAN = sprite('.v.v.v.v.', 'vv.vvv.vv', '.vvvvvvv.', '..vvvvv..', '...vvv...', '....v....', '...vvv...');
export const GRASS = sprite('g..l..g', 'g.gl.gg', '.ggl.g.', '.g.lgg.', '..glg..');
export const TURTLE = sprite('......gggggg.....', '....gglllgllg....', '...glllglllllg.tt', 'tt.gllgllgllgtttk', '.ttgglllgllggttt.', '...tgggggggt.....', '..ttt....ttt.....');
export const RAY = sprite('.....nnnn.....', '...nnwnnwnn...', '.nnnnnnnnnnnn.', 'nnwnnnnnnnwnnn', '...nnnnnnnn...', '......nn......', '.......nn.....', '........nn....');
export const MASK = sprite('.kkkkkkkkkk.', 'kssssssssssk', 'kswsssssswsk', 'kssssssssssk', '.kssskksssk.', '..kkk..kkk..');
export const TANK = sprite('..hh..', '.hkkh.', '.yyyy.', 'yywyyy', 'yywyyy', 'yywyyy', 'yyyyyy', 'yyyyyy', '.oooo.');
export const FLIPPERS = sprite('.oo...oo.', '.oo...oo.', '.oo...oo.', 'oooo.oooo', 'oyoo.oyoo', 'oyoo.oyoo', 'oooo.oooo');
export const JELLY = sprite('..sss..', '.swsws.', 'sswswss', 'sssssss', '.s.s.s.', '.s.s.s.', '..s.s..');
export const MARKED_STONE = sprite('..aaaa..', '.ahhaaa.', '.aakkaa.', 'aakaakaa', 'aaakkaaa', 'aakaakaa', 'aaakkaaa', 'aaaaaaaa');
export const FLOWERS = sprite('.w...i..', 'wywwiyi.', '.wgyigw.', '..gggwyw', '...g..w.');
export const POST = sprite('dbb', 'dbb', 'dbb', 'dbb', 'dbb', 'dbb', 'dbb', 'dbb', 'dbb', 'dbb', 'tgb', 'tgt');
