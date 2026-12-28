import { meet } from './acquaintance.js';
import { ConversationAction, createOption } from './conversationOptions.js';
import { INTRODUCTION_LINES } from './lore/introductionLines.js';
import { VILLAGER_LINES } from './lore/villagerLines.js';

export const resolveIntroduction = ({ protagonist }, npcId) => ({
  text: VILLAGER_LINES[npcId].intro,
  options: [createOption(`Meu nome é ${protagonist.name}.`, ConversationAction.INTRODUCE)],
});

export const introduce = (state, npcId) => ({
  state: meet(state, npcId),
  text: INTRODUCTION_LINES[npcId],
  options: [createOption('Continuar', ConversationAction.TALK)],
});
