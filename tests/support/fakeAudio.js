const AUTOMATIONS = Object.freeze([
  'setValueAtTime',
  'linearRampToValueAtTime',
  'setTargetAtTime',
  'exponentialRampToValueAtTime',
]);

const createParam = (value = 0) => {
  const param = { value };
  AUTOMATIONS.forEach((method) => (param[method] = (next) => ((param.value = next), param)));
  param.cancelScheduledValues = () => param;
  return param;
};

const NODES = Object.freeze([
  'Gain',
  'Oscillator',
  'BiquadFilter',
  'Delay',
  'BufferSource',
  'DynamicsCompressor',
  'StereoPanner',
]);

const STATES = Object.freeze({ suspend: 'suspended', resume: 'running' });

export const createFakeContext = () => {
  const context = {
    currentTime: 0,
    sampleRate: 8000,
    state: 'running',
    destination: {},
    started: 0,
    calls: [],
    sources: [],
  };
  const createNode = () => {
    const node = { connect: (target) => target, disconnect() {}, setPeriodicWave() {} };
    ['frequency', 'pan', 'detune', 'delayTime', 'Q', 'threshold', 'knee', 'ratio', 'attack', 'release'].forEach(
      (name) => (node[name] = createParam()),
    );
    node.gain = createParam(1);
    node.start = (when = 0) => {
      context.started += 1;
      context.sources.push({ node, when });
    };
    node.stop = (when = 0) => (node.endsAt = when);
    return node;
  };
  NODES.forEach((name) => (context[`create${name}`] = createNode));
  context.createPeriodicWave = () => ({});
  context.createBuffer = (_channels, length) => ({ getChannelData: () => new Float32Array(length) });
  Object.entries(STATES).forEach(([name, state]) => {
    context[name] = async () => {
      context.calls.push(name);
      context.state = state;
    };
  });
  context.advanceTo = (seconds) => {
    context.currentTime = seconds;
    const ended = context.sources.filter(({ node }) => node.endsAt <= seconds);
    context.sources = context.sources.filter(({ node }) => !(node.endsAt <= seconds));
    ended.forEach(({ node }) => node.onended?.());
  };
  return context;
};

export const createFakeStorage = () => {
  const values = new Map();
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
};
