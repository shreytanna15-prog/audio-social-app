import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/shared/components/ui/text';
import { imeOverlapPx } from '@/shared/lib/ime-overlap';
import { useNavigationGuard } from '@/shared/lib/use-navigation-guard';

import {
  createLocalMessageId,
  flattenMessagePages,
  useAcceptConversation,
  useConversationMessages,
  useConversations,
  useCurrentUser,
  useDeclineConversation,
  useMessageRequests,
  useSendTextMessage,
} from '../api/hooks';
import {
  mapChatMessage,
  mapConversationPreview,
  mapMessageRequest,
} from '../api/mappers';
import { ConversationComposer } from '../components/conversation-composer';
import { ConversationHeader } from '../components/conversation-header';
import { MessageBubble } from '../components/message-bubble';
import { useConversationRealtime } from '../hooks/use-conversation-realtime';
import type { ChatMessage, MessageParticipant } from '../types';
import {
  formatMessageDayLabel,
  isSameMessageDay,
} from '../utils/format-message-time';

const ACCENT = '#D0BCFF';
const ACCENT_INK = '#3C0091';

export function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const conversationId = Array.isArray(id) ? id[0] : id;
  const { back, canGoBack, replace } = useRouter();
  const { guard } = useNavigationGuard();
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const insets = useSafeAreaInsets();
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [actionError, setActionError] = useState<string | null>(null);
  const stickToBottomRef = useRef(true);
  const prevLastIdRef = useRef<string | null>(null);
  const pendingPrependRef = useRef<{
    contentHeight: number;
    offsetY: number;
  } | null>(null);
  const scrollOffsetRef = useRef(0);
  const contentHeightRef = useRef(0);

  const currentUserQuery = useCurrentUser();
  const conversationsQuery = useConversations();
  const requestsQuery = useMessageRequests();
  const messagesQuery = useConversationMessages(conversationId);
  const sendText = useSendTextMessage(conversationId ?? '');
  const accept = useAcceptConversation();
  const decline = useDeclineConversation();

  useConversationRealtime(conversationId);

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const onShow = Keyboard.addListener(showEvent, (event) => {
      const { height, screenY } = event.endCoordinates;
      setKeyboardHeight(
        Platform.OS === 'android' ? imeOverlapPx(height, screenY) : height,
      );
    });
    const onHide = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });
    return () => {
      onShow.remove();
      onHide.remove();
    };
  }, []);

  const inboxConversation = useMemo(() => {
    const match = (conversationsQuery.data ?? []).find(
      (item) => item.id === conversationId,
    );
    return match ? mapConversationPreview(match) : null;
  }, [conversationsQuery.data, conversationId]);

  const incomingRequest = useMemo(() => {
    const match = (requestsQuery.data ?? []).find(
      (item) => item.id === conversationId,
    );
    return match ? mapMessageRequest(match) : null;
  }, [requestsQuery.data, conversationId]);

  const isIncomingPending = incomingRequest != null && inboxConversation == null;
  const conversation = inboxConversation;
  const participant: MessageParticipant | null =
    conversation?.participant ?? incomingRequest?.participant ?? null;
  const isOutgoingPending = conversation?.status === 'PENDING';
  const currentUserId = currentUserQuery.data?.id;
  const messages = useMemo(() => {
    if (!currentUserId) return [];
    return flattenMessagePages(messagesQuery.data).map((message) =>
      mapChatMessage(message, currentUserId),
    );
  }, [currentUserId, messagesQuery.data]);

  const lastMessageId = messages[messages.length - 1]?.id ?? null;

  useEffect(() => {
    if (!lastMessageId) return;
    const isNewTail = prevLastIdRef.current !== lastMessageId;
    prevLastIdRef.current = lastMessageId;
    if (!isNewTail || !stickToBottomRef.current) return;
    const timer = requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });
    return () => cancelAnimationFrame(timer);
  }, [lastMessageId]);

  const handleBack = () => {
    if (canGoBack()) {
      guard(() => back());
      return;
    }
    guard(() => replace('/(tabs)/chat' as Href));
  };

  const handleSend = (body: string) => {
    if (!conversationId) return;
    stickToBottomRef.current = true;
    sendText.mutate({ body, localId: createLocalMessageId() });
  };

  const handleRetry = (message: ChatMessage) => {
    if (!conversationId || message.clientStatus !== 'failed') return;
    sendText.mutate({ body: message.body, localId: message.id });
  };

  const loadOlder = () => {
    if (!messagesQuery.hasNextPage || messagesQuery.isFetchingNextPage) {
      return;
    }
    stickToBottomRef.current = false;
    if (Platform.OS === 'android') {
      pendingPrependRef.current = {
        contentHeight: contentHeightRef.current,
        offsetY: scrollOffsetRef.current,
      };
    }
    void messagesQuery.fetchNextPage();
  };

  const handleAccept = () => {
    if (!conversationId) return;
    setActionError(null);
    accept.mutate(conversationId, {
      onSuccess: () => {
        setActionError(null);
      },
      onError: () => {
        setActionError('Couldn’t accept. Try again.');
      },
    });
  };

  const handleDecline = () => {
    if (!conversationId) return;
    setActionError(null);
    decline.mutate(conversationId, {
      onSuccess: () => {
        guard(() => replace('/(tabs)/chat/requests' as Href));
      },
      onError: () => {
        setActionError('Couldn’t decline. Try again.');
      },
    });
  };

  if (!conversationId) {
    return (
      <View className="flex-1 items-center justify-center gap-3 bg-background px-8">
        <Text variant="title-md" className="text-on-surface">
          Conversation not found
        </Text>
        <Pressable onPress={handleBack} accessibilityRole="button">
          <Text variant="body-md" className="text-primary-tonal">
            Go back to Chat
          </Text>
        </Pressable>
      </View>
    );
  }

  const inboxSettled =
    !conversationsQuery.isPending || conversationsQuery.isFetched;
  const requestsSettled =
    !requestsQuery.isPending || requestsQuery.isFetched;
  const listsSettled = inboxSettled && requestsSettled;
  const listsFetching =
    conversationsQuery.isFetching || requestsQuery.isFetching;

  if (listsSettled && !conversation && !incomingRequest && !listsFetching) {
    return (
      <View className="flex-1 items-center justify-center gap-3 bg-background px-8">
        <Text variant="title-md" className="text-on-surface">
          Conversation not found
        </Text>
        <Pressable onPress={handleBack} accessibilityRole="button">
          <Text variant="body-md" className="text-primary-tonal">
            Go back to Chat
          </Text>
        </Pressable>
      </View>
    );
  }

  const listLoading =
    !participant ||
    messagesQuery.isPending ||
    (messagesQuery.isFetching && messages.length === 0) ||
    currentUserQuery.isPending;
  const showComposer = conversation != null && conversation.status === 'ACCEPTED';
  const actionsBusy = accept.isPending || decline.isPending;

  const androidImeInset =
    Platform.OS === 'android' && keyboardHeight > 0 ? keyboardHeight : 0;
  const composerBottomPad =
    androidImeInset > 0 ? 8 : Math.max(insets.bottom, 10);

  const body = (
    <View style={styles.screen}>
      <ConversationHeader participant={participant} onBack={handleBack} />

      {messagesQuery.isError && messages.length === 0 ? (
        <View className="flex-1 items-center justify-center gap-2 px-8">
          <Text variant="title-md" className="text-on-surface">
            Couldn’t load messages
          </Text>
          <Text
            variant="body-md"
            className="text-primary-tonal"
            onPress={() => void messagesQuery.refetch()}>
            Tap to retry
          </Text>
        </View>
      ) : listLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={ACCENT} />
        </View>
      ) : (
        <FlatList
          ref={listRef}
          data={messages}
          style={styles.list}
          keyExtractor={(item) => item.id}
          maintainVisibleContentPosition={
            Platform.OS === 'ios'
              ? { minIndexForVisible: 0 }
              : undefined
          }
          scrollEventThrottle={16}
          onScroll={(event) => {
            scrollOffsetRef.current = event.nativeEvent.contentOffset.y;
            if (event.nativeEvent.contentOffset.y < 80) {
              loadOlder();
            }
          }}
          ListHeaderComponent={
            <>
              {messagesQuery.isFetchingNextPage ? (
                <View className="items-center py-3">
                  <ActivityIndicator color={ACCENT} />
                </View>
              ) : null}
              {isOutgoingPending && participant ? (
                <View className="items-center px-8 py-4">
                  <Text
                    variant="body-md"
                    className="text-center text-on-surface-variant">
                    Waiting for {participant.name} to accept before you can
                    chat.
                  </Text>
                </View>
              ) : null}
              {isIncomingPending && incomingRequest ? (
                <View className="gap-3 px-4 py-4">
                  <Text
                    variant="body-md"
                    className="text-center text-on-surface-variant">
                    {incomingRequest.participant.name} wants to message you.
                  </Text>
                  <View className="flex-row gap-2">
                    <Pressable
                      onPress={handleAccept}
                      disabled={actionsBusy}
                      accessibilityRole="button"
                      accessibilityLabel="Accept request"
                      className="h-10 flex-1 flex-row items-center justify-center rounded-full"
                      style={{
                        backgroundColor: ACCENT,
                        opacity: actionsBusy ? 0.55 : 1,
                      }}>
                      <Text
                        variant="label-md"
                        style={{ color: ACCENT_INK, fontWeight: '600' }}>
                        Accept
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={handleDecline}
                      disabled={actionsBusy}
                      accessibilityRole="button"
                      accessibilityLabel="Decline request"
                      className="h-10 flex-1 flex-row items-center justify-center rounded-full bg-surface-container-high"
                      style={{ opacity: actionsBusy ? 0.55 : 1 }}>
                      <Text
                        variant="label-md"
                        className="font-semibold text-on-surface-variant">
                        Decline
                      </Text>
                    </Pressable>
                  </View>
                  {actionError ? (
                    <Text
                      variant="caption"
                      className="text-center"
                      style={{ color: '#F2B8B5' }}>
                      {actionError}
                    </Text>
                  ) : null}
                </View>
              ) : null}
            </>
          }
          renderItem={({ item, index }) => {
            const prev = messages[index - 1];
            const showAvatar = !prev || prev.sender !== item.sender;
            const showDayLabel =
              !prev || !isSameMessageDay(prev.sentAt, item.sentAt);
            const dayLabel = showDayLabel
              ? formatMessageDayLabel(item.sentAt)
              : null;

            return (
              <View>
                {dayLabel ? (
                  <View className="items-center px-4 pb-2 pt-3">
                    <View className="rounded-full bg-surface-container px-3 py-1">
                      <Text
                        variant="caption"
                        className="font-semibold text-on-surface-variant">
                        {dayLabel}
                      </Text>
                    </View>
                  </View>
                ) : null}
                <MessageBubble
                  message={item}
                  participant={participant}
                  showAvatar={showAvatar}
                  onRetry={handleRetry}
                />
              </View>
            );
          }}
          ListEmptyComponent={
            <View className="items-center px-8 pt-10">
              <Text
                variant="body-md"
                className="text-center text-on-surface-variant">
                {isOutgoingPending
                  ? 'Your request was sent.'
                  : isIncomingPending
                    ? incomingRequest?.message || 'Message request'
                    : 'No messages yet. Say hello.'}
              </Text>
            </View>
          }
          contentContainerStyle={{
            paddingBottom: showComposer
              ? 88 + androidImeInset
              : Math.max(insets.bottom, 24) + 24,
            flexGrow: 1,
          }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}
          onScrollBeginDrag={() => {
            stickToBottomRef.current = false;
          }}
          onContentSizeChange={(_w, h) => {
            const pending = pendingPrependRef.current;
            if (Platform.OS === 'android' && pending && h > pending.contentHeight) {
              const delta = h - pending.contentHeight;
              listRef.current?.scrollToOffset({
                offset: pending.offsetY + delta,
                animated: false,
              });
              pendingPrependRef.current = null;
            }
            contentHeightRef.current = h;
            if (!stickToBottomRef.current) return;
            listRef.current?.scrollToEnd({ animated: false });
          }}
        />
      )}

      {showComposer ? (
        <View
          pointerEvents="box-none"
          style={[styles.composerAnchor, { bottom: androidImeInset }]}>
          <ConversationComposer
            bottomPadding={composerBottomPad}
            onSend={handleSend}
          />
        </View>
      ) : null}
    </View>
  );

  if (Platform.OS === 'ios') {
    return (
      <KeyboardAvoidingView
        className="flex-1 bg-background"
        behavior="padding"
        keyboardVerticalOffset={0}>
        {body}
      </KeyboardAvoidingView>
    );
  }

  return <View className="flex-1 bg-background">{body}</View>;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  composerAnchor: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
});
