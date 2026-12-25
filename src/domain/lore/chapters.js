import { AMORA_STORY } from './stories/amora.js';
import { BENTO_STORY } from './stories/bento.js';
import { BREU_STORY } from './stories/breu.js';
import { CELINA_STORY } from './stories/celina.js';
import { CORA_STORY } from './stories/cora.js';
import { JASMIM_STORY } from './stories/jasmim.js';
import { NILO_STORY } from './stories/nilo.js';
import { PINGO_STORY } from './stories/pingo.js';
import { TICO_STORY } from './stories/tico.js';

const STORIES = Object.freeze([
  ...BENTO_STORY,
  ...AMORA_STORY,
  ...TICO_STORY,
  ...CELINA_STORY,
  ...JASMIM_STORY,
  ...NILO_STORY,
  ...CORA_STORY,
  ...PINGO_STORY,
  ...BREU_STORY,
]);

export const CHAPTERS = Object.freeze(
  Object.fromEntries(STORIES.map((chapter) => [chapter.id, chapter])),
);
