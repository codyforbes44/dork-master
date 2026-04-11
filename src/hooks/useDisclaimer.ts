import { create } from 'zustand';

interface DisclaimerStore {
  acknowledged: boolean;
  acknowledge: () => void;
}

export const useDisclaimerStore = create<DisclaimerStore>((set) => ({
  acknowledged: false,
  acknowledge: () => set({ acknowledged: true }),
}));
