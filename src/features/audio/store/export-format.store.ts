import { create } from 'zustand';

export type ExportAudioFormat = 'm4a' | 'wav';

type ExportFormatState = {
  exportFormat: ExportAudioFormat;
  setExportFormat: (format: ExportAudioFormat) => void;
  resetExportFormat: () => void;
};

export const useExportFormatStore = create<ExportFormatState>((set) => ({
  exportFormat: 'm4a',
  setExportFormat: (exportFormat) => set({ exportFormat }),
  resetExportFormat: () => set({ exportFormat: 'm4a' }),
}));
