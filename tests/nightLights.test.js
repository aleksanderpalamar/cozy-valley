import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LightSource, findIndoorLights, findOutdoorLights } from '../src/domain/nightLights.js';
import { Prop } from '../src/domain/props.js';
import { regionMapOf } from '../src/domain/regionMaps.js';
import { RegionId } from '../src/domain/regions.js';

test('na vila, postes e janelas têm luz própria para a noite', () => {
  const lights = findOutdoorLights(regionMapOf(RegionId.VILLAGE));
  const count = (wanted) => lights.filter(({ source }) => source === wanted).length;
  assert.ok(count(LightSource.LAMPS) > 0);
  assert.ok(count(LightSource.WINDOWS) > 0);
});

test('a luz fica na lâmpada e nas janelas, acima do pé do objeto', () => {
  const [light] = findOutdoorLights({ props: [{ type: Prop.LAMP, column: 2, row: 5 }] });
  assert.deepEqual([light.x, light.y], [40, 62]);
});

test('dentro de casa só o fogo e as luminárias brilham', () => {
  const props = [Prop.FIREPLACE, Prop.FLOOR_LAMP, Prop.TABLE].map((type, column) => ({
    type,
    column,
    row: 3,
  }));
  assert.equal(findIndoorLights({ props }).length, 2);
  assert.deepEqual(findOutdoorLights({ props }), []);
});
