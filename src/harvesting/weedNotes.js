import { Prop } from '../domain/props.js';
import { pickVariant } from '../domain/variation.js';

const NOTES = Object.freeze({
  [Prop.WEED_DENSE]: Object.freeze([
    'A terra não ficou parada: ela só seguiu o ritmo dela.',
    'Enquanto você vivia outras coisas, a natureza cuidou daqui.',
    'O chão guardou o lugar para quando você quisesse voltar.',
  ]),
  [Prop.WEED_THICKET]: Object.freeze([
    'Quanta vida cabe em um cantinho quieto.',
    'A moita levou dias para crescer. O tempo dela também foi bem vivido.',
    'O que se cuida com calma floresce; o que se deixa, também.',
  ]),
});

export const listWeedNotes = () => Object.values(NOTES).flat();

export const noteAboutWeeds = ({ type, column, row }, day) => {
  const notes = NOTES[type];
  return notes ? notes[pickVariant(column + day, row, notes.length)] : null;
};
