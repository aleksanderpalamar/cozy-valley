import { Prop } from '../../domain/props.js';
import { drawRows, eachIn, grain } from '../../forest/art/sketch.js';

export const CENTER = 60;
export const GROUND = 81;

const blade = (sketch, { x, height, sway, phase, inks, width = 1 }) => {
  for (let step = 0; step <= height; step += 1) {
    const share = step / height;
    const column = Math.round(x + Math.sin(share * 3.4 + phase) * sway * share);
    const ink = inks[Math.min(inks.length - 1, Math.floor(share * inks.length))];
    for (let across = 0; across < width; across += 1) sketch.dot(column + across, GROUND - step, across === 0 ? ink : inks[0]);
  }
};

const BLADES = Object.freeze(['e', 'd', 'c', 'b', 'a']);
const GLOWING = Object.freeze(['e', 'w', 'z', 'y', 'x']);

const tuft = (count, tallest, inks, seed) => (sketch) =>
  Array.from({ length: count }, (_, index) => index).forEach((index) =>
    blade(sketch, {
      x: CENTER - count + index * 2 + Math.round(grain(index, seed, 1) * 2) - 1,
      height: Math.round(tallest * (0.55 + grain(index, seed, 2) * 0.45)),
      sway: 3 + grain(index, seed, 3) * 2,
      phase: grain(index, seed, 4) * 6,
      inks,
    }),
  );

const frond = (sketch, { x, height, phase, lean }) => {
  for (let step = 0; step <= height; step += 1) {
    const share = step / height;
    const column = Math.round(x + Math.sin(share * 5 + phase) * 4 * share + lean * share);
    sketch.dot(column, GROUND - step, share > 0.7 ? 'g' : 'h');
    sketch.dot(column + 1, GROUND - step, 'i');
    if (step < 8 || step % 5 > 1) continue;
    const side = step % 10 < 5 ? 1 : -1;
    drawRows(sketch, side > 0 ? column + 2 : column - 6, GROUND - step - 2, side > 0 ? ['..fgg', 'fggh.', 'hh...'] : ['ggf..', '.hggf', '...hh']);
    sketch.dot(column + side * 2, GROUND - step + 1, 'f');
  }
};

const kelp = (stems) => (sketch) => stems.forEach((stem) => frond(sketch, stem));

const pen = (sketch) => {
  for (let step = 0; step < 26; step += 1) {
    sketch.dot(CENTER, GROUND - step, 'q');
    sketch.dot(CENTER + 1, GROUND - step, 'r');
    if (step < 8) continue;
    const reach = Math.round(6 * Math.sin(((step - 8) / 18) * Math.PI) + 1);
    for (let across = 1; across <= reach; across += 1) {
      const isTip = across === reach;
      const down = GROUND - step + Math.floor(across / 2);
      if ((step + across) % 3 === 0 && !isTip) continue;
      sketch.dot(CENTER - across, down, isTip ? 'x' : 'o');
      sketch.dot(CENTER + 1 + across, down, isTip ? 'y' : 'p');
    }
  }
};

const anemone = (sketch) => {
  eachIn({ x: CENTER, y: GROUND - 3, rx: 6, ry: 4 }, (x, y, across) => sketch.dot(x, y, across < -0.2 ? 'l' : across < 0.4 ? 'm' : 'n'));
  Array.from({ length: 11 }, (_, index) => index).forEach((index) => {
    const lean = (index - 5) / 5;
    const height = 8 + Math.round((1 - lean ** 2) * 4) + (index % 2);
    for (let step = 0; step < height; step += 1) {
      const x = Math.round(CENTER + lean * (4 + step * 0.55));
      sketch.dot(x, GROUND - 5 - step, step > height - 3 ? 'I' : index % 2 ? 'j' : 'l');
    }
  });
};

export const PLANT_SHAPES = Object.freeze({
  [Prop.SEAGRASS]: [tuft(7, 14, BLADES, 1), tuft(8, 18, BLADES, 2), tuft(6, 11, BLADES, 3)],
  [Prop.KELP]: [
    kelp([{ x: CENTER - 5, height: 34, phase: 0.4, lean: -2 }, { x: CENTER + 4, height: 46, phase: 2, lean: 3 }]),
    kelp([{ x: CENTER - 3, height: 50, phase: 3, lean: 1 }, { x: CENTER + 5, height: 30, phase: 1, lean: 4 }]),
    kelp([{ x: CENTER, height: 40, phase: 5, lean: -3 }]),
  ],
  [Prop.GLOW_WEED]: [tuft(5, 20, GLOWING, 7), tuft(6, 15, GLOWING, 9)],
  [Prop.SEA_PEN]: [pen],
  [Prop.ANEMONE]: [anemone],
});
