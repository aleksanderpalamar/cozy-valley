import Phaser from 'phaser';
import { PLAYER_FRAME, TextureKey } from '../assets.js';
import { SceneKey } from './sceneKeys.js';

export class BootScene extends Phaser.Scene {
  constructor({ status }) {
    super(SceneKey.BOOT);
    this.status = status;
  }

  preload() {
    this.load.setPath(`${import.meta.env.BASE_URL}assets`);
    this.load.image(TextureKey.TERRAIN, 'terrain.png');
    this.load.atlas(TextureKey.PROPS, 'props.png', 'props.json');
    this.load.spritesheet(TextureKey.PLAYER, 'player.png', PLAYER_FRAME);
  }

  create() {
    const missing = Object.values(TextureKey).filter((key) => !this.textures.exists(key));
    if (missing.length > 0) {
      this.status.show(`Falha ao carregar: ${missing.join(', ')}. Recarregue a página.`);
      return;
    }
    this.scene.start(SceneKey.FARM);
  }
}
