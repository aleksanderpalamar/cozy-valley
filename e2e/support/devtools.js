export const connectDevtools = async (address) => {
  const socket = new WebSocket(address);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', () => reject(new Error('Sem conexão com o Chrome.')), { once: true });
  });
  const pending = new Map();
  const listeners = new Set();
  let lastId = 0;

  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data);
    if (message.id === undefined) {
      listeners.forEach((listener) => listener(message));
      return;
    }
    const { resolve, reject, method } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(`${method}: ${message.error.message}`));
    else resolve(message.result);
  });

  return {
    listen: (listener) => listeners.add(listener),
    close: () => socket.close(),
    send: (method, params = {}, sessionId) =>
      new Promise((resolve, reject) => {
        lastId += 1;
        pending.set(lastId, { resolve, reject, method });
        socket.send(JSON.stringify({ id: lastId, method, params, sessionId }));
      }),
  };
};
