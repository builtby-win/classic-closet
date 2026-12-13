/**
 * Baked item art lives in content-hashed lossless WebP atlases in `public/sprites/img/`: one atlas per item
 * record (`<id>.json`, `.motion.json`, `.emotes.json`, `.w<code>.json`), holding every distinct frame image.
 * Record JSON only references them: `{ image: '/sprites/img/<hash>.webp', sx, sy, w, h, ... }`. Atlas names are
 * the hash of their bytes, so a file never changes in place and can be cached forever.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const IMG_DIR = join(ROOT, 'public', 'sprites', 'img');
export const IMG_URL_PREFIX = '/sprites/img/';
const DATA_PREFIX = /^data:image\/png;base64,/;
const MAX_ATLAS_WIDTH = 1024;

mkdirSync(IMG_DIR, { recursive: true });

export interface PackedEffect { image?: string; sx?: number; sy?: number; w?: number; h?: number }

function magick(args: string[]): Buffer {
  const result = spawnSync('magick', args, { maxBuffer: 256 * 1024 * 1024 });
  if (result.error || result.status !== 0) {
    throw new Error(`magick failed (brew install imagemagick webp): ${result.error?.message ?? result.stderr}`);
  }
  return result.stdout;
}

/** Packs every inline image of a frame map into one atlas; true if anything was packed. */
export function packFrames(frames: Record<string, PackedEffect[]>): boolean {
  const unique = new Map<string, { png: Buffer; w: number; h: number; x: number; y: number }>();
  const effects: Array<{ effect: PackedEffect; key: string }> = [];
  for (const list of Object.values(frames)) {
    for (const effect of list) {
      if (!effect.image || !DATA_PREFIX.test(effect.image)) continue;
      const png = Buffer.from(effect.image.replace(DATA_PREFIX, ''), 'base64');
      const key = createHash('sha256').update(png).digest('hex');
      if (!unique.has(key)) unique.set(key, { png, w: png.readUInt32BE(16), h: png.readUInt32BE(20), x: 0, y: 0 });
      effects.push({ effect, key });
    }
  }
  if (!effects.length) return false;

  // Shelf packing, tallest first.
  const items = [...unique.values()].sort((a, b) => b.h - a.h);
  let x = 0, y = 0, shelf = 0, width = 1;
  for (const item of items) {
    if (x > 0 && x + item.w > MAX_ATLAS_WIDTH) { x = 0; y += shelf; shelf = 0; }
    item.x = x; item.y = y;
    x += item.w; shelf = Math.max(shelf, item.h); width = Math.max(width, x);
  }
  const height = Math.max(1, y + shelf);

  const dir = mkdtempSync(join(tmpdir(), 'atlas-'));
  try {
    const args = ['-size', `${width}x${height}`, 'xc:none'];
    items.forEach((item, index) => {
      const path = join(dir, `${index}.png`);
      writeFileSync(path, item.png);
      args.push(path, '-geometry', `+${item.x}+${item.y}`, '-composite');
    });
    args.push('-define', 'webp:lossless=true', '-define', 'webp:exact=true', '-define', 'webp:method=6', join(dir, 'atlas.webp'));
    magick(args);
    const atlas = readFileSync(join(dir, 'atlas.webp'));
    const name = `${createHash('sha256').update(atlas).digest('hex').slice(0, 12)}.webp`;
    const dest = join(IMG_DIR, name);
    writeFileSync(`${dest}.tmp`, atlas);
    renameSync(`${dest}.tmp`, dest);
    for (const { effect, key } of effects) {
      const slot = unique.get(key)!;
      effect.image = `${IMG_URL_PREFIX}${name}`;
      effect.sx = slot.x; effect.sy = slot.y; effect.w = slot.w; effect.h = slot.h;
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  return true;
}

/** PNG bytes of a baked effect's image, whether still inline or already packed into an atlas. */
export function readEffectPng(effect: PackedEffect): Buffer {
  const image = effect.image ?? '';
  if (DATA_PREFIX.test(image)) return Buffer.from(image.replace(DATA_PREFIX, ''), 'base64');
  if (!image.startsWith(IMG_URL_PREFIX)) throw new Error(`Unknown sprite image reference: ${image.slice(0, 40)}`);
  return magick([join(IMG_DIR, image.slice(IMG_URL_PREFIX.length)), '-crop', `${effect.w}x${effect.h}+${effect.sx}+${effect.sy}`, '+repage', '-depth', '8', '-interlace', 'none', 'PNG32:-']);
}
