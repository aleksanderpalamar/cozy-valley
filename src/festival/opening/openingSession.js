import { visitFestival } from '../../domain/festival/editions.js';
import { createOpeningTimeline, describeOpening } from '../../domain/festival/opening.js';
import { gatherGuests } from '../../domain/festival/openingGuests.js';
import { measureTimeline } from '../../domain/prologue/pacing.js';
import { Phase, advance, leave, startPlayback, tick } from '../../domain/prologue/playback.js';

export const COVER_MS = 280;

const ignore = () => {};

export const createOpeningSession = ({ store, regionId, view, stage, village, isBusy, isCalm }) => {
  let opening = null;
  let timeline = null;
  let playback = null;
  let coveringMs = 0;

  const clear = () => {
    opening = null;
    playback = null;
    village.dismiss();
    view.close();
  };

  const finish = () => {
    clear();
    store.update(visitFestival(store.state));
    stage.restore();
  };

  const present = ({ phase, line }) => {
    if (phase === Phase.LEAVING) {
      view.hush();
      stage.leave();
      return;
    }
    view.show({
      title: line === 0 ? opening.title : null,
      line: phase === Phase.TELLING ? opening.lines[line] : null,
    });
  };

  const moveTo = (next) => {
    const isSame = next.phase === playback?.phase && next.line === playback?.line;
    playback = next;
    if (isSame) return;
    if (next.phase === Phase.ENDED) finish();
    else present(next);
  };

  const cover = (found) => {
    opening = found;
    timeline = createOpeningTimeline(found);
    coveringMs = COVER_MS;
    view.open();
    stage.cover(COVER_MS);
  };

  const raise = () => {
    village.stage(gatherGuests(store.state, { isCalm: isCalm() }));
    stage.raise(opening, measureTimeline(timeline));
    moveTo(startPlayback());
  };

  const seek = () => {
    if (isBusy()) return;
    const found = describeOpening(store.state);
    if (found?.regionId === regionId) cover(found);
  };

  const proceed = (elapsedMs) => {
    if (playback !== null) {
      moveTo(tick(timeline, playback, elapsedMs));
      return;
    }
    coveringMs -= elapsedMs;
    if (coveringMs <= 0) raise();
  };

  return {
    isOpen: () => opening !== null,
    update: (elapsedMs) => (opening === null ? seek() : proceed(elapsedMs)),
    confirm() {
      if (playback !== null) moveTo(advance(timeline, playback));
    },
    close() {
      if (playback !== null) moveTo(leave(playback));
    },
    choose: ignore,
    navigate: ignore,
    abandon() {
      if (opening !== null) clear();
    },
  };
};
