import { useId, useState } from 'react';
import { iconFallbackURL, iconURL } from '../lib/fashion';
import { dyeSwatch, rollDye, type Dye } from '../lib/dye';
import { DyeDetail, HISTORY_MAX, sameDye, type WearingDye } from './dye-station';
import type { LeftRailWornItem } from './desktop-left-rail';

export interface WearingPanelProps {
  wornItems: LeftRailWornItem[];
  lockedSlots: ReadonlySet<string>;
  dyedIds?: ReadonlySet<number>;
  /** Inline dyeing: while `open`, each dyable row swaps its lock/remove buttons for Dye and Reset. */
  dye?: WearingDye;
  /** Enters dye mode, optionally with an item selected. */
  onDye?: (id?: number) => void;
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
  dye,
  onDye,
  onToggleLock,
  onUnlockAll,
  onRemoveEquip,
  onClearEquips,
  onOpenSlot,
}: WearingPanelProps) {
  const uid = useId();
  const [history, setHistory] = useState<Record<string, Dye[]>>({});
  const dyeOn = dye?.open === true;
  // Every discrete dye change remembers the value it replaced, so a bad roll is one tap from undone.
  const applyDye = (id: number, next: Dye | null) => {
    const prev = dye?.dyes?.[String(id)];
    if (prev && (!next || !sameDye(prev, next))) {
      setHistory((h) => ({ ...h, [String(id)]: [prev, ...(h[String(id)] ?? []).filter((d) => !sameDye(d, prev))].slice(0, HISTORY_MAX) }));
    }
    dye?.onChange(id, next);
  };
  const counts = new Map<LeftRailWornItem['statusKind'], number>();
  for (const w of wornItems) {
    counts.set(w.statusKind, (counts.get(w.statusKind) ?? 0) + 1);
  }
  const hasEquips = wornItems.some((w) => w.removable);
  const dyedCount = wornItems.filter((w) => dyedIds?.has(w.id)).length;

  return (
    <div id="wearing-panel">
      <div className="wp-summary" aria-label="Outfit availability breakdown">
        {SUMMARY_ORDER.filter(({ kind }) => (counts.get(kind) ?? 0) > 0).map(({ kind, label }) => (
          <span key={kind} className={`wp-pill ${kind}`}>
            {counts.get(kind)} {label}
          </span>
        ))}
      </div>
      {dye && onDye && (dyeOn ? (
        <div className="wp-dye-bar" role="group" aria-label="Dye tools">
          <div className="wp-dye-bar-head">
            <span className="wp-dye-title">
              <DropletIcon />
              Dye studio
              {dyedCount > 0 && <span className="wp-dye-count">{dyedCount}</span>}
            </span>
            <button type="button" className="wp-dye-done" onClick={dye.onClose}>Done</button>
          </div>
          <div className="wp-dye-bar-actions">
            <button type="button" className="wp-dye-action" onClick={dye.onRollAll}><DiceIcon /> Roll all</button>
            <button type="button" className="wp-dye-action" onPointerDown={() => dye.onCompare(true)} onPointerUp={() => dye.onCompare(false)} onPointerLeave={() => dye.onCompare(false)} onPointerCancel={() => dye.onCompare(false)}>Hold: original</button>
          </div>
          <p className="wp-dye-hint">Click <b>Roll</b> for random, or tap an item to fine-tune.</p>
        </div>
      ) : (
        <div className="wp-dye-section">
          <button type="button" className="wp-dye-open" onClick={() => onDye()}>
            <DropletIcon /> Dye items
          </button>
        </div>
      ))}
      {!dyeOn && (
        <p className="wp-hint">
          Lock any slot to keep it when rolling <b>Random</b>.
        </p>
      )}
      <div className="wp-list" role="list" aria-label="Currently worn items">
        {wornItems.map((w) => {
          const locked = lockedSlots.has(w.slot);
          const dyed = dyedIds?.has(w.id);
          const dyable = dye?.ids.has(w.id) === true;
          const dyeRow = dyeOn && dyable;
          const selected = dyeRow && dye.selectedId === w.id;
          const currentDye = dye?.dyes?.[String(w.id)];
          return (
            <div key={`${w.slot}-${w.id}`} role="listitem" className="wp-item">
            <div className={'wp-row' + (w.statusKind === 'unreleased' ? ' unreleased' : '') + (locked ? ' locked' : '') + (selected ? ' dye-selected' : '') + (dyeOn && !dyable ? ' dye-muted' : '')}>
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
                {dyed && <i className="wp-dye-dot" style={currentDye ? { background: dyeSwatch(currentDye) } : undefined} title="Dyed" />}
              </button>
              {dyeRow ? (
                <button type="button" className="wp-info wp-info-btn" aria-expanded={selected} aria-controls={`dye-detail-${uid}-${w.id}`} onClick={() => dye.onSelect(selected ? null : w.id)} title={selected ? 'Hide color sliders' : 'Adjust color sliders'}>
                  <span className="wp-slot">{w.slotLabel}</span>
                  <span className="wp-name-row">
                    <span className="wp-name">{w.name}</span>
                    <ChevronIcon open={selected} />
                  </span>
                </button>
              ) : (
                <div className="wp-info">
                  <div className="wp-slot">{w.slotLabel}</div>
                  <div className="wp-name">{w.name}</div>
                  <span className={`wp-status ${w.statusKind}`}>{w.statusLabel}</span>
                </div>
              )}
              {dyeRow ? (
              <div className="wp-actions wp-dye-actions">
                <button type="button" className="wp-dye-roll" aria-label={`Roll random dye for ${w.name}`} title="Roll random color" onClick={() => applyDye(w.id, rollDye())}><DiceIcon /> Roll</button>
                <button type="button" className="wp-dye-reset" aria-label={`Reset dye for ${w.name}`} title="Reset dye" disabled={!currentDye} onClick={() => applyDye(w.id, null)}>
                  <ResetIcon />
                </button>
              </div>
              ) : (
              <div className="wp-actions">
                {onDye && dyable && (
                  <button
                    type="button"
                    className={'wp-dye' + (dyed ? ' on' : '')}
                    aria-label={`Dye ${w.name}`}
                    title={`Dye ${w.name}`}
                    onClick={() => onDye(w.id)}
                  >
                    {currentDye ? <i className="wp-dye-swatch" style={{ background: dyeSwatch(currentDye) }} /> : <DropletIcon />}
                  </button>
                )}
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
              )}
            </div>
            {selected && (
              <DyeDetail
                id={`dye-detail-${uid}-${w.id}`}
                dye={currentDye}
                past={history[String(w.id)] ?? []}
                onSlide={(next) => dye.onChange(w.id, next)}
                onApply={(next) => applyDye(w.id, next)}
              />
            )}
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

function DropletIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.600 6-11 6-11Z" />
    </svg>
  );
}

function ResetIcon() {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

function DiceIcon() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" strokeWidth="2.8" />
    </svg>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg className={'wp-chevron' + (open ? ' open' : '')} viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m4 6 4 4 4-4" />
    </svg>
  );
}
