import { Image } from 'expo-image';
import { Music2, Pause, Play } from 'lucide-react-native';
import { ActivityIndicator, Pressable, View } from 'react-native';

import type { BeatCatalogItem } from '@/features/beats';
import {
  TRACK_GENRE_LABELS,
  type TrackGenreId,
} from '@/features/tracks/constants/track-genres';
import { Button } from '@/shared/components/ui/button';
import { Text } from '@/shared/components/ui/text';

type Props = {
  item: BeatCatalogItem;
  previewing: boolean;
  loading?: boolean;
  onTogglePreview: () => void;
  onUse: () => void;
  disabled?: boolean;
};

function formatGenreSubtitle(item: BeatCatalogItem) {
  const genres = item.genres
    .map((id) => TRACK_GENRE_LABELS[id as TrackGenreId] ?? id)
    .filter(Boolean);
  const duration = item.durationSec ? `${item.durationSec}s` : null;
  return [...genres, duration].filter(Boolean).join(' · ');
}

export function BeatCatalogRow({
  item,
  previewing,
  loading = false,
  onTogglePreview,
  onUse,
  disabled = false,
}: Props) {
  const subtitle = formatGenreSubtitle(item) || 'Catalog audio';

  return (
    <View className="flex-row items-center gap-3 py-2.5">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          loading
            ? `Loading ${item.title}`
            : previewing
              ? `Pause ${item.title}`
              : `Preview ${item.title}`
        }
        disabled={disabled}
        onPress={onTogglePreview}
        className="relative h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-surface-container-high">
        {item.coverUrl ? (
          <Image
            source={{ uri: item.coverUrl }}
            style={{ width: '100%', height: '100%' }}
            contentFit="cover"
            recyclingKey={item.id}
          />
        ) : (
          <Music2 size={22} color="#D0BCFF" />
        )}
        <View className="absolute inset-0 items-center justify-center bg-black/35">
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : previewing ? (
            <Pause size={18} color="#FFFFFF" fill="#FFFFFF" />
          ) : (
            <Play size={18} color="#FFFFFF" fill="#FFFFFF" />
          )}
        </View>
      </Pressable>

      <View className="min-w-0 flex-1 gap-0.5">
        <Text variant="title-md" className="text-on-surface" numberOfLines={1}>
          {item.title}
        </Text>
        <Text
          variant="label-md"
          className="text-on-surface-variant"
          numberOfLines={1}>
          {subtitle}
        </Text>
      </View>

      <Button
        onPress={onUse}
        disabled={disabled}
        accessibilityLabel={`Use ${item.title}`}
        variant="text"
        size="sm"
        className="min-w-18 items-center justify-center rounded-full shadow-sm shadow-primary/30"
        style={({ pressed }) => ({
          height: 36,
          paddingHorizontal: 14,
          borderRadius: 18,
          opacity: disabled ? 0.5 : pressed ? 0.9 : 1,
          borderWidth: 1,
          borderColor: 'rgba(160, 120, 255, 0.45)',
        })}>
        <Text
          className="font-sans text-[13px] font-semibold leading-4"
          style={{ color: '#D0BCFF' }}>
          Use
        </Text>
      </Button>
    </View>
  );
}
