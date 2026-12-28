import { LightQuality } from '../domain/illumination/quality.js';
import { LightingIssue, LightingMode } from './lightingPreference.js';

export const LIGHTING_NAME = 'Iluminação avançada (Ray Tracing 2D)';

const DESCRIPTION =
  'Mostra luz, sombras, oclusão e reflexos mais detalhados. Pode gastar mais placa de vídeo e bateria.';

const ISSUES = Object.freeze({
  [LightingIssue.UNSUPPORTED]: 'Este aparelho não oferece o WebGL que ela usa. O jogo segue com a iluminação original.',
  [LightingIssue.FAILED]: 'A placa de vídeo recusou os efeitos. O jogo voltou para a iluminação original.',
  [LightingIssue.TOO_SLOW]: 'O jogo ficou lento e voltou para a iluminação original. Escolha Ativada para tentar de novo.',
});

const MODE_LABELS = Object.freeze({
  [LightingMode.CLASSIC]: 'Desativada',
  [LightingMode.ADVANCED]: 'Ativada',
});

const QUALITY_LABELS = Object.freeze({
  [LightQuality.LOW]: 'Qualidade baixa',
  [LightQuality.MEDIUM]: 'Qualidade média',
  [LightQuality.HIGH]: 'Qualidade alta',
});

const list = (labels, current) =>
  Object.entries(labels).map(([choice, label]) => ({
    choice,
    label: choice === current ? `✔ ${label}` : label,
  }));

export const describeIssue = (issue) => ISSUES[issue] ?? null;

export const describeAppearance = (lighting, closeChoice) => {
  const { issue, mode, quality } = lighting;
  const close = { choice: closeChoice, label: 'Voltar' };
  const note = describeIssue(issue);
  const text = `${LIGHTING_NAME}. ${DESCRIPTION}${note === null ? '' : ` ${note}`}`;
  if (issue === LightingIssue.UNSUPPORTED) return { title: 'Aparência', text, options: [close] };
  const shownMode = issue === null ? mode : LightingMode.CLASSIC;
  const qualities = shownMode === LightingMode.ADVANCED ? list(QUALITY_LABELS, quality) : [];
  return { title: 'Aparência', text, options: [...list(MODE_LABELS, shownMode), ...qualities, close] };
};

export const chooseAppearance = async ({ dialog, lighting, closeChoice }) => {
  let choice = null;
  do {
    choice = await dialog.ask(describeAppearance(lighting, closeChoice));
    if (Object.values(LightingMode).includes(choice)) lighting.setMode(choice);
    if (Object.values(LightQuality).includes(choice)) lighting.setQuality(choice);
  } while (choice !== null && choice !== closeChoice);
};
