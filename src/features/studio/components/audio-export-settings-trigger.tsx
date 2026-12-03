import { FileAudio } from 'lucide-react-native';
import { Pressable } from 'react-native';

type AudioExportSettingsTriggerProps = {
  onPress: () => void;
  active?: boolean;
  disabled?: boolean;
};

export function AudioExportSettingsTrigger({
  onPress,
  active = false,
  disabled = false,
}: AudioExportSettingsTriggerProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Share format"
      accessibilityState={{ disabled, selected: active }}
      disabled={disabled}
      hitSlop={8}
      onPress={onPress}
      className="h-10 w-10 items-center justify-center rounded-full active:bg-surface-bright"
      style={{ opacity: disabled ? 0.4 : 1 }}>
      <FileAudio
        size={20}
        color={active ? '#D0BCFF' : '#CBC3D7'}
        strokeWidth={active ? 2.2 : 1.8}
      />
    </Pressable>
  );
}
