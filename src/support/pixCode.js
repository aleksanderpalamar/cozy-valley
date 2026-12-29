const Field = Object.freeze({
  FORMAT: '00',
  ACCOUNT: '26',
  CATEGORY: '52',
  CURRENCY: '53',
  COUNTRY: '58',
  RECEIVER: '59',
  CITY: '60',
  DETAILS: '62',
  CHECKSUM: '63',
});

const PIX_NETWORK = 'br.gov.bcb.pix';
const NO_CATEGORY = '0000';
const BRAZILIAN_REAL = '986';
const NO_REFERENCE = '***';
const CHECKSUM_LENGTH = 4;
const POLYNOMIAL = 0x1021;

const field = (id, value) => `${id}${String(value.length).padStart(2, '0')}${value}`;

const shiftBit = (sum) => ((sum << 1) ^ (sum & 0x8000 ? POLYNOMIAL : 0)) & 0xffff;

const addByte = (sum, byte) =>
  Array.from({ length: 8 }).reduce(shiftBit, sum ^ (byte << 8));

export const checksumOf = (text) =>
  [...new TextEncoder().encode(text)]
    .reduce(addByte, 0xffff)
    .toString(16)
    .toUpperCase()
    .padStart(CHECKSUM_LENGTH, '0');

export const createPixCode = ({ address, receiver, city }) => {
  const content = [
    field(Field.FORMAT, '01'),
    field(Field.ACCOUNT, field('00', PIX_NETWORK) + field('01', address)),
    field(Field.CATEGORY, NO_CATEGORY),
    field(Field.CURRENCY, BRAZILIAN_REAL),
    field(Field.COUNTRY, 'BR'),
    field(Field.RECEIVER, receiver),
    field(Field.CITY, city),
    field(Field.DETAILS, field('05', NO_REFERENCE)),
    `${Field.CHECKSUM}0${CHECKSUM_LENGTH}`,
  ].join('');
  return content + checksumOf(content);
};
