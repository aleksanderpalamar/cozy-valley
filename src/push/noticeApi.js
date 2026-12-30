const JSON_HEADERS = Object.freeze({ 'content-type': 'application/json' });

export const createNoticeApi = ({ baseUrl, fetch }) => {
  const request = async (path, options) => {
    try {
      const response = await fetch(`${baseUrl}api/avisos/${path}`, options);
      return response.ok ? response : null;
    } catch {
      return null;
    }
  };

  const send = async (method, content) =>
    (await request('inscricoes', {
      method,
      headers: JSON_HEADERS,
      body: JSON.stringify(content),
    })) !== null;

  return {
    async readKey() {
      const response = await request('chave', { cache: 'no-store' });
      try {
        const { chave } = (await response?.json()) ?? {};
        return typeof chave === 'string' ? chave : null;
      } catch {
        return null;
      }
    },
    register: (subscription) => {
      const { endpoint, keys } = subscription.toJSON();
      return send('POST', { endpoint, keys });
    },
    unregister: ({ endpoint }) => send('DELETE', { endpoint }),
  };
};
