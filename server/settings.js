const DEFAULT_PORT = 8787;
const REPOSITORY = /^[\w.-]+\/[\w.-]+$/;

const demand = (environment, name) => {
  const value = environment[name];
  if (!value) throw new Error(`Falta a variável ${name}.`);
  return value;
};

const readSite = (environment) => {
  const address = demand(environment, 'AVISOS_SITE');
  if (!URL.canParse(address) || new URL(address).protocol !== 'https:') {
    throw new Error('AVISOS_SITE precisa ser um endereço https.');
  }
  return new URL(address).origin;
};

const readRepository = (environment) => {
  const repository = demand(environment, 'AVISOS_REPOSITORIO');
  if (!REPOSITORY.test(repository)) throw new Error('AVISOS_REPOSITORIO precisa ser dono/projeto.');
  return repository;
};

const readPort = ({ AVISOS_PORTA: text }) => {
  const port = text === undefined ? DEFAULT_PORT : Number(text);
  if (!Number.isInteger(port) || port < 1 || port > 65_535) throw new Error('AVISOS_PORTA inválida.');
  return port;
};

export const readSettings = (environment) => ({
  site: readSite(environment),
  repository: readRepository(environment),
  keysFile: demand(environment, 'AVISOS_CHAVES'),
  directory: demand(environment, 'AVISOS_DADOS'),
  versionFile: demand(environment, 'AVISOS_VERSAO'),
  port: readPort(environment),
});
