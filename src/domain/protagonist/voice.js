const STRANGER = 'essa pessoa';

export const createVoice = ({ name }) => ({ name: name ?? STRANGER });

export const narratorVoice = (protagonist) => createVoice(protagonist);
