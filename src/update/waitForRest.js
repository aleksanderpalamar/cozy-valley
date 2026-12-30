const CHECK_MS = 600;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const createRestWatch = ({ dialog, isPlaying, pause = wait }) => async () => {
  do await pause(CHECK_MS);
  while (dialog.isOpen);
  return !isPlaying();
};
