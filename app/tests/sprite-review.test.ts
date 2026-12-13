import assert from 'node:assert/strict';
import test from 'node:test';
import { loadApprovals, signature, unreviewedItems } from '../scripts/lib/sprite-review';

test('every baked catalog sprite is approved in data/sprite-review.json', () => {
  const pending = unreviewedItems();
  assert.deepEqual(
    pending.map((p) => `${p.id} ${p.item.name}`),
    [],
    'new or re-baked sprites need human review: pnpm check-sprites, then --approve <id…>',
  );
});

test('review signatures decode packed atlas sprites (incl. grayscale-source art)', () => {
  const ids = Object.keys(loadApprovals()).filter((_, i) => i % 40 === 0);
  assert.ok(ids.length > 20);
  const missing = ids.filter((id) => signature(id) === null);
  assert.deepEqual(missing, [], 'idleFrame must return 8-bit RGBA PNGs for decodePng');
});
