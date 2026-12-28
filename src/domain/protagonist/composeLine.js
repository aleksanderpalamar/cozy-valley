const NAME_MARK = '{nome}';

export const composeLine = (text, { name }) => text.replaceAll(NAME_MARK, () => name);
