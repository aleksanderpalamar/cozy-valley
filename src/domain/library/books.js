import { BookCategory, BookId, LessonId } from './libraryIds.js';

const chapter = (chapterId, pages, lessonId) => Object.freeze({ chapterId, pages, lessonId });

const book = (category, ...chapters) =>
  Object.freeze({ category, chapters: Object.freeze(chapters) });

const { FISHING, BUILDING, FARMING, NATURE, RESOURCES, MATH, PHILOSOPHY, HISTORY, FOLKLORE, ORAL_TRADITION, VALLEY_TALES, SEA } =
  BookCategory;

export const BOOKS = Object.freeze({
  [BookId.FISHING]: book(
    FISHING,
    chapter('first-cast', 6, LessonId.FISHING_BASICS),
    chapter('waters-and-hours', 4, LessonId.FISH_HABITS),
  ),
  [BookId.BUILDING]: book(
    BUILDING,
    chapter('foundations', 4, LessonId.BUILDING_BASICS),
    chapter('fences-and-gates', 4, LessonId.SIMPLE_STRUCTURES),
    chapter('chests', 3, LessonId.STORAGE),
    chapter('shed-and-coop', 4, LessonId.RURAL_BUILDINGS),
    chapter('stone-and-light', 4, LessonId.STONE_CRAFT),
    chapter('carpentry', 4, LessonId.CARPENTRY),
    chapter('furniture', 4, LessonId.FURNITURE_MAKING),
    chapter('planning-spaces', 4, LessonId.HOME_PLANNING),
  ),
  [BookId.SOIL]: book(
    FARMING,
    chapter('soil-and-water', 4, LessonId.SOIL_CARE),
    chapter('planting-seasons', 4, LessonId.HARVEST_TIMES),
  ),
  [BookId.ANIMALS]: book(FARMING, chapter('hens', 4, LessonId.ANIMAL_CARE)),
  [BookId.SEASONS]: book(
    NATURE,
    chapter('four-dresses', 5, LessonId.SEASON_SIGNS),
    chapter('reading-the-sky', 3, LessonId.SKY_SIGNS),
  ),
  [BookId.RESOURCES]: book(
    RESOURCES,
    chapter('tools-and-load', 4, LessonId.TOOL_CARE),
    chapter('food-and-rest', 3, LessonId.SELF_CARE),
  ),
  [BookId.YARD_MATH]: book(
    MATH,
    chapter('rows-and-groups', 4, LessonId.QUANTITIES),
    chapter('inside-and-around', 4, LessonId.SPACES),
  ),
  [BookId.COIN_MATH]: book(
    MATH,
    chapter('coins', 4, LessonId.BUDGETS),
    chapter('recipes', 3, LessonId.PROPORTIONS),
    chapter('clocks', 4, LessonId.TIME_SUMS),
  ),
  [BookId.TIME]: book(
    PHILOSOPHY,
    chapter('where-the-day-goes', 4, LessonId.ATTENTION),
    chapter('work-and-rest', 4, LessonId.WORK_AND_REST),
  ),
  [BookId.NEIGHBORS]: book(
    PHILOSOPHY,
    chapter('listen-and-ask', 4, LessonId.LISTENING),
    chapter('leave-and-return', 4, LessonId.MENDING),
  ),
  [BookId.VILLAGE]: book(
    HISTORY,
    chapter('around-the-fountain', 4, LessonId.VILLAGE_ROOTS),
    chapter('loan-card', 3, LessonId.LOAN_CARD),
  ),
  [BookId.VIVALDI]: book(
    HISTORY,
    chapter('red-priest', 3, LessonId.RED_PRIEST),
    chapter('listening', 4, LessonId.SEASON_MUSIC),
  ),
  [BookId.FOREST_LEGENDS]: book(
    FOLKLORE,
    chapter('saci', 3, LessonId.SACI_TALES),
    chapter('curupira', 3, LessonId.CURUPIRA_TALES),
    chapter('boitata', 3, LessonId.BOITATA_TALES),
  ),
  [BookId.WATER_LEGENDS]: book(
    FOLKLORE,
    chapter('iara', 3, LessonId.IARA_TALES),
    chapter('boto', 3, LessonId.BOTO_TALES),
  ),
  [BookId.WHISTLES]: book(
    ORAL_TRADITION,
    chapter('who-tells', 3, LessonId.STORY_KEEPING),
    chapter('matinta', 3, LessonId.MATINTA_TALES),
    chapter('cuca', 3, LessonId.CUCA_TALES),
  ),
  [BookId.ROAD_LEGENDS]: book(
    ORAL_TRADITION,
    chapter('mula', 3, LessonId.MULA_TALES),
    chapter('corpo-seco', 3, LessonId.CORPO_SECO_TALES),
    chapter('negrinho', 3, LessonId.NEGRINHO_TALES),
    chapter('mae-do-ouro', 4, LessonId.MAE_DO_OURO_TALES),
  ),
  [BookId.VALLEY_TALES]: book(
    VALLEY_TALES,
    chapter('same-tale', 3, LessonId.VALLEY_VOICES),
    chapter('story-circle', 3, LessonId.STORY_CIRCLE),
  ),
  [BookId.PATH_SIGNS]: book(
    NATURE,
    chapter('wind', 3, LessonId.WIND_SIGNS),
    chapter('sound', 3, LessonId.WATER_SOUNDS),
    chapter('drawings', 3, LessonId.DRAWN_WORDS),
  ),
  [BookId.ROCKS]: book(
    RESOURCES,
    chapter('rock-or-mineral', 5, LessonId.MINERALS),
    chapter('crystals', 5, LessonId.CRYSTALS),
    chapter('metal-veins', 5, LessonId.METAL_VEINS),
    chapter('cave-manners', 4, LessonId.CAVE_CARE),
  ),
  [BookId.MEMORY]: book(
    HISTORY,
    chapter('fountain-years', 3, LessonId.FOUNTAIN_YEARS),
    chapter('first-houses', 4, LessonId.FIRST_FAMILIES),
    chapter('farewells', 4, LessonId.FAREWELL_CUSTOMS),
    chapter('two-versions', 3, LessonId.MANY_VERSIONS),
  ),
  [BookId.FOREST_LIFE]: book(
    NATURE,
    chapter('forest-floors', 3, LessonId.FOREST_LAYERS),
    chapter('pine-nuts', 3, LessonId.PINE_NUTS),
    chapter('slow-lives', 3, LessonId.LIVING_FOREST),
  ),
  [BookId.DIVING]: book(
    SEA,
    chapter('one-breath', 5, LessonId.DIVING_BASICS),
    chapter('gear', 5, LessonId.DIVING_GEAR),
    chapter('sea-floors', 4, LessonId.SEA_FLOORS),
    chapter('sea-manners', 4, LessonId.SEA_CARE),
    chapter('tide-stories', 3, LessonId.SEA_STORIES),
  ),
  [BookId.OLD_PATHS]: book(
    HISTORY,
    chapter('reading-paths', 3, LessonId.OLD_PATHS),
    chapter('who-walked', 3, LessonId.FOREST_PEOPLES),
  ),
});

export const findChapter = (bookId, chapterId) =>
  Object.hasOwn(BOOKS, bookId)
    ? (BOOKS[bookId].chapters.find((candidate) => candidate.chapterId === chapterId) ?? null)
    : null;

export const findChapterAfter = (bookId, chapterId) => {
  const { chapters } = BOOKS[bookId];
  return chapters[chapters.findIndex((candidate) => candidate.chapterId === chapterId) + 1] ?? null;
};

export const sourceOf = (lessonId) => {
  const [bookId, { chapters }] = Object.entries(BOOKS).find(([, candidate]) =>
    candidate.chapters.some((entry) => entry.lessonId === lessonId),
  );
  const index = chapters.findIndex((entry) => entry.lessonId === lessonId);
  return { bookId, chapterId: chapters[index].chapterId, number: index + 1 };
};
