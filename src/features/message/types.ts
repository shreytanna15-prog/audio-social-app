export type MessagePreviewKind = 'text';

export type MessageParticipant = {
  id: string;
  name: string;
  handle: string;
  avatarUrl: string | null;
};

export type ConversationPreview = {
  id: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED';
  participant: MessageParticipant;
  previewKind: MessagePreviewKind;
  previewText: string;
  /** ISO timestamp of the latest activity */
  lastMessageAt: string;
};

export type MessageRequest = {
  id: string;
  participant: MessageParticipant;
  badgeIcon: 'mic' | 'guitar' | 'camera';
  message: string;
  requestedAt: string;
};

export type ChatTextMessage = {
  id: string;
  conversationId: string;
  kind: 'text';
  body: string;
  sender: 'me' | 'them';
  sentAt: string;
  /** Local-only: absent means confirmed server message */
  clientStatus?: 'sending' | 'failed';
};

export type ChatMessage = ChatTextMessage;
