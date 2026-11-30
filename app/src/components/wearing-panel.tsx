import { iconFallbackURL, iconURL } from '../lib/fashion';
import type { LeftRailWornItem } from './desktop-left-rail';

export interface WearingPanelProps {
  wornItems: LeftRailWornItem[];
  lockedSlots: ReadonlySet<string>;
  dyedIds?: ReadonlySet<number>;
  onToggleLock: (slot: string) => void;
  onUnlockAll: () => void;
  onRemoveEquip: (id: number, sub: string) => void;
  onClearEquips: () => void;
  onOpenSlot?: (slot: string) => void;
}

const SUMMARY_ORDER: Array<{ kind: LeftRailWornItem['statusKind']; label: string }> = [
  { kind: 'live', label: 'Live NX' },
  { kind: 'classic', label: 'Classic' },
  { kind: 'starter', label: 'Starter' },
  { kind: 'past', label: 'Past' },
  { kind: 'unreleased', label: 'Unreleased' },
];

export default function WearingPanel({
  wornItems,
  lockedSlots,
  dyedIds,
  onToggleLock,
  onUnlockAll,
  onRemoveEquip,
  onClearEquips,
  onOpenSlot,
}: WearingPanelProps) {
  const counts = new Map<LeftRailWornItem['statusKind'], number>();
  for (const w of wornItems) {
    counts.set(w.statusKind, (counts.get(w.statusKind) ?? 0) + 1);
  }
  const hasEquips = wornItems.some((w) => w.removable);

  return (
    <div id="wearing-panel">
      <div className="wp-summary" aria-label="Outfit availability breakdown">
        {SUMMARY_ORDER.filter(({ kind }) => (counts.get(kind) ?? 0) > 0).map(({ kind, label }) => (
          <span key={kind} className={`wp-pill ${kind}`}>
            {counts.get(kind)} {label}
          </span>
        ))}
      </div>
      <p className="wp-hint">
        Lock any slot to keep it when rolling <b>Random</b>.
      </p>
      <div className="wp-list" role="list" aria-label="Currently worn items">
        {wornItems.map((w) => {
          const locked = lockedSlots.has(w.slot);
          const dyed = dyedIds?.has(w.id);
          return (
            <div key={`${w.slot}-${w.id}`} role="listitem" className={'wp-row' + (w.statusKind === 'unreleased' ? ' unreleased' : '') + (locked ? ' locked' : '')}>
              <button
                type="button"
                className="wp-icon"
                onClick={() => onOpenSlot?.(w.slot)}
                title={`Browse ${w.slotLabel}`}
                aria-label={`Browse ${w.slotLabel}`}
              >
                <img
                  src={w.img || iconURL(w.id)}
                  alt=""
                  draggable={false}
                  onError={(e) => {
                    const next = iconFallbackURL(e.currentTarget.src);
                    if (next) e.currentTarget.src = next;
                  }}
                />
                {dyed && <i className="wp-dye-dot" title="Dyed" />}
              </button>
              <div className="wp-info">
                <div className="wp-slot">{w.slotLabel}</div>
                <div className="wp-name">{w.name}</div>
                <span className={`wp-status ${w.statusKind}`}>{w.statusLabel}</span>
              </div>
              <div className="wp-actions">
                <button
                  type="button"
                  className={'wp-lock' + (locked ? ' on' : '')}
                  aria-pressed={locked}
                  aria-label={locked ? `Unlock ${w.slotLabel}` : `Lock ${w.slotLabel} for randomizer`}
                  title={locked ? 'Locked for Random (click to unlock)' : 'Lock for Random'}
                  onClick={() => onToggleLock(w.slot)}
                >
                  {locked ? '🔒' : '🔓'}
                </button>
                {w.removable && w.sub && (
                  <button
                    type="button"
                    className="wp-rm"
                    aria-label={`Remove ${w.name}`}
                    title={`Remove ${w.name}`}
                    onClick={() => onRemoveEquip(w.id, w.sub!)}
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="wp-foot">
        {lockedSlots.size > 0 && (
          <button type="button" className="wp-foot-btn" onClick={onUnlockAll}>
            Unlock all ({lockedSlots.size})
          </button>
        )}
        {hasEquips && (
          <button type="button" className="wp-foot-btn" onClick={onClearEquips}>
            Clear equips
          </button>
        )}
      </div>
    </div>
  );
}
