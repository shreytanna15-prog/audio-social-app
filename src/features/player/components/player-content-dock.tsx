import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Text } from '@/shared/components/ui/text';
import { cn } from '@/shared/lib/utils';

import { PlayerAtmosphereCard } from './player-atmosphere-card';
import { PlayerComments } from './player-comments';
import { PlayerLyrics } from './player-lyrics';

type DockTab = 'lyrics' | 'comments';

type PlayerContentDockProps = {
  trackId: string;
  commentCount?: number;
  hasLyrics?: boolean;
  coverUrl?: string | null;
  onComposerFocus?: () => void;
};

export function PlayerContentDock({
  trackId,
  commentCount = 0,
  hasLyrics = false,
  coverUrl,
  onComposerFocus,
}: PlayerContentDockProps) {
  const [tab, setTab] = useState<DockTab>('comments');

  return (
    <PlayerAtmosphereCard coverUrl={coverUrl}>
      <View className="flex-row rounded-full bg-black/25 p-1">
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: tab === 'lyrics' }}
          onPress={() => setTab('lyrics')}
          className={cn(
            'min-h-9 flex-1 items-center justify-center rounded-full px-3 py-2',
            tab === 'lyrics' ? 'bg-white/15' : null,
          )}
        >
          <Text
            className={cn(
              'text-sm font-semibold',
              tab === 'lyrics' ? 'text-on-surface' : 'text-on-surface-variant',
            )}
          >
            Lyrics
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: tab === 'comments' }}
          onPress={() => setTab('comments')}
          className={cn(
            'min-h-9 flex-1 items-center justify-center rounded-full px-3 py-2',
            tab === 'comments' ? 'bg-white/15' : null,
          )}
        >
          <Text
            className={cn(
              'text-sm font-semibold',
              tab === 'comments' ? 'text-on-surface' : 'text-on-surface-variant',
            )}
          >
            Comments ({commentCount})
          </Text>
        </Pressable>
      </View>

      {tab === 'lyrics' ? (
        hasLyrics ? (
          <PlayerLyrics trackId={trackId} />
        ) : (
          <View className="py-6">
            <Text className="text-sm text-on-surface-variant">
              No lyrics yet.
            </Text>
          </View>
        )
      ) : (
        <PlayerComments
          trackId={trackId}
          commentCount={commentCount}
          coverUrl={coverUrl}
          onComposerFocus={onComposerFocus}
          variant="sheet"
        />
      )}
    </PlayerAtmosphereCard>
  );
}
