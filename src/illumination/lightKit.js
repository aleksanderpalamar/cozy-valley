import { createPainter } from './gl/painter.js';
import { createProgram } from './gl/programs.js';
import { CAUSTICS, COPY, FAN, GROUND, MIRROR, RIM, SILHOUETTE, STANDING, VEIL, WATER } from './gl/shaders.js';
import { createDataTexture, createSurface } from './gl/surfaces.js';

const SOURCES = Object.freeze({
  silhouette: SILHOUETTE,
  fan: FAN,
  ground: GROUND,
  standing: STANDING,
  rim: RIM,
  copy: COPY,
  veil: VEIL,
});
const UNDERWATER_SOURCES = Object.freeze({ caustics: CAUSTICS });
const WATER_SOURCES = Object.freeze({ mirror: MIRROR, water: WATER });
const WHITE = 255;

const createWhite = (gl) => {
  const blank = createDataTexture(gl, { width: 1, height: 1 });
  blank.write(new Uint8Array([WHITE]));
  return blank;
};

export const createLightKit = (gl, { bufferScale, occlusion, water, isUnderwater = false }) => {
  const owned = [];
  const own = (resource) => {
    owned.push(resource);
    return resource;
  };
  const destroy = () => owned.splice(0).forEach((resource) => resource.destroy());
  let surfaces = {};
  let size = { width: 0, height: 0 };

  const createSurfaces = (next) => {
    const reduced = { width: Math.ceil(next.width * bufferScale), height: Math.ceil(next.height * bufferScale) };
    const isSmooth = bufferScale < 1;
    size = next;
    surfaces = { shade: createSurface(gl, reduced, isSmooth) };
    surfaces.glow = createSurface(gl, reduced, isSmooth);
    surfaces.light = createSurface(gl, next);
    surfaces.rim = createSurface(gl, next);
    if (water !== null) surfaces.mirror = createSurface(gl, reduced);
  };
  const dropSurfaces = () => {
    Object.values(surfaces).forEach((surface) => surface.destroy());
    surfaces = {};
  };

  const build = () => {
    const painter = own(createPainter(gl));
    const wanted = {
      ...SOURCES,
      ...(water === null ? {} : WATER_SOURCES),
      ...(isUnderwater ? UNDERWATER_SOURCES : {}),
    };
    const programs = {};
    Object.entries(wanted).forEach(([name, source]) => {
      programs[name] = own(createProgram(gl, source));
    });
    const blank = own(createWhite(gl));
    const occlusionTexture = own(createDataTexture(gl, { ...occlusion, isSmooth: true }));
    const waterTexture = water === null ? null : own(createDataTexture(gl, water));
    waterTexture?.write(water.mask);
    return { painter, programs, blank: blank.texture, occlusionTexture, waterTexture };
  };

  const prepare = () => {
    try {
      return build();
    } catch (error) {
      destroy();
      throw error;
    }
  };
  const { painter, programs, blank, occlusionTexture, waterTexture } = prepare();

  return {
    gl,
    painter,
    programs,
    blank,
    get surfaces() {
      return surfaces;
    },
    get textures() {
      return {
        shade: surfaces.shade.texture,
        glow: surfaces.glow.texture,
        occlusion: occlusionTexture.texture,
        water: waterTexture?.texture ?? null,
      };
    },
    writeOcclusion: occlusionTexture.write,
    fit(next) {
      if (next.width === size.width && next.height === size.height) return;
      dropSurfaces();
      createSurfaces(next);
    },
    destroy() {
      dropSurfaces();
      destroy();
    },
  };
};
