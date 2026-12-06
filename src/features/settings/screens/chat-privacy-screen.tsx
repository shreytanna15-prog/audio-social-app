import { useEffect, useRef } from 'react';
import { ScrollView, View } from 'react-native';

import { getErrorMessage } from '@/core/api/errors';
import { useMe, usePatchMe } from '@/features/profile';
import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { useFeedbackDialog } from '@/shared/components/ui/feedback-dialog';
import { Radio, RadioGroup } from '@/shared/components/ui/radio';
import { Text } from '@/shared/components/ui/text';

import {
  MESSAGE_REQUEST_PRIVACY_OPTIONS,
  toApiMessageRequestPrivacy,
  toLocalMessageRequestPrivacy,
  useChatPrivacyStore,
  type MessageRequestPrivacy,
} from '../store/chat-privacy.store';

export function ChatPrivacyScreen() {
  const { data: me } = useMe();
  const patchMe = usePatchMe();
  const { showError, dialog } = useFeedbackDialog();
  const whoCanMessage = useChatPrivacyStore((s) => s.whoCanMessage);
  const setWhoCanMessage = useChatPrivacyStore((s) => s.setWhoCanMessage);
  const hydratedFromServer = useRef(false);

  useEffect(() => {
    if (!me?.messageRequestPrivacy || hydratedFromServer.current) return;
    setWhoCanMessage(toLocalMessageRequestPrivacy(me.messageRequestPrivacy));
    hydratedFromServer.current = true;
  }, [me?.messageRequestPrivacy, setWhoCanMessage]);

  const onChange = (value: string) => {
    const next = value as MessageRequestPrivacy;
    const previous = whoCanMessage;
    setWhoCanMessage(next);

    patchMe.mutate(
      { messageRequestPrivacy: toApiMessageRequestPrivacy(next) },
      {
        onError: (error) => {
          setWhoCanMessage(previous);
          showError(
            'Couldn’t save',
            getErrorMessage(error, 'Try again.'),
          );
        },
      },
    );
  };

  return (
    <View className="flex-1 bg-background">
      <ScreenHeader title="Chat privacy" />
      <ScrollView
        className="flex-1"
        contentContainerClassName="gap-6 px-4 pb-10 pt-4"
        showsVerticalScrollIndicator={false}>
        <Text variant="body-md" className="px-1 text-on-surface-variant">
          Applies to new message requests.
        </Text>

        <View className="gap-2">
          <Text
            variant="label-md"
            className="px-1 uppercase tracking-wide text-on-surface-variant">
            Message requests
          </Text>
          <RadioGroup
            value={whoCanMessage}
            onValueChange={onChange}
            className="gap-2">
            {MESSAGE_REQUEST_PRIVACY_OPTIONS.map((option) => (
              <Radio
                key={option.value}
                value={option.value}
                label={option.title}
                description={option.subtitle}
              />
            ))}
          </RadioGroup>
        </View>
      </ScrollView>
      {dialog}
    </View>
  );
}
