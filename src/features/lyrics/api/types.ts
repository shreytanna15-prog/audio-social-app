export type TrackLyricsLineDto = {
  text: string;
  timeMs: number | null;
};

export type TrackLyricsDto = {
  trackId: string;
  lines: TrackLyricsLineDto[];
  synced: boolean;
  updatedAt: string;
};

export type PutTrackLyricsRequest = {
  lines: TrackLyricsLineDto[];
};

export type DeleteTrackLyricsResponse = {
  trackId: string;
};
