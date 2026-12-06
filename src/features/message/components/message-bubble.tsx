import { CircleX } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/shared/components/ui/text';

import type { ChatMessage, MessageParticipant } from '../types';
import { formatMessageClock } from '../utils/format-message-time';
import { ParticipantAvatar } from './participant-avatar';

const AVATAR = 28;
const AVATAR_GAP = 8;
const FAIL = '#F2B8B5';

type MessageBubbleProps = {
  message: ChatMessage;
  participant: MessageParticipant | null;
  showAvatar: boolean;
  onRetry?: (message: ChatMessage) => void;
};

export function MessageBubble({
  message,
  participant,
  showAvatar,
  onRetry,
}: MessageBubbleProps) {
  const isMe = message.sender === 'me';
  const failed = message.clientStatus === 'failed';
  const sending = message.clientStatus === 'sending';
  const timeLabel = formatMessageClock(message.sentAt);
  const statusLabel = failed ? 'Not sent' : timeLabel;

  const bubble = (
    <View
      style={[
        styles.bubble,
        isMe ? styles.sentBubble : styles.receivedBubble,
        sending ? styles.sendingBubble : null,
      ]}>
      <Text variant="body-lg" className="text-on-surface">
        {message.body}
      </Text>
    </View>
  );

  const meta = failed ? (
    <Pressable
      onPress={() => onRetry?.(message)}
      accessibilityRole="button"
      accessibilityLabel="Not sent. Tap to retry."
      hitSlop={8}
      style={[styles.meta, styles.metaMe, styles.failMeta]}>
      <CircleX size={12} color={FAIL} strokeWidth={2.2} />
      <Text variant="caption" style={styles.failText}>
        Not sent
      </Text>
    </Pressable>
  ) : (
    <View style={[styles.meta, isMe ? styles.metaMe : styles.metaThem]}>
      <Text variant="caption" className="text-on-surface-variant">
        {statusLabel}
      </Text>
    </View>
  );

  if (isMe) {
    return (
      <View
        style={[styles.wrap, styles.wrapMe]}
        accessibilityRole="text"
        accessibilityLabel={`You: ${message.body}, ${statusLabel}`}>
        {bubble}
        {meta}
      </View>
    );
  }

  return (
    <View
      style={[styles.wrap, styles.wrapThem]}
      accessibilityRole="text"
      accessibilityLabel={`${participant?.name ?? 'Them'}: ${message.body}, ${statusLabel}`}>
      <View style={styles.bubbleRow}>
        <View style={styles.avatarSlot}>
          {showAvatar && participant ? (
            <ParticipantAvatar
              id={participant.id}
              name={participant.name}
              avatarUrl={participant.avatarUrl}
              size={AVATAR}
              recyclingKey={`${participant.id}-bubble`}
              border={false}
            />
          ) : null}
        </View>
        <View style={styles.bubbleOnly}>{bubble}</View>
      </View>

      <View style={styles.metaIndent}>{meta}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 12,
    paddingHorizontal: 16,
    gap: 4,
  },
  wrapThem: {
    alignItems: 'flex-start',
  },
  wrapMe: {
    alignItems: 'flex-end',
  },
  bubbleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: AVATAR_GAP,
    maxWidth: '100%',
  },
  avatarSlot: {
    width: AVATAR,
    height: AVATAR,
    flexShrink: 0,
  },
  bubbleOnly: {
    flexShrink: 1,
    maxWidth: '78%',
  },
  metaIndent: {
    marginLeft: AVATAR + AVATAR_GAP,
  },
  bubble: {
    borderRadius: 16,
    borderCurve: 'continuous',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  receivedBubble: {
    backgroundColor: '#2A2A32',
  },
  sentBubble: {
    experimental_backgroundImage:
      'linear-gradient(115deg, #A078FF 0%, #7B5CFF 55%, #6338FF 100%)',
    maxWidth: '78%',
  },
  sendingBubble: {
    opacity: 0.72,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 2,
  },
  metaThem: {
    justifyContent: 'flex-start',
  },
  metaMe: {
    justifyContent: 'flex-end',
  },
  failMeta: {
    gap: 4,
  },
  failText: {
    color: FAIL,
  },
});
