import { useQuery } from '@tanstack/react-query';

import { getCatalogBeat, listCatalogBeats } from './service';
import type {
  BeatCatalogDetail,
  BeatsListParams,
  BeatsListResponse,
} from './types';

export const BEATS_LIST_QUERY_KEY = ['beats', 'list'] as const;
export const BEAT_DETAIL_QUERY_KEY = ['beats', 'detail'] as const;

export function useCatalogBeats(
  params: BeatsListParams = {},
  enabled = true,
) {
  return useQuery<BeatsListResponse>({
    queryKey: [...BEATS_LIST_QUERY_KEY, params],
    queryFn: () => listCatalogBeats(params),
    enabled,
  });
}

export function useCatalogBeat(id: string | null, enabled = true) {
  return useQuery<BeatCatalogDetail>({
    queryKey: [...BEAT_DETAIL_QUERY_KEY, id],
    queryFn: () => getCatalogBeat(id!),
    enabled: enabled && Boolean(id),
  });
}
