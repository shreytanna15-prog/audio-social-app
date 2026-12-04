import { useCallback, useState } from 'react';

import { getErrorMessage } from '@/core/api/errors';
import {
  canApplySafeMode,
  fingerprintSafeModeContent,
  safeModeDisableReason,
  type SafeModeDisableReason,
} from '@/features/audio/domain/safe-mode';
import { applySafeModeToProject } from '@/features/audio/services/safe-mode-apply.service';
import { useSafeModeStore } from '@/features/audio/store/safe-mode.store';
import type { AudioProject } from '@/features/audio/types/project';

type UseSafeModeApplyOptions = {
  project: AudioProject;
  isBlocked: boolean;
  onCommitProject: (project: AudioProject) => void;
  showError: (title: string, message: string) => void;
};

export function useSafeModeApply({
  project,
  isBlocked,
  onCommitProject,
  showError,
}: UseSafeModeApplyOptions) {
  const appliedFingerprint = useSafeModeStore((s) => s.appliedFingerprint);
  const setAppliedFingerprint = useSafeModeStore((s) => s.setAppliedFingerprint);
  const [isApplying, setIsApplying] = useState(false);

  const disableReason: SafeModeDisableReason = isApplying
    ? null
    : safeModeDisableReason(project, appliedFingerprint);

  const canApply =
    !isBlocked &&
    !isApplying &&
    canApplySafeMode(project, appliedFingerprint);

  const requestApply = useCallback(async () => {
    if (!canApplySafeMode(project, appliedFingerprint) || isBlocked || isApplying) {
      return;
    }

    setIsApplying(true);
    try {
      const result = await applySafeModeToProject(project);
      onCommitProject(result.project);
      setAppliedFingerprint(fingerprintSafeModeContent(result.project));
    } catch (error) {
      showError(
        'Safe Mode failed',
        getErrorMessage(error) || 'Could not apply Safe Mode to this audio.',
      );
    } finally {
      setIsApplying(false);
    }
  }, [
    appliedFingerprint,
    isApplying,
    isBlocked,
    onCommitProject,
    project,
    setAppliedFingerprint,
    showError,
  ]);

  return {
    canApply,
    isApplying,
    disableReason,
    requestApply,
  };
}
