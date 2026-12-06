import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import {
  appendMessageToCache,
  CONVERSATIONS_QUERY_KEY,
  MESSAGE_REQUESTS_QUERY_KEY,
  MESSAGES_QUERY_KEY,
} from '../api/hooks';
import type { ChatMessageDto } from '../api/types';
import { createRealtimeToken } from '../api/service';

type RealtimeEvent =
  | { type: 'message.created'; conversationId: string; message: ChatMessageDto }
  | {
      type: 'conversation.accepted' | 'conversation.declined';
      conversationId: string;
    };

const INITIAL_BACKOFF_MS = 1000;
const MAX_BACKOFF_MS = 20_000;

/**
 * Subscribe to Worker WS while the conversation screen is mounted.
 * Reconnects with backoff. No-ops when realtime is not configured (wsUrl null).
 */
export function useConversationRealtime(conversationId: string | undefined) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!conversationId) return;

    let closed = false;
    let socket: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let backoffMs = INITIAL_BACKOFF_MS;
    let wsUrl: string | null = null;

    const clearReconnect = () => {
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
    };

    const handleMessage = (event: { data: unknown }) => {
      try {
        const payload = JSON.parse(String(event.data)) as RealtimeEvent;
        if (payload.conversationId !== conversationId) return;

        if (payload.type === 'message.created' && payload.message) {
          appendMessageToCache(queryClient, conversationId, payload.message);
          void queryClient.invalidateQueries({
            queryKey: CONVERSATIONS_QUERY_KEY,
          });
          return;
        }

        if (
          payload.type === 'conversation.accepted' ||
          payload.type === 'conversation.declined'
        ) {
          void Promise.all([
            queryClient.invalidateQueries({
              queryKey: CONVERSATIONS_QUERY_KEY,
            }),
            queryClient.invalidateQueries({
              queryKey: MESSAGE_REQUESTS_QUERY_KEY,
            }),
            queryClient.invalidateQueries({
              queryKey: [...MESSAGES_QUERY_KEY, conversationId],
            }),
          ]);
        }
      } catch {
        // ignore malformed payloads
      }
    };

    const scheduleReconnect = () => {
      if (closed || !wsUrl) return;
      clearReconnect();
      const delay = backoffMs;
      backoffMs = Math.min(backoffMs * 2, MAX_BACKOFF_MS);
      reconnectTimer = setTimeout(() => {
        void connectSocket();
      }, delay);
    };

    const connectSocket = async () => {
      if (closed || !wsUrl) return;
      try {
        // Refresh token periodically by re-fetching before each connect attempt.
        const tokenPayload = await createRealtimeToken(conversationId);
        if (closed) return;
        if (!tokenPayload.wsUrl) return;
        wsUrl = tokenPayload.wsUrl;

        const url = `${wsUrl}?token=${encodeURIComponent(tokenPayload.token)}`;
        socket = new WebSocket(url);
        socket.onmessage = handleMessage;
        socket.onopen = () => {
          backoffMs = INITIAL_BACKOFF_MS;
        };
        socket.onclose = () => {
          socket = null;
          if (!closed) scheduleReconnect();
        };
        socket.onerror = () => {
          socket?.close();
        };
      } catch {
        if (!closed) scheduleReconnect();
      }
    };

    void (async () => {
      try {
        const tokenPayload = await createRealtimeToken(conversationId);
        if (closed || !tokenPayload.wsUrl) return;
        wsUrl = tokenPayload.wsUrl;
        await connectSocket();
      } catch {
        // realtime optional — history still works via REST
      }
    })();

    return () => {
      closed = true;
      clearReconnect();
      socket?.close();
      socket = null;
    };
  }, [conversationId, queryClient]);
}
