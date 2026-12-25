import Phaser from 'phaser';
import {
  ANIMAL_FRAME,
  ASSETS_PATH,
  CROP_FRAME,
  ITEM_FRAME,
  PLAYER_FRAME,
  REST_FRAME,
  SEASON_ATTIRE,
  TextureKey,
  VILLAGER_FRAME,
} from '../assets.js';
import { SceneKey } from './sceneKeys.js';

export class BootScene extends Phaser.Scene {
  constructor({ status }) {
    super(SceneKey.BOOT);
    this.status = status;
  }

  preload() {
    this.load.setPath(ASSETS_PATH);
    this.load.image(TextureKey.TERRAIN, 'terrain.png');
    this.load.image(TextureKey.FOG, 'fog.png');
    this.load.image(TextureKey.CLOUDS, 'clouds.png');
    this.load.atlas(TextureKey.WEATHER, 'weather.png', 'weather.json');
    this.load.image(TextureKey.INTERIORS, 'interiors.png');
    this.load.atlas(TextureKey.PROPS, 'props.png', 'props.json');
    this.load.spritesheet(TextureKey.PLAYER, 'player.png', PLAYER_FRAME);
    this.load.spritesheet(TextureKey.CARE, 'care.png', PLAYER_FRAME);
    this.load.spritesheet(TextureKey.CROPS, 'crops.png', CROP_FRAME);
    this.load.spritesheet(TextureKey.ITEMS, 'items.png', ITEM_FRAME);
    this.load.spritesheet(TextureKey.VILLAGERS, 'villagers.png', VILLAGER_FRAME);
    this.load.spritesheet(TextureKey.ANIMALS, 'animals.png', ANIMAL_FRAME);
    this.load.spritesheet(TextureKey.REST, 'rest.png', REST_FRAME);
    this.loadSeasons();
  }

  loadSeasons() {
    Object.values(SEASON_ATTIRE).forEach(({ terrain, props }) => {
      if (terrain !== TextureKey.TERRAIN) this.load.image(terrain, `${terrain}.png`);
      this.load.atlas(props, `${props}.png`, 'props.json');
    });
  }

  create() {
    const missing = Object.values(TextureKey).filter((key) => !this.textures.exists(key));
    if (missing.length > 0) {
      this.status.show(`Falha ao carregar: ${missing.join(', ')}. Recarregue a página.`);
      return;
    }
    this.scene.start(SceneKey.TITLE);
  }
}
