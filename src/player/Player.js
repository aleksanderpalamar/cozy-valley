import Phaser from 'phaser';
import { EffectFrame, PLAYER_FRAME, TextureKey } from '../assets.js';
import { FEET_CENTER_OFFSET_Y, toLocation, toPixels } from '../domain/location.js';
import { resolveMotion } from '../domain/movement.js';
import { resolveTarget } from '../domain/targeting.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { Depth } from '../scenes/depth.js';
import { animationKey, registerPlayerAnimations } from './playerAnimations.js';

const FEET = Object.freeze({ width: 10, height: 6, offsetX: 9 });
const FEET_OFFSET_Y = (PLAYER_FRAME.frameHeight - FEET.height) / 2 + FEET_CENTER_OFFSET_Y;
const SHADOW_ALPHA = 0.8;
const REVEALING_ALPHA = 0.45;

const createSprite = (scene, arrival) => {
  const { x, y } = toPixels(arrival);
  const sprite = scene.physics.add.sprite(x, y, TextureKey.PLAYER);

  sprite.body.setSize(FEET.width, FEET.height, false);
  sprite.body.setOffset(FEET.offsetX, FEET_OFFSET_Y);
  sprite.setCollideWorldBounds(true);
  return sprite;
};

export class Player {
  constructor(scene, arrival, input) {
    registerPlayerAnimations(scene.anims);
    this.input = input;
    this.facing = arrival.facing;
    this.shadow = scene.add
      .image(0, 0, TextureKey.PROPS, EffectFrame.SHADOW)
      .setAlpha(SHADOW_ALPHA)
      .setDepth(Depth.GROUND_DECORATION);
    this.sprite = createSprite(scene, arrival);
    this.followSprite(scene.events);
  }

  update() {
    const { velocity, facing, activity } = resolveMotion(this.input.readIntent(), this.facing);

    this.facing = facing;
    this.sprite.setVelocity(velocity.x, velocity.y);
    this.sprite.play(animationKey(activity, facing), true);
  }

  face(direction) {
    this.facing = direction;
  }

  revealBehind(isRevealing) {
    this.sprite.setAlpha(isRevealing ? REVEALING_ALPHA : 1);
  }

  get position() {
    return this.sprite.body.center;
  }

  get location() {
    return toLocation(this.sprite, this.facing);
  }

  get tile() {
    const { x, y } = this.position;
    return { column: Math.floor(x / TILE_SIZE), row: Math.floor(y / TILE_SIZE) };
  }

  get tiles() {
    const { left, right, top, bottom } = this.sprite.body;
    const columns = new Set([left, right - 1].map((x) => Math.floor(x / TILE_SIZE)));
    const rows = new Set([top, bottom - 1].map((y) => Math.floor(y / TILE_SIZE)));
    return [...rows].flatMap((row) => [...columns].map((column) => ({ column, row })));
  }

  get target() {
    return resolveTarget(this.position, this.facing);
  }

  followSprite(events) {
    const { POST_UPDATE, SHUTDOWN } = Phaser.Scenes.Events;

    events.on(POST_UPDATE, this.syncDepth, this);
    events.once(SHUTDOWN, () => events.off(POST_UPDATE, this.syncDepth, this));
  }

  syncDepth() {
    const { x, y, height } = this.sprite;
    const feet = y + height / 2;

    this.sprite.setDepth(feet);
    this.shadow.setPosition(x, feet - 1);
  }
}
