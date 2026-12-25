import { Headwear } from './lookCatalog.js';
import { Agreement, wordsOf } from './pronouns.js';

const STRANGER = 'essa pessoa';
const OF_STRANGER = 'dessa pessoa';

const wordsForName = (name) => ({
  subject: name ?? STRANGER,
  possessive: name === null ? OF_STRANGER : `de ${name}`,
  agreement: Agreement.NEUTRAL,
});

export const createVoice = ({ name, pronouns, look }) => {
  const known = pronouns === null ? null : wordsOf(pronouns);
  const { subject, possessive, agreement } = known ?? wordsForName(name);
  return {
    name: name ?? STRANGER,
    subject,
    possessive,
    agreement,
    hasLeaf: look.headwear === Headwear.LEAF,
  };
};

export const narratorVoice = (protagonist) => createVoice(protagonist);
