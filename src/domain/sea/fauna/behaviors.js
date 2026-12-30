export const Behavior = Object.freeze({
  SCHOOL: 'school',
  CRUISE: 'cruise',
  CRAWL: 'crawl',
  HOVER: 'hover',
  DEN: 'den',
});

const habit = (details) => Object.freeze({ shyness: 0, flight: 1, rest: 1, ...details });

export const HABITS = Object.freeze({
  [Behavior.SCHOOL]: habit({ speed: 24, shyness: 42, flight: 3.2, rest: 0.45 }),
  [Behavior.CRUISE]: habit({ speed: 26, shyness: 30, flight: 1.7, rest: 0.6 }),
  [Behavior.CRAWL]: habit({ speed: 9, shyness: 26, flight: 3, rest: 0.5 }),
  [Behavior.HOVER]: habit({ speed: 5, shyness: 18, flight: 1.8, rest: 0.8 }),
  [Behavior.DEN]: habit({ speed: 7, shyness: 40, flight: 3, rest: 1.3 }),
});
