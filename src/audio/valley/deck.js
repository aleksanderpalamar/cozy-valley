import { Channel } from '../../music/arrangement.js';
import { Drum } from '../../music/figures.js';
import { createFilter } from '../instruments.js';

const PULSE_SECONDS = 1;
const FADE_STEPS = 4;

const CHANNELS = Object.freeze({
  [Channel.LEAD]: Object.freeze({ cutoff: 4000, gain: 0.26 }),
  [Channel.HARMONY]: Object.freeze({ cutoff: 3000, gain: 0.13 }),
  [Channel.BASS]: Object.freeze({ cutoff: 1400, gain: 0.24 }),
  [Channel.DRUMS]: Object.freeze({ cutoff: 9000, gain: 1 }),
});

const KICK = Object.freeze({ from: 150, to: 48, gain: 0.26, seconds: 0.11 });
const SNARE = Object.freeze({ type: 'bandpass', cutoff: 1900, gain: 0.16, seconds: 0.09 });
const HAT = Object.freeze({ type: 'highpass', cutoff: 6200, gain: 0.035, seconds: 0.035 });

export const createDeck = ({ context, voices, noise, output }, { startsAt, fadeSeconds }) => {
  const fader = context.createGain();
  fader.gain.setValueAtTime(0, startsAt);
  fader.gain.linearRampToValueAtTime(1, startsAt + fadeSeconds);
  fader.connect(output);

  const pulse = context.createGain();
  const inputs = Object.fromEntries(
    Object.entries(CHANNELS).map(([channel, { cutoff }]) => {
      const filter = createFilter(context, 'lowpass', cutoff);
      if (channel === Channel.DRUMS) filter.connect(pulse).connect(fader);
      else filter.connect(fader);
      return [channel, filter];
    }),
  );

  const playDrum = ({ pitch, level }, { when }) => {
    const output = inputs[Channel.DRUMS];
    switch (pitch) {
      case Drum.KICK:
        return noise.thump({ ...KICK, gain: KICK.gain * level }, when, output);
      case Drum.SNARE:
        return noise.burst({ ...SNARE, gain: SNARE.gain * level }, when, output);
      default:
        return noise.burst({ ...HAT, gain: HAT.gain * level }, when, output);
    }
  };

  return {
    play(note, moment) {
      const { channel, level } = note;
      if (channel === Channel.DRUMS) {
        playDrum(note, moment);
        return;
      }
      const play = channel === Channel.BASS ? voices.playTriangle : voices.playPulse;
      play(note, { ...moment, gain: CHANNELS[channel].gain * level }, inputs[channel]);
    },
    setPulse: (level) => pulse.gain.setTargetAtTime(level, context.currentTime, PULSE_SECONDS),
    close(seconds, onSilent) {
      const { currentTime } = context;
      const ending = context.createOscillator();
      const mute = context.createGain();
      mute.gain.value = 0;
      fader.gain.cancelScheduledValues(currentTime);
      fader.gain.setTargetAtTime(0, currentTime, seconds / FADE_STEPS);
      ending.connect(mute).connect(fader);
      ending.onended = () => {
        fader.disconnect();
        onSilent();
      };
      ending.start(currentTime);
      ending.stop(currentTime + seconds);
    },
  };
};
