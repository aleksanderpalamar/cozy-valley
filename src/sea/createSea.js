import Phaser from 'phaser';
import { UseKind, useKindOf } from '../domain/consume.js';
import { FailureReason } from '../domain/failureReason.js';
import { InteractionKind } from '../domain/interaction.js';
import { SeaAct, cross, fallbackCrossing, listCrossings, needsAir } from '../domain/sea/crossings.js';
import { isAtSea, isSubmerged } from '../domain/sea/seaPlaces.js';
import { observe } from '../domain/sea/sightings.js';
import { selectedItemOf } from '../domain/selection.js';
import { SoundCue } from '../domain/soundscape/soundCues.js';
import { FAILURE_MESSAGES } from '../failureMessages.js';
import { createAirWatch } from './airWatch.js';
import { createBoatView } from './boatView.js';
import { createDiverView } from './diverView.js';
import { createSeaGuide } from './seaGuide.js';
import { describeArrival, describeRefusal, describeSighting } from './seaMessages.js';
import { createFloraSway } from './floraSway.js';
import { createWaterHaze } from './light/waterHaze.js';
import { createSwell } from '../water/swellView.js';
import { createWildlife } from './wildlife.js';

const MESSAGE_MS = 4500;
const REFUSAL_MS = 6500;
const ACT_CUES = Object.freeze({
  [SeaAct.DIVE]: SoundCue.DIVE,
  [SeaAct.DIVE_FROM_PIER]: SoundCue.DIVE,
  [SeaAct.SURFACE]: SoundCue.SURFACE,
  [SeaAct.EMBARK]: SoundCue.OAR_STROKE,
  [SeaAct.LAND]: SoundCue.STEP_WOOD,
});
const SNACKS = Object.freeze([UseKind.EAT, UseKind.DRINK]);

export const createSea = (scene, context) => {
  const { regionId, player, store, announcer, gate, soundEvents, isBusy } = context;
  const isHere = isAtSea(regionId);
  const wildlife = createWildlife(scene, context);
  const swell = createSwell(scene, context);
  const boat = createBoatView(scene, context);
  const diver = createDiverView(scene, context);
  const flora = createFloraSway(scene, context);
  const haze = createWaterHaze(scene, context);
  const guide = createSeaGuide(scene, context);

  const depart = ({ state, trip }, notice) => {
    store.update({ sea: state.sea });
    gate.leaveTo({ ...trip, notice });
  };
  const air = createAirWatch(scene, { ...context, depart });

  const asCrossing = (crossing) => crossing && { kind: InteractionKind.SEA, ...crossing };
  const findFallback = () => asCrossing(fallbackCrossing(store.state, regionId, player.location));

  const refuse = (check) => announcer.announce(describeRefusal(store.state, check), REFUSAL_MS);

  const canUseAboard = () => {
    const itemId = selectedItemOf(store.state);
    return store.state.sea.isAboard && itemId !== null && SNACKS.includes(useKindOf(itemId));
  };
  const canUseHands = () => !isHere || canUseAboard();

  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, guide.close);

  return {
    isAtSea: isHere,
    get crossings() {
      return listCrossings(store.state, regionId);
    },
    get wildlife() {
      return wildlife.listUnseen();
    },
    get urgent() {
      return needsAir(store.state) ? findFallback() : null;
    },
    get fallback() {
      return isHere ? findFallback() : null;
    },
    refuse,
    cross(act) {
      if (gate.isLeaving()) return;
      const voyage = cross(store.state, act, { regionId, location: player.location });
      if (!voyage.ok) {
        refuse(voyage);
        return;
      }
      soundEvents.announce(ACT_CUES[act]);
      depart(voyage, isSubmerged(voyage.trip.regionId) ? '' : describeArrival(act));
    },
    canUseHands,
    observe({ speciesId }) {
      const { state, isNew } = observe(store.state, speciesId);
      if (!isNew) return;
      store.update({ sea: state.sea });
      soundEvents.announce(SoundCue.SIGHTING);
      announcer.announce(describeSighting(speciesId), MESSAGE_MS);
    },
    use() {
      if (canUseHands()) return false;
      if (selectedItemOf(store.state) !== null) {
        announcer.announce(FAILURE_MESSAGES[FailureReason.HANDS_IN_WATER], MESSAGE_MS);
      }
      return true;
    },
    update(frameMs) {
      const seconds = Math.min(frameMs, 100) / 1000;
      swell.update(seconds);
      boat.update(seconds);
      wildlife.update(seconds);
      diver.update(seconds);
      flora.update(seconds);
      haze.update();
      guide.update();
      if (!isBusy()) air.update();
    },
  };
};
