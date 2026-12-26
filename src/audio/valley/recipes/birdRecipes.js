import { NatureCall } from '../../../domain/soundscape/soundCues.js';
import { Priority } from '../voiceLimit.js';
import { between, composed, noise, tone } from './ingredients.js';

const { LOW } = Priority;

const singPhrase = (random, { notes, lowest, highest, gain }) => {
  const root = between(random, lowest, highest);
  let delay = 0;
  return Array.from({ length: notes }, () => {
    const from = root * between(random, 0.86, 1.18);
    const seconds = between(random, 0.05, 0.11);
    const chirp = tone({ from, to: from * between(random, 0.78, 1.25), gain, seconds, attack: 0.015, delay });
    delay += seconds + between(random, 0.02, 0.09);
    return chirp;
  });
};

const countNotes = (random, fewest, extra) => fewest + Math.floor(random() * (extra + 1));

export const BIRD_RECIPES = Object.freeze({
  [NatureCall.SONGBIRD]: composed(LOW, (random) =>
    singPhrase(random, { notes: countNotes(random, 2, 3), lowest: 1900, highest: 3000, gain: 0.085 }),
  ),
  [NatureCall.DAWN_SONG]: composed(LOW, (random) =>
    singPhrase(random, { notes: countNotes(random, 5, 4), lowest: 1700, highest: 2700, gain: 0.075 }),
  ),
  [NatureCall.OWL]: composed(LOW, (random) => {
    const from = between(random, 330, 380);
    return [
      tone({ from, to: from * 0.94, gain: 0.07, seconds: 0.28, attack: 0.08 }),
      tone({ from: from * 1.02, to: from * 0.9, gain: 0.08, seconds: 0.6, attack: 0.12, delay: 0.46 }),
    ];
  }),
  [NatureCall.GULL]: composed(LOW, (random) => {
    const from = between(random, 900, 1150);
    return Array.from({ length: countNotes(random, 1, 2) }, (_, index) =>
      tone({
        wave: 'triangle',
        from: from * 1.15,
        to: from * 0.8,
        gain: 0.08 - index * 0.015,
        seconds: 0.32,
        attack: 0.07,
        delay: index * 0.38,
      }),
    );
  }),
  [NatureCall.HEN]: composed(LOW, (random) => {
    const clucks = countNotes(random, 2, 2);
    return Array.from({ length: clucks }, (_, index) => {
      const from = between(random, 480, 560);
      const delay = index * between(random, 0.15, 0.19);
      return [
        tone({ wave: 'triangle', from, to: from * 0.72, gain: 0.09, seconds: 0.08, attack: 0.01, delay }),
        noise({ from: from * 2.4, q: 2.5, gain: 0.05, seconds: 0.05, delay }),
      ];
    }).flat();
  }),
});
