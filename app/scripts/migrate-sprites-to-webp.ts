/**
 * One-off, idempotent: packs inline base64 art out of public/sprites/items/*.json into content-hashed
 * WebP atlases in public/sprites/img/ (one per record), and re-keys data/sprite-review.json (its hashes cover the item
 * files' bytes) so existing approvals stay valid.
 */
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { packFrames, type PackedEffect } from './lib/sprite-images';
import { APPROVALS_PATH, ITEMS_DIR, loadApprovals, spriteHash } from './lib/sprite-review';

const files = readdirSync(ITEMS_DIR).filter((file) => file.endsWith('.json'));
const approved = loadApprovals();
const before = Object.fromEntries(Object.keys(approved).map((id) => [id, spriteHash(id, files)]));

let rewritten = 0;
for (const [index, file] of files.entries()) {
  const path = join(ITEMS_DIR, file);
  const record = JSON.parse(readFileSync(path, 'utf8')) as { frames: Record<string, PackedEffect[]> };
  if (packFrames(record.frames)) {
    writeFileSync(path, JSON.stringify(record));
    rewritten++;
  }
  if ((index + 1) % 500 === 0) console.log(`${index + 1}/${files.length}`);
}

let rekeyed = 0;
for (const [id, hash] of Object.entries(approved)) {
  if (before[id] !== hash) continue; // already pending re-approval before the migration
  const next = spriteHash(id, files);
  if (next) {
    approved[id] = next;
    rekeyed++;
  }
}
const sorted = Object.fromEntries(Object.entries(approved).sort(([a], [b]) => Number(a) - Number(b)));
writeFileSync(APPROVALS_PATH, JSON.stringify({ approved: sorted }, null, 2) + '\n');
console.log(`Rewrote ${rewritten}/${files.length} files; re-keyed ${rekeyed} approvals.`);
