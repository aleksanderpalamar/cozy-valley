import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { createPixSvg } from '../build/search/pixImage.js';
import { PIX_ACCOUNT } from '../src/support/pixAccount.js';
import { checksumOf, createPixCode } from '../src/support/pixCode.js';
import { createQrCode, paintQrCode } from '../src/support/qr/qrCode.js';
import { createSupportScreen } from '../src/support/supportScreen.js';

const reference = JSON.parse(
  await readFile(new URL('./fixtures/qrReference.json', import.meta.url), 'utf8'),
);
const hexRows = (rows) =>
  rows.map((row) => BigInt(`0b${row.map((isDark) => Number(isDark)).join('')}`).toString(16));

const readFields = (code) => {
  const fields = new Map();
  for (let start = 0; start < code.length; ) {
    const end = start + 4 + Number(code.slice(start + 2, start + 4));
    fields.set(code.slice(start, start + 2), code.slice(start + 4, end));
    start = end;
  }
  return fields;
};

test('o resumo segue o CRC-16 do padrão', () => {
  assert.equal(checksumOf('123456789'), '29B1');
});

test('o código Pix leva a chave e quem recebe, sem valor definido', () => {
  const code = createPixCode(PIX_ACCOUNT);
  const fields = readFields(code);
  const account = readFields(fields.get('26'));
  assert.equal(account.get('00'), 'br.gov.bcb.pix');
  assert.equal(account.get('01'), PIX_ACCOUNT.address);
  assert.equal(fields.get('53'), '986');
  assert.equal(fields.get('58'), 'BR');
  assert.equal(fields.get('59'), PIX_ACCOUNT.receiver);
  assert.equal(fields.get('60'), PIX_ACCOUNT.city);
  assert.equal(fields.has('54'), false);
  assert.equal(fields.get('63'), checksumOf(code.slice(0, -4)));
});

test('a chave é aleatória e os textos cabem nos limites do padrão', () => {
  assert.match(PIX_ACCOUNT.address, /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);
  assert.match(PIX_ACCOUNT.receiver, /^[A-Za-z ]{1,25}$/);
  assert.match(PIX_ACCOUNT.city, /^[A-Za-z ]{1,15}$/);
});

test('o QR Code é igual ao de uma biblioteca independente', () => {
  Object.entries(reference.rows).forEach(([mask, rows]) => {
    assert.deepEqual(hexRows(paintQrCode(reference.text, Number(mask))), rows, `máscara ${mask}`);
  });
  assert.deepEqual(
    createQrCode(reference.text),
    paintQrCode(reference.text, reference.bestMask),
  );
});

test('um texto que não cabe é recusado em vez de virar um código cortado', () => {
  assert.throws(() => createQrCode('a'.repeat(153)), RangeError);
});

test('a imagem da apresentação tem margem e não usa estilo nem script', () => {
  const image = createPixSvg(createQrCode(reference.text));
  assert.match(image, /viewBox="0 0 57 57"/);
  assert.doesNotMatch(image, /<script|style=/);
});

const createScene = (copyText) => {
  const asked = [];
  const dialog = {
    askSupport: async (content) => {
      asked.push(content);
    },
  };
  return { asked, screen: createSupportScreen({ dialog, copyText }) };
};

test('a tela explica que a doação é voluntária e não libera nada', async () => {
  const { asked, screen } = createScene(async () => {});
  await screen.open();
  const [{ title, text, code, rows }] = asked;
  assert.equal(title, 'Doação via Pix');
  assert.match(text, /ajudam a manter o projeto/);
  assert.match(text, /qualquer valor/);
  assert.match(text, /voluntária/);
  assert.equal(code, createPixCode(PIX_ACCOUNT));
  assert.deepEqual(rows, createQrCode(code));
});

test('copiar informa se deu certo, e a falha ensina a copiar à mão', async () => {
  const copied = [];
  const { asked, screen } = createScene(async (text) => copied.push(text));
  await screen.open();
  assert.deepEqual(await asked[0].copy(), { isCopied: true, text: 'Código copiado' });
  assert.deepEqual(copied, [asked[0].code]);
  const blocked = createScene(async () => {
    throw new Error('sem permissão');
  });
  await blocked.screen.open();
  const result = await blocked.asked[0].copy();
  assert.equal(result.isCopied, false);
  assert.match(result.text, /selecionado/);
});
