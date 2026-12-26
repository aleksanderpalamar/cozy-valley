import Phaser from 'phaser';
import { EVERYDAY_ATTIRE, SEASON_ATTIRE } from '../assets.js';
import { isOpenAir } from '../domain/climate/shelter.js';
import { seasonOf } from '../domain/time/calendar.js';

const resolveAttire = (regionId, state) =>
  isOpenAir(regionId) ? SEASON_ATTIRE[seasonOf(state)] : EVERYDAY_ATTIRE;

const changeLayer = (scene, layer, from, to) => {
  const [tileset] = layer.tileset;
  if (tileset?.image?.key === from.terrain) tileset.setImage(scene.textures.get(to.terrain));
};

const SPRITE_SHEETS = Object.freeze(['props', 'weeds']);

const changeSprite = (sprite, from, to) => {
  const sheet = SPRITE_SHEETS.find((name) => sprite.texture?.key === from[name]);
  if (sheet !== undefined) sprite.setTexture(to[sheet], sprite.frame.name);
};

export const createAttire = (scene, { regionId, store }) => {
  let worn = resolveAttire(regionId, store.state);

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
    update() {
      const next = resolveAttire(regionId, store.state);
      if (next !== worn) change(next);
    },
  };
};
