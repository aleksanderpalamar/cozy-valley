import { Behavior, HABITS } from './behaviors.js';
import { blend, centerOf, findOpenNear, slideTo, toward } from './steering.js';

export const Mood = Object.freeze({ ROAM: 'roam', PAUSE: 'pause', FLEE: 'flee', HIDE: 'hide' });

const ARRIVED = 10;
const TURN_SECONDS = 0.7;
const DARTING_SECONDS = 0.16;
const CALM_AFTER = 1.8;
const ROW_GAP = 13;
const PAUSES = Object.freeze({
  [Behavior.SCHOOL]: Object.freeze([0.4, 2]),
  [Behavior.CRUISE]: Object.freeze([0, 1.5]),
  [Behavior.CRAWL]: Object.freeze([2, 7]),
  [Behavior.HOVER]: Object.freeze([1, 4]),
  [Behavior.DEN]: Object.freeze([4, 10]),
});

const between = ([low, high], random) => low + random() * (high - low);

const placeInSchool = (index) => {
  const ring = Math.ceil(Math.sqrt(index));
  const angle = index * 2.4;
  return { x: Math.cos(angle) * ring * ROW_GAP, y: Math.sin(angle) * ring * ROW_GAP * 0.62 };
};

const createAnimal = (group, index, map, random) => {
  const isFollower = group.behavior === Behavior.SCHOOL && index > 0;
  const spot = findOpenNear(map, group.home, isFollower ? 2 : group.range, random) ?? centerOf(group.home);
  return {
    speciesId: group.speciesId,
    behavior: group.behavior,
    slot: isFollower ? placeInSchool(index) : null,
    pace: 0.85 + random() * 0.3,
    phase: random() * Math.PI * 2,
    x: spot.x,
    y: spot.y,
    velocity: { x: 0, y: 0 },
    goal: spot,
    mood: Mood.PAUSE,
    rest: between(PAUSES[group.behavior], random),
    calm: 0,
    isLeft: random() < 0.5,
  };
};

export const createGroup = (group, map, random) => ({
  group,
  animals: Array.from({ length: group.count }, (_, index) => createAnimal(group, index, map, random)),
});

const isScared = (animal, habit, diver) =>
  diver !== null && diver.isMoving && Math.hypot(diver.x - animal.x, (diver.y - animal.y) * 1.2) < habit.shyness;

const startFleeing = (animal, diver, habit) => {
  const away = toward(diver, animal);
  const reach = habit.shyness * 2;
  animal.goal = { x: animal.x + away.x * reach, y: animal.y + away.y * reach };
  animal.mood = animal.behavior === Behavior.DEN ? Mood.HIDE : Mood.FLEE;
  animal.calm = CALM_AFTER;
};

const chooseGoal = (animal, { group }, map, random) => {
  animal.goal = findOpenNear(map, group.home, group.range, random) ?? animal.goal;
  animal.mood = Mood.ROAM;
};

const followLeader = (animal, leader) => {
  const lead = leader.velocity.x < 0 ? -1 : 1;
  animal.goal = { x: leader.x - lead * Math.abs(animal.slot.x) * 0.6 + animal.slot.x * 0.6, y: leader.y + animal.slot.y };
  animal.mood = Mood.ROAM;
};

const decide = (animal, school, map, random, seconds) => {
  const leader = school.animals[0];
  if (animal.slot !== null) return followLeader(animal, leader);
  if (animal.mood === Mood.PAUSE) {
    animal.rest -= seconds;
    if (animal.rest <= 0) chooseGoal(animal, school, map, random);
    return undefined;
  }
  if (toward(animal, animal.goal).length > ARRIVED) return undefined;
  animal.mood = Mood.PAUSE;
  animal.rest = between(PAUSES[animal.behavior], random);
  return undefined;
};

const speedOf = (animal, habit, energy) => {
  if (animal.mood === Mood.PAUSE) return 0;
  if (animal.mood === Mood.HIDE) return 0;
  const hurry = animal.mood === Mood.FLEE ? habit.flight : energy;
  return habit.speed * animal.pace * hurry;
};

const swim = (animal, habit, map, energy, seconds) => {
  const way = toward(animal, animal.goal);
  const near = animal.slot === null ? 1 : Math.min(1.5, way.length / 14);
  const speed = speedOf(animal, habit, energy) * near;
  const wanted = { x: way.x * speed, y: way.y * speed * 0.8 };
  const turning = animal.mood === Mood.FLEE ? DARTING_SECONDS : TURN_SECONDS;
  animal.velocity = blend(animal.velocity, wanted, Math.min(1, seconds / turning));
  const next = slideTo(map, animal, { x: animal.x + animal.velocity.x * seconds, y: animal.y + animal.velocity.y * seconds });
  const isStuck = next.x === animal.x && next.y === animal.y && speed > 0;
  if (isStuck) animal.goal = { x: animal.x, y: animal.y };
  animal.x = next.x;
  animal.y = next.y;
  if (Math.abs(animal.velocity.x) > 1.5) animal.isLeft = animal.velocity.x < 0;
};

export const moveGroup = (school, { map, diver, energy, seconds, random }) => {
  const habit = HABITS[school.group.behavior];
  school.animals.forEach((animal) => {
    if (isScared(animal, habit, diver)) startFleeing(animal, diver, habit);
    else if (animal.calm > 0) animal.calm -= seconds;
    else {
      if (animal.mood === Mood.FLEE || animal.mood === Mood.HIDE) animal.mood = Mood.ROAM;
      decide(animal, school, map, random, seconds);
    }
    swim(animal, habit, map, energy * (energy < 1 ? habit.rest : 1), seconds);
  });
};
