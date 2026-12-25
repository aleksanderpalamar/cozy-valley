import { Headwear } from './lookCatalog.js';

const NAME_MARK = '{nome}';
const MARKS = /\{nome\}|\{folhinha\?([^|{}]*)\|([^|{}]*)\}/g;

export const personalize = (text, { name, look }) =>
  text.replace(MARKS, (mark, withLeaf, withoutLeaf) => {
    if (mark === NAME_MARK) return name;
    return look.headwear === Headwear.LEAF ? withLeaf : withoutLeaf;
  });
