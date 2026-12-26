import { NatureCall } from '../../domain/soundscape/soundCues.js';
import { createAmbientBeds } from './ambientBeds.js';
import { createChipNoise } from './chipNoise.js';
import { createChipVoices } from './chipVoices.js';
import { createDeck } from './deck.js';
import { createSongPlayer } from './songPlayer.js';
import { createSoundPlayer } from './soundPlayer.js';
import { createValleyMixer } from './valleyMixer.js';

const OUTSIDE_CALLS = Object.freeze([
  NatureCall.SONGBIRD,
  NatureCall.DAWN_SONG,
  NatureCall.OWL,
  NatureCall.GULL,
  NatureCall.CRICKET,
  NatureCall.CICADA,
  NatureCall.FROG,
  NatureCall.FALLING_LEAVES,
  NatureCall.FISH_JUMP,
  NatureCall.RAINDROP,
  NatureCall.THUNDER,
]);

export const createAudioEngine = ({ context, settings, openSong }) => {
  const mixer = createValleyMixer(context, settings);
  const voices = createChipVoices(context);
  const noise = createChipNoise(context);
  const beds = createAmbientBeds(context, mixer);
  const sounds = createSoundPlayer({ context, voices });
  const player = createSongPlayer({
    context,
    openSong,
    isAudible: () => settings.music.level > 0,
    openDeck: (opening) => createDeck({ context, voices, noise, output: mixer.music }, opening),
  });

  return {
    context,
    schedule: player.schedule,
    syncLevels: mixer.syncLevels,
    get isBusy() {
      return player.isBusy;
    },
    render({ track, mood, soundscape }) {
      player.setPulse(soundscape.pulse);
      player.play(track);
      mixer.setMood(mood);
      mixer.setPlace(soundscape);
      beds.render(soundscape.beds);
    },
    play(sound) {
      if (settings.effects.level > 0) sounds.play(sound, mixer.effects);
    },
    playNature(sound) {
      if (settings.ambience.level === 0) return;
      sounds.play(sound, OUTSIDE_CALLS.includes(sound.cue) ? mixer.outside : mixer.inside);
    },
  };
};
