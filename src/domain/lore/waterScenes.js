import { isNightAt } from '../time/dayPeriod.js';
import { WaterSourceId } from '../waterSources.js';

const scene = (day, night) => Object.freeze({ day, night });

const SCENES = Object.freeze({
  [WaterSourceId.WELL]: scene(
    'O balde sobe devagar e chega cheio. Na madeira da roldana, muitas mãos já deixaram o mesmo brilho.',
    'O balde sobe com uma estrela dentro. Ela balança, mas não derrama.',
  ),
  [WaterSourceId.LAKE]: scene(
    'A água está tão quieta que {a menina do reflexo|o menino do reflexo|quem olha do reflexo} também parece ter vindo beber.',
    'O lago guarda a noite inteira na superfície. Dá para beber um pouquinho de céu.',
  ),
  [WaterSourceId.RIVER]: scene(
    'O rio passa sem esperar por ninguém, mas sempre há um gole para quem se abaixa.',
    'No escuro, o rio fala mais baixo. A água está fria e boa.',
  ),
  [WaterSourceId.GROTTO]: scene(
    'Uma gota cai, depois outra. A gruta enche as suas mãos em concha, no ritmo dela.',
    'Uma gota cai, depois outra. Lá fora é noite, mas aqui a água nunca soube disso.',
  ),
});

export const describeWaterScene = (sourceId, clock) => {
  const { day, night } = SCENES[sourceId];
  return isNightAt(clock) ? night : day;
};
