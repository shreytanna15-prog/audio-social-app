import { create } from 'zustand';

type SafeModeState = {
  appliedFingerprint: string | null;
  setAppliedFingerprint: (fingerprint: string) => void;
  resetSafeMode: () => void;
};

export const useSafeModeStore = create<SafeModeState>((set) => ({
  appliedFingerprint: null,
  setAppliedFingerprint: (appliedFingerprint) => set({ appliedFingerprint }),
  resetSafeMode: () => set({ appliedFingerprint: null }),
}));
