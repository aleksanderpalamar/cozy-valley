import { Gender } from './gender.js';
import { Headwear } from './lookCatalog.js';

const NAME_MARK = '{nome}';
const MARKS =
  /\{nome\}|\{folhinha\?([^|{}]*)\|([^|{}]*)\}|\{([^|{}?]*)\|([^|{}]*)\|([^|{}]*)\}/g;

const addressAs = (gender, [feminine, masculine, neutral]) => {
  switch (gender) {
    case Gender.WOMAN:
      return feminine;
    case Gender.MAN:
      return masculine;
    default:
      return neutral;
  }
};

export const personalize = (text, { name, gender, look }) =>
  text.replace(MARKS, (mark, withLeaf, withoutLeaf, ...forms) => {
    if (mark === NAME_MARK) return name;
    if (withLeaf === undefined) return addressAs(gender, forms);
    return look.headwear === Headwear.LEAF ? withLeaf : withoutLeaf;
  });
