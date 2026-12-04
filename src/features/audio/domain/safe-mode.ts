import { hasMixableContent } from '@/features/audio/domain/project';
import type { AudioProject } from '@/features/audio/types/project';

/** Content-only fingerprint — selection changes must not re-enable Apply. */
export function fingerprintSafeModeContent(project: AudioProject): string {
  return JSON.stringify({
    layers: project.layers.map((layer) => ({
      id: layer.id,
      stemUri: layer.stemUri,
      muted: layer.muted,
      editChain: layer.editChain ?? null,
      captureFx: layer.captureFx ?? null,
      durationSeconds: layer.durationSeconds,
      offsetMs: layer.offsetMs,
    })),
  });
}

export function canApplySafeMode(
  project: AudioProject,
  appliedFingerprint: string | null,
): boolean {
  if (!hasMixableContent(project)) {
    return false;
  }

  return fingerprintSafeModeContent(project) !== appliedFingerprint;
}

export type SafeModeDisableReason = 'no-audio' | 'already-applied' | null;

export function safeModeDisableReason(
  project: AudioProject,
  appliedFingerprint: string | null,
): SafeModeDisableReason {
  if (!hasMixableContent(project)) {
    return 'no-audio';
  }

  if (fingerprintSafeModeContent(project) === appliedFingerprint) {
    return 'already-applied';
  }

  return null;
}
