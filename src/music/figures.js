export const Timbre = Object.freeze({ THIN: 'thin', BRIGHT: 'bright', HOLLOW: 'hollow' });

export const Drum = Object.freeze({ KICK: 'k', SNARE: 's', HAT: 'h' });

export const Beat = Object.freeze({
  NONE: '',
  WALK: 'k...h...s...h...',
  DANCE: 'k.h.s.h.k.h.s.hh',
  CHASE: 'k.h.s.h.k.hs',
  TREAD: 'k...h...',
  SHIVER: 'h...h...s...h.h.',
});

export const Figure = Object.freeze({
  NONE: '',
  BUBBLE: '0.2.1.2.',
  OFFBEAT: '..1...2.',
  SPARKLE: '0.1.2.3.4.3.2.1.',
  WALTZ: '..1.2.',
  GALLOP: '0.12',
  HARPSICHORD: '0.1.2.3.2.1.',
  RAINDROPS: '0121',
  CHATTER: '0.1.',
  LULLABY: '0...1...2...',
  REST: '..0...1.',
});
