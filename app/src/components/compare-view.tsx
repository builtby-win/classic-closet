import { useMemo } from 'react';
import type { Look } from '../lib/fashion';
import { OutfitStage } from './outfit-canvas';

interface CompareViewProps {
  /** The pinned outfit: stays put while you try things on. */
  a: Look;
  /** The live look being tried on. */
  b: Look;
  /** Optional label for the pinned outfit (e.g. saved outfit name). */
  aName?: string;
  /** Pose steering so each outfit's weapon gets its own stance. */
  normalize: (look: Look) => Look;
  /** Keep the pinned outfit on the left and leave compare mode. */
  onKeepPinned: () => void;
  /** Keep the current outfit on the right and leave compare mode. */
  onKeepCurrent: () => void;
}

function diffSlots(a: Look, b: Look): string[] {
  const diffs: string[] = [];
  if (a.sex !== b.sex) diffs.push('Gender');
  if (a.skin !== b.skin) diffs.push('Skin');
  if (a.hair !== b.hair) diffs.push('Hair');
  if (a.face !== b.face) diffs.push('Face');
  const slots = new Set([...Object.keys(a.items), ...Object.keys(b.items)]);
  for (const slot of slots) {
    if (a.items[slot] !== b.items[slot]) diffs.push(slot);
  }
  if ((a.wield ?? null) !== (b.wield ?? null)) diffs.push('Wield');
  const aDyes = JSON.stringify(a.dyes ?? {});
  const bDyes = JSON.stringify(b.dyes ?? {});
  if (aDyes !== bDyes) diffs.push('Dyes');
  return diffs;
}

/** Two characters in the stage's own footprint: pinned on the left, live on the right. */
export default function CompareView({ a, b, aName, normalize, onKeepPinned, onKeepCurrent }: CompareViewProps) {
  // Both sides share B's pose so differences come from the outfit, not the stance.
  const aPosed = useMemo(() => normalize({ ...a, anim: b.anim, frame: b.frame }), [a, b.anim, b.frame, normalize]);
  const diffs = useMemo(() => diffSlots(a, b), [a, b]);
  const diffText = diffs.length === 0
    ? 'Identical — try items in the closet'
    : diffs.length <= 3
      ? `${diffs.length} ${diffs.length === 1 ? 'change' : 'changes'}: ${diffs.join(', ')}`
      : `${diffs.length} changes: ${diffs.slice(0, 3).join(', ')} +${diffs.length - 3}`;

  return (
    <section id="compare" aria-label="Compare outfits">
      <div className="cmp-diff" role="status">{diffText}</div>
      <figure className="cmp-char">
        <OutfitStage look={aPosed} label="Pinned outfit" />
        <figcaption className="cmp-label">{aName || 'Pinned'}</figcaption>
        {diffs.length > 0 && (
          <button type="button" className="cmp-pick" onClick={onKeepPinned} title="Restore the pinned outfit">
            Keep pinned
          </button>
        )}
      </figure>
      <figure className="cmp-char">
        <OutfitStage look={b} label="Current outfit" />
        <figcaption className="cmp-label">Current</figcaption>
        {diffs.length > 0 && (
          <button type="button" className="cmp-pick primary" onClick={onKeepCurrent} title="Keep the current outfit">
            Keep current
          </button>
        )}
      </figure>
    </section>
  );
}
