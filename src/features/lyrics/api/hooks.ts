import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { isApiError } from '@/core/api';
import { TRACKS_QUERY_KEY } from '@/features/tracks/api/hooks';

import {
  deleteTrackLyrics,
  getTrackLyrics,
  putTrackLyrics,
} from './service';
import type { PutTrackLyricsRequest, TrackLyricsDto } from './types';

export const LYRICS_QUERY_KEY = ['lyrics'] as const;

export function useTrackLyrics(trackId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: [...LYRICS_QUERY_KEY, trackId],
    queryFn: async (): Promise<TrackLyricsDto | null> => {
      try {
        return await getTrackLyrics(trackId!);
      } catch (error) {
        if (isApiError(error) && error.status === 404) {
          return null;
        }
        throw error;
      }
    },
    enabled: enabled && typeof trackId === 'string' && trackId.length > 0,
  });
}

export function usePutTrackLyrics(trackId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: PutTrackLyricsRequest) =>
      putTrackLyrics(trackId!, body),
    onSuccess: async (data) => {
      queryClient.setQueryData([...LYRICS_QUERY_KEY, trackId], data);
      await queryClient.invalidateQueries({ queryKey: TRACKS_QUERY_KEY });
      await queryClient.invalidateQueries({ queryKey: LYRICS_QUERY_KEY });
    },
  });
}

export function useDeleteTrackLyrics(trackId: string | undefined) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => deleteTrackLyrics(trackId!),
    onSuccess: async () => {
      queryClient.setQueryData([...LYRICS_QUERY_KEY, trackId], null);
      await queryClient.invalidateQueries({ queryKey: TRACKS_QUERY_KEY });
      await queryClient.invalidateQueries({ queryKey: LYRICS_QUERY_KEY });
    },
  });
}
