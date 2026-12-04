export type BeatCatalogItem = {
  id: string;
  title: string;
  genres: string[];
  coverUrl: string | null;
  durationSec: number;
  previewStartMs: number;
  previewDurationMs: number;
};

export type BeatCatalogDetail = BeatCatalogItem & {
  audioUrl: string;
};

export type BeatsListParams = {
  q?: string;
  genre?: string;
  page?: number;
  pageSize?: number;
};

export type BeatsListResponse = {
  items: BeatCatalogItem[];
  page: number;
  pageSize: number;
  total: number;
};
