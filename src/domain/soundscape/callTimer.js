import { hearAt, listWithin } from './hearing.js';

const SHORTEST_WAIT = 0.35;
const EXTRA_WAIT = 1.3;
const AROUND = Object.freeze({ faintest: 0.45, widestPan: 0.6 });

const createWait = (random) => SHORTEST_WAIT + random() * EXTRA_WAIT;

const pick = (values, random) => values[Math.floor(random() * values.length)];

const hearAround = (random) => ({
  level: AROUND.faintest + random() * (1 - AROUND.faintest),
  pan: (random() * 2 - 1) * AROUND.widestPan,
});

const hearCall = ({ sources, range }, listener, random) => {
  if (sources === null) return hearAround(random);
  const nearby = listWithin(listener, sources, range);
  return nearby.length === 0 ? null : hearAt(listener, pick(nearby, random), range);
};

export const createCallTimer = (random = Math.random) => {
  let waits = new Map();

  return {
    advance(seconds, calls, listener) {
      const due = [];
      waits = new Map(
        calls.map((expected) => {
          const wait = (waits.get(expected.call) ?? random()) - seconds / expected.every;
          if (wait > 0) return [expected.call, wait];
          due.push(expected);
          return [expected.call, createWait(random)];
        }),
      );
      return due.flatMap(({ call, level, ...expected }) => {
        const place = hearCall(expected, listener, random);
        return place === null ? [] : [{ cue: call, level: place.level * level, pan: place.pan }];
      });
    },
  };
};
