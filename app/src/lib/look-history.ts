import { useCallback, useEffect, useRef, useState } from 'react';
import type { Look } from './fashion';
import { outfitKey } from './outfits';

export interface HistoryState {
  past: Look[];
  future: Look[];
}

export const HISTORY_LIMIT = 30;

function cloneLook(look: Look): Look {
  const dyes = look.dyes
    ? Object.fromEntries(Object.entries(look.dyes).map(([id, d]) => [id, { ...d }]))
    : undefined;
  return { ...look, items: { ...look.items }, dyes };
}

/** Identity without dyes, used to detect rapid dye-slider drags so they coalesce into one undo step. */
function nonDyeKey(look: Look): string {
  const items = Object.entries(look.items)
    .filter(([, id]) => id != null)
    .sort(([a], [b]) => (a < b ? -1 : 1));
  return JSON.stringify([look.sex, look.skin, look.hair, look.face, items, look.wield ?? null]);
}

export function pushHistory(
  state: HistoryState,
  prev: Look,
  next: Look,
  coalesceDye: boolean,
): HistoryState {
  if (outfitKey(prev) === outfitKey(next)) return state;
  // During a continuous dye-slider drag, keep the pre-drag snapshot at the top of `past`.
  if (coalesceDye && state.past.length > 0 && nonDyeKey(prev) === nonDyeKey(next)) {
    return { past: state.past, future: [] };
  }
  const past = [...state.past, cloneLook(prev)].slice(-HISTORY_LIMIT);
  return { past, future: [] };
}

export function stepUndo(state: HistoryState, current: Look): { state: HistoryState; target: Look | null } {
  if (state.past.length === 0) return { state, target: null };
  const target = state.past[state.past.length - 1]!;
  const past = state.past.slice(0, -1);
  const future = [cloneLook(current), ...state.future].slice(0, HISTORY_LIMIT);
  return { state: { past, future }, target };
}

export function stepRedo(state: HistoryState, current: Look): { state: HistoryState; target: Look | null } {
  if (state.future.length === 0) return { state, target: null };
  const target = state.future[0]!;
  const future = state.future.slice(1);
  const past = [...state.past, cloneLook(current)].slice(-HISTORY_LIMIT);
  return { state: { past, future }, target };
}

/**
 * Multi-step undo/redo history for character looks.
 * Tracks changes to equips, hair, face, colors, skin, sex, wield, and dyes,
 * while ignoring pose/frame/name/emote tweaks.
 */
export function useLookHistory(
  look: Look,
  setLook: React.Dispatch<React.SetStateAction<Look>>,
  hydrated: boolean,
  disabled: boolean,
) {
  const [history, setHistory] = useState<HistoryState>({ past: [], future: [] });
  const prevRef = useRef<Look | null>(null);
  const skipNextRef = useRef(false);
  const lastPushAtRef = useRef(0);
  const lookRef = useRef(look);
  lookRef.current = look;

  useEffect(() => {
    if (!hydrated) return;
    if (!prevRef.current) {
      prevRef.current = cloneLook(look);
      return;
    }
    const prev = prevRef.current;
    prevRef.current = cloneLook(look);
    if (skipNextRef.current) {
      skipNextRef.current = false;
      return;
    }
    if (outfitKey(prev) === outfitKey(look)) return;
    const now = Date.now();
    const coalesceDye = now - lastPushAtRef.current < 700;
    lastPushAtRef.current = now;
    setHistory((h) => pushHistory(h, prev, look, coalesceDye));
  }, [look, hydrated]);

  const undo = useCallback(() => {
    setHistory((h) => {
      const { state, target } = stepUndo(h, lookRef.current);
      if (!target) return h;
      skipNextRef.current = true;
      setLook((cur) => ({ ...target, name: cur.name, anim: cur.anim, frame: cur.frame, emote: cur.emote }));
      return state;
    });
  }, [setLook]);

  const redo = useCallback(() => {
    setHistory((h) => {
      const { state, target } = stepRedo(h, lookRef.current);
      if (!target) return h;
      skipNextRef.current = true;
      setLook((cur) => ({ ...target, name: cur.name, anim: cur.anim, frame: cur.frame, emote: cur.emote }));
      return state;
    });
  }, [setLook]);

  useEffect(() => {
    if (disabled) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
      const target = e.target;
      if (target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(target.tagName))) return;
      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((key === 'z' && e.shiftKey) || (key === 'y' && !e.shiftKey)) {
        e.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [disabled, undo, redo]);

  return {
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    undo,
    redo,
  };
}
