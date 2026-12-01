export type NotificationActionKind =
  | 'like'
  | 'follow'
  | 'comment'
  | 'collab'
  | 'message'
  | 'remix'
  | 'contest-results'
  | 'contest-win';

export type NotificationTrailing =
  | { type: 'thumbnail'; url: string }
  | { type: 'icon'; icon: 'message' | 'comment' | 'waveform' | 'trophy' };

export type AppNotification = {
  id: string;
  actorName: string;
  actorAvatarUrl: string;
  actionKind: NotificationActionKind;
  /** e.g. "liked your cover" — text after the actor name */
  actionText: string;
  /** Purple emphasis, e.g. track title */
  highlightText?: string;
  timeLabel: string;
  metaLabel: string;
  unread: boolean;
  trailing?: NotificationTrailing;
  actorId?: string;
  trackId?: string;
  contestId?: string;
  place?: number;
  coins?: number;
};