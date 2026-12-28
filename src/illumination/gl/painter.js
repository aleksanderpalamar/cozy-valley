const FLOATS = 8;
const BYTES = 4;
const MAX_VERTICES = 6 * 1024;
const LAYOUT = Object.freeze([
  Object.freeze({ size: 2, offset: 0 }),
  Object.freeze({ size: 2, offset: 2 }),
  Object.freeze({ size: 4, offset: 4 }),
]);
const TEXTURE_UNITS = 4;

export const createPainter = (gl) => {
  const vertices = new Float32Array(MAX_VERTICES * FLOATS);
  const buffer = gl.createBuffer();
  let count = 0;
  let sprite = null;

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices.byteLength, gl.DYNAMIC_DRAW);

  const flush = () => {
    if (count === 0) return;
    if (sprite !== null) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, sprite);
    }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertices.subarray(0, count * FLOATS));
    gl.drawArrays(gl.TRIANGLES, 0, count);
    count = 0;
  };

  const vertex = (x, y, u, v, a, b, c, d) => {
    if (count === MAX_VERTICES) flush();
    const start = count * FLOATS;
    vertices[start] = x;
    vertices[start + 1] = y;
    vertices[start + 2] = u;
    vertices[start + 3] = v;
    vertices[start + 4] = a;
    vertices[start + 5] = b;
    vertices[start + 6] = c;
    vertices[start + 7] = d;
    count += 1;
  };

  return {
    vertex,
    flush,
    start() {
      count = 0;
      sprite = null;
      gl.disable(gl.SCISSOR_TEST);
      gl.disable(gl.STENCIL_TEST);
      gl.enable(gl.BLEND);
      gl.blendEquation(gl.FUNC_ADD);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      LAYOUT.forEach(({ size, offset }, index) => {
        gl.enableVertexAttribArray(index);
        gl.vertexAttribPointer(index, size, gl.FLOAT, false, FLOATS * BYTES, offset * BYTES);
      });
    },
    finish() {
      for (let unit = TEXTURE_UNITS - 1; unit >= 0; unit -= 1) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, null);
      }
      LAYOUT.forEach((_, index) => gl.disableVertexAttribArray(index));
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.enable(gl.SCISSOR_TEST);
    },
    bind(textures) {
      textures.forEach((texture, index) => {
        gl.activeTexture(gl.TEXTURE1 + index);
        gl.bindTexture(gl.TEXTURE_2D, texture);
      });
    },
    dress(texture) {
      if (texture === sprite) return;
      flush();
      sprite = texture;
    },
    rectangle({ left, top, right, bottom }, [u0, v0, u1, v1] = [0, 0, 1, 1], [a, b, c, d] = [0, 0, 0, 0]) {
      vertex(left, top, u0, v0, a, b, c, d);
      vertex(right, top, u1, v0, a, b, c, d);
      vertex(left, bottom, u0, v1, a, b, c, d);
      vertex(right, top, u1, v0, a, b, c, d);
      vertex(right, bottom, u1, v1, a, b, c, d);
      vertex(left, bottom, u0, v1, a, b, c, d);
    },
    destroy: () => gl.deleteBuffer(buffer),
  };
};
