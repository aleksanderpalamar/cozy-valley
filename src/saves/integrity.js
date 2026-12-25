import { canonicalize } from './canonicalJson.js';
import { legacyChecksumOf } from './legacyChecksum.js';
import { sha256 } from './sha256.js';

const FIRST_SHA256_VERSION = 9;

const listContents = ({ version, revision, savedAt, data }) => [version, revision, savedAt, data];

export const digestOf = (save) =>
  save.version < FIRST_SHA256_VERSION
    ? legacyChecksumOf(listContents(save))
    : `sha256-${sha256(canonicalize(listContents(save)))}`;
