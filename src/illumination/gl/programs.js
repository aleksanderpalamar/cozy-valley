import { VERTEX } from './shaders.js';

const ATTRIBUTES = Object.freeze(['aPosition', 'aUv', 'aData']);

const compile = (gl, type, source) => {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  const reason = gl.getShaderInfoLog(shader);
  gl.deleteShader(shader);
  throw new Error(`Shader de iluminação recusado: ${reason}`);
};

const readUniforms = (gl, program) => {
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  return new Map(
    Array.from({ length: count }, (_, index) => gl.getActiveUniform(program, index)).map(({ name, type }) => [
      name,
      { type, location: gl.getUniformLocation(program, name) },
    ]),
  );
};

const assign = (gl, { type, location }, value) => {
  switch (type) {
    case gl.FLOAT:
      return gl.uniform1f(location, value);
    case gl.FLOAT_VEC2:
      return gl.uniform2f(location, ...value);
    case gl.FLOAT_VEC3:
      return gl.uniform3f(location, ...value);
    case gl.FLOAT_VEC4:
      return gl.uniform4f(location, ...value);
    default:
      return gl.uniform1i(location, value);
  }
};

const compilePair = (gl, fragment) => {
  const vertexShader = compile(gl, gl.VERTEX_SHADER, VERTEX);
  try {
    return [vertexShader, compile(gl, gl.FRAGMENT_SHADER, fragment)];
  } catch (error) {
    gl.deleteShader(vertexShader);
    throw error;
  }
};

export const createProgram = (gl, fragment) => {
  const shaders = compilePair(gl, fragment);
  const program = gl.createProgram();
  shaders.forEach((shader) => gl.attachShader(program, shader));
  ATTRIBUTES.forEach((name, index) => gl.bindAttribLocation(program, index, name));
  gl.linkProgram(program);
  shaders.forEach((shader) => gl.deleteShader(shader));
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const reason = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(`Programa de iluminação recusado: ${reason}`);
  }
  const uniforms = readUniforms(gl, program);
  return {
    use(values) {
      gl.useProgram(program);
      Object.entries(values).forEach(([name, value]) => {
        const uniform = uniforms.get(name);
        if (uniform !== undefined) assign(gl, uniform, value);
      });
    },
    destroy: () => gl.deleteProgram(program),
  };
};
