// Worker-safe Open Graph helpers for shared look links.
// No catalog import (worker bundle): region routing mirrors assetSource() in
// lib/fashion.ts. All hair (30000-49999) and face (20000-22000) ids render
// from GMS/270 regardless of color variant; skins and most equips render
// from MCW/CBT2 — EXCEPT the GMS_EQUIP_IDS below, which are catalog items
// with src GMS (retail-resolved crate cosmetics, e.g. Buddy Overall Jeans).
// Source of truth for membership: catalog items with src === 'GMS' outside
// the beauty ranges; tests/og.test.ts fails if the set drifts.

export const OG_SITE_URL = 'https://classic-closet.builtby.win';
export const OG_DEFAULT_IMAGE = `${OG_SITE_URL}/og-default.png`;
export const OG_TITLE_DEFAULT = 'Classic Closet';
export const OG_TITLE_PREVIEW = 'Classic Closet — Character Preview';
export const OG_DESCRIPTION =
  'Dress-up preview for MapleStory Classic World. Pick hair, face, and equips, see your character live.';

/** Crawler render scale: resize=1 yields ~47x71px (below every unfurler
 *  minimum); resize=4 yields ~256x316px and stays under 10KB. */
export const CRAWLER_RESIZE = 4;

export interface OgSource {
  region: string;
  version: string;
}

/** Catalog items with src GMS outside the beauty ranges (retail-resolved
 *  crate cosmetics). Must render from GMS/270 like the app does — MCW holds
 *  different items under several of these ids (e.g. MCW 1003050 is a sword,
 *  not Bunny Ears). */
export const GMS_EQUIP_IDS: ReadonlySet<number> = new Set([
  1000026, 1001036, 1001037, 1001048, 1001049, 1001055, 1001061, 1001065,
  1001066, 1001083, 1001090, 1002360, 1002389, 1002449, 1002477, 1002478,
  1002479, 1002481, 1002485, 1002493, 1002495, 1002499, 1002501, 1002523,
  1002525, 1002544, 1002552, 1002555, 1002556, 1002566, 1002568, 1002721,
  1002725, 1002738, 1002747, 1002753, 1002839, 1002912, 1002943, 1002976,
  1002978, 1003006, 1003009, 1003013, 1003022, 1003050, 1003386, 1003459,
  1003742, 1003807, 1003831, 1003881, 1003998, 1004000, 1004026, 1004027,
  1004028, 1004048, 1004094, 1004834, 1004835, 1012028, 1012030, 1012044,
  1012050, 1012082, 1012083, 1012096, 1012137, 1012374, 1012450, 1022046,
  1022188, 1022227, 1022269, 1032029, 1032036, 1032038, 1032052, 1040123,
  1040135, 1040137, 1041134, 1041138, 1041193, 1042051, 1042052, 1042054,
  1042055, 1042059, 1042063, 1042066, 1042067, 1042081, 1042082, 1042086,
  1042087, 1042088, 1042092, 1042094, 1042110, 1042116, 1042146, 1042149,
  1042150, 1042153, 1042154, 1042155, 1042158, 1042177, 1042187, 1042206,
  1042232, 1042235, 1042238, 1042260, 1042270, 1042287, 1050119, 1050125,
  1050141, 1050146, 1050152, 1050158, 1050187, 1050304, 1051099, 1051131,
  1051134, 1051139, 1051148, 1051156, 1051163, 1051164, 1051170, 1051173,
  1051175, 1051180, 1051185, 1051211, 1051252, 1051253, 1051345, 1051372,
  1052024, 1052043, 1052046, 1052047, 1052050, 1052053, 1052067, 1052077,
  1052143, 1052172, 1052175, 1052183, 1052200, 1052306, 1052332, 1052354,
  1052586, 1052605, 1052634, 1052693, 1053091, 1053092, 1060112, 1060119,
  1060120, 1061135, 1061140, 1061141, 1061143, 1062035, 1062045, 1062052,
  1062071, 1062076, 1062077, 1062081, 1062082, 1062084, 1062104, 1062105,
  1062145, 1062151, 1062171, 1062174, 1062185, 1070002, 1070005, 1070165,
  1071015, 1071016, 1071017, 1071021, 1071026, 1071031, 1071032, 1071181,
  1072199, 1072200, 1072252, 1072256, 1072260, 1072274, 1072276, 1072278,
  1072327, 1072330, 1072331, 1072332, 1072337, 1072350, 1072379, 1072395,
  1072439, 1072529, 1072662, 1072742, 1072808, 1072813, 1072876, 1072910,
  1073167, 1073168, 1081006, 1082155, 1082156, 1082157, 1082162, 1082169,
  1082171, 1082172, 1082224, 1082249, 1082495, 1082520, 1082565, 1082581,
  1082633, 1102005, 1102006, 1102060, 1102065, 1102070, 1102074, 1102076,
  1102092, 1102093, 1102098, 1102137, 1102148, 1102150, 1102155, 1102233,
  1102270, 1102373, 1102503, 1102956, 1102957, 1112113, 1112135, 1112155,
  1112179, 1112238, 1112267, 1112291, 1702036, 1702085, 1702092, 1702121,
  1702132, 1702149, 1702209, 1702210, 1702264, 1702291, 1702296, 1702302,
  1702328, 1702405, 1702445, 1702468, 1702477, 1702478, 1802573,
  // Dec 23 Mystery Fashion Crate (retail-resolved GMS items)
  1001070, 1001071, 1002358, 1002559, 1002878, 1002969, 1003070, 1003220,
  1003387, 1003968, 1004029, 1012029, 1012075, 1022055, 1042072, 1042093,
  1042120, 1042129, 1042160, 1042184, 1042186, 1050137, 1050154, 1051137,
  1051190, 1051264, 1051265, 1052176, 1052178, 1052667, 1062051, 1062059,
  1062085, 1062121, 1072257, 1072335, 1072371, 1072483, 1072867, 1082231,
  1082552, 1102077, 1102222, 1102694, 1702180, 1702211,
]);

/** Cosmetics that exist only in MCW/1 (catalog src MCW1): GMS 270 holds different
 *  items under these ids. Hair is keyed by style (id / 10, any color); faces by
 *  their base id (family base + style, any eye color). */
export const MCW1_HAIR_STYLES: ReadonlySet<number> = new Set([3086, 3087, 3088, 3089, 3090, 3183, 3184, 3185, 3186, 3187]);
export const MCW1_FACE_IDS: ReadonlySet<number> = new Set([20026, 20027, 20028, 20029, 20030, 20031, 20032, 20033, 20034, 20035, 21030, 21031, 21032, 21033, 21034, 21035, 21036, 21037]);

/** Classic cosmetics with no art at their own id: the same look under a retail id (catalog `art`).
 *  Hair keyed by style (id / 10), faces by base id; art id is the color-0 id (hair +color, face +color*100). */
export const COSMETIC_ART: Readonly<Record<number, { id: number; region: string; version: string }>> = {
  20036: { id: 20036, region: 'MCW', version: '1.2' },
  20037: { id: 20037, region: 'MCW', version: '1.2' },
  20038: { id: 20038, region: 'MCW', version: '1.2' },
  20039: { id: 20039, region: 'MCW', version: '1.2' },
  20040: { id: 20040, region: 'MCW', version: '1.2' },
  21038: { id: 21038, region: 'MCW', version: '1.2' },
  21039: { id: 21039, region: 'MCW', version: '1.2' },
  21040: { id: 21040, region: 'MCW', version: '1.2' },
  3306: { id: 33810, region: 'GMS', version: '270' }, // Melon Hair
  3091: { id: 30880, region: 'GMS', version: '270' }, // Unbalanced
  3303: { id: 33600, region: 'GMS', version: '270' }, // Shaggy Star Hair
  3304: { id: 33400, region: 'GMS', version: '270' }, // Overgrown Hair
  3097: { id: 33340, region: 'GMS', version: '270' }, // Windblown Wave Hair
  3402: { id: 34830, region: 'GMS', version: '270' }, // Nymph Hair
  3406: { id: 37230, region: 'GMS', version: '270' }, // Flower Bun
  3197: { id: 34850, region: 'GMS', version: '270' }, // Double Hoop Hair
  3188: { id: 34160, region: 'GMS', version: '270' }, // Lilin Hair
  3198: { id: 37300, region: 'GMS', version: '270' }, // Sylph Hair
  3194: { id: 34860, region: 'GMS', version: '270' }, // Moonlight Fairy Hair
  20042: { id: 23044, region: 'GMS', version: '270' }, // Patissier Face
  20043: { id: 20063, region: 'GMS', version: '270' }, // Refreshing Face
  20045: { id: 20067, region: 'GMS', version: '270' }, // Gentle Face
  20046: { id: 20077, region: 'GMS', version: '270' }, // Bulbous-Eyed Face
  20052: { id: 20087, region: 'GMS', version: '270' }, // Neatly Kempt Face
  20060: { id: 20083, region: 'GMS', version: '270' }, // Foxy Eyes Face
  21043: { id: 24041, region: 'GMS', version: '270' }, // Patissiere Face
  21042: { id: 21058, region: 'GMS', version: '270' }, // Elegant Lady Face
  21044: { id: 21033, region: 'GMS', version: '270' }, // Insolent Face
  21047: { id: 21063, region: 'GMS', version: '270' }, // Cutie Pie Face
  21061: { id: 24003, region: 'GMS', version: '270' }, // Spica Face
  21056: { id: 21030, region: 'GMS', version: '270' }, // Poker Face
  3094: { id: 36420, region: 'GMS', version: '270' }, // Maestro Hair
  3092: { id: 30830, region: 'GMS', version: '270' }, // Alex Hair
  3099: { id: 33480, region: 'GMS', version: '270' }, // Hooligan Hair
  3302: { id: 33710, region: 'GMS', version: '270' }, // Modern Samurai Hair
  3308: { id: 33270, region: 'GMS', version: '270' }, // Spiky Bangs Hair
  3400: { id: 37530, region: 'GMS', version: '270' }, // Iris Hair
  3199: { id: 34710, region: 'GMS', version: '270' }, // Antennae-For-Girls
  3401: { id: 34270, region: 'GMS', version: '270' }, // Hime Hair
  3192: { id: 34360, region: 'GMS', version: '270' }, // Long Pigtails Hair
  3403: { id: 34250, region: 'GMS', version: '270' }, // Long with Bangs
  3190: { id: 37320, region: 'GMS', version: '270' }, // Lilac Hair
  20041: { id: 20068, region: 'GMS', version: '270' }, // Teary-Eyed Face
  20044: { id: 20054, region: 'GMS', version: '270' }, // Starling Face
  20047: { id: 20080, region: 'GMS', version: '270' }, // Starlight Eyes Face
  20055: { id: 20031, region: 'GMS', version: '270' }, // Fearful Glance
  20050: { id: 20098, region: 'GMS', version: '270' }, // Hoi Poi Face
  20061: { id: 20090, region: 'GMS', version: '270' }, // Glancing Face
  21041: { id: 21064, region: 'GMS', version: '270' }, // Teary-Eyed Face
  21045: { id: 21052, region: 'GMS', version: '270' }, // Starling Face
  21049: { id: 21062, region: 'GMS', version: '270' }, // Sulky Face
  21055: { id: 21089, region: 'GMS', version: '270' }, // Blushed Face
  21057: { id: 21029, region: 'GMS', version: '270' }, // Kitty Cat
  21058: { id: 21084, region: 'GMS', version: '270' }, // Saucy Face
};

/** Region routing for a single numeric asset id. Handles every hair color
 *  variant (style * 10 + 0-7), every eye color (base + color * 100 + style),
 *  GMS-only faces, skins/bodies, and all equip ids. */
export function ogSourceFor(itemId: number): OgSource {
  if (
    Number.isInteger(itemId) &&
    ((itemId >= 30000 && itemId < 50000) || (itemId >= 20000 && itemId < 22000))
  ) {
    const isFace = itemId < 30000;
    if (isFace ? MCW1_FACE_IDS.has((itemId >= 21000 ? 21000 : 20000) + (itemId % 100)) : MCW1_HAIR_STYLES.has(Math.floor(itemId / 10))) {
      return { region: 'MCW', version: '1' };
    }
    return { region: 'GMS', version: '270' };
  }
  if (GMS_EQUIP_IDS.has(itemId)) {
    return { region: 'GMS', version: '270' };
  }
  return { region: 'MCW', version: 'CBT2' };
}

/** Render-API entry for one id, following COSMETIC_ART aliases (Classic cosmetics with no art of their own). */
export function ogEntryFor(itemId: number): { itemId: number; region: string; version: string } {
  if (Number.isInteger(itemId) && itemId >= 30000 && itemId < 50000) {
    const art = COSMETIC_ART[Math.floor(itemId / 10)];
    if (art) return { itemId: art.id + (itemId % 10), region: art.region, version: art.version };
  } else if (Number.isInteger(itemId) && itemId >= 20000 && itemId < 22000) {
    const art = COSMETIC_ART[(itemId >= 21000 ? 21000 : 20000) + (itemId % 100)];
    if (art) return { itemId: art.id + Math.floor(itemId / 100) % 10 * 100, region: art.region, version: art.version };
  }
  return { itemId, ...ogSourceFor(itemId) };
}

export interface ParsedLook {
  skin: number;
  face: number;
  hair: number;
  anim: string;
  frame: number;
  items: Record<string, number>;
}

const DEFAULTS: ParsedLook = {
  skin: 2000,
  face: 20805,
  hair: 30130,
  anim: 'stand1',
  frame: 0,
  items: {},
};

function toInt(value: string | null, fallback: number, min: number, max: number): number {
  if (value == null) return fallback;
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) return fallback;
  return n;
}

function cleanAnim(value: string | null): string {
  if (value && /^[A-Za-z0-9]{1,16}$/.test(value)) return value;
  return DEFAULTS.anim;
}

function cleanSlotKey(key: string): string | null {
  return /^[A-Za-z]{1,24}$/.test(key) ? key : null;
}

function normalizeLook(raw: Partial<ParsedLook> & { items?: unknown }): ParsedLook {
  const skin =
    typeof raw.skin === 'number' && Number.isInteger(raw.skin) && raw.skin >= 2000 && raw.skin <= 2999
      ? raw.skin
      : DEFAULTS.skin;
  const face =
    typeof raw.face === 'number' && Number.isInteger(raw.face) && raw.face >= 20000 && raw.face < 22000
      ? raw.face
      : DEFAULTS.face;
  const hair =
    typeof raw.hair === 'number' && Number.isInteger(raw.hair) && raw.hair >= 30000 && raw.hair < 50000
      ? raw.hair
      : DEFAULTS.hair;
  const anim = typeof raw.anim === 'string' ? cleanAnim(raw.anim) : DEFAULTS.anim;
  const frame =
    typeof raw.frame === 'number' && Number.isInteger(raw.frame) && raw.frame >= 0 && raw.frame <= 12
      ? raw.frame
      : DEFAULTS.frame;
  const items: Record<string, number> = {};
  if (raw.items && typeof raw.items === 'object') {
    for (const [k, v] of Object.entries(raw.items as Record<string, unknown>)) {
      const slot = cleanSlotKey(k);
      if (!slot || typeof v !== 'number' || !Number.isInteger(v) || v <= 0 || v > 99999999) continue;
      items[slot] = v;
    }
  }
  return { skin, face, hair, anim, frame, items };
}

function decodeBase64Json(b64: string): Record<string, unknown> | null {
  try {
    let normalized = b64.replace(/-/g, '+').replace(/_/g, '/');
    while (normalized.length % 4 !== 0) normalized += '=';
    const json = typeof atob !== 'undefined' ? atob(normalized) : Buffer.from(normalized, 'base64').toString('utf8');
    const parsed: unknown = JSON.parse(json);
    if (parsed && typeof parsed === 'object') return parsed as Record<string, unknown>;
  } catch {
    // invalid look param — caller falls back to defaults
  }
  return null;
}

/**
 * Parse a shared look from URLSearchParams. Handles ?look=<base64url JSON>
 * and readable params (?sex=&skin=&hair=&face=&anim=&frame=&<Slot>=id).
 * Returns null when the URL carries no look at all.
 */
export function parseLookParams(params: URLSearchParams): ParsedLook | null {
  const lookParam = params.get('look');
  if (lookParam) {
    const decoded = decodeBase64Json(lookParam);
    if (decoded) {
      const raw: Partial<ParsedLook> & { items?: unknown } = {};
      if (typeof decoded.skin === 'number') raw.skin = decoded.skin;
      if (typeof decoded.face === 'number') raw.face = decoded.face;
      if (typeof decoded.hair === 'number') raw.hair = decoded.hair;
      if (typeof decoded.anim === 'string') raw.anim = decoded.anim;
      if (typeof decoded.frame === 'number') raw.frame = decoded.frame;
      if (decoded.items && typeof decoded.items === 'object') raw.items = decoded.items as Record<string, number>;
      return normalizeLook(raw);
    }
    return null;
  }
  if (!params.has('hair') && !params.has('face') && !params.has('sex')) return null;
  const raw: Partial<ParsedLook> & { items?: unknown } = {
    skin: toInt(params.get('skin'), DEFAULTS.skin, 2000, 2999),
    face: toInt(params.get('face'), DEFAULTS.face, 20000, 21999),
    hair: toInt(params.get('hair'), DEFAULTS.hair, 30000, 49999),
    anim: cleanAnim(params.get('anim')),
    frame: toInt(params.get('frame'), DEFAULTS.frame, 0, 12),
  };
  const KNOWN = new Set(['sex', 'skin', 'hair', 'hairCol', 'face', 'anim', 'frame', 'wield', 'look']);
  const items: Record<string, number> = {};
  for (const [k, v] of params) {
    if (KNOWN.has(k)) continue;
    const slot = cleanSlotKey(k);
    const id = Number(v);
    if (!slot || !Number.isInteger(id) || id <= 0 || id > 99999999) continue;
    items[slot] = id;
  }
  raw.items = items;
  return normalizeLook(raw);
}

/**
 * Crawler-friendly render URL for a parsed look. Same /api/character/
 * endpoint and framing as renderURL() in lib/fashion.ts (skin body+head,
 * full face/hair ids so every color variant resolves, per-asset region),
 * but upscaled past unfurler minimums (LINE/iMessage need 200px+).
 */
export function crawlerRenderURL(look: ParsedLook): string {
  const ids = [look.skin, look.skin + 10000, look.face, look.hair, ...Object.values(look.items)];
  const entries = ids.map((itemId) => ogEntryFor(itemId));
  const items = encodeURIComponent(entries.map((entry) => JSON.stringify(entry)).join(','));
  return (
    `https://maplestory.io/api/character/${items}/${encodeURIComponent(look.anim)}/${look.frame}` +
    `?showears=false&showLefEars=false&showHighLefEars=false` +
    `&resize=${CRAWLER_RESIZE}&flipX=false&renderMode=0&padX=30&padY=50`
  );
}
