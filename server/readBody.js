const MAX_BYTES = 4_096;
const JSON_TYPE = /^application\/json\b/;

export const readBody = async (request) => {
  if (!JSON_TYPE.test(request.headers['content-type'] ?? '')) return null;
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BYTES) return null;
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    return null;
  }
};
