import { SaveProblem } from './saveCodec.js';
import { captureSaveData } from './saveData.js';

const FIRST_REVISION = 1;

const parseJson = (text) => {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false, problem: SaveProblem.CORRUPTED };
  }
};

const twoDigits = (value) => String(value).padStart(2, '0');

const formatStamp = (date) => {
  const day = [date.getFullYear(), twoDigits(date.getMonth() + 1), twoDigits(date.getDate())];
  const time = [date.getHours(), date.getMinutes(), date.getSeconds()].map(twoDigits);
  return `${day.join('-')}-${time.join('')}`;
};

export const createBackup = ({ codec, files }) => {
  const download = (prefix, content) =>
    files.download(`${prefix}-${formatStamp(new Date())}.json`, JSON.stringify(content, null, 2));

  return {
    exportSave({ data, savedAt }, slotId) {
      download(`cozy-valley-${slotId}`, codec.seal({ data, revision: FIRST_REVISION, savedAt }));
    },
    exportCurrent(state) {
      const data = captureSaveData(state);
      download('cozy-valley', codec.seal({ data, revision: FIRST_REVISION, savedAt: Date.now() }));
    },
    downloadRaw: (raw) => download('cozy-valley-save-original', raw),
    async pick() {
      const text = await files.pick();
      if (text === null) return null;
      const parsed = parseJson(text);
      if (!parsed.ok) return parsed;
      const opened = codec.open(parsed.value);
      return opened.problem === SaveProblem.ABSENT
        ? { ok: false, problem: SaveProblem.CORRUPTED }
        : opened;
    },
  };
};
