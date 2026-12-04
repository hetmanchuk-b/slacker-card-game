import assert from 'node:assert/strict';
import { test } from 'node:test';
import { publicCardLayout } from './table-public-layout.ts';

test('public pile cosmetics are reproducible, subtly varied and keep the empty/single drop anchor', () => {
  const poses = Array.from({ length: 8 }, (_, i) => publicCardLayout(i, 8, 2));
  assert.deepEqual(
    poses,
    Array.from({ length: 8 }, (_, i) => publicCardLayout(i, 8, 2)),
  );
  assert.ok(new Set(poses.map((p) => p.y)).size > 3);
  assert.ok(poses.some((p) => p.rotation < 0));
  assert.ok(poses.some((p) => p.rotation > 0));
  assert.deepEqual(publicCardLayout(0, 1, 2), {
    x: 0,
    y: 0.6,
    z: 0.08,
    rotation: 0,
    scale: 2,
  });
});

test('every rotated public corner stays inside the pile zone with ordered edges and depth', () => {
  for (const requestedScale of [1, 2, 4, 5.6, 8]) {
    for (let count = 1; count <= 36; count++) {
      let previousLeft = -Infinity;
      let previousZ = -Infinity;
      for (let index = 0; index < count; index++) {
        const p = publicCardLayout(index, count, requestedScale);
        assert.ok(p.scale <= 5.6);
        assert.ok(Math.abs(p.rotation) <= 0.035);
        assert.ok(Math.abs(p.y - 0.6) <= p.scale * 0.012 + 1e-9);
        const radius =
          p.scale * (0.5 * Math.cos(p.rotation) + 0.7 * Math.abs(Math.sin(p.rotation)));
        assert.ok(p.x - radius >= -3.3);
        assert.ok(p.x + radius <= 3.3);
        const verticalRadius =
          p.scale * (0.5 * Math.abs(Math.sin(p.rotation)) + 0.7 * Math.cos(p.rotation));
        assert.ok(p.y - verticalRadius >= -3.5);
        assert.ok(p.y + verticalRadius <= 4.7);
        assert.ok(p.x - radius > previousLeft);
        assert.ok(p.z > previousZ);
        previousLeft = p.x - radius;
        previousZ = p.z;
      }
    }
  }
});
