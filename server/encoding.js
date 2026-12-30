export const toBase64Url = (bytes) => Buffer.from(bytes).toString('base64url');

export const fromBase64Url = (text) => Buffer.from(text, 'base64url');

export const encodeJson = (value) => toBase64Url(JSON.stringify(value));

export const decodeJson = (text) => {
  try {
    return JSON.parse(fromBase64Url(text).toString('utf8'));
  } catch {
    return null;
  }
};
