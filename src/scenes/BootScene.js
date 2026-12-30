import Phaser from 'phaser';
import {
  ANIMAL_FRAME,
  ASSETS_PATH,
  CROP_FRAME,
  ITEM_FRAME,
  SEASON_ATTIRE,
  TextureKey,
} from '../assets.js';
import { paintSleepers } from '../sleep/sleeperTextures.js';
import { paintHome } from '../home/art/homeTextures.js';
import { paintFestive } from '../festival/art/festiveTextures.js';
import { paintLighthouse } from '../lighthouse/art/lighthouseTextures.js';
import { paintForest } from '../forest/art/forestTextures.js';
import { paintWeeds } from '../flora/weedTextures.js';
import { paintGrandfather } from '../people/grandfatherTexture.js';
import { paintStonework } from '../mining/art/stoneTextures.js';
import { dressHeroine } from '../people/heroineTextures.js';
import { paintVillagers } from '../people/villagerTextures.js';
import { paintSeaTextures } from '../sea/art/seaTextures.js';
import { dressSwimmer } from '../sea/art/swimmerTexture.js';
import { enableMultiply } from './canvasBlending.js';
import { SceneKey } from './sceneKeys.js';

export class BootScene extends Phaser.Scene {
  constructor({ status, store }) {
    super(SceneKey.BOOT);
    this.status = status;
    this.store = store;
  }

  preload() {
    this.load.setPath(ASSETS_PATH);
    this.load.image(TextureKey.TERRAIN, 'terrain.png');
    this.load.image(TextureKey.FOG, 'fog.png');
    this.load.image(TextureKey.CLOUDS, 'clouds.png');
    this.load.atlas(TextureKey.WEATHER, 'weather.png', 'weather.json');
    this.load.image(TextureKey.INTERIORS, 'interiors.png');
    this.load.atlas(TextureKey.PROPS, 'props.png', 'props.json');
    this.load.spritesheet(TextureKey.CROPS, 'crops.png', CROP_FRAME);
    this.load.spritesheet(TextureKey.ITEMS, 'items.png', ITEM_FRAME);
    this.load.spritesheet(TextureKey.ANIMALS, 'animals.png', ANIMAL_FRAME);
    this.loadSeasons();
  }

  loadSeasons() {
    Object.values(SEASON_ATTIRE).forEach(({ terrain, props }) => {
      if (terrain !== TextureKey.TERRAIN) this.load.image(terrain, `${terrain}.png`);
      this.load.atlas(props, `${props}.png`, 'props.json');
    });
  }

  create() {
    enableMultiply(this.game.renderer, Phaser.BlendModes.MULTIPLY);
    dressHeroine(this.textures, this.store);
    paintVillagers(this.textures, TextureKey.VILLAGERS);
    paintSleepers(this.textures, TextureKey.SLEEPERS);
    paintGrandfather(this.textures, TextureKey.GRANDFATHER);
    paintWeeds(this.textures);
    paintForest(this.textures);
    paintStonework(this.textures);
    paintFestive(this.textures);
    paintLighthouse(this.textures);
    paintHome(this.textures);
    paintSeaTextures(this.textures);
    dressSwimmer(this.textures, this.store);
    const missing = Object.values(TextureKey).filter((key) => !this.textures.exists(key));
    if (missing.length > 0) {
      this.status.show(`Falha ao carregar: ${missing.join(', ')}. Recarregue a página.`);
      return;
    }
    this.scene.start(SceneKey.TITLE);
  }
}
