import { Pressable, View } from 'react-native';

import { Text } from '@/shared/components/ui/text';

import type { ConversationPreview } from '../types';
import { formatConversationTime } from '../utils/format-message-time';
import { ParticipantAvatar } from './participant-avatar';

const AVATAR = 56;

type ConversationRowProps = {
  conversation: ConversationPreview;
  onPress: (id: string) => void;
};

export function ConversationRow({ conversation, onPress }: ConversationRowProps) {
  const { id, status, participant, previewText, lastMessageAt } = conversation;
  const isPending = status === 'PENDING';

  return (
    <Pressable
      onPress={() => onPress(id)}
      accessibilityRole="button"
      accessibilityLabel={`${participant.name}${isPending ? ', pending request' : ''}, ${previewText}`}
      className="flex-row items-center gap-3 px-4 py-3.5 active:bg-white/5">
      <View style={{ width: AVATAR, height: AVATAR }}>
        <ParticipantAvatar
          id={participant.id}
          name={participant.name}
          avatarUrl={participant.avatarUrl}
          size={AVATAR}
        />
      </View>

      <View className="min-w-0 flex-1 gap-1">
        <View className="flex-row items-center gap-2">
          <Text
            variant="title-md"
            numberOfLines={1}
            className="min-w-0 flex-1 font-semibold text-on-surface">
            {participant.name}
          </Text>

          <View className="flex-row items-center gap-1.5">
            {isPending ? (
              <Text
                variant="caption"
                className="font-semibold text-primary-container">
                Pending
              </Text>
            ) : (
              <Text variant="caption" className="text-on-surface-variant">
                {formatConversationTime(lastMessageAt)}
              </Text>
            )}
          </View>
        </View>

        <Text
          variant="body-md"
          numberOfLines={1}
          className="text-on-surface-variant">
          {previewText}
        </Text>
      </View>
    </Pressable>
  );
}
