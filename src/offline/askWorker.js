const PATIENCE_MS = 20_000;

export const askWorker = (worker, message) =>
  new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel();
    const finish = (reply) => {
      clearTimeout(timer);
      port1.close();
      resolve(reply);
    };
    const timer = setTimeout(() => finish(null), PATIENCE_MS);
    port1.onmessage = ({ data }) => finish(data);
    worker.postMessage(message, [port2]);
  });
