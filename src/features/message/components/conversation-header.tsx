import { View } from 'react-native';

import { ScreenHeader } from '@/shared/components/layout/screen-header';
import { Text } from '@/shared/components/ui/text';

import type { MessageParticipant } from '../types';
import { ParticipantAvatar } from './participant-avatar';

const AVATAR = 36;

type ConversationHeaderProps = {
  participant?: MessageParticipant | null;
  onBack: () => void;
};

export function ConversationHeader({
  participant,
  onBack,
}: ConversationHeaderProps) {
  return (
    <ScreenHeader
      layout="inline"
      onBack={onBack}
      title={
        participant ? (
          <View className="flex-row items-center gap-2.5">
            <View style={{ width: AVATAR, height: AVATAR }}>
              <ParticipantAvatar
                id={participant.id}
                name={participant.name}
                avatarUrl={participant.avatarUrl}
                size={AVATAR}
                recyclingKey={`${participant.id}-header`}
              />
            </View>
            <View className="min-w-0 flex-1 gap-0.5">
              <Text
                variant="title-md"
                numberOfLines={1}
                className="font-semibold text-on-surface">
                {participant.name}
              </Text>
              <Text
                variant="caption"
                numberOfLines={1}
                className="text-on-surface-variant">
                {participant.handle}
              </Text>
            </View>
          </View>
        ) : (
          <Text variant="title-md" className="text-on-surface">
            Chat
          </Text>
        )
      }
    />
  );
}
