export const InstallOption = Object.freeze({
  NONE: 'none',
  PROMPT: 'prompt',
  GUIDE: 'guide',
});

const resolveOption = ({ isStandalone, isInstalled, offer, guide }) => {
  if (isStandalone || isInstalled) return InstallOption.NONE;
  if (offer !== null) return InstallOption.PROMPT;
  return guide === null ? InstallOption.NONE : InstallOption.GUIDE;
};

export const createInstallState = ({ isStandalone, guide }) => {
  let current = { isStandalone, guide, isInstalled: false, offer: null };
  const listeners = new Set();

  const change = (changes) => {
    const previous = resolveOption(current);
    current = { ...current, ...changes };
    const option = resolveOption(current);
    if (option !== previous) listeners.forEach((listener) => listener(option));
  };

  return {
    guide,
    get option() {
      return resolveOption(current);
    },
    noteOffer: (offer) => change({ offer, isInstalled: false }),
    noteInstalled: () => change({ offer: null, isInstalled: true }),
    noteDisplay: (nextIsStandalone) => change({ isStandalone: nextIsStandalone }),
    async acceptOffer() {
      const { offer } = current;
      if (offer === null) return false;
      change({ offer: null });
      try {
        await offer.prompt();
        return true;
      } catch (error) {
        console.warn(error);
        return false;
      }
    },
    onChange(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
};
