import { isPrologueDone } from '../domain/prologue/prologueStatus.js';
import { SceneKey } from './sceneKeys.js';

export const chooseOpening = (trip, state) =>
  isPrologueDone(state)
    ? { sceneKey: trip.regionId, data: trip }
    : { sceneKey: SceneKey.PROLOGUE, data: { trip } };
