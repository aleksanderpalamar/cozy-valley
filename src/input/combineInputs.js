import { NO_INTENT } from '../domain/movement.js';
import { INPUT_EVENTS } from './inputEvents.js';

export const combineInputs = (sources) => ({
  ...Object.fromEntries(
    INPUT_EVENTS.map((name) => [
      name,
      (listener) => sources.forEach((source) => source[name](listener)),
    ]),
  ),
  readIntent() {
    const intents = sources.map((source) => source.readIntent());
    return Object.fromEntries(
      Object.keys(NO_INTENT).map((command) => [command, intents.some((intent) => intent[command])]),
    );
  },
});
