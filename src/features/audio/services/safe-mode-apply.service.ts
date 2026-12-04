import { polishRecordingWithSuperpowered } from '@/features/audio/services/superpowered-polish.service';
import { deleteFileIfExists } from '@/features/audio/services/ffmpeg.service';
import type { AudioProject } from '@/features/audio/types/project';
import { getProcessedRecordingUri } from '@/features/audio/utils/recording-paths';
import { toFileUri } from '@/features/audio/utils/ffmpeg-path';

export type SafeModeApplyResult = {
  project: AudioProject;
  updatedLayerIds: string[];
};

/**
 * Superpowered mixed-clean only on unmuted stems. No SpectralGate / DeepFilter.
 * On failure, deletes any outputs written in this run and leaves the project unchanged.
 */
export async function applySafeModeToProject(
  project: AudioProject,
): Promise<SafeModeApplyResult> {
  const targets = project.layers.filter(
    (layer) => !layer.muted && Boolean(layer.stemUri),
  );

  if (targets.length === 0) {
    throw new Error('Add or unmute at least one audio layer first.');
  }

  const writtenUris: string[] = [];
  const stemByLayerId = new Map<string, string>();

  try {
    for (const layer of targets) {
      const inputUri = layer.stemUri as string;
      const outputUri = toFileUri(
        getProcessedRecordingUri(`safe-mode-${Date.now()}`, layer.id),
      );

      await polishRecordingWithSuperpowered({
        inputUri,
        outputUri,
        preset: 'mixed-clean',
        mode: 'mixed',
      });

      writtenUris.push(outputUri);
      stemByLayerId.set(layer.id, outputUri);
    }

    const nextProject: AudioProject = {
      ...project,
      layers: project.layers.map((layer) => {
        const nextStem = stemByLayerId.get(layer.id);
        if (!nextStem) {
          return layer;
        }

        return { ...layer, stemUri: nextStem };
      }),
    };

    return {
      project: nextProject,
      updatedLayerIds: [...stemByLayerId.keys()],
    };
  } catch (error) {
    await Promise.all(
      writtenUris.map((uri) => deleteFileIfExists(uri).catch(() => undefined)),
    );
    throw error;
  }
}
