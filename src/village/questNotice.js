import { QUESTS } from '../domain/quests.js';
import { describeReward } from './questReward.js';

export const NOTICE_DURATION_MS = 4_000;

export const createQuestNotice = ({ render }) => {
  let timer = null;

  const hide = () => {
    clearTimeout(timer);
    timer = null;
    render(null);
  };

  return {
    hide,
    showCompleted(questId) {
      clearTimeout(timer);
      render({ heading: 'Missão concluída!', title: QUESTS[questId].title, reward: describeReward(questId) });
      timer = setTimeout(hide, NOTICE_DURATION_MS);
    },
  };
};
