import { apiRequest } from '@/core/api';

import type {
  DeleteTrackLyricsResponse,
  PutTrackLyricsRequest,
  TrackLyricsDto,
} from './types';

export async function getTrackLyrics(trackId: string): Promise<TrackLyricsDto> {
  return apiRequest<TrackLyricsDto>({
    path: `/api/tracks/${trackId}/lyrics`,
    method: 'GET',
  });
}

export async function putTrackLyrics(
  trackId: string,
  body: PutTrackLyricsRequest,
): Promise<TrackLyricsDto> {
  return apiRequest<TrackLyricsDto>({
    path: `/api/tracks/${trackId}/lyrics`,
    method: 'PUT',
    body,
  });
}

export async function deleteTrackLyrics(
  trackId: string,
): Promise<DeleteTrackLyricsResponse> {
  return apiRequest<DeleteTrackLyricsResponse>({
    path: `/api/tracks/${trackId}/lyrics`,
    method: 'DELETE',
  });
}
