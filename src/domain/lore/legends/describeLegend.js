export const clue = ({ label, text, place = null, when = {}, legendIds = [], isPage = false, caption = null, manifestation = null, lift = 0 }) =>
  Object.freeze({
    label,
    text,
    place: place && Object.freeze(place),
    when: Object.freeze(when),
    legendIds: Object.freeze(legendIds),
    isPage,
    caption,
    manifestation,
    lift,
  });

export const spot = (regionId, column, row) => ({ regionId, column, row });

export const answer = (label, reply, trace) => Object.freeze({ label, reply, trace });

export const encounter = ({ place, when, answers, ...details }) =>
  Object.freeze({
    ...details,
    place: Object.freeze(place),
    when: Object.freeze(when),
    answers: Object.freeze(answers),
  });
