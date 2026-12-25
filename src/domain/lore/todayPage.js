import { FactId } from './factIds.js';
import { ChoiceId } from './storyIds.js';

export const TODAY_PAGE = Object.freeze({
  title: 'A página de hoje',
  when: Object.freeze({
    facts: [FactId.HOUR_LEDGERS, FactId.FARM_ROOTS, FactId.LAST_WALK],
  }),
  text: 'Depois da última linha do seu avô vem uma página em branco. No canto, a lápis, ele deixou só isto: “hoje”. O que você faz com ela?',
  choiceId: ChoiceId.TODAY_PAGE,
});
