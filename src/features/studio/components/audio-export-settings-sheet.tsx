import Slider from '@react-native-community/slider';
import { Pressable, View } from 'react-native';

import {
  TIME_SHIFT_MAX_MS,
  TIME_SHIFT_MIN_MS,
  TIME_SHIFT_PRESET_BLUETOOTH_MS,
  TIME_SHIFT_PRESET_WIRED_MS,
  formatTimeShiftMs,
} from '@/features/audio/domain/time-shift';
import {
  useExportFormatStore,
  type ExportAudioFormat,
} from '@/features/audio/store/export-format.store';
import { useTimeShiftStore } from '@/features/audio/store/time-shift.store';
import { Radio, RadioGroup } from '@/shared/components/ui/radio';
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/shared/components/ui/sheet';
import { Text } from '@/shared/components/ui/text';

type AudioExportSettingsSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  bottomOffset?: number;
};

const PRESETS: { id: string; label: string; ms: number }[] = [
  { id: 'wired', label: 'Wired', ms: TIME_SHIFT_PRESET_WIRED_MS },
  { id: 'bluetooth', label: 'Bluetooth', ms: TIME_SHIFT_PRESET_BLUETOOTH_MS },
];

export function AudioExportSettingsSheet({
  open,
  onOpenChange,
  bottomOffset = 0,
}: AudioExportSettingsSheetProps) {
  const exportFormat = useExportFormatStore((s) => s.exportFormat);
  const setExportFormat = useExportFormatStore((s) => s.setExportFormat);
  const timeShiftMs = useTimeShiftStore((s) => s.timeShiftMs);
  const setTimeShiftMs = useTimeShiftStore((s) => s.setTimeShiftMs);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent bottomOffset={bottomOffset} className="bg-[#17171D]">
        <SheetClose />
        <SheetHeader>
          <SheetTitle>Audio settings</SheetTitle>
          <SheetDescription>
            Share format and time shift for this session. Time shift applies to
            the selected layer only.
          </SheetDescription>
        </SheetHeader>

        <SheetBody>
          <View className="gap-6">
            <View className="gap-2">
              <Text variant="label-md" className="text-on-surface-variant">
                Share format
              </Text>
              <RadioGroup
                value={exportFormat}
                onValueChange={(value) =>
                  setExportFormat(value as ExportAudioFormat)
                }>
                <Radio
                  value="m4a"
                  label="M4A"
                  description="Smaller file, good for WhatsApp and social share"
                />
                <Radio
                  value="wav"
                  label="WAV"
                  description="Lossless studio quality for desktop DAWs"
                />
              </RadioGroup>
            </View>

            <View className="gap-3">
              <View className="flex-row items-center justify-between">
                <Text variant="label-md" className="text-on-surface-variant">
                  Time shift
                </Text>
                <Text
                  variant="label-md"
                  className="font-mono tabular-nums text-on-surface">
                  {formatTimeShiftMs(timeShiftMs)}
                </Text>
              </View>

              <Text variant="caption" className="text-on-surface-variant">
                Pull the selected layer earlier or later to fix Bluetooth or
                device latency. Mix, Share, and Download use the same shift.
              </Text>

              <View className="flex-row gap-2">
                {PRESETS.map((preset) => {
                  const selected = timeShiftMs === preset.ms;
                  return (
                    <Pressable
                      key={preset.id}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      onPress={() => setTimeShiftMs(preset.ms)}
                      className="h-9 flex-1 items-center justify-center rounded-full px-3"
                      style={{
                        backgroundColor: selected
                          ? '#D0BCFF'
                          : 'rgba(255,255,255,0.06)',
                        borderCurve: 'continuous',
                      }}>
                      <Text
                        variant="label-md"
                        style={{
                          color: selected ? '#3C0091' : '#E4E1EA',
                          fontWeight: selected ? '600' : '500',
                        }}>
                        {preset.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Slider
                minimumValue={TIME_SHIFT_MIN_MS}
                maximumValue={TIME_SHIFT_MAX_MS}
                step={1}
                value={timeShiftMs}
                onValueChange={setTimeShiftMs}
                minimumTrackTintColor="#D0BCFF"
                maximumTrackTintColor="rgba(255,255,255,0.15)"
                thumbTintColor="#D0BCFF"
              />
            </View>
          </View>
        </SheetBody>
      </SheetContent>
    </Sheet>
  );
}
