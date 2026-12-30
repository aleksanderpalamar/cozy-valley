import Phaser from 'phaser';
import { SignKind, findSigns } from '../domain/legends/signs.js';
import { REGIONS } from '../domain/regions.js';
import { createSignNoticer } from '../domain/soundscape/signCues.js';
import { describeClue } from './describeLegends.js';
import { createLegendSession } from './legendSession.js';
import { createSignsView } from './signsView.js';

const MESSAGE_DURATION_MS = 3_500;
const CAPTION_DURATION_MS = 5_000;
const INQUIRY_SIGNS = Object.freeze([SignKind.EVIDENCE, SignKind.SCENERY]);

export const createLegends = (scene, context) => {
  const { regionId, player, hud, announcer, store, soundEvents, visualEffects, props, isBusy, inquiries } = context;
  const view = createSignsView(scene, { visualEffects, props });
  const noticeSigns = createSignNoticer();
  const describePanel = (panel) =>
    panel && { ...panel, speaker: { name: panel.label, role: REGIONS[regionId].name } };
  const session = createLegendSession({
    store,
    presenter: {
      renderPanel: (panel) => hud.panel.render(describePanel(panel)),
      showClue: (clueId) => announcer.announce(describeClue(clueId), MESSAGE_DURATION_MS),
    },
  });
  const listSigns = () => [...findSigns(store.state, regionId), ...inquiries.signs];

  const notice = (signs) => {
    if (isBusy() || announcer.isShowing) return;
    const { caption, cue } = noticeSigns(signs, player.position, scene.time.now);
    if (caption !== null) announcer.announce(caption, CAPTION_DURATION_MS);
    if (cue !== null) soundEvents.announce(cue);
  };

  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, session.close);

  return {
    session,
    get signs() {
      return listSigns();
    },
    observe: (sign) => (INQUIRY_SIGNS.includes(sign.signKind) ? inquiries : session).observe(sign),
    update(interaction) {
      const signs = listSigns();
      view.render(signs, interaction);
      notice(signs);
    },
  };
};
