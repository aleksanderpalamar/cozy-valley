export const ConversationAction = Object.freeze({
  INTRODUCE: 'introduce',
  ABOUT_ME: 'about-me',
  CONFIDE: 'confide',
  ACCEPT_QUEST: 'accept-quest',
  DELIVER_QUEST: 'deliver-quest',
  OPEN_SHOP: 'open-shop',
  BUY: 'buy',
  SELL: 'sell',
  ADOPT: 'adopt',
  ASK: 'ask',
  ASK_DAY: 'ask-day',
  ASK_SUBJECT: 'ask-subject',
  ASK_NEIGHBOR: 'ask-neighbor',
  TALK: 'talk',
  HEAR: 'hear',
  ANSWER: 'answer',
  SHARE: 'share',
  RESPOND: 'respond',
  APOLOGIZE: 'apologize',
  CLOSE: 'close',
});

export const createOption = (label, type, details = {}) => ({ label, action: { type, ...details } });
