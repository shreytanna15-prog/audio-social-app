import { SendHorizontal } from 'lucide-react-native';
import { useState } from 'react';
import {
  ActivityIndicator,
  type NativeSyntheticEvent,
  Pressable,
  type TextInputContentSizeChangeEventData,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { embeddedInputClassName } from '@/shared/components/ui/field-styles';
import { Textarea } from '@/shared/components/ui/textarea';
import { cn } from '@/shared/lib/utils';

const ACCENT = '#D0BCFF';
const LINE_HEIGHT = 20;
const MIN_INPUT_HEIGHT = LINE_HEIGHT;
const MAX_INPUT_HEIGHT = LINE_HEIGHT * 5;

type ConversationComposerProps = {
  onSend: (text: string) => void;
  sending?: boolean;
  /** Override bottom safe-area padding (e.g. while IME is open). */
  bottomPadding?: number;
};

export function ConversationComposer({
  onSend,
  sending = false,
  bottomPadding,
}: ConversationComposerProps) {
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState('');
  const [inputHeight, setInputHeight] = useState(MIN_INPUT_HEIGHT);

  const canSend = draft.trim().length > 0 && !sending;
  const resolvedBottomPad = bottomPadding ?? Math.max(insets.bottom, 10);
  const scrollEnabled = inputHeight >= MAX_INPUT_HEIGHT;

  const resetInput = () => {
    setDraft('');
    setInputHeight(MIN_INPUT_HEIGHT);
  };

  const handleSend = () => {
    if (!canSend) return;
    onSend(draft);
    resetInput();
  };

  const handleChangeText = (text: string) => {
    setDraft(text);
    if (text.length === 0) {
      setInputHeight(MIN_INPUT_HEIGHT);
    }
  };

  const handleContentSizeChange = (
    event: NativeSyntheticEvent<TextInputContentSizeChangeEventData>,
  ) => {
    const next = Math.ceil(event.nativeEvent.contentSize.height);
    setInputHeight(Math.min(Math.max(next, MIN_INPUT_HEIGHT), MAX_INPUT_HEIGHT));
  };

  return (
    <View
      className="border-t border-white/5 bg-background px-3 pt-2.5"
      style={{ paddingBottom: resolvedBottomPad }}>
      <View className="flex-row items-end gap-2.5">
        <View className="min-h-12 min-w-0 flex-1 justify-center rounded-3xl bg-surface-container-high px-4 py-2.5">
          <Textarea
            value={draft}
            onChangeText={handleChangeText}
            onContentSizeChange={handleContentSizeChange}
            placeholder="Message..."
            multiline
            editable={!sending}
            maxLength={4000}
            returnKeyType="default"
            blurOnSubmit={false}
            scrollEnabled={scrollEnabled}
            accessibilityLabel="Message input"
            style={{ height: inputHeight, maxHeight: MAX_INPUT_HEIGHT }}
            className={cn(
              embeddedInputClassName,
              'min-h-0 rounded-none border-0 bg-transparent p-0 py-0 text-[15px] leading-5',
            )}
          />
        </View>

        <Pressable
          onPress={handleSend}
          disabled={!canSend}
          accessibilityRole="button"
          accessibilityLabel="Send message"
          accessibilityState={{ disabled: !canSend }}
          className="h-12 w-12 items-center justify-center rounded-full"
          style={{
            backgroundColor: ACCENT,
            opacity: canSend ? 1 : 0.45,
          }}>
          {sending ? (
            <ActivityIndicator color="#1B1B21" />
          ) : (
            <SendHorizontal size={20} color="#1B1B21" strokeWidth={2.4} />
          )}
        </Pressable>
      </View>
    </View>
  );
}
