import { LessonId } from '../library/libraryIds.js';
import { Habitat, REGION_HABITATS } from './habitats.js';
import { LegendId } from './legendIds.js';

export const Nature = Object.freeze({
  MISCHIEVOUS: 'Travessura',
  PROTECTIVE: 'Proteção',
  ENIGMATIC: 'Mistério',
  AMBIGUOUS: 'Mais de um lado',
  UNCERTAIN: 'Ninguém sabe ao certo',
});

const legend = (title, nature, habitats, lessonId) =>
  Object.freeze({ title, nature, habitats: Object.freeze(habitats), lessonId });

export const LEGENDS = Object.freeze({
  [LegendId.SACI]: legend('Saci-Pererê', Nature.MISCHIEVOUS, [Habitat.COUNTRY_ROAD, Habitat.FIELD], LessonId.SACI_TALES),
  [LegendId.CURUPIRA]: legend('Curupira', Nature.PROTECTIVE, [Habitat.DEEP_FOREST], LessonId.CURUPIRA_TALES),
  [LegendId.BOITATA]: legend('Boitatá', Nature.PROTECTIVE, [Habitat.FIELD], LessonId.BOITATA_TALES),
  [LegendId.IARA]: legend('Iara', Nature.ENIGMATIC, [Habitat.FRESH_WATER], LessonId.IARA_TALES),
  [LegendId.BOTO]: legend('Boto', Nature.AMBIGUOUS, [Habitat.AMAZON_RIVER], LessonId.BOTO_TALES),
  [LegendId.MATINTA]: legend('Matinta Pereira', Nature.UNCERTAIN, [Habitat.AMAZON_VILLAGE], LessonId.MATINTA_TALES),
  [LegendId.MULA]: legend('Mula sem Cabeça', Nature.AMBIGUOUS, [Habitat.COUNTRY_ROAD], LessonId.MULA_TALES),
  [LegendId.CORPO_SECO]: legend('Corpo-Seco', Nature.UNCERTAIN, [Habitat.REMOTE_PLACE], LessonId.CORPO_SECO_TALES),
  [LegendId.CUCA]: legend('Cuca', Nature.ENIGMATIC, [Habitat.HOUSE], LessonId.CUCA_TALES),
  [LegendId.NEGRINHO]: legend('Negrinho do Pastoreio', Nature.PROTECTIVE, [Habitat.SOUTHERN_PLAINS], LessonId.NEGRINHO_TALES),
  [LegendId.MAE_DO_OURO]: legend('Mãe do Ouro', Nature.PROTECTIVE, [Habitat.UNDERGROUND], LessonId.MAE_DO_OURO_TALES),
});

export const findRegionsOf = (legendId, regionHabitats = REGION_HABITATS) =>
  Object.keys(regionHabitats).filter((regionId) =>
    regionHabitats[regionId].some((habitat) => LEGENDS[legendId].habitats.includes(habitat)),
  );

export const awaitsHabitat = (legendId, regionHabitats = REGION_HABITATS) =>
  findRegionsOf(legendId, regionHabitats).length === 0;
