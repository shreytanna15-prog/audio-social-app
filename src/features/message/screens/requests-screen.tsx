import { type Href, useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { Text } from '@/shared/components/ui/text';
import { useNavigationGuard } from '@/shared/lib/use-navigation-guard';

import {
  useAcceptConversation,
  useConversations,
  useDeclineConversation,
  useMessageRequests,
} from '../api/hooks';
import { mapMessageRequest } from '../api/mappers';
import { RequestCard } from '../components/request-card';
import { RequestCountBadge } from '../components/request-count-badge';
import { RequestInfoBanner } from '../components/request-info-banner';

const ACCENT = '#D0BCFF';

export function RequestsScreen() {
  const insets = useSafeAreaInsets();
  const { back, canGoBack, replace, push } = useRouter();
  const { guard } = useNavigationGuard();
  const requestsQuery = useMessageRequests();
  const conversationsQuery = useConversations();
  const accept = useAcceptConversation();
  const decline = useDeclineConversation();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [cardError, setCardError] = useState<{
    id: string;
    message: string;
  } | null>(null);

  const requests = (requestsQuery.data ?? []).map(mapMessageRequest);

  useFocusEffect(
    useCallback(() => {
      void requestsQuery.refetch();
      void conversationsQuery.refetch();
    }, [requestsQuery.refetch, conversationsQuery.refetch]),
  );

  const handleBack = () => {
    if (canGoBack()) {
      guard(() => back());
      return;
    }
    guard(() => replace('/(tabs)/chat/' as Href));
  };

  const handleAccept = (id: string) => {
    if (busyId) return;
    setBusyId(id);
    setCardError(null);
    accept.mutate(id, {
      onSuccess: (conversation) => {
        setBusyId(null);
        guard(() => push(`/message/${conversation.id}` as Href));
      },
      onError: () => {
        setBusyId(null);
        setCardError({ id, message: 'Couldn’t accept. Try again.' });
      },
    });
  };

  const handleDecline = (id: string) => {
    if (busyId) return;
    setBusyId(id);
    setCardError(null);
    decline.mutate(id, {
      onSuccess: () => {
        setBusyId(null);
      },
      onError: () => {
        setBusyId(null);
        setCardError({ id, message: 'Couldn’t decline. Try again.' });
      },
    });
  };

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader
        title={
          <View className="flex-row items-center justify-center gap-2">
            <Text variant="title-md" className="text-on-surface">
              Requests
            </Text>
            <RequestCountBadge count={requests.length} />
          </View>
        }
        onBack={handleBack}
      />

      {requestsQuery.isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={ACCENT} />
        </View>
      ) : requestsQuery.isError ? (
        <View className="items-center gap-2 px-8 pt-16">
          <Text variant="title-md" className="text-on-surface">
            Couldn’t load requests
          </Text>
          <Text
            variant="body-md"
            className="text-center text-primary-tonal"
            onPress={() => void requestsQuery.refetch()}>
            Tap to retry
          </Text>
        </View>
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => item.id}
          ListHeaderComponent={
            <View className="gap-4 pb-2">
              <RequestInfoBanner />
            </View>
          }
          renderItem={({ item }) => (
            <View className="pb-3">
              <RequestCard
                request={item}
                busy={busyId === item.id}
                disabled={busyId != null && busyId !== item.id}
                errorMessage={
                  cardError?.id === item.id ? cardError.message : null
                }
                onAccept={handleAccept}
                onDecline={handleDecline}
              />
            </View>
          )}
          ListEmptyComponent={
            <View className="items-center gap-2 px-8 pt-16">
              <Text variant="title-md" className="text-on-surface">
                No pending requests
              </Text>
              <Text
                variant="body-md"
                className="text-center text-on-surface-variant">
                New message requests will show up here.
              </Text>
            </View>
          }
          contentContainerStyle={{
            paddingTop: 8,
            paddingBottom: Math.max(insets.bottom, 16) + 16,
            flexGrow: 1,
            gap: 4,
          }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />
      )}
    </View>
  );
}
