import type {
  ChatMessage,
  ConversationPreview,
  MessageParticipant,
  MessageRequest,
} from '../types';
import type {
  ChatMessageDto,
  ChatParticipantDto,
  ConversationSummaryDto,
  MessageRequestDto,
} from './types';

export function mapParticipant(
  participant: ChatParticipantDto,
): MessageParticipant {
  const displayName = participant.name?.trim() || participant.username;
  return {
    id: participant.id,
    name: displayName,
    handle: `@${participant.username}`,
    avatarUrl: participant.avatarUrl,
  };
}

export function mapConversationPreview(
  dto: ConversationSummaryDto,
): ConversationPreview {
  return {
    id: dto.id,
    status: dto.status,
    participant: mapParticipant(dto.participant),
    previewKind: 'text',
    previewText: dto.previewText,
    lastMessageAt: dto.lastMessageAt ?? new Date(0).toISOString(),
  };
}

export function mapMessageRequest(dto: MessageRequestDto): MessageRequest {
  return {
    id: dto.id,
    participant: mapParticipant(dto.participant),
    badgeIcon: 'mic',
    message: dto.message,
    requestedAt: dto.requestedAt,
  };
}

export function mapChatMessage(
  dto: ChatMessageDto & { clientStatus?: ChatMessage['clientStatus'] },
  currentUserId: string,
): ChatMessage {
  return {
    id: dto.id,
    conversationId: dto.conversationId,
    kind: 'text',
    body: dto.body ?? '',
    sender: dto.senderId === currentUserId ? 'me' : 'them',
    sentAt: dto.createdAt,
    ...(dto.clientStatus ? { clientStatus: dto.clientStatus } : {}),
  };
}
