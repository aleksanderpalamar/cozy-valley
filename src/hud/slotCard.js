import { createElement } from './elements.js';
import { createFrameCanvas } from '../fox/foxCanvas.js';
import { FoxSheet } from '../fox/foxSheets.js';
import { SaveChoice } from '../saves/saveMessages.js';

const ACTIVE_MARK = 'Partida aberta';

const createPortrait = (look) => {
  const { canvas, draw } = createFrameCanvas(FoxSheet.PLAYER, 'slot-portrait');
  draw(look, 0);
  return canvas;
};

const createPickButton = ({ label, title, details, look, isActive, isEnabled }, onPick) => {
  const button = createElement('button', 'slot-pick');
  button.type = 'button';
  button.disabled = !isEnabled;
  button.addEventListener('click', onPick);
  const info = createElement('span', 'slot-info');
  info.append(
    createElement('small', 'slot-label', isActive ? `${label} · ${ACTIVE_MARK}` : label),
    createElement('strong', 'slot-title', title),
    ...details.map((detail) => createElement('span', 'slot-detail', detail)),
  );
  button.append(createPortrait(look), info);
  return button;
};

const createEraseButton = ({ label }, onErase) => {
  const button = createElement('button', 'slot-erase', 'Excluir');
  button.type = 'button';
  button.setAttribute('aria-label', `Excluir ${label}`);
  button.addEventListener('click', onErase);
  return button;
};

export const createSlotCard = (slot, choose) => {
  const { slotId, status, isActive, canErase } = slot;
  const card = createElement('article', 'slot');
  card.dataset.status = status;
  card.dataset.active = String(isActive);
  card.append(createPickButton(slot, () => choose({ choice: SaveChoice.PICK, slotId })));
  if (canErase) {
    card.append(createEraseButton(slot, () => choose({ choice: SaveChoice.ERASE, slotId })));
  }
  return card;
};
