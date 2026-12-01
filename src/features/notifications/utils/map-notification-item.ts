import { formatConversationTime } from '@/features/message/utils/format-message-time';

import type { NotificationItemDto } from '../api/types';
import type { AppNotification, NotificationActionKind } from '../types';

function ordinal(place: number): string {
  const mod100 = place % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${place}th`;
  switch (place % 10) {
    case 1:
      return `${place}st`;
    case 2:
      return `${place}nd`;
    case 3:
      return `${place}rd`;
    default:
      return `${place}th`;
  }
}

function actionCopy(type: NotificationItemDto['type']): {
  actionKind: NotificationActionKind;
  actionText: string;
  metaLabel: string;
} {
  switch (type) {
    case 'FOLLOW':
      return {
        actionKind: 'follow',
        actionText: 'started following you',
        metaLabel: 'Follow',
      };
    case 'LIKE':
      return {
        actionKind: 'like',
        actionText: 'liked your track',
        metaLabel: 'Like',
      };
    case 'COMMENT':
      return {
        actionKind: 'comment',
        actionText: 'commented on',
        metaLabel: 'Comment',
      };
    case 'CONTEST_RESULTS_OUT':
      return {
        actionKind: 'contest-results',
        actionText: 'Results are out for',
        metaLabel: 'Contest results',
      };
    case 'CONTEST_WON':
      return {
        actionKind: 'contest-win',
        actionText: 'You placed in',
        metaLabel: 'Contest win',
      };
  }
}

export function mapNotificationItem(
  dto: NotificationItemDto,
  nowMs: number = Date.now(),
): AppNotification {
  const copy = actionCopy(dto.type);
  const isContest = dto.type === 'CONTEST_RESULTS_OUT' || dto.type === 'CONTEST_WON';
  const highlightText = isContest
    ? (dto.contest?.title ?? undefined)
    : dto.type === 'FOLLOW'
      ? undefined
      : (dto.track?.title ?? undefined);

  const metaLabel =
    dto.type === 'CONTEST_WON' && dto.place
      ? `${ordinal(dto.place)} place`
      : copy.metaLabel;

  return {
    id: dto.id,
    actorName: dto.actor
      ? dto.actor.name?.trim() || dto.actor.username
      : 'VibeOGram',
    actorAvatarUrl: dto.actor?.avatarUrl ?? '',
    actionKind: copy.actionKind,
    actionText: copy.actionText,
    highlightText,
    timeLabel: formatConversationTime(dto.createdAt, nowMs),
    metaLabel,
    unread: dto.readAt == null,
    trailing: isContest
      ? { type: 'icon', icon: 'trophy' }
      : dto.track?.coverUrl != null && dto.track.coverUrl.length > 0
        ? { type: 'thumbnail', url: dto.track.coverUrl }
        : dto.type === 'FOLLOW'
          ? { type: 'icon', icon: 'message' }
          : undefined,
    actorId: dto.actor?.id,
    trackId: dto.track?.id,
    contestId: dto.contest?.id ?? undefined,
    place: dto.place ?? undefined,
    coins: dto.coins ?? undefined,
  };
}