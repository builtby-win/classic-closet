import { useCallback, useEffect, useRef, useState } from 'react';
import type { Look } from '../lib/fashion';
import type { LeftRailWornItem } from './desktop-left-rail';

export interface ExportModalProps {
  sourceCanvas: HTMLCanvasElement | undefined;
  look: Look;
  wornItems: LeftRailWornItem[];
  onClose: () => void;
}

type ExportMode = 'png' | 'card';

/** Compute tight non-transparent bounding box of a sprite canvas. */
function spriteBounds(canvas: HTMLCanvasElement): { x: number; y: number; w: number; h: number } {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { x: 0, y: 0, w: canvas.width, h: canvas.height };
  const { width, height } = canvas;
  const data = ctx.getImageData(0, 0, width, height).data;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3]! > 0) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < minX || maxY < minY) {
    return { x: 0, y: 0, w: width, h: height };
  }
  const pad = 6;
  const x = Math.max(0, minX - pad);
  const y = Math.max(0, minY - pad);
  const w = Math.min(width - x, maxX - minX + 1 + pad * 2);
  const h = Math.min(height - y, maxY - minY + 1 + pad * 2);
  return { x, y, w, h };
}

const STATUS_DOT: Record<LeftRailWornItem['statusKind'], string> = {
  live: '#34d399',
  classic: '#60a5fa',
  starter: '#9ca3af',
  past: '#fbbf24',
  unreleased: '#a78bfa',
};

function renderSpritePng(source: HTMLCanvasElement, scale: number): HTMLCanvasElement {
  const b = spriteBounds(source);
  const out = document.createElement('canvas');
  out.width = b.w * scale;
  out.height = b.h * scale;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(source, b.x, b.y, b.w, b.h, 0, 0, out.width, out.height);
  return out;
}

function renderOutfitCard(source: HTMLCanvasElement, look: Look, wornItems: LeftRailWornItem[]): HTMLCanvasElement {
  const b = spriteBounds(source);
  const rows = wornItems.slice(0, 12);
  const rowH = 24;
  const listHeight = Math.max(160, rows.length * rowH + 64);
  const width = 560;
  const height = Math.max(260, listHeight + 48);

  const out = document.createElement('canvas');
  out.width = width * 2;
  out.height = height * 2;
  const ctx = out.getContext('2d')!;
  ctx.scale(2, 2);

  // Background
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#12131a');
  bg.addColorStop(1, '#1a1b26');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle glow behind character
  const stageW = 216;
  const glow = ctx.createRadialGradient(stageW / 2, height / 2 - 8, 8, stageW / 2, height / 2 - 8, 96);
  glow.addColorStop(0, 'rgba(245, 166, 35, 0.20)');
  glow.addColorStop(1, 'rgba(245, 166, 35, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, stageW, height);

  // Divider line
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(stageW, 20);
  ctx.lineTo(stageW, height - 20);
  ctx.stroke();

  // Character sprite (pixel crisp, fit inside stageW)
  const spriteScale = Math.min(2, Math.floor(156 / Math.max(b.w, b.h)) || 1);
  const drawW = b.w * spriteScale;
  const drawH = b.h * spriteScale;
  const drawX = Math.round((stageW - drawW) / 2);
  const drawY = Math.round((height - drawH) / 2 - (look.name ? 14 : 4));
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(source, b.x, b.y, b.w, b.h, drawX, drawY, drawW, drawH);

  // Optional character name tag
  if (look.name) {
    ctx.font = '600 12px Inter, system-ui, sans-serif';
    const textW = ctx.measureText(look.name).width;
    const pillW = Math.min(stageW - 24, textW + 20);
    const pillX = (stageW - pillW) / 2;
    const pillY = Math.min(height - 40, drawY + drawH + 10);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(look.name, stageW / 2, pillY + 11, pillW - 12);
  }

  // Right column: header + item list
  const rx = stageW + 22;
  const maxTextW = width - rx - 20;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#f5a623';
  ctx.font = '700 11px Inter, system-ui, sans-serif';
  ctx.fillText('CLASSIC CLOSET', rx, 32);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.font = '500 11px Inter, system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${wornItems.length} equipped`, width - 20, 32);

  let y = 58;
  ctx.textAlign = 'left';
  for (const item of rows) {
    // Status dot
    ctx.fillStyle = STATUS_DOT[item.statusKind] ?? '#9ca3af';
    ctx.beginPath();
    ctx.arc(rx + 4, y - 4, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Slot label
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.font = '600 10.5px Inter, system-ui, sans-serif';
    ctx.fillText(item.slotLabel, rx + 14, y, 56);

    // Item name
    ctx.fillStyle = '#f5f5f7';
    ctx.font = '500 12px Inter, system-ui, sans-serif';
    ctx.fillText(item.name, rx + 76, y, maxTextW - 76);

    y += rowH;
  }

  if (wornItems.length > rows.length) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.font = '500 11px Inter, system-ui, sans-serif';
    ctx.fillText(`+${wornItems.length - rows.length} more items`, rx + 14, y);
  }

  return out;
}

export default function ExportModal({ sourceCanvas, look, wornItems, onClose }: ExportModalProps) {
  const [mode, setMode] = useState<ExportMode>('png');
  const [scale, setScale] = useState<1 | 2 | 3>(2);
  const [status, setStatus] = useState<string | null>(null);
  const previewRef = useRef<HTMLCanvasElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const buildOutput = useCallback((): HTMLCanvasElement | null => {
    if (!sourceCanvas) return null;
    return mode === 'png'
      ? renderSpritePng(sourceCanvas, scale)
      : renderOutfitCard(sourceCanvas, look, wornItems);
  }, [sourceCanvas, mode, scale, look, wornItems]);

  useEffect(() => {
    const out = buildOutput();
    const preview = previewRef.current;
    if (!out || !preview) return;
    preview.width = out.width;
    preview.height = out.height;
    const ctx = preview.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, preview.width, preview.height);
    ctx.imageSmoothingEnabled = mode === 'card';
    ctx.drawImage(out, 0, 0);
  }, [buildOutput, mode]);

  const flash = (msg: string) => {
    setStatus(msg);
    window.setTimeout(() => setStatus((cur) => (cur === msg ? null : cur)), 2200);
  };

  const handleDownload = () => {
    const out = buildOutput();
    if (!out) return;
    const slug = (look.name || 'classic-closet').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'outfit';
    const a = document.createElement('a');
    a.href = out.toDataURL('image/png');
    a.download = mode === 'png' ? `${slug}-${scale}x.png` : `${slug}-card.png`;
    a.click();
    flash('Downloaded PNG');
  };

  const handleCopy = async () => {
    const out = buildOutput();
    if (!out) return;
    if (typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) {
      flash('Image copy unavailable here — use Download');
      return;
    }
    try {
      const blob = await new Promise<Blob | null>((resolve) => out.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error('no blob');
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      flash('Copied image!');
    } catch {
      flash('Could not copy — use Download');
    }
  };

  return (
    <div className="export-overlay" onClick={onClose}>
      <section className="export-dialog" role="dialog" aria-modal="true" aria-labelledby="export-title" onClick={(e) => e.stopPropagation()}>
        <header className="export-head">
          <div>
            <h2 id="export-title">Export look</h2>
            <p>Save a transparent sprite or an outfit card for Discord &amp; socials.</p>
          </div>
          <button ref={closeRef} type="button" className="export-close" aria-label="Close export" onClick={onClose}>×</button>
        </header>

        <div className="export-controls">
          <div className="export-seg" role="tablist" aria-label="Export format">
            <button type="button" role="tab" aria-selected={mode === 'png'} className={mode === 'png' ? 'on' : undefined} onClick={() => setMode('png')}>Transparent PNG</button>
            <button type="button" role="tab" aria-selected={mode === 'card'} className={mode === 'card' ? 'on' : undefined} onClick={() => setMode('card')}>Outfit Card</button>
          </div>
          {mode === 'png' && (
            <div className="export-scale" role="group" aria-label="Sprite scale">
              {([1, 2, 3] as const).map((s) => (
                <button key={s} type="button" className={scale === s ? 'on' : undefined} aria-pressed={scale === s} onClick={() => setScale(s)}>{s}×</button>
              ))}
            </div>
          )}
        </div>

        <div className={'export-preview' + (mode === 'png' ? ' checker' : '')}>
          {sourceCanvas ? (
            <canvas ref={previewRef} className={mode === 'png' ? 'pixel' : undefined} />
          ) : (
            <span className="export-empty">Rendering character…</span>
          )}
        </div>

        <footer className="export-actions">
          <button type="button" className="primary" disabled={!sourceCanvas} onClick={handleDownload}>Download PNG</button>
          <button type="button" disabled={!sourceCanvas} onClick={handleCopy}>Copy image</button>
        </footer>
        {status && <p className="export-status" role="status">{status}</p>}
      </section>
    </div>
  );
}
