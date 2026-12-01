import { ChevronDown, ChevronUp, Trophy } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import type { ContestWin } from '@/features/users';
import { Text } from '@/shared/components/ui/text';

const MEDAL_COLOR: Record<1 | 2 | 3, string> = {
  1: '#F59E0B',
  2: '#C0C0C0',
  3: '#CD7F32',
};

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

export function ProfileContestWins({ wins }: { wins: ContestWin[] }) {
  const [expanded, setExpanded] = useState(false);
  if (wins.length === 0) return null;

  return (
    <View className="overflow-hidden rounded-2xl border border-white/5 bg-surface-container">
      <Pressable
        onPress={() => setExpanded((v) => !v)}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        className="flex-row items-center justify-between px-4 py-3.5">
        <View className="flex-row items-center gap-2">
          <Trophy size={18} color="#F59E0B" strokeWidth={2} />
          <Text variant="title-md" className="text-on-surface">
            {wins.length} contest{wins.length === 1 ? '' : 's'} won
          </Text>
        </View>
        {expanded ? (
          <ChevronUp size={18} color="#CBC3D7" strokeWidth={2} />
        ) : (
          <ChevronDown size={18} color="#CBC3D7" strokeWidth={2} />
        )}
      </Pressable>

      {expanded ? (
        <View className="border-t border-white/5">
          {wins.map((win) => (
            <View
              key={`${win.contestId}-${win.place}`}
              className="flex-row items-center gap-3 border-b border-white/5 px-4 py-3 last:border-b-0">
              <View
                className="h-9 w-9 items-center justify-center rounded-full"
                style={{ backgroundColor: `${MEDAL_COLOR[win.place]}22` }}>
                <Trophy
                  size={16}
                  color={MEDAL_COLOR[win.place]}
                  strokeWidth={2}
                />
              </View>
              <View className="min-w-0 flex-1">
                <Text
                  variant="body-md"
                  className="text-on-surface"
                  numberOfLines={1}>
                  {win.title}
                </Text>
                <Text variant="label-sm" className="text-on-surface-variant">
                  {ordinal(win.place)} place
                </Text>
              </View>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}