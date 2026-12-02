import { dyeSwatch, NO_DYE, type Dye } from '../lib/dye';

/** Dye state and handlers the Wearing list needs to dye items inline. */
export interface WearingDye {
  open: boolean;
  /** Worn items that can be dyed (equips with sprites). */
  ids: ReadonlySet<number>;
  dyes: Record<string, Dye> | undefined;
  selectedId: number | null;
  onSelect: (id: number | null) => void;
  /** `null` restores the item's original colors. */
  onChange: (id: number, dye: Dye | null) => void;
  onRollAll: () => void;
  /** True while the user holds "Original": the preview shows undyed art. */
  onCompare: (comparing: boolean) => void;
  onClose: () => void;
}

const AXES = [
  { key: 'tone', label: 'Tone', min: -359, max: 359 },
  { key: 'chroma', label: 'Chroma', min: -100, max: 100 },
  { key: 'brightness', label: 'Brightness', min: -100, max: 100 },
] as const;

export const HISTORY_MAX = 5;
const signed = (n: number) => (n > 0 ? `+${n}` : String(n));
export const sameDye = (a: Dye, b: Dye) => a.tone === b.tone && a.chroma === b.chroma && a.brightness === b.brightness;

interface DyeDetailProps {
  id: string;
  dye: Dye | undefined;
  past: Dye[];
  /** Live slider drag: no history entry. */
  onSlide: (dye: Dye) => void;
  /** Discrete change (history chip): remembers the value it replaced. */
  onApply: (dye: Dye) => void;
}

/** Fine-tune controls under a dyed item's row. Recolor math is an approximation. */
export function DyeDetail({ id, dye = NO_DYE, past, onSlide, onApply }: DyeDetailProps) {
  const isCustom = dye.tone !== 0 || dye.chroma !== 0 || dye.brightness !== 0;
  return (
    <div className="dye-detail" id={id}>
      <div className="dye-readout-row">
        <i className={'dye-readout-swatch' + (isCustom ? '' : ' empty')} style={isCustom ? { background: dyeSwatch(dye) } : undefined} aria-hidden="true" />
        <output className="dye-readout">
          <span>Tone <b>{signed(dye.tone)}</b></span>
          <span className="dye-sep" aria-hidden="true">·</span>
          <span>Chroma <b>{signed(dye.chroma)}</b></span>
          <span className="dye-sep" aria-hidden="true">·</span>
          <span>Bright <b>{signed(dye.brightness)}</b></span>
        </output>
      </div>
      {past.length > 0 && (
        <div className="dye-history">
          <span className="dye-history-label">Recent</span>
          <div className="dye-history-list">
            {past.map((p) => (
              <button key={`${p.tone}:${p.chroma}:${p.brightness}`} type="button" onClick={() => onApply(p)}>
                <i className="dye-chip-swatch" style={{ background: dyeSwatch(p) }} aria-hidden="true" />
                {signed(p.tone)} / {signed(p.chroma)} / {signed(p.brightness)}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="dye-fine">
        {AXES.map(({ key, label, min, max }) => (
          <label key={key} className="dye-axis">
            <span>{label}</span>
            <input type="range" min={min} max={max} value={dye[key]} onChange={(e) => onSlide({ ...dye, [key]: Number(e.target.value) })} />
            <output>{signed(dye[key])}</output>
          </label>
        ))}
      </div>
    </div>
  );
}
