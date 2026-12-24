import { TextureKey } from '../assets.js';
import { Direction } from '../domain/direction.js';
import { resolveMotion } from '../domain/movement.js';
import { TILE_SIZE } from '../domain/tiles.js';
import { animationKey, registerPlayerAnimations } from './playerAnimations.js';

const FEET = Object.freeze({ width: 10, height: 6, offsetX: 3, offsetY: 14 });

const createSprite = (scene, spawn) => {
  const x = (spawn.column + 0.5) * TILE_SIZE;
  const y = (spawn.row + 0.5) * TILE_SIZE;
  const sprite = scene.physics.add.sprite(x, y, TextureKey.PLAYER);

  sprite.body.setSize(FEET.width, FEET.height, false);
  sprite.body.setOffset(FEET.offsetX, FEET.offsetY);
  sprite.setCollideWorldBounds(true);
  return sprite;
};

export class Player {
  constructor(scene, spawn, input) {
    registerPlayerAnimations(scene.anims);
    this.input = input;
    this.facing = Direction.DOWN;
    this.sprite = createSprite(scene, spawn);
  }

  update() {
    const { velocity, facing, activity } = resolveMotion(this.input.readIntent(), this.facing);

    this.facing = facing;
    this.sprite.setVelocity(velocity.x, velocity.y);
    this.sprite.play(animationKey(activity, facing), true);
  }
}
