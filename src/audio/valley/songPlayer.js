const LOOKAHEAD_SECONDS = 0.35;
const LATEST_SECONDS = 0.05;
const FIRST_NOTE_SECONDS = 0.2;
const FADE_IN_SECONDS = 1.8;
const FADE_OUT_SECONDS = 2.4;

export const createSongPlayer = ({ context, openDeck, openSong, isAudible }) => {
  let song = null;
  let deck = null;
  let track = null;
  let pulse = 1;
  let position = 0;
  let loopStartsAt = 0;
  let fading = 0;

  const secondsOf = (ticks) => ticks * song.secondsPerTick;

  const playNote = (note, when) => {
    if (!isAudible() || when < context.currentTime - LATEST_SECONDS) return;
    deck.play(note, { when: Math.max(when, context.currentTime), seconds: secondsOf(note.ticks) });
  };

  const moveOn = () => {
    position += 1;
    if (position < song.notes.length) return;
    position = 0;
    loopStartsAt += secondsOf(song.ticks);
  };

  const fadeOut = () => {
    if (deck === null) return;
    fading += 1;
    deck.close(FADE_OUT_SECONDS, () => (fading -= 1));
    deck = null;
  };

  const start = (startsAt) => {
    song = openSong(track);
    deck = openDeck({ startsAt, fadeSeconds: FADE_IN_SECONDS });
    deck.setPulse(pulse);
    position = 0;
    loopStartsAt = startsAt;
  };

  return {
    get isBusy() {
      return deck !== null || fading > 0;
    },
    play(next) {
      if (next === track) return;
      const wait = deck === null ? FIRST_NOTE_SECONDS : FADE_OUT_SECONDS;
      track = next;
      fadeOut();
      if (track !== null) start(context.currentTime + wait);
    },
    setPulse(level) {
      pulse = level;
      deck?.setPulse(level);
    },
    schedule() {
      if (deck === null) return;
      const horizon = context.currentTime + LOOKAHEAD_SECONDS;
      let when = loopStartsAt + secondsOf(song.notes[position].at);
      while (when < horizon) {
        playNote(song.notes[position], when);
        moveOn();
        when = loopStartsAt + secondsOf(song.notes[position].at);
      }
    },
  };
};
