import { AMORA_SCENES } from './scenes/amora.js';
import { BENTO_SCENES } from './scenes/bento.js';
import { BREU_SCENES } from './scenes/breu.js';
import { CELINA_SCENES } from './scenes/celina.js';
import { CORA_SCENES } from './scenes/cora.js';
import { JASMIM_SCENES } from './scenes/jasmim.js';
import { NILO_SCENES } from './scenes/nilo.js';
import { PINGO_SCENES } from './scenes/pingo.js';
import { TICO_SCENES } from './scenes/tico.js';

export { Virtue } from './describeScene.js';

const scenes = [
  ...BENTO_SCENES,
  ...AMORA_SCENES,
  ...TICO_SCENES,
  ...CELINA_SCENES,
  ...JASMIM_SCENES,
  ...NILO_SCENES,
  ...CORA_SCENES,
  ...PINGO_SCENES,
  ...BREU_SCENES,
];

export const SCENES = Object.freeze(Object.fromEntries(scenes.map((scene) => [scene.id, scene])));

export const listScenes = (npcId) => scenes.filter((scene) => scene.npcId === npcId);
