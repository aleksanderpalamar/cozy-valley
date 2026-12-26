export const Priority = Object.freeze({ LOW: 'low', MEDIUM: 'medium', HIGH: 'high' });

const ROOM = Object.freeze({ [Priority.LOW]: 7, [Priority.MEDIUM]: 11, [Priority.HIGH]: 15 });
const SHORTEST_GAP_SECONDS = 0.05;

export const createVoiceLimit = () => {
  let playing = [];

  return {
    admit(cue, priority, { now, seconds }) {
      playing = playing.filter(({ endsAt }) => endsAt > now);
      const isEcho = playing.some(
        (voice) => voice.cue === cue && now - voice.startsAt < SHORTEST_GAP_SECONDS,
      );
      if (isEcho || playing.length >= ROOM[priority]) return false;
      playing.push({ cue, startsAt: now, endsAt: now + seconds });
      return true;
    },
  };
};
