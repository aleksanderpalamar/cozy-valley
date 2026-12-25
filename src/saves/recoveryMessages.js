import { SaveChoice, formatDate, option } from './saveMessages.js';

export const describeRecovery = ({ savedAt, data }) => ({
  title: 'O último save está danificado',
  text: `A cópia anterior está inteira: ${formatDate(savedAt)}, com ${data.balance} moedas. Se continuar dela, o save danificado fica guardado à parte e pode ser baixado em Exportar backup.`,
  options: [
    option(SaveChoice.CLOSE, 'Voltar'),
    option(SaveChoice.RECOVER, 'Continuar da cópia anterior'),
    option(SaveChoice.DOWNLOAD_RAW, 'Baixar o save danificado'),
  ],
});

export const EXPORT_WITH_DAMAGED = Object.freeze({
  title: 'O que você quer baixar?',
  text: 'Este slot também guarda um save que foi encontrado danificado. Ele não pode ser importado, mas os dados originais continuam aqui.',
  options: [
    option(SaveChoice.CLOSE, 'Voltar'),
    option(SaveChoice.EXPORT, 'Exportar a partida'),
    option(SaveChoice.DOWNLOAD_RAW, 'Baixar o save danificado'),
  ],
});
