import Phaser from 'phaser';
import { editionOf } from '../domain/festival/editions.js';
import { openFestival } from '../domain/festival/festivalClock.js';
import { ActivityId } from '../domain/festival/festivalIds.js';
import { FestiveProp } from '../domain/festival/festiveProps.js';
import { TILE_SIZE } from '../domain/terrain.js';
import { ART_PALETTE } from '../library/art/inks.js';
import { paintGrid } from '../people/paintPeople.js';
import { TABLE_BOUQUET_FRAME, drawTableBouquet } from './art/tableBouquet.js';

const TEXTURE_KEY = 'table-bouquet';
const TABLE_TOP = 14;

const findTable = ({ props }) =>
  props.find(({ type }) => type === FestiveProp.ARRANGEMENT_TABLE) ?? null;

const readWork = (state) => {
  const current = openFestival(state);
  return current === null ? null : (editionOf(state, current).works[ActivityId.BOUQUET] ?? null);
};

export const createBouquetDisplay = (scene, { landscape, store }) => {
  let shown = null;
  let sprite = null;

  const clear = () => {
    sprite?.destroy();
    sprite = null;
    if (scene.textures.exists(TEXTURE_KEY)) scene.textures.remove(TEXTURE_KEY);
  };

  const place = (play, { column, row }) => {
    const { width, height } = TABLE_BOUQUET_FRAME;
    const texture = scene.textures.createCanvas(TEXTURE_KEY, width, height);
    if (texture === null) return;
    paintGrid(texture.context, drawTableBouquet(play), ART_PALETTE);
    texture.refresh();
    const bottom = (row + 1) * TILE_SIZE;
    sprite = scene.add
      .image((column + 1) * TILE_SIZE, bottom - TABLE_TOP, TEXTURE_KEY)
      .setOrigin(0.5, 1)
      .setDepth(bottom + 1);
  };

  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, clear);

  return {
    update() {
      const work = readWork(store.state);
      if (work === shown) return;
      shown = work;
      clear();
      const table = findTable(landscape.current);
      if (work !== null && table !== null) place(work, table);
    },
  };
};
