import { PIX_ACCOUNT } from './pixAccount.js';
import { createPixCode } from './pixCode.js';
import { createQrCode } from './qr/qrCode.js';

const SUPPORT_TEXTS = Object.freeze({
  title: 'Doação via Pix',
  text: 'Este QR Code é para doações via Pix, de qualquer valor, que ajudam a manter o projeto Cozy Valley.\n\nA doação é voluntária e não libera nada: o jogo é grátis e completo para todo mundo.',
  receiver: `Pix para ${PIX_ACCOUNT.receiver}`,
  hint: 'Leia com o app do banco ou use o Pix Copia e Cola. Confira o nome antes de confirmar.',
  imageLabel: `QR Code do Pix para ${PIX_ACCOUNT.receiver}`,
  codeLabel: 'Código Pix Copia e Cola',
  copyLabel: 'Copiar código Pix',
  back: Object.freeze({ choice: 'close', label: 'Voltar' }),
});

const COPIED = Object.freeze({ isCopied: true, text: 'Código copiado' });
const NOT_COPIED = Object.freeze({
  isCopied: false,
  text: 'Não deu para copiar. O código está selecionado: copie à mão.',
});

export const createSupportScreen = ({ dialog, copyText }) => {
  const code = createPixCode(PIX_ACCOUNT);

  const copy = async () => {
    try {
      await copyText(code);
      return COPIED;
    } catch {
      return NOT_COPIED;
    }
  };

  const rows = createQrCode(code);

  return {
    rows,
    imageLabel: SUPPORT_TEXTS.imageLabel,
    open: () => dialog.askSupport({ ...SUPPORT_TEXTS, code, rows, copy }),
  };
};
