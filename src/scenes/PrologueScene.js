import Phaser from 'phaser';
import { resolveCameraZoom } from '../domain/cameraZoom.js';
import { toPixels } from '../domain/location.js';
import { LEAVING_MS, OPENING_MS } from '../domain/prologue/pacing.js';
import { Phase } from '../domain/prologue/playback.js';
import { SHOTS } from '../domain/prologue/script.js';
import { createActor } from '../prologue/actors.js';
import { startBusiness } from '../prologue/business.js';
import { createScenery } from '../prologue/scenery.js';
import { SceneKey } from './sceneKeys.js';

const CAPTION_SHARE = 0.09;
const LONGEST_FRAME_MS = 100;

export class PrologueScene extends Phaser.Scene {
  constructor({ director, effects, viewport, status }) {
    super(SceneKey.PROLOGUE);
    this.director = director;
    this.effects = effects;
    this.viewport = viewport;
    this.status = status;
  }

  create({ trip, isContinuing = false }) {
    this.trip = trip;
    this.status.hide();
    if (!isContinuing) this.director.begin();
    if (!this.director.isPlaying) return;

    const { shot, line } = this.director.playback;
    const { isReduced } = this.effects;
    this.shot = shot;
    this.shownLine = line;
    this.isFadingOut = false;
    const world = createScenery(this, SHOTS[shot], { isReduced });
    this.actors = SHOTS[shot].cast.map((member) => {
      const actor = createActor(this, member, { isStill: isReduced });
      startBusiness(this, actor, member.business);
      actor.begin();
      return actor;
    });
    this.setUpCamera(SHOTS[shot].camera, world, isReduced);
    this.followPauses();
  }

  setUpCamera({ from, to }, world, isReduced) {
    const camera = this.cameras.main;
    const [start, end] = [from, to].map(toPixels);
    const focus = isReduced ? { ...end } : { ...start };
    const frame = () => {
      camera.setZoom(resolveCameraZoom(this.scale, world, this.viewport.minZoom));
      camera.centerOn(focus.x, focus.y + (camera.height / camera.zoom) * CAPTION_SHARE);
    };

    camera.setBounds(0, 0, world.width, world.height).fadeIn(OPENING_MS);
    frame();
    if (!isReduced) {
      this.tweens.add({
        targets: focus,
        ...end,
        duration: this.director.shotMs,
        ease: 'Sine.easeInOut',
        onUpdate: frame,
      });
    }
    const stopWatching = this.viewport.onChange(frame);
    this.scale.on(Phaser.Scale.Events.RESIZE, frame);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      stopWatching();
      this.scale.off(Phaser.Scale.Events.RESIZE, frame);
    });
  }

  followPauses() {
    const follow = (isPaused) => (isPaused ? this.scene.pause() : this.scene.resume());
    const stopFollowing = this.director.onPause(follow);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, stopFollowing);
    if (this.director.isPaused) this.scene.pause();
  }

  tellLine(line) {
    this.shownLine = line;
    this.actors.forEach((actor) => actor.hearLine(line));
  }

  fadeOut() {
    if (this.isFadingOut) return;
    this.isFadingOut = true;
    this.cameras.main.fadeOut(LEAVING_MS);
  }

  update(_time, frameMs) {
    this.director.tick(Math.min(frameMs, LONGEST_FRAME_MS));
    if (!this.director.isPlaying) {
      this.scene.start(this.trip.regionId, this.trip);
      return;
    }
    const { shot, line, phase } = this.director.playback;
    if (shot !== this.shot) {
      this.scene.restart({ trip: this.trip, isContinuing: true });
      return;
    }
    if (line !== this.shownLine) this.tellLine(line);
    if (phase === Phase.LEAVING) this.fadeOut();
  }
}
