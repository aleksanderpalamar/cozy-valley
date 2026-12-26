import { createChipNoise } from './chipNoise.js';
import { createChipVoices } from './chipVoices.js';
import { createDeck } from './deck.js';
import { createSongPlayer } from './songPlayer.js';
import { createSoundEffects } from './soundEffects.js';
import { createValleyMixer } from './valleyMixer.js';
import { createWeatherSound } from './weatherSound.js';

export const createAudioEngine = ({ context, settings, openSong }) => {
  const mixer = createValleyMixer(context, settings);
  const voices = createChipVoices(context);
  const noise = createChipNoise(context);
  const effects = createSoundEffects({ context, voices, noise, output: mixer.effects });
  const weather = createWeatherSound(context, mixer.ambience);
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
    render({ track, mood, surroundings }) {
      player.setPulse(surroundings.pulse);
      player.play(track);
      mixer.setMood(mood);
      weather.render(surroundings);
    },
    play(cue) {
      if (settings.effects.level > 0) effects.play(cue);
    },
  };
};
