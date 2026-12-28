import Phaser from 'phaser';
import { EffectFrame } from '../assets.js';
import { frameMsOf } from '../scenes/frameTime.js';
import { findHabits } from '../domain/habits.js';
import { NPCS, isWithinReach } from '../domain/npcs.js';
import { QUESTS, QuestStatus } from '../domain/quests.js';
import { describeNotes } from '../exploration/describeFind.js';
import { describeConclusion, describeEvidence } from '../inquiry/describeInquiries.js';
import { describeAccount } from '../legends/describeLegends.js';
import { describeBondChange, describeHearts } from './describeBond.js';
import { describeSleep, listBedsides } from '../sleep/bedsides.js';
import { createVillagerCrowd } from './villagerCrowd.js';
import { createQuestNotice } from './questNotice.js';
import { resolveQuestMarkFrame } from './questMarks.js';
import { createVillageSession } from './villageSession.js';
import { createSleepersView } from '../sleep/createSleepersView.js';
import { createVillagersView } from './villagersView.js';

const MESSAGE_DURATION_MS = 3500;
const TOO_FAR_MESSAGE = 'Chegue mais perto para conversar.';

const describeSpeaker = (state, npcId) => ({
  name: NPCS[npcId].name,
  role: `${NPCS[npcId].role} ${describeHearts(state, npcId)}`,
  portrait: npcId,
});

const describePanel = (state, panel) =>
  panel && { ...panel, speaker: describeSpeaker(state, panel.npcId) };

export const createVillage = (scene, context) => {
  const { regionId, player, hud, announcer, store, isBusy, openDining, props, visualEffects } = context;
  const crowd = createVillagerCrowd({
    regionId,
    clock: store.state.clock,
    routines: store.state.routines,
    habits: () => findHabits(store.state),
  });
  let isStaged = false;
  const questNotice = createQuestNotice(hud.questToast);
  const session = createVillageSession({
    store,
    resolveScene: (npcId) => ({
      regionId,
      companions: crowd.companionsOf(npcId),
      doing: crowd.doingOf(npcId),
    }),
    presenter: {
      openDining,
      renderPanel: (panel) => hud.panel.render(describePanel(store.state, panel)),
      showFacts: (factIds) => announcer.announce(describeNotes(factIds), MESSAGE_DURATION_MS),
      showAccount: (accountId) => announcer.announce(describeAccount(accountId), MESSAGE_DURATION_MS),
      showEvidence: (evidenceId, details) =>
        announcer.announce(describeEvidence(evidenceId, details), MESSAGE_DURATION_MS),
      showConclusion: (caseId) => announcer.announce(describeConclusion(caseId), MESSAGE_DURATION_MS),
      showBondChange(previous, state, npcId) {
        const notice = describeBondChange(previous, state, npcId);
        if (notice !== null) announcer.announce(notice, MESSAGE_DURATION_MS);
      },
      showQuestChange(questId, status) {
        const { title, giver } = QUESTS[questId];
        if (status !== QuestStatus.COMPLETED) {
          announcer.announce(`Nova missão: ${title}`, MESSAGE_DURATION_MS);
          return;
        }
        questNotice.showCompleted(questId);
        const villager = crowd.find(giver);
        if (villager) view.celebrate(villager);
      },
    },
  });

  const greet = (npcId) => {
    if (isBusy()) return;
    if (!isWithinReach(crowd.find(npcId), player.position)) {
      announcer.announce(TOO_FAR_MESSAGE, MESSAGE_DURATION_MS);
      return;
    }
    announcer.clear();
    session.talk(npcId);
  };

  const view = createVillagersView(scene, {
    playerSprite: player.sprite,
    onPress: greet,
  });

  const sleepersView = createSleepersView(scene, { props, visualEffects });

  const saveRoutines = () =>
    store.update({ routines: { ...store.state.routines, ...crowd.routines } });

  const resolveMarkFrame = (nearbyNpcId) => (villager) => {
    if (villager.npcId === nearbyNpcId) return EffectFrame.MARK_TALK;
    if (crowd.isDelivering(villager)) return EffectFrame.MARK_LETTER;
    const questMark = resolveQuestMarkFrame(store.state, villager.npcId);
    if (questMark) return questMark;
    return crowd.companionsOf(villager.npcId).length > 0 ? EffectFrame.MARK_CHAT : null;
  };

  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    session.close();
    questNotice.hide();
  });

  return {
    session,
    get talkingTo() {
      return session.speaker();
    },
    get villagers() {
      return crowd.villagers;
    },
    get sleepers() {
      return listBedsides(crowd.sleepers);
    },
    greet,
    tiptoe: (npcId) => announcer.announce(describeSleep(npcId), MESSAGE_DURATION_MS),
    stage(guests) {
      crowd.gather(guests);
      isStaged = true;
    },
    dismiss() {
      isStaged = false;
    },
    update(elapsedMs, nearbyNpcId) {
      const { clock } = store.state;
      if (isStaged) crowd.advance(clock, frameMsOf(scene), null);
      else crowd.advance(clock, elapsedMs, player.position, session.speaker());
      saveRoutines();
      view.render(crowd.villagers, isStaged ? () => null : resolveMarkFrame(nearbyNpcId));
      sleepersView.render(crowd.sleepers);
    },
  };
};
