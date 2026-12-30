import { CaseId, EvidenceId } from '../../domain/inquiry/inquiryIds.js';
import { sprite } from '../../library/art/brushes.js';
import { markSlab } from './markedSlab.js';

const PICKS = sprite(
  '.nn..................', 'n.dn...nn............', 'n.d.n.n.dn...nn......', '..d..n..d.n.n.dn..n..', '..d.....d..n..d.nn.n.',
  '..d.....d.....d...d..', '..d.....d.....d...d..', '..b.....b.....b...b..', '..b.....b.....b...b..', '..b.....b.....b...b..',
);
const NICHE = sprite('...aaaaaaaaa...', '..aammmmmmmaa..', '.aammmmmmmmmaa.', '.ammwmwmwmwmma.', '.amwmppppppmwa.', '.ampwppppppwpa.', '.appwwpnpwwppa.', '..appppppppppa.', '..aaaaaaaaaaa..');
const BASIN = sprite('..aaaaaaaaaaaaaa..', '.ahhssssssssssaaa.', 'ahhsuuuuuuuuuusaaa', 'ahhuuuuuuuuuuuuaaa', '.ahhhhhhhhhhhhaaa.', '..ahnhhnnhhnnnaa..', '..ahhhhhhhhhhhaa..', '...aaaaaaaaaaaa...');
const NEAT_STONES = sprite('....hhh.hh....', '...hhaahhaa...', '..hhhhahhhha..', '..haaaahaaaa..', '.hhhhhahhhhha.', '.haaaaahaaaaa.', 'hhhhhhhahhhhha', 'haaaaaaahaaaaa');
const STEP = sprite('.hhhhhhhhhhhhh.', 'hhhhwwwwwhhhhha', 'hhhwwppwwwhhhha', 'aaaaaaaaaaaaaaa', '.aaaaaaaaaaaaa.');

export const DEPTH_SPRITES = Object.freeze({
  [EvidenceId.TOOL_ROW]: PICKS,
  [EvidenceId.PEBBLE_NICHE]: NICHE,
  [EvidenceId.STONE_BASIN]: BASIN,
  [EvidenceId.STACKED_WALL]: NEAT_STONES,
  [EvidenceId.CLOSING_SLAB]: markSlab(['beads', 6, 3], ['rings', 5, 9], ['fork', 5, 13]),
  [`${CaseId.DEPTHS}-trace`]: STEP,
});
