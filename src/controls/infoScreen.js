const BACK_OPTIONS = Object.freeze([Object.freeze({ choice: 'close', label: 'Voltar' })]);

export const createInfoScreen = (dialog, { title, text }) => {
  let isOpen = false;

  return {
    async open() {
      if (isOpen) return;
      isOpen = true;
      await dialog.ask({ title, text, options: BACK_OPTIONS });
      isOpen = false;
    },
  };
};
