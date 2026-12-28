import { InstallGuide } from './installGuide.js';

const TITLE = 'Instalar Cozy Valley';
const OPTIONS = Object.freeze([{ choice: 'close', label: 'Entendi' }]);
const SEPARATE_SAVES =
  'O aplicativo guarda as partidas separado do navegador. Para levar uma, exporte um backup em Configurações → Salvar, dentro do jogo, e importe no aplicativo.';

const describeGuide = (...paragraphs) =>
  Object.freeze({ title: TITLE, text: paragraphs.join('\n\n'), options: OPTIONS });

export const INSTALL_GUIDES = Object.freeze({
  [InstallGuide.IOS]: describeGuide(
    '1. Toque em Compartilhar, o quadrado com a seta para cima. Se não aparecer, procure no menu do navegador.\n2. Escolha Adicionar à Tela de Início.\n3. Toque em Adicionar.',
    'Abra pelo ícone uma vez com internet, até aparecer “Pronto para jogar sem internet”.',
    SEPARATE_SAVES,
  ),
  [InstallGuide.MAC_SAFARI]: describeGuide(
    '1. No Safari, abra o menu Arquivo.\n2. Escolha Adicionar ao Dock.\n3. Clique em Adicionar.',
    SEPARATE_SAVES,
  ),
  [InstallGuide.ANDROID_FIREFOX]: describeGuide(
    '1. Abra o menu do Firefox, os três pontinhos.\n2. Escolha Instalar ou Adicionar à tela inicial.\n3. Confirme.',
  ),
});
