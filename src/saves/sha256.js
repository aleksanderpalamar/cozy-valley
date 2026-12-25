const BLOCK_BYTES = 64;
const LENGTH_BYTES = 8;
const ROUNDS = 64;
const WORD_RANGE = 2 ** 32;

const isPrime = (candidate) => {
  for (let divisor = 2; divisor * divisor <= candidate; divisor += 1) {
    if (candidate % divisor === 0) return false;
  }
  return true;
};

const listPrimes = (count) => {
  const primes = [];
  for (let candidate = 2; primes.length < count; candidate += 1) {
    if (isPrime(candidate)) primes.push(candidate);
  }
  return primes;
};

const fractionBits = (value) => ((value - Math.floor(value)) * WORD_RANGE) | 0;

const PRIMES = Object.freeze(listPrimes(ROUNDS));
const ROUND_CONSTANTS = Object.freeze(PRIMES.map((prime) => fractionBits(Math.cbrt(prime))));
const INITIAL_HASH = Object.freeze(PRIMES.slice(0, 8).map((prime) => fractionBits(Math.sqrt(prime))));

const rotate = (word, bits) => (word >>> bits) | (word << (32 - bits));

const pad = (bytes) => {
  const length = Math.ceil((bytes.length + 1 + LENGTH_BYTES) / BLOCK_BYTES) * BLOCK_BYTES;
  const padded = new Uint8Array(length);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(length - 8, Math.floor((bytes.length * 8) / WORD_RANGE));
  view.setUint32(length - 4, (bytes.length * 8) % WORD_RANGE);
  return view;
};

const expandBlock = (view, offset, words) => {
  for (let index = 0; index < 16; index += 1) words[index] = view.getInt32(offset + index * 4);
  for (let index = 16; index < ROUNDS; index += 1) {
    const early = words[index - 15];
    const late = words[index - 2];
    const first = rotate(early, 7) ^ rotate(early, 18) ^ (early >>> 3);
    const second = rotate(late, 17) ^ rotate(late, 19) ^ (late >>> 10);
    words[index] = words[index - 16] + first + words[index - 7] + second;
  }
};

const compress = (hash, words) => {
  let [a, b, c, d, e, f, g, h] = hash;
  for (let index = 0; index < ROUNDS; index += 1) {
    const mixE = rotate(e, 6) ^ rotate(e, 11) ^ rotate(e, 25);
    const chosen = (e & f) ^ (~e & g);
    const first = (h + mixE + chosen + ROUND_CONSTANTS[index] + words[index]) | 0;
    const mixA = rotate(a, 2) ^ rotate(a, 13) ^ rotate(a, 22);
    const major = (a & b) ^ (a & c) ^ (b & c);
    h = g;
    g = f;
    f = e;
    e = (d + first) | 0;
    d = c;
    c = b;
    b = a;
    a = (first + mixA + major) | 0;
  }
  return [a, b, c, d, e, f, g, h].map((word, index) => (word + hash[index]) | 0);
};

const toHex = (word) => (word >>> 0).toString(16).padStart(8, '0');

export const sha256 = (text) => {
  const view = pad(new TextEncoder().encode(text));
  const words = new Int32Array(ROUNDS);
  let hash = INITIAL_HASH;
  for (let offset = 0; offset < view.byteLength; offset += BLOCK_BYTES) {
    expandBlock(view, offset, words);
    hash = compress(hash, words);
  }
  return hash.map(toHex).join('');
};
