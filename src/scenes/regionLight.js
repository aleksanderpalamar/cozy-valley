import Phaser from 'phaser';
import { createFrameWatch } from '../domain/illumination/frameWatch.js';
import { Shelter } from '../domain/illumination/moods.js';
import { limitsOf } from '../domain/illumination/quality.js';
import { canUseAdvancedLight, createAdvancedLight } from '../illumination/advancedLight.js';
import { describeIssue } from '../illumination/appearanceMenu.js';
import { createLightSwitch } from '../illumination/lightSwitch.js';
import { createSeaDaylight } from '../sea/light/seaDaylight.js';
import { createSunPlay } from '../sea/light/sunPlay.js';
import { shadeOf } from './cave/caveLook.js';
import { createDaylight } from './daylight.js';
import { createLightsView } from './lightsView.js';

const NOTICE_MS = 7000;
const FULL = 255;

const toShade = ({ color, alpha }) =>
  [16, 8, 0].map((shift) => 1 - alpha + (((color >> shift) & FULL) / FULL) * alpha);

const shelterOf = ({ isDark, interior, depth }) => {
  if (isDark) return Shelter.CAVE;
  if (interior) return Shelter.ROOM;
  return depth === null ? Shelter.OPEN : Shelter.UNDERWATER;
};

const describePlace = ({ regionId, map, isDark, interior, depth }) => ({
  regionId,
  map,
  isDark,
  depth,
  shelter: shelterOf({ isDark, interior, depth }),
  shade: isDark ? toShade(shadeOf(regionId)) : null,
});

const listClassicViews = (scene, context) => {
  const lights = createLightsView(scene, context);
  const isSunlit = context.depth !== null && !context.isDark;
  return isSunlit
    ? [lights, createSeaDaylight(scene, context), createSunPlay(scene, context)]
    : [lights, createDaylight(scene, context)];
};

const createPeopleList = (player, { village, homestead }) => () => [
  player.position,
  ...village.villagers,
  ...homestead.animals,
];

export const createRegionLight = (scene, context) => {
  const { lighting, gameplay, player, announcer } = context;
  const classic = listClassicViews(scene, context);
  const place = describePlace(context);
  const listPeople = createPeopleList(player, gameplay);
  const { renderer } = scene;

  const showClassic = (isShown) => classic.forEach((view) => view.setShown(isShown));

  const explain = () => {
    if (lighting.issue !== null) announcer.announce(describeIssue(lighting.issue), NOTICE_MS);
  };

  const fail = () => {
    lighting.fail();
    explain();
  };

  const lightSwitch = createLightSwitch({
    readWanted: () => (lighting.isActive && canUseAdvancedLight(renderer) ? lighting.activeQuality : null),
    turnOn: (quality) => {
      const advanced = createAdvancedLight(scene, {
        ...context,
        place,
        listPeople,
        limits: limitsOf(quality),
        onError: fail,
      });
      showClassic(false);
      return advanced;
    },
    onOriginal: () => showClassic(true),
    onFailure: fail,
  });

  const watch = createFrameWatch(() => {
    lighting.ease();
    explain();
  });

  const { LOSE_WEBGL, RESTORE_WEBGL } = Phaser.Renderer.Events;
  renderer.on(LOSE_WEBGL, lightSwitch.stop);
  renderer.on(RESTORE_WEBGL, lightSwitch.follow);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    renderer.off(LOSE_WEBGL, lightSwitch.stop);
    renderer.off(RESTORE_WEBGL, lightSwitch.follow);
    lightSwitch.stop();
  });

  return {
    update(frameMs) {
      if (!renderer.contextLost) lightSwitch.follow();
      classic.forEach((view) => view.update());
      if (lightSwitch.current === null) return;
      lightSwitch.current.update();
      watch.record(frameMs);
    },
  };
};
