import { File } from 'expo-file-system';
import { documentDirectory } from 'expo-file-system/legacy';

import { persistFile } from '@/features/audio/data/file-persist';
import { peakBarCountForDuration } from '@/features/audio/domain/timeline';
import { prepareBeatFile } from '@/features/audio/services/beat-import.service';
import { extractPeaksFromWav } from '@/features/audio/services/peak-extract.service';
import { toFileUri } from '@/features/audio/utils/ffmpeg-path';
import { getCatalogBeat } from '@/features/beats';

export type PreparedCatalogBeat = {
  uri: string;
  durationSeconds: number;
  peaks: number[];
  displayName: string;
  beatId: string;
};

function createCatalogDownloadUri(beatId: string, extension: string): string {
  if (!documentDirectory) {
    throw new Error('Document directory is not available.');
  }
  const uri = toFileUri(
    `${documentDirectory}temp/catalog-beat-${beatId}-${Date.now()}.${extension}`,
  );
  const parent = new File(uri).parentDirectory;
  if (!parent.exists) {
    parent.create({ intermediates: true, idempotent: true });
  }
  return uri;
}

function extensionFromUrl(url: string): string {
  const path = url.split('?')[0] ?? url;
  const match = path.match(/\.([a-z0-9]+)$/i);
  return match?.[1]?.toLowerCase() ?? 'm4a';
}

/** Download catalog audio, normalize to mono 48k WAV, extract peaks. */
export async function prepareCatalogBeat(
  beatId: string,
): Promise<PreparedCatalogBeat> {
  const detail = await getCatalogBeat(beatId);
  const extension = extensionFromUrl(detail.audioUrl);
  const downloadUri = createCatalogDownloadUri(beatId, extension);
  await persistFile(detail.audioUrl, downloadUri);

  const prepared = await prepareBeatFile(downloadUri);
  const peaks = await extractPeaksFromWav(
    prepared.uri,
    peakBarCountForDuration(prepared.durationSeconds),
  );

  try {
    const downloaded = new File(downloadUri);
    if (downloaded.exists) {
      downloaded.delete();
    }
  } catch {
    // Temp download cleanup is best-effort.
  }

  return {
    uri: prepared.uri,
    durationSeconds: prepared.durationSeconds,
    peaks,
    displayName: detail.title,
    beatId: detail.id,
  };
}
