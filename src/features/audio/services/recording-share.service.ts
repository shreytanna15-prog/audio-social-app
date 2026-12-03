import { documentDirectory } from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Alert } from 'react-native';

import { encodeWavToM4a, deleteFileIfExists } from '@/features/audio/services/ffmpeg.service';
import { useExportFormatStore } from '@/features/audio/store/export-format.store';
import { toFileUri } from '@/features/audio/utils/ffmpeg-path';

type ShareRecordingOptions = {
  uri: string;
  dialogTitle: string;
};

function mimeAndUtiForUri(uri: string): { mimeType: string; UTI: string } {
  const lower = uri.toLowerCase();

  if (lower.endsWith('.m4a') || lower.endsWith('.mp4') || lower.endsWith('.aac')) {
    return { mimeType: 'audio/mp4', UTI: 'public.mpeg-4-audio' };
  }

  if (lower.endsWith('.wav')) {
    return { mimeType: 'audio/wav', UTI: 'com.microsoft.waveform-audio' };
  }

  return { mimeType: 'audio/mpeg', UTI: 'public.mp3' };
}

function isCompressedAudioUri(uri: string): boolean {
  const lower = uri.toLowerCase().split('?')[0] ?? uri.toLowerCase();
  return (
    lower.endsWith('.m4a') || lower.endsWith('.mp4') || lower.endsWith('.aac')
  );
}

async function resolveShareUri(sourceUri: string): Promise<{
  uri: string;
  tempUri: string | null;
}> {
  const { exportFormat } = useExportFormatStore.getState();

  if (exportFormat === 'wav') {
    return { uri: sourceUri, tempUri: null };
  }

  if (isCompressedAudioUri(sourceUri)) {
    return { uri: sourceUri, tempUri: null };
  }

  if (!documentDirectory) {
    throw new Error('Document directory is not available on this platform.');
  }

  const tempUri = toFileUri(
    `${documentDirectory}temp/share-${Date.now()}.m4a`,
  );
  await encodeWavToM4a(sourceUri, tempUri);
  return { uri: tempUri, tempUri };
}

async function presentShareSheet({
  uri,
  dialogTitle,
  unavailableTitle,
  unavailableMessage,
  failureTitle,
  failureMessage,
}: ShareRecordingOptions & {
  unavailableTitle: string;
  unavailableMessage: string;
  failureTitle: string;
  failureMessage: string;
}): Promise<void> {
  let tempUri: string | null = null;

  try {
    const canShare = await Sharing.isAvailableAsync();

    if (!canShare) {
      Alert.alert(unavailableTitle, unavailableMessage);
      return;
    }

    const resolved = await resolveShareUri(uri);
    tempUri = resolved.tempUri;

    const { mimeType, UTI } = mimeAndUtiForUri(resolved.uri);

    await Sharing.shareAsync(resolved.uri, {
      mimeType,
      UTI,
      dialogTitle,
    });
  } catch (error) {
    console.log('Error presenting share sheet:', error);
    Alert.alert(failureTitle, failureMessage);
  } finally {
    if (tempUri) {
      await deleteFileIfExists(tempUri).catch(() => undefined);
    }
  }
}

export async function shareRecording({
  uri,
  dialogTitle,
}: ShareRecordingOptions): Promise<void> {
  await presentShareSheet({
    uri,
    dialogTitle,
    unavailableTitle: 'Sharing unavailable',
    unavailableMessage: 'Sharing is not available on this device.',
    failureTitle: 'Could not share',
    failureMessage: 'Something went wrong while sharing this recording.',
  });
}

/** Opens the system save/share sheet for the audio currently being played. */
export async function downloadRecording({
  uri,
  dialogTitle = 'Download recording',
}: ShareRecordingOptions): Promise<void> {
  await presentShareSheet({
    uri,
    dialogTitle,
    unavailableTitle: 'Download unavailable',
    unavailableMessage: 'Saving files is not available on this device.',
    failureTitle: 'Could not download',
    failureMessage: 'Something went wrong while saving this recording.',
  });
}
