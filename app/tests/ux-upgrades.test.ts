import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_LOOK, randomLookWithLocks, type Look } from '../src/lib/fashion';
import { outfitKey, snapshot } from '../src/lib/outfits';
import { pushHistory, stepRedo, stepUndo, type HistoryState } from '../src/lib/look-history';

test('outfitKey distinguishes worn dyes and wield choice, and ignores unworn dyes', () => {
  const base: Look = { ...DEFAULT_LOOK, items: { Hat: 1002140, Weapon: 1702000 } };
  const dyed: Look = { ...base, dyes: { '1002140': { tone: 45, chroma: 20, brightness: 10 } } };
  const unwornDye: Look = { ...base, dyes: { '9999999': { tone: 45, chroma: 20, brightness: 10 } } };
  const wielded: Look = { ...base, wield: 'Two-Handed Sword' };

  assert.notEqual(outfitKey(base), outfitKey(dyed));
  assert.equal(outfitKey(base), outfitKey(unwornDye));
  assert.notEqual(outfitKey(base), outfitKey(wielded));

  // snapshot deep-clones dyes so mutating the original does not affect the snapshot
  const snap = snapshot(dyed);
  dyed.dyes!['1002140']!.tone = 120;
  assert.equal(snap.dyes?.['1002140']?.tone, 45);
});

test('look history supports multi-step undo/redo and coalesces rapid dye drags', () => {
  const lookA: Look = { ...DEFAULT_LOOK, items: { Hat: 1002140 } };
  const lookB: Look = { ...lookA, items: { Hat: 1002140, Cape: 1102041 } };
  const lookC: Look = { ...lookB, dyes: { '1002140': { tone: 10, chroma: 0, brightness: 0 } } };
  const lookD: Look = { ...lookB, dyes: { '1002140': { tone: 25, chroma: 0, brightness: 0 } } };

  let h: HistoryState = { past: [], future: [] };
  h = pushHistory(h, lookA, lookB, false);
  h = pushHistory(h, lookB, lookC, false);
  // Rapid dye drag coalesces into the same undo step
  h = pushHistory(h, lookC, lookD, true);
  assert.equal(h.past.length, 2);

  const u1 = stepUndo(h, lookD);
  assert.equal(outfitKey(u1.target!), outfitKey(lookB));
  const u2 = stepUndo(u1.state, u1.target!);
  assert.equal(outfitKey(u2.target!), outfitKey(lookA));
  assert.equal(u2.state.past.length, 0);

  const r1 = stepRedo(u2.state, u2.target!);
  assert.equal(outfitKey(r1.target!), outfitKey(lookB));
  const r2 = stepRedo(r1.state, r1.target!);
  assert.equal(outfitKey(r2.target!), outfitKey(lookD));
});

test('randomLookWithLocks preserves locked slots and clothing exclusions', () => {
  const current: Look = {
    ...DEFAULT_LOOK,
    sex: 'm',
    skin: 2003,
    name: 'Ston',
    hair: 30133,
    hairCol: 3,
    face: 20033,
    items: {
      Hat: 1002140,
      Overall: 1050018,
    },
    dyes: { '1002140': { tone: 30, chroma: 10, brightness: 0 } },
  };
  const locked = new Set(['Hair', 'Face', 'Hat', 'Overall']);
  const next = randomLookWithLocks(current, locked, () => 0.42);

  assert.equal(next.hair, current.hair);
  assert.equal(next.hairCol, current.hairCol);
  assert.equal(next.face, current.face);
  assert.equal(next.skin, current.skin);
  assert.equal(next.name, current.name);
  assert.equal(next.items.Hat, current.items.Hat);
  assert.equal(next.items.Overall, current.items.Overall);
  assert.equal(next.items.Top, undefined);
  assert.equal(next.items.Bottom, undefined);
  assert.deepEqual(next.dyes?.['1002140'], { tone: 30, chroma: 10, brightness: 0 });
});
