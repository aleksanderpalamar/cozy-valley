import Phaser from 'phaser';
import { ASSETS_PATH, CROP_FRAME, ITEM_FRAME, PLAYER_FRAME, TextureKey, VILLAGER_FRAME } from '../assets.js';
import { SceneKey } from './sceneKeys.js';

export class BootScene extends Phaser.Scene {
  constructor({ status, resumeGame }) {
    super(SceneKey.BOOT);
    this.status = status;
    this.resumeGame = resumeGame;
  }

  preload() {
    this.load.setPath(ASSETS_PATH);
    this.load.image(TextureKey.TERRAIN, 'terrain.png');
    this.load.image(TextureKey.INTERIORS, 'interiors.png');
    this.load.atlas(TextureKey.PROPS, 'props.png', 'props.json');
    this.load.spritesheet(TextureKey.PLAYER, 'player.png', PLAYER_FRAME);
    this.load.spritesheet(TextureKey.CROPS, 'crops.png', CROP_FRAME);
    this.load.spritesheet(TextureKey.ITEMS, 'items.png', ITEM_FRAME);
    this.load.spritesheet(TextureKey.VILLAGERS, 'villagers.png', VILLAGER_FRAME);
  }

  create() {
    const missing = Object.values(TextureKey).filter((key) => !this.textures.exists(key));
    if (missing.length > 0) {
      this.status.show(`Falha ao carregar: ${missing.join(', ')}. Recarregue a página.`);
      return;
    }
    this.startGame();
  }

  async startGame() {
    try {
      const trip = await this.resumeGame();
      this.scene.start(trip.regionId, trip);
    } catch (error) {
      console.error(error);
      this.status.show('Falha ao abrir a partida. Recarregue a página.');
    }
  }
}
