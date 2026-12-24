import { EffectFrame } from '../assets.js';
import { NpcMark, resolveNpcMark } from '../domain/conversation.js';

const MARK_FRAMES = Object.freeze({
  [NpcMark.OFFER]: EffectFrame.MARK_OFFER,
  [NpcMark.READY]: EffectFrame.MARK_READY,
});

export const resolveQuestMarkFrame = (state, npcId) =>
  MARK_FRAMES[resolveNpcMark(state, npcId)] ?? null;
