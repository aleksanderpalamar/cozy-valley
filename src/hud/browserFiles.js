const BACKUP_TYPE = 'application/json';
const MAX_BACKUP_BYTES = 1_000_000;
const UNREADABLE_CONTENT = '';

const readFile = async (file) => {
  if (file.size > MAX_BACKUP_BYTES) return UNREADABLE_CONTENT;
  try {
    return await file.text();
  } catch {
    return UNREADABLE_CONTENT;
  }
};

export const createBrowserFiles = () => ({
  download(name, text) {
    const url = URL.createObjectURL(new Blob([text], { type: BACKUP_TYPE }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url));
  },
  pick: () =>
    new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = `.json,${BACKUP_TYPE}`;
      input.addEventListener('cancel', () => resolve(null));
      input.addEventListener('change', () => {
        const [file] = input.files;
        resolve(file ? readFile(file) : null);
      });
      input.click();
    }),
});
