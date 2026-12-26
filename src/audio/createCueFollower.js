export const createCueFollower = (nameCue, announce) => {
  let previous = null;
  return (next) => {
    const cue = nameCue(next, previous);
    previous = next;
    if (cue !== null) announce(cue);
  };
};
