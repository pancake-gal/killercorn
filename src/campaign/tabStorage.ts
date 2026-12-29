import type { StorageLike } from './save';

// Only failed writes live here. Continue, replays and scores must read that newer value even if
// the browser still returns an older save. A successful write hands the key back to localStorage.
const pending = new Map<string, string>();

export function hasUnsavedProgress(): boolean {
  return pending.size > 0;
}

export const tabStorage: StorageLike = {
  getItem(key) {
    return pending.get(key) ?? localStorage.getItem(key);
  },
  setItem(key, value) {
    try {
      localStorage.setItem(key, value);
      pending.delete(key);
    } catch (error) {
      pending.set(key, value);
      throw error; // writeStorage reports a failed disk write, including for recovery copies.
    }
  },
  removeItem(key) {
    pending.delete(key);
    localStorage.removeItem(key);
  },
};
