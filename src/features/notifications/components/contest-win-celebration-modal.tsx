import { Modal, Pressable, View } from 'react-native';
import { Trophy } from 'lucide-react-native';

import { useContest } from '@/features/contests';
import { Text } from '@/shared/components/ui/text';

const ACCENT = '#D0BCFF';
const coinFormatter = new Intl.NumberFormat('en-US');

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

export type ContestWinCelebration = {
  notificationId: string;
  contestId: string;
  contestTitle: string;
  place: number;
  coins: number;
};

type Props = {
  celebration: ContestWinCelebration | null;
  onDismiss: () => void;
};

export function ContestWinCelebrationModal({ celebration, onDismiss }: Props) {
  const contestQuery = useContest(celebration?.contestId ?? '');
  const prizeNote = contestQuery.data?.prizeNote?.trim() ?? '';
  const title = celebration?.contestTitle ?? contestQuery.data?.title ?? 'Contest';

  return (
    <Modal
      visible={celebration != null}
      transparent
      animationType="fade"
      onRequestClose={onDismiss}>
      <View className="flex-1 items-center justify-center bg-black/60 px-8">
        <View className="w-full max-w-sm items-center gap-4 rounded-3xl bg-surface-container-high px-6 py-8">
          <View
            className="h-20 w-20 items-center justify-center rounded-full"
            style={{ backgroundColor: 'rgba(245,158,11,0.15)' }}>
            <Trophy size={40} color="#F59E0B" strokeWidth={2} />
          </View>

          <View className="items-center gap-1">
            <Text variant="title-lg" className="text-center text-on-surface">
              You placed {ordinal(celebration?.place ?? 1)}!
            </Text>
            <Text
              variant="body-md"
              className="text-center text-on-surface-variant">
              {title}
            </Text>
          </View>

          {celebration && celebration.coins > 0 ? (
            <View className="rounded-full bg-primary-tonal/20 px-5 py-2">
              <Text variant="title-md" style={{ color: ACCENT }}>
                +{coinFormatter.format(celebration.coins)} coins received
              </Text>
            </View>
          ) : null}

          {prizeNote.length > 0 ? (
            <Text
              variant="body-md"
              className="text-center text-on-surface-variant">
              {prizeNote}
            </Text>
          ) : null}

          <Pressable
            onPress={onDismiss}
            accessibilityRole="button"
            className="mt-2 h-12 w-full items-center justify-center rounded-full bg-primary-tonal">
            <Text variant="title-md" className="text-[#3C0091]">
              Got it
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}