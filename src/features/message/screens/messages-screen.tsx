import { type Href, useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { ActivityIndicator, FlatList, Pressable, View } from 'react-native';

import { AppHeader } from '@/shared/components/layout/app-header';
import { Text } from '@/shared/components/ui/text';
import { useNavigationGuard } from '@/shared/lib/use-navigation-guard';
import { cn } from '@/shared/lib/utils';

import { useConversations, useMessageRequests } from '../api/hooks';
import { mapConversationPreview } from '../api/mappers';
import { ConversationRow } from '../components/conversation-row';
import { MessageSearchBar } from '../components/message-search-bar';
import { useMessageStore } from '../store/message.store';

const ACCENT = '#D0BCFF';

export function MessagesScreen() {
  const { push } = useRouter();
  const { guard } = useNavigationGuard();
  const searchQuery = useMessageStore((s) => s.searchQuery);
  const setSearchQuery = useMessageStore((s) => s.setSearchQuery);

  const conversationsQuery = useConversations();
  const requestsQuery = useMessageRequests();

  useFocusEffect(
    useCallback(() => {
      void conversationsQuery.refetch();
      void requestsQuery.refetch();
    }, [conversationsQuery.refetch, requestsQuery.refetch]),
  );

  const conversations = (conversationsQuery.data ?? []).map(
    mapConversationPreview,
  );
  const requestCount = requestsQuery.data?.length ?? 0;
  const hasRequests = requestCount > 0;

  const query = searchQuery.trim().toLowerCase();
  const filtered =
    query.length === 0
      ? conversations
      : conversations.filter((c) => {
          const haystack =
            `${c.participant.name} ${c.participant.handle} ${c.previewText}`.toLowerCase();
          return haystack.includes(query);
        });

  const openConversation = (id: string) => {
    guard(() => push(`/message/${id}` as Href));
  };

  const openRequests = () => {
    guard(() => push('/(tabs)/chat/requests' as Href));
  };

  return (
    <View className="flex-1 bg-background">
      <AppHeader />

      <View className="gap-4 pb-2 pt-3">
        <View className="flex-row items-center justify-between gap-3 px-4">
          <Text variant="headline-lg-mobile" className="text-on-surface">
            Chat
          </Text>
          <Pressable
            onPress={openRequests}
            accessibilityRole="button"
            accessibilityLabel={
              hasRequests
                ? `Requests, ${requestCount} pending`
                : 'Requests'
            }
            hitSlop={8}
            className="py-1 active:opacity-70">
            <Text
              variant="label-md"
              className={cn(
                'font-semibold',
                hasRequests ? 'text-primary' : 'text-on-surface-variant',
              )}>
              {hasRequests ? `Requests (${requestCount})` : 'Requests'}
            </Text>
          </Pressable>
        </View>
        <MessageSearchBar value={searchQuery} onChangeText={setSearchQuery} />
        <View className="mx-4 border-b border-white/8" />
      </View>

      {conversationsQuery.isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={ACCENT} />
        </View>
      ) : conversationsQuery.isError ? (
        <View className="items-center gap-2 px-8 pt-16">
          <Text variant="title-md" className="text-on-surface">
            Couldn’t load conversations
          </Text>
          <Text
            variant="body-md"
            className="text-center text-primary-tonal"
            onPress={() => void conversationsQuery.refetch()}>
            Tap to retry
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <ConversationRow conversation={item} onPress={openConversation} />
          )}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 24, flexGrow: 1 }}
          ListEmptyComponent={<EmptySearch query={searchQuery} />}
        />
      )}
    </View>
  );
}

function EmptySearch({ query }: { query: string }) {
  return (
    <View className="items-center gap-2 px-8 pt-16">
      <Text variant="title-md" className="text-on-surface">
        No conversations found
      </Text>
      <Text variant="body-md" className="text-center text-on-surface-variant">
        {query.trim().length > 0
          ? `Nothing matches “${query.trim()}”.`
          : 'Your inbox is empty for now.'}
      </Text>
    </View>
  );
}
