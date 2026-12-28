import { TILE_SIZE } from '../domain/terrain.js';
import { followClosely } from '../scenes/regionCamera.js';

const CALM_SHARE = Object.freeze({ width: 0.5, height: 0.4 });

export const createEditorCamera = (scene, player) => {
  const focus = { x: 0, y: 0 };
  let isFollowing = false;

  return {
    look(cursor) {
      const { main } = scene.cameras;
      focus.x = (cursor.column + 0.5) * TILE_SIZE;
      focus.y = (cursor.row + 0.5) * TILE_SIZE;
      if (isFollowing) return;
      isFollowing = true;
      main.setDeadzone(
        (main.width * CALM_SHARE.width) / main.zoom,
        (main.height * CALM_SHARE.height) / main.zoom,
      );
      followClosely(main, focus);
    },
    release() {
      if (!isFollowing) return;
      isFollowing = false;
      const { main } = scene.cameras;
      if (main === undefined) return;
      main.setDeadzone();
      followClosely(main, player.sprite);
    },
  };
};
