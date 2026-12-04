import { apiRequest } from '@/core/api';

import type {
  BeatCatalogDetail,
  BeatsListParams,
  BeatsListResponse,
} from './types';

function toQuery(params: BeatsListParams = {}) {
  const search = new URLSearchParams();
  if (params.q) search.set('q', params.q);
  if (params.genre) search.set('genre', params.genre);
  if (params.page != null) search.set('page', String(params.page));
  if (params.pageSize != null) search.set('pageSize', String(params.pageSize));
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export function listCatalogBeats(params: BeatsListParams = {}) {
  return apiRequest<BeatsListResponse>({
    path: `/api/beats${toQuery(params)}`,
    method: 'GET',
  });
}

export function getCatalogBeat(id: string) {
  return apiRequest<BeatCatalogDetail>({
    path: `/api/beats/${id}`,
    method: 'GET',
  });
}
