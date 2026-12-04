import { FolderOpen, Music2 } from 'lucide-react-native';
import { useCallback, useState } from 'react';

import { ActionsDialog } from '@/shared/components/ui/actions-dialog';

export type AddAudioSourcePromptOptions = {
  title?: string;
  message?: string;
  onFromDevice: () => void;
  onBrowseBeats: () => void;
};

type PromptState = {
  title: string;
  message: string;
  onFromDevice: () => void;
  onBrowseBeats: () => void;
};

type AddAudioSourceDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  message?: string;
  onFromDevice: () => void;
  onBrowseBeats: () => void;
};

/** Device vs catalog beat chooser — shared ActionsDialog menu sheet. */
export function AddAudioSourceDialog({
  open,
  onOpenChange,
  title = 'Add audio',
  message = 'Import from your device or browse the beats catalog.',
  onFromDevice,
  onBrowseBeats,
}: AddAudioSourceDialogProps) {
  return (
    <ActionsDialog
      open={open}
      onOpenChange={onOpenChange}
      variant="menu"
      title={title}
      message={message}
      actions={[
        {
          key: 'device',
          label: 'From device',
          detail: 'Pick a file from this phone',
          icon: FolderOpen,
          onPress: () => {
            onOpenChange(false);
            onFromDevice();
          },
        },
        {
          key: 'browse',
          label: 'Browse beats',
          detail: 'Use a curated catalog beat',
          icon: Music2,
          onPress: () => {
            onOpenChange(false);
            onBrowseBeats();
          },
        },
      ]}
    />
  );
}

/** Imperative opener for screens that previously used Alert.alert. */
export function useAddAudioSourceDialog() {
  const [state, setState] = useState<PromptState | null>(null);

  const promptAddAudioSource = useCallback(
    ({
      title = 'Add audio',
      message = 'Import from your device or browse the beats catalog.',
      onFromDevice,
      onBrowseBeats,
    }: AddAudioSourcePromptOptions) => {
      setState({ title, message, onFromDevice, onBrowseBeats });
    },
    [],
  );

  const dialog = (
    <AddAudioSourceDialog
      open={state != null}
      onOpenChange={(open) => {
        if (!open) setState(null);
      }}
      title={state?.title}
      message={state?.message}
      onFromDevice={() => state?.onFromDevice()}
      onBrowseBeats={() => state?.onBrowseBeats()}
    />
  );

  return { promptAddAudioSource, dialog };
}
