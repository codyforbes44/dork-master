import { create } from 'zustand';

interface TargetStore {
  target: string;
  setTarget: (target: string) => void;
  recentTargets: string[];
  addRecentTarget: (target: string) => void;
}

export const useTargetStore = create<TargetStore>((set, get) => ({
  target: '',
  setTarget: (target) => set({ target }),
  recentTargets: JSON.parse(localStorage.getItem('recentTargets') || '[]'),
  addRecentTarget: (target) => {
    const trimmed = target.trim();
    if (!trimmed) return;
    const current = get().recentTargets.filter(t => t !== trimmed);
    const updated = [trimmed, ...current].slice(0, 20);
    set({ recentTargets: updated });
    localStorage.setItem('recentTargets', JSON.stringify(updated));
  },
}));
