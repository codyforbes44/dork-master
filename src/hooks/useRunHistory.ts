import { create } from 'zustand';

export interface RunHistoryEntry {
  id: string;
  query: string;
  target: string;
  url: string;
  source: string;
  timestamp: number;
}

interface RunHistoryStore {
  entries: RunHistoryEntry[];
  addEntry: (entry: Omit<RunHistoryEntry, 'id' | 'timestamp'>) => void;
  clearHistory: () => void;
}

export const useRunHistoryStore = create<RunHistoryStore>((set, get) => ({
  entries: [],
  addEntry: (entry) => {
    const newEntry: RunHistoryEntry = {
      ...entry,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };
    set({ entries: [newEntry, ...get().entries].slice(0, 50) });
  },
  clearHistory: () => set({ entries: [] }),
}));
