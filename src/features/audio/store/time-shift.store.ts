import { create } from 'zustand';

import { clampTimeShiftMs } from '@/features/audio/domain/time-shift';

type TimeShiftState = {
  timeShiftMs: number;
  setTimeShiftMs: (ms: number) => void;
  resetTimeShift: () => void;
};

export const useTimeShiftStore = create<TimeShiftState>((set) => ({
  timeShiftMs: 0,
  setTimeShiftMs: (ms) => set({ timeShiftMs: clampTimeShiftMs(ms) }),
  resetTimeShift: () => set({ timeShiftMs: 0 }),
}));
