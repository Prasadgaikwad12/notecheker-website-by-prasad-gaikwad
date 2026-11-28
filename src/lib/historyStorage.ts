import type { AnalysisRecord } from '../types/notes';

const STORAGE_KEY = 'noteschecker_ai_history_v1';
const MAX_HISTORY_ITEMS = 40;

export function getAnalysisHistory(): AnalysisRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AnalysisRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveAnalysisRecord(record: AnalysisRecord): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = getAnalysisHistory().filter((item) => item.id !== record.id);
    const updated = [record, ...existing].slice(0, MAX_HISTORY_ITEMS);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    try {
      const existing = getAnalysisHistory().slice(0, 10);
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([record, ...existing])
      );
    } catch {
      // Ignore if localStorage is disabled
    }
  }
}

export function updateAnalysisRecord(
  id: string,
  patch: Partial<AnalysisRecord>
): AnalysisRecord | null {
  const all = getAnalysisHistory();
  const idx = all.findIndex((item) => item.id === id);
  if (idx === -1) return null;
  const updated: AnalysisRecord = { ...all[idx], ...patch };
  all[idx] = updated;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage failure
  }
  return updated;
}

export function deleteAnalysisRecord(id: string): AnalysisRecord[] {
  if (typeof window === 'undefined') return [];
  const next = getAnalysisHistory().filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage write failure
  }
  return next;
}

export function clearAnalysisHistory(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
