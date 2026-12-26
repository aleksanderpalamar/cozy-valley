import Phaser from 'phaser';
import { findInquirySigns } from '../domain/inquiry/inquirySigns.js';
import { REGIONS } from '../domain/regions.js';
import { describeEvidence } from './describeInquiries.js';
import { createInquirySession } from './inquirySession.js';
import { rememberSigns } from './rememberSigns.js';

const MESSAGE_DURATION_MS = 3_500;

export const createInquiries = (scene, { regionId, hud, announcer, store }) => {
  const listSigns = rememberSigns((state) => findInquirySigns(state, regionId));
  const describePanel = (panel) =>
    panel && { ...panel, speaker: { name: panel.label, role: REGIONS[regionId].name } };
  const session = createInquirySession({
    store,
    presenter: {
      renderPanel: (panel) => hud.panel.render(describePanel(panel)),
      showEvidence: (evidenceId, details) =>
        announcer.announce(describeEvidence(evidenceId, details), MESSAGE_DURATION_MS),
    },
  });

  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, session.close);

  return {
    session,
    observe: session.observe,
    get signs() {
      return listSigns(store.state);
    },
  };
};
