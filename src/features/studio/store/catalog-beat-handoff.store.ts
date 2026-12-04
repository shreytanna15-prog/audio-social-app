import { create } from 'zustand';

import type { PreparedCatalogBeat } from '@/features/studio/services/catalog-beat.service';

type CatalogBeatHandoffStore = {
  pending: PreparedCatalogBeat | null;
  setPendingPreparedBeat: (beat: PreparedCatalogBeat) => void;
  consumePendingPreparedBeat: () => PreparedCatalogBeat | null;
  clearPendingPreparedBeat: () => void;
};

/** One-shot handoff when Browse Beats returns into an open multitrack session. */
export const useCatalogBeatHandoffStore = create<CatalogBeatHandoffStore>(
  (set, get) => ({
    pending: null,
    setPendingPreparedBeat: (beat) => set({ pending: beat }),
    consumePendingPreparedBeat: () => {
      const pending = get().pending;
      if (pending) {
        set({ pending: null });
      }
      return pending;
    },
    clearPendingPreparedBeat: () => set({ pending: null }),
  }),
);
