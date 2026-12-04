import { useEffect, useMemo, useRef } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';

import { useTrackLyrics } from '@/features/lyrics';
import type { TrackLyricsLineDto } from '@/features/lyrics';
import { Text } from '@/shared/components/ui/text';

import { usePlayerStore } from '../store/player.store';

type PlayerLyricsProps = {
  trackId: string;
};

function activeLineIndex(
  lines: TrackLyricsLineDto[],
  timeMs: number,
): number {
  let active = -1;
  for (let i = 0; i < lines.length; i += 1) {
    const t = lines[i]?.timeMs;
    if (t == null) continue;
    if (t <= timeMs) {
      active = i;
    } else {
      break;
    }
  }
  return active;
}

export function PlayerLyrics({ trackId }: PlayerLyricsProps) {
  const lyricsQuery = useTrackLyrics(trackId);
  const progress = usePlayerStore((s) => s.progress);
  const durationSec = usePlayerStore((s) => s.track?.durationSec);
  const scrollRef = useRef<ScrollView>(null);
  const lineOffsets = useRef<Record<number, number>>({});

  const lines = lyricsQuery.data?.lines ?? [];
  const timed = useMemo(
    () => lines.some((line) => line.timeMs != null),
    [lines],
  );

  const timeMs = useMemo(() => {
    const durationMs =
      typeof durationSec === 'number' && durationSec > 0
        ? durationSec * 1000
        : 0;
    if (durationMs <= 0) return 0;
    return Math.floor(Math.min(1, Math.max(0, progress)) * durationMs);
  }, [durationSec, progress]);

  const activeIndex = timed ? activeLineIndex(lines, timeMs) : -1;

  useEffect(() => {
    if (activeIndex < 0) return;
    const y = lineOffsets.current[activeIndex];
    if (typeof y !== 'number') return;
    scrollRef.current?.scrollTo({ y: Math.max(0, y - 24), animated: true });
  }, [activeIndex]);

  if (lyricsQuery.isLoading) {
    return (
      <View className="items-center justify-center py-8">
        <ActivityIndicator color="#D0BCFF" />
      </View>
    );
  }

  if (lyricsQuery.isError || lines.length === 0) {
    return (
      <View className="py-6">
        <Text className="text-sm text-on-surface-variant">
          Lyrics unavailable.
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      ref={scrollRef}
      nestedScrollEnabled
      style={{ maxHeight: 280 }}
      contentContainerStyle={{ gap: 10, paddingVertical: 4 }}
    >
      {lines.map((item, index) => {
        const active = index === activeIndex;
        return (
          <View
            key={`${index}-${item.text}`}
            onLayout={(event) => {
              lineOffsets.current[index] = event.nativeEvent.layout.y;
            }}
          >
            <Text
              className={
                active
                  ? 'text-base font-semibold text-primary'
                  : 'text-sm text-on-surface-variant'
              }
            >
              {item.text}
            </Text>
          </View>
        );
      })}
    </ScrollView>
  );
}
