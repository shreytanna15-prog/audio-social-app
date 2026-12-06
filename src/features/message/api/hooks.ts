import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
  type QueryClient,
} from '@tanstack/react-query';

import { ME_QUERY_KEY, useMe } from '@/features/profile/api/hooks';

import {
  acceptConversation,
  createConversationRequest,
  createRealtimeToken,
  declineConversation,
  listConversations,
  listMessageRequests,
  listMessages,
  sendTextMessage,
} from './service';
import type {
  ChatMessageDto,
  ConversationSummaryDto,
  CreateConversationRequestBody,
} from './types';

export const CURRENT_USER_QUERY_KEY = ME_QUERY_KEY;
export const CONVERSATIONS_QUERY_KEY = ['conversations'] as const;
export const MESSAGE_REQUESTS_QUERY_KEY = ['conversations', 'requests'] as const;
export const MESSAGES_QUERY_KEY = ['conversations', 'messages'] as const;

export type CachedChatMessage = ChatMessageDto & {
  clientStatus?: 'sending' | 'failed';
};

export type MessagesPage = {
  messages: CachedChatMessage[];
  nextCursor: string | null;
};

export type SendTextVariables = {
  body: string;
  localId: string;
};

export function useCurrentUser() {
  return useMe();
}

export function useConversations() {
  return useQuery({
    queryKey: CONVERSATIONS_QUERY_KEY,
    queryFn: listConversations,
  });
}

export function useMessageRequests() {
  return useQuery({
    queryKey: MESSAGE_REQUESTS_QUERY_KEY,
    queryFn: listMessageRequests,
  });
}

export function useConversationMessages(conversationId: string | undefined) {
  return useInfiniteQuery({
    queryKey: [...MESSAGES_QUERY_KEY, conversationId],
    queryFn: ({ pageParam }) =>
      listMessages(conversationId!, {
        cursor: pageParam,
        limit: 50,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: Boolean(conversationId),
  });
}

/** Flatten infinite pages into chronological order (oldest → newest). */
export function flattenMessagePages(
  data: InfiniteData<MessagesPage> | undefined,
): CachedChatMessage[] {
  if (!data) return [];
  // pages[0] is newest window; later pages are older.
  return data.pages
    .slice()
    .reverse()
    .flatMap((page) => page.messages);
}

export function createLocalMessageId() {
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function useCreateConversationRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: CreateConversationRequestBody) =>
      createConversationRequest(body),
    onSuccess: async (result) => {
      queryClient.setQueryData(
        CONVERSATIONS_QUERY_KEY,
        (previous: ConversationSummaryDto[] | undefined) => {
          const next = result.conversation;
          if (!previous) return [next];
          if (previous.some((item) => item.id === next.id)) {
            return previous.map((item) => (item.id === next.id ? next : item));
          }
          return [next, ...previous];
        },
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: MESSAGE_REQUESTS_QUERY_KEY }),
      ]);
    },
  });
}

export function useAcceptConversation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => acceptConversation(id),
    onSuccess: async (data) => {
      queryClient.setQueryData(
        CONVERSATIONS_QUERY_KEY,
        (previous: ConversationSummaryDto[] | undefined) => {
          if (!previous) return [data];
          if (previous.some((item) => item.id === data.id)) {
            return previous.map((item) => (item.id === data.id ? data : item));
          }
          return [data, ...previous];
        },
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: MESSAGE_REQUESTS_QUERY_KEY }),
        queryClient.invalidateQueries({
          queryKey: [...MESSAGES_QUERY_KEY, data.id],
        }),
      ]);
    },
  });
}

export function useDeclineConversation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => declineConversation(id),
    onSuccess: async (_data, id) => {
      queryClient.setQueryData(
        MESSAGE_REQUESTS_QUERY_KEY,
        (previous: import('./types').MessageRequestDto[] | undefined) =>
          previous?.filter((item) => item.id !== id) ?? previous,
      );
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: MESSAGE_REQUESTS_QUERY_KEY,
        }),
        queryClient.invalidateQueries({ queryKey: CONVERSATIONS_QUERY_KEY }),
      ]);
    },
  });
}

export function useSendTextMessage(conversationId: string) {
  const queryClient = useQueryClient();
  const currentUser = useMe();

  return useMutation({
    mutationFn: ({ body }: SendTextVariables) =>
      sendTextMessage(conversationId, body),
    onMutate: async ({ body, localId }) => {
      const senderId = currentUser.data?.id;
      if (!senderId) return;

      const existing = queryClient
        .getQueryData<InfiniteData<MessagesPage>>([
          ...MESSAGES_QUERY_KEY,
          conversationId,
        ])
        ?.pages.some((page) => page.messages.some((m) => m.id === localId));

      if (existing) {
        markOptimisticStatus(queryClient, conversationId, localId, 'sending');
      } else {
        addOptimisticMessage(queryClient, conversationId, {
          localId,
          body,
          senderId,
        });
      }
    },
    onSuccess: async (message, { localId }) => {
      confirmOptimisticMessage(queryClient, conversationId, localId, message);
      await queryClient.invalidateQueries({
        queryKey: CONVERSATIONS_QUERY_KEY,
      });
    },
    onError: (_error, { localId }) => {
      markOptimisticStatus(queryClient, conversationId, localId, 'failed');
    },
  });
}

export function useRealtimeToken(conversationId: string | undefined) {
  return useQuery({
    queryKey: ['conversations', 'realtime-token', conversationId],
    queryFn: () => createRealtimeToken(conversationId!),
    enabled: Boolean(conversationId),
    staleTime: 60_000,
  });
}

export function appendMessageToCache(
  queryClient: QueryClient,
  conversationId: string,
  message: ChatMessageDto,
) {
  queryClient.setQueryData<InfiniteData<MessagesPage>>(
    [...MESSAGES_QUERY_KEY, conversationId],
    (previous) => {
      if (!previous || previous.pages.length === 0) {
        return {
          pages: [{ messages: [message], nextCursor: null }],
          pageParams: [undefined],
        };
      }

      const already = previous.pages.some((page) =>
        page.messages.some((item) => item.id === message.id),
      );
      if (already) return previous;

      const pages = previous.pages.map((page, index) =>
        index === 0
          ? { ...page, messages: [...page.messages, message] }
          : page,
      );
      return { ...previous, pages };
    },
  );
}

export function addOptimisticMessage(
  queryClient: QueryClient,
  conversationId: string,
  input: { localId: string; body: string; senderId: string },
) {
  const optimistic: CachedChatMessage = {
    id: input.localId,
    conversationId,
    senderId: input.senderId,
    type: 'TEXT',
    body: input.body,
    createdAt: new Date().toISOString(),
    clientStatus: 'sending',
  };

  queryClient.setQueryData<InfiniteData<MessagesPage>>(
    [...MESSAGES_QUERY_KEY, conversationId],
    (previous) => {
      if (!previous || previous.pages.length === 0) {
        return {
          pages: [{ messages: [optimistic], nextCursor: null }],
          pageParams: [undefined],
        };
      }

      const pages = previous.pages.map((page, index) =>
        index === 0
          ? { ...page, messages: [...page.messages, optimistic] }
          : page,
      );
      return { ...previous, pages };
    },
  );
}

export function confirmOptimisticMessage(
  queryClient: QueryClient,
  conversationId: string,
  localId: string,
  serverMessage: ChatMessageDto,
) {
  queryClient.setQueryData<InfiniteData<MessagesPage>>(
    [...MESSAGES_QUERY_KEY, conversationId],
    (previous) => {
      if (!previous || previous.pages.length === 0) {
        return {
          pages: [{ messages: [serverMessage], nextCursor: null }],
          pageParams: [undefined],
        };
      }

      // Drop local placeholder and any WS duplicate of the server id, then append once.
      const cleaned = previous.pages.map((page) => ({
        ...page,
        messages: page.messages.filter(
          (item) => item.id !== localId && item.id !== serverMessage.id,
        ),
      }));
      const [first, ...rest] = cleaned;
      return {
        ...previous,
        pages: [
          { ...first, messages: [...first.messages, serverMessage] },
          ...rest,
        ],
      };
    },
  );
}

export function markOptimisticStatus(
  queryClient: QueryClient,
  conversationId: string,
  localId: string,
  status: 'sending' | 'failed',
) {
  queryClient.setQueryData<InfiniteData<MessagesPage>>(
    [...MESSAGES_QUERY_KEY, conversationId],
    (previous) => {
      if (!previous) return previous;
      return {
        ...previous,
        pages: previous.pages.map((page) => ({
          ...page,
          messages: page.messages.map((item) =>
            item.id === localId ? { ...item, clientStatus: status } : item,
          ),
        })),
      };
    },
  );
}
