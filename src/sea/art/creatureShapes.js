import { drawRows, eachIn, grain } from '../../forest/art/sketch.js';
import { MIDDLE } from './fishShapes.js';

const { x: X, y: Y } = MIDDLE;
const frames = (draw) => [draw(0), draw(1)];
const art = (rows, x = 0, y = 0) => (sketch) => drawRows(sketch, X - Math.floor(rows[0].length / 2) + x, Y - Math.floor(rows.length / 2) + y, rows);
const lit = (across, down, [light, body, shade]) => (across * 0.4 + down < -0.35 ? light : across * 0.4 + down < 0.4 ? body : shade);

export const CRAB = [
  art(['.l........l.', 'lH..H..H..Hl', 'll..I..I..ll', '.l.zzzzzz.l.', '..zyyzzzzz..', 'l.zzzzzzzv.l', '.l.vzzzzv.l.', 'l..l....l..l']),
  art(['l..........l', 'Hl..H..H..lH', 'll..I..I..ll', '.l.zzzzzz.l.', '..zyyzzzzz..', '.lzzzzzzzvl.', 'l..vzzzzv..l', '.l..l..l..l.']),
];
export const SHRIMP = [
  art(['s......s', '.s....s.', '..s.HH..', '...HIHH.', '..HIHHK.', '.HIH.l..', 'HH.l.l..', 'H.......']),
  art(['.s....s.', '..s...s.', '..s.HH..', '...HIHH.', '..HIHHK.', '.HIHl...', 'HH..l.l.', 'H.......']),
];
export const STAR = [
  art(['.....H.....', '....gHg....', '....HfH....', 'HHggHfHggHH', '.HffHHHffH.', '..HHHfHHH..', '..HfHHHfH..', '.HfHm.mHfH.', '.HHm...mHH.', '.m.......m.']),
  art(['....H......', '....HHg....', '....HfH....', 'HHggHfHggH.', '.HffHHHffHH', '..HHHfHHH..', '..HfHHHfH..', '..HfH.mHfH.', '.HHm...mHH.', '.m......m..']),
];
export const URCHIN = [
  art(['r..q..q..r', '.r.qr.q.r.', '..qrrrrq..', 'q.rprrrr.q', '.qrrrrrrq.', 'r.rrrrrr.r', '.qnrrrrnq.', 'q..nnnn..q', '.r.q..q.r.']),
  art(['.r..q..r.q', 'r..qr.qr..', '..qrrrrq..', '.qrprrrrq.', 'q.rrrrrr.q', '.rrrrrrrr.', 'q.nrrrrn.q', '.q.nnnn.q.', 'r..q..q..r']),
];
export const SEAHORSE = [
  art(['...ggf...', '..gffgg..', '.gffKffgg', '.gfffggff', '..gffg...', '..gfffg..', '.fgfffgg.', '.fgffEg..', '..gfEg...', '...gfg...', '...gg....', '..gg.g...', '..g..g...', '...gg....']),
  art(['...ggf...', '..gffgg..', '.gffKffgg', '.gfffggff', '..gffg...', '..gfffg..', 'f.gfffgg.', '.fgffEg..', '..gfEg...', '...gfg...', '....gg...', '..gg.g...', '..g..g...', '...gg....']),
];
export const JELLY = [
  art(['...xxx...', '..x.I.x..', '.xy.x.yx.', '.x.y.y.x.', 'xy.x.x.yx', 'x.y.y.y.x', 'xy.x.x.yx', '.x.y.y.x.', '.xy.x.yx.', '..x...x..', '..y...y..', '.y.....y.', '.y.....y.']),
  art(['...xxx...', '..xI..x..', '.x.yxy.x.', '.xy.x.yx.', 'x.y.y.y.x', 'xy.x.x.yx', 'x.y.y.y.x', '.xy.x.yx.', '.x.yxy.x.', '..x...x..', '.y.....y.', '.y.....y.', '..y...y..']),
];

export const SPIDER_CRAB = frames((step) => (sketch) => {
  [-1, 1].forEach((side) => [0, 1, 2, 3].forEach((leg) => {
    const spread = 7 + leg * 2 + ((leg + step) % 2);
    const lift = 4 - leg;
    for (let along = 3; along <= spread; along += 1) sketch.dot(X + side * along, Y - lift + Math.round(Math.abs(along - 7) * (along < 7 ? 0.4 : 1.4)), along === spread ? 'I' : leg % 2 ? 'h' : 'g');
  }));
  eachIn({ x: X, y: Y, rx: 5, ry: 4 }, (x, y, across, down) => sketch.dot(x, y, grain(x, y, 3) < 0.2 ? 'j' : lit(across, down, ['f', 'g', 'h'])));
  drawRows(sketch, X - 2, Y + 3, ['K..K']);
});

export const OCTOPUS = frames((step) => (sketch) => {
  Array.from({ length: 7 }, (_, index) => index).forEach((index) => {
    const lean = (index - 3) / 3;
    for (let along = 0; along < 11; along += 1) {
      const curl = Math.sin(along * 0.6 + index + step * 1.7) * 1.6;
      const [x, y] = [Math.round(X + lean * (4 + along * 0.95) + curl * 0.4), Math.round(Y + 3 + along * (0.75 - Math.abs(lean) * 0.35) + curl * 0.3)];
      sketch.dot(x, y, along % 3 === 0 ? 'j' : 'l');
      sketch.dot(x + 1, y, 'm');
    }
  });
  eachIn({ x: X, y: Y - 3, rx: 7, ry: 7.5 }, (x, y, across, down) => sketch.dot(x, y, grain(x, y, 6) < 0.1 ? 'm' : lit(across, down, ['j', 'l', 'm'])));
  [-3, 3].forEach((x) => drawRows(sketch, X + x - 1, Y, ['fff', 'KKK']));
});

export const SQUID = frames((step) => (sketch) => {
  for (let along = 0; along < 15; along += 1) {
    const half = along < 5 ? along * 0.7 : 3.4 - Math.max(0, along - 11) * 0.3;
    for (let y = Math.ceil(-half); y <= half; y += 1) sketch.dot(X - 10 + along, Y + y, grain(along, y, 2) < 0.2 ? 'l' : y < -1 ? 'I' : y < 2 ? 'j' : 'l');
  }
  for (let along = 0; along < 7; along += 1) [-1, 1].forEach((side) => sketch.dot(X - 9 + along, Y + side * (3 + ((along + step * 2) % 3)), 'o'));
  sketch.dot(X + 4, Y, 'K');
  for (let along = 0; along < 8; along += 1) [-2, 0, 2].forEach((y, index) => sketch.dot(X + 5 + along, Y + y + Math.round(Math.sin(along * 0.8 + index + step * 1.6)), 'j'));
});

const flipper = (sketch, { x, y, reach, lean, drop }) => {
  for (let along = 0; along < reach; along += 1) {
    const wide = 3 - Math.floor((along / reach) * 2.4);
    for (let across = 0; across <= wide; across += 1) sketch.dot(Math.round(x + lean * along) + across, Math.round(y + drop * along), across === 0 ? 'b' : (along + across) % 3 ? 'c' : 'E');
  }
};

export const TURTLE = frames((step) => (sketch) => {
  const beat = step === 0 ? 0.9 : -0.35;
  flipper(sketch, { x: X - 9, y: Y + 3, reach: 6, lean: -0.7, drop: beat * 0.8 });
  eachIn({ x: X + 15, y: Y, rx: 5, ry: 3.6 }, (x, y, across, down) => sketch.dot(x, y, grain(x, y, 5) < 0.28 ? 'c' : lit(across, down, ['a', 'E', 'b'])));
  drawRows(sketch, X + 9, Y + 1, ['EEE', 'bbb']);
  eachIn({ x: X - 1, y: Y, rx: 13, ry: 7.5 }, (x, y, across, down) => {
    if (y > Y + 4) return;
    const isSeam = (x + (y % 6 < 3 ? 0 : 3)) % 7 === 0 || y % 5 === 0;
    sketch.dot(x, y, y > Y + 2 ? 'F' : isSeam ? 'C' : lit(across, down, ['g', 'h', 'B']));
  });
  flipper(sketch, { x: X + 5, y: Y + 3, reach: 11, lean: -0.55, drop: beat });
  drawRows(sketch, X + 16, Y - 1, ['K']);
});

export const RAY = frames((step) => (sketch) => {
  const lift = step === 0 ? -1 : 0.7;
  for (let across = -15; across <= 15; across += 1) {
    const share = Math.abs(across) / 15;
    const half = 6.5 * (1 - share) ** 0.8 + 0.6;
    const middle = Y + Math.round(lift * share ** 1.6 * 6) + 1;
    for (let y = Math.ceil(-half); y <= half; y += 1) {
      const isSpot = share < 0.86 && grain(across, y, 9) < 0.17;
      sketch.dot(X + across, middle + y, isSpot ? 's' : y < -half * 0.3 ? 'v' : 'w');
    }
  }
  for (let along = 0; along < 13; along += 1) sketch.dot(X + Math.round(Math.sin(along * 0.4 + step * 2)), Y + 7 + along, along % 2 ? 'K' : 'w');
  drawRows(sketch, X - 2, Y - 7, ['.vv.', 'vttv', 'KvvK']);
});

export const DOLPHIN = frames((step) => (sketch) => {
  for (let along = 0; along < 31; along += 1) {
    const share = along / 30;
    const half = 5 * Math.sin(Math.PI * Math.min(1, share * 0.86 + 0.06)) ** 0.8;
    const middle = Y - Math.round(Math.sin(share * Math.PI) * 5) + (step === 0 ? 1 : 0);
    for (let y = Math.ceil(-half); y <= half; y += 1) sketch.dot(X - 16 + along, middle + y, y > half * 0.3 ? 's' : y < -half * 0.4 ? 'v' : 'u');
  }
  drawRows(sketch, X - 2, Y - 14 + (step === 0 ? 1 : 0), ['.v...', '.vv..', 'vvvv.', 'vvvvv']);
  drawRows(sketch, X + 13, Y + (step === 0 ? 0 : -1), ['uuuu.', 'sssss']);
  drawRows(sketch, X - 21, Y + (step === 0 ? -2 : 3), ['vv..', '.vvv', '..vv', '.vvv', 'vv..']);
  drawRows(sketch, X + 9, Y - 4 + (step === 0 ? 1 : 0), ['K']);
});

export const MORAY = frames((step) => (sketch) => {
  for (let along = 0; along < 21; along += 1) {
    const y = Y + Math.round(Math.sin(along * 0.34 + step * 1.3) * 2.4);
    const half = along > 15 ? 3 : 2 + Math.floor(along / 10);
    for (let across = -half; across <= half; across += 1) sketch.dot(X - 11 + along, y + across, grain(along, across, 7) < 0.26 ? 'E' : across < 0 ? 'b' : 'c');
  }
  const head = Y + Math.round(Math.sin(20 * 0.34 + step * 1.3) * 2.4);
  sketch.dot(X + 6, head - 1, 'K');
  drawRows(sketch, X + 7, head + 1, step === 0 ? ['KKK'] : ['nnn', 'KKK']);
});
