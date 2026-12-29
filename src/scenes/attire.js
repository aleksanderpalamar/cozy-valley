import Phaser from 'phaser';
import { EVERYDAY_ATTIRE, SEASON_ATTIRE } from '../assets.js';
import { isOpenAir } from '../domain/climate/shelter.js';
import { seasonOf } from '../domain/time/calendar.js';
import { createCaveAttire } from './cave/caveTerrain.js';

const createWardrobe = (scene, regionId) => {
  if (isOpenAir(regionId)) return (state) => SEASON_ATTIRE[seasonOf(state)];
  const attire = createCaveAttire(scene, regionId) ?? EVERYDAY_ATTIRE;
  return () => attire;
};

const changeLayer = (scene, layer, from, to) => {
  const [tileset] = layer.tileset;
  if (tileset?.image?.key === from.terrain) tileset.setImage(scene.textures.get(to.terrain));
};

const SPRITE_SHEETS = Object.freeze(['props', 'weeds', 'stonework', 'annexes', 'forest']);

const changeSprite = (sprite, from, to) => {
  const sheet = SPRITE_SHEETS.find((name) => sprite.texture?.key === from[name]);
  if (sheet !== undefined) sprite.setTexture(to[sheet], sprite.frame.name);
};

export const createAttire = (scene, { regionId, store }) => {
  const resolveAttire = createWardrobe(scene, regionId);
  let worn = resolveAttire(store.state);

  const change = (next) => {
    scene.children.each((child) =>
      child instanceof Phaser.Tilemaps.TilemapLayer
        ? changeLayer(scene, child, worn, next)
        : changeSprite(child, worn, next),
    );
    worn = next;
  };

  return {
    get terrain() {
      return worn.terrain;
    },
    get props() {
      return worn.props;
    },
    get weeds() {
      return worn.weeds;
    },
    get stonework() {
      return worn.stonework;
    },
    get annexes() {
      return worn.annexes;
    },
    get forest() {
      return worn.forest;
    },
    update() {
      const next = resolveAttire(store.state);
      if (next !== worn) change(next);
    },
  };
};
