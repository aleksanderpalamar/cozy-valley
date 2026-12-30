import { TextureKey } from '../assets.js';
import { DROP_FADES } from '../domain/drops.js';
import { ITEM_CATALOG } from '../itemCatalog.js';

const BLINK_MS = 250;
const FAINT_ALPHA = 0.35;
const FADING_ALPHA = 0.6;
const SHADOW = Object.freeze({ color: 0x3a2a3d, alpha: 0.28, width: 11, height: 4, drop: 6 });

const createNode = (scene, { x, y }) => {
  const shadow = scene.add
    .ellipse(x, y + SHADOW.drop, SHADOW.width, SHADOW.height, SHADOW.color, SHADOW.alpha)
    .setDepth(y);
  const icon = scene.add.image(x, y, TextureKey.ITEMS).setDepth(y);
  return [shadow, icon];
};

const alphaOf = ({ remainingMs }, now, isReduced) => {
  if (remainingMs > DROP_FADES) return 1;
  if (isReduced) return FADING_ALPHA;
  return Math.floor(now / BLINK_MS) % 2 === 0 ? 1 : FAINT_ALPHA;
};

export const createDropsView = (scene, { visualEffects }) => {
  const nodes = new Map();

  const discard = (isKept) =>
    [...nodes].forEach(([dropId, parts]) => {
      if (isKept(dropId)) return;
      parts.forEach((part) => part.destroy());
      nodes.delete(dropId);
    });

  return (drops) => {
    discard((dropId) => drops.some((drop) => drop.dropId === dropId));
    drops.forEach((drop) => {
      if (!nodes.has(drop.dropId)) nodes.set(drop.dropId, createNode(scene, drop));
      const [shadow, icon] = nodes.get(drop.dropId);
      const alpha = alphaOf(drop, scene.time.now, visualEffects.isReduced);
      icon.setFrame(ITEM_CATALOG[drop.slot.itemId].icon).setAlpha(alpha);
      shadow.setVisible(alpha === 1);
    });
  };
};
