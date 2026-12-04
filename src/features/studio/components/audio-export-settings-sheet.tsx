import Slider from '@react-native-community/slider';
import { Pressable, View } from 'react-native';

import type { SafeModeDisableReason } from '@/features/audio/domain/safe-mode';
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
import { Button } from '@/shared/components/ui/button';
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
  safeModeCanApply?: boolean;
  safeModeIsApplying?: boolean;
  safeModeDisableReason?: SafeModeDisableReason;
  onApplySafeMode?: () => void;
};

const FORMAT_OPTIONS: { id: ExportAudioFormat; label: string }[] = [
  { id: 'm4a', label: 'M4A' },
  { id: 'wav', label: 'WAV' },
];

const PRESETS: { id: string; label: string; ms: number }[] = [
  { id: 'wired', label: 'Wired', ms: TIME_SHIFT_PRESET_WIRED_MS },
  { id: 'bluetooth', label: 'Bluetooth', ms: TIME_SHIFT_PRESET_BLUETOOTH_MS },
];

function safeModeStatusLabel(reason: SafeModeDisableReason): string | null {
  if (reason === 'no-audio') {
    return 'Add audio first';
  }
  if (reason === 'already-applied') {
    return 'Already applied';
  }
  return null;
}

export function AudioExportSettingsSheet({
  open,
  onOpenChange,
  bottomOffset = 0,
  safeModeCanApply = false,
  safeModeIsApplying = false,
  safeModeDisableReason = null,
  onApplySafeMode,
}: AudioExportSettingsSheetProps) {
  const exportFormat = useExportFormatStore((s) => s.exportFormat);
  const setExportFormat = useExportFormatStore((s) => s.setExportFormat);
  const timeShiftMs = useTimeShiftStore((s) => s.timeShiftMs);
  const setTimeShiftMs = useTimeShiftStore((s) => s.setTimeShiftMs);
  const statusLabel = safeModeStatusLabel(safeModeDisableReason);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent bottomOffset={bottomOffset} className="bg-[#17171D]">
        <SheetClose />
        <SheetHeader>
          <SheetTitle>Audio settings</SheetTitle>
          <SheetDescription>Session preferences for this studio.</SheetDescription>
        </SheetHeader>

        <SheetBody className="gap-0">
          <View className="gap-8 pb-2">
            <View className="gap-3">
              <Text variant="label-md" className="text-on-surface-variant">
                Share format
              </Text>
              <View
                accessibilityRole="radiogroup"
                className="flex-row p-1"
                style={{
                  borderRadius: 9999,
                  borderCurve: 'continuous',
                  backgroundColor: 'rgba(255,255,255,0.06)',
                }}>
                {FORMAT_OPTIONS.map((option) => {
                  const selected = exportFormat === option.id;
                  return (
                    <Pressable
                      key={option.id}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      accessibilityLabel={option.label}
                      onPress={() => setExportFormat(option.id)}
                      className="h-9 flex-1 items-center justify-center rounded-full px-3"
                      style={{
                        backgroundColor: selected ? '#D0BCFF' : 'transparent',
                        borderCurve: 'continuous',
                      }}>
                      <Text
                        variant="label-md"
                        style={{
                          color: selected ? '#3C0091' : '#E4E1EA',
                          fontWeight: selected ? '600' : '500',
                        }}>
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text variant="caption" className="text-on-surface-variant">
                {exportFormat === 'm4a'
                  ? 'Smaller file for messaging and social'
                  : 'Lossless quality for desktop DAWs'}
              </Text>
            </View>

            <View className="gap-4 border-t border-white/10 pt-8">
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
                Nudge the selected layer for Bluetooth or device latency.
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

              <View className="justify-center py-2" style={{ height: 44 }}>
                <Slider
                  style={{ width: '100%', height: 40 }}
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

            <View className="gap-4 border-t border-white/10 pt-8">
              <Text variant="label-md" className="text-on-surface-variant">
                Safe Mode
              </Text>
              <Button
                variant="soft"
                disabled={
                  !safeModeCanApply || safeModeIsApplying || !onApplySafeMode
                }
                onPress={onApplySafeMode}>
                <Text>{safeModeIsApplying ? 'Applying…' : 'Apply'}</Text>
              </Button>
              {statusLabel && !safeModeCanApply && !safeModeIsApplying ? (
                <Text variant="caption" className="text-on-surface-variant">
                  {statusLabel}
                </Text>
              ) : null}
            </View>
          </View>
        </SheetBody>
      </SheetContent>
    </Sheet>
  );
}
