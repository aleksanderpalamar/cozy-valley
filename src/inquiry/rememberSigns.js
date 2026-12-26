const momentOf = ({ inquiry, climate, clock }) => [inquiry, climate, clock.day, Math.floor(clock.minutes)];

export const rememberSigns = (find) => {
  let moment = [];
  let signs = [];

  return (state) => {
    const current = momentOf(state);
    if (current.some((entry, index) => entry !== moment[index])) {
      moment = current;
      signs = find(state);
    }
    return signs;
  };
};
