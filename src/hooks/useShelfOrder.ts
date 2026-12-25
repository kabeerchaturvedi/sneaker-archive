import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Sneaker } from '../types/sneaker';

const STORAGE_KEY = 'sneaker-archive:order';

/** Keeps the saved order for pairs that still exist, and appends any new pairs at the end. */
function reconcile(saved: unknown, ids: string[]): string[] {
  const known = new Set(ids);
  const kept = Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string' && known.has(id)) : [];
  const seen = new Set(kept);
  return [...kept, ...ids.filter((id) => !seen.has(id))];
}

function load(ids: string[]): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return reconcile(raw ? JSON.parse(raw) : null, ids);
  } catch {
    return ids;
  }
}

function shuffled(ids: string[]): string[] {
  if (ids.length < 2) return ids;
  let next = ids;
  // a shuffle that lands on the same order would feel like the button did nothing
  for (let tries = 0; tries < 8 && next.every((id, i) => id === ids[i]); tries += 1) {
    next = [...ids];
    for (let i = next.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
  }
  return next;
}

/** The visitor's arrangement of the shelf. It is remembered in this browser only. */
export function useShelfOrder(sneakers: Sneaker[]) {
  const ids = useMemo(() => sneakers.map((s) => s.id), [sneakers]);
  const [order, setOrder] = useState<string[]>(() => load(ids));

  // if pairs are added or removed in data/sneakers.ts, the saved order adapts
  const current = useMemo(() => reconcile(order, ids), [order, ids]);

  const ordered = useMemo(() => {
    const byId = new Map(sneakers.map((s) => [s.id, s]));
    return current.map((id) => byId.get(id)!).filter(Boolean);
  }, [current, sneakers]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    } catch {
      // storage can be unavailable (private mode); the arrangement just won't be remembered
    }
  }, [current]);

  /** Moves a pair into the spot another pair holds; everything between shifts along. */
  const move = useCallback(
    (id: string, toId: string) => {
      const from = current.indexOf(id);
      const to = current.indexOf(toId);
      if (from < 0 || to < 0 || from === to) return -1;
      const next = [...current];
      next.splice(from, 1);
      next.splice(to, 0, id);
      setOrder(next);
      return to;
    },
    [current],
  );

  /** Moves a pair one spot earlier (-1) or later (+1). Returns its new index, or -1 at the end of the shelf. */
  const step = useCallback(
    (id: string, dir: 1 | -1) => {
      const from = current.indexOf(id);
      const to = from + dir;
      if (from < 0 || to < 0 || to >= current.length) return -1;
      const next = [...current];
      [next[from], next[to]] = [next[to], next[from]];
      setOrder(next);
      return to;
    },
    [current],
  );

  const shuffle = useCallback(() => setOrder(shuffled(current)), [current]);

  return { ordered, move, step, shuffle };
}
