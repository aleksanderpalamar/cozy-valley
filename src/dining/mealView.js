import { TextureKey } from '../assets.js';
import { isBeverage } from '../domain/foods.js';
import { SoundCue } from '../domain/soundscape/soundCues.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { ITEM_CATALOG } from '../itemCatalog.js';
import { PERSON_FRAME } from '../people/poses.js';
import { Gesture } from '../player/gestures.js';
import { animationKey } from '../player/playerAnimations.js';

const FADE_MS = 220;
const BITE_MS = 1_300;
const PLATE_LIFT = 17;
const SEAT_LIFT = 6;
const HIDDEN_FEET = 5;

const centerOf = ({ column, row }) => ({
  x: (column + 0.5) * TILE_SIZE,
  bottom: (row + 1) * TILE_SIZE,
});

const addPlate = (scene, { plate }, itemId) => {
  const { x, bottom } = centerOf(plate);
  return scene.add
    .image(x, bottom - PLATE_LIFT, TextureKey.ITEMS, ITEM_CATALOG[itemId].icon)
    .setDepth(bottom + 1);
};

const addGuest = (scene, seat) => {
  const { x, bottom } = centerOf(seat);
  return scene.add
    .sprite(x, bottom - SEAT_LIFT, TextureKey.PLAYER)
    .setOrigin(0.5, 1)
    .setCrop(0, 0, PERSON_FRAME.width, PERSON_FRAME.height - HIDDEN_FEET)
    .setDepth(bottom);
};

export const createMealView = (scene, { player, announce }) => {
  let table = null;

  const settleAt = (order, seat) => {
    player.moveTo(seat.stand);
    player.setVisible(false);
    const guest = addGuest(scene, seat);
    guest.play(animationKey('idle', seat.facing));
    table.guest = guest;
    table.plate = addPlate(scene, seat, order.itemId);
    scene.cameras.main.fadeIn(FADE_MS);
    announce(isBeverage(order.itemId) ? SoundCue.CUP : SoundCue.PLATE);
  };

  const listBites = () =>
    isBeverage(table.itemId)
      ? { gesture: Gesture.DRINK, cues: [SoundCue.DRINK, SoundCue.CUP] }
      : { gesture: Gesture.EAT, cues: [SoundCue.CUTLERY, SoundCue.EAT] };

  const removeTable = ({ guest, plate, timers }) => {
    timers.forEach((timer) => timer.remove());
    guest?.destroy();
    plate?.destroy();
    player.setVisible(true);
  };

  return {
    serve(order, seat) {
      const { itemId } = order;
      const settling = scene.time.delayedCall(FADE_MS, () => settleAt(order, seat));
      table = { itemId, seat, guest: null, plate: null, timers: [settling] };
      scene.cameras.main.fadeOut(FADE_MS);
    },
    taste() {
      const { gesture, cues } = listBites();
      let bites = 0;
      table.guest?.play(animationKey(gesture, table.seat.facing));
      const bite = () => {
        announce(cues[bites % cues.length]);
        bites += 1;
      };
      bite();
      table.timers.push(scene.time.addEvent({ delay: BITE_MS, loop: true, callback: bite }));
    },
    clear() {
      if (table === null) return;
      removeTable(table);
      table = null;
    },
  };
};
