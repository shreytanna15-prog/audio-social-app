export const TIME_SHIFT_MIN_MS = -1000;
export const TIME_SHIFT_MAX_MS = 100;

export const TIME_SHIFT_PRESET_WIRED_MS = 0;
export const TIME_SHIFT_PRESET_BLUETOOTH_MS = -200;

export function clampTimeShiftMs(ms: number): number {
  if (!Number.isFinite(ms)) {
    return 0;
  }

  return Math.min(TIME_SHIFT_MAX_MS, Math.max(TIME_SHIFT_MIN_MS, Math.round(ms)));
}

export function effectiveLayerOffsetMs(
  layer: { id: string; offsetMs: number },
  selectedLayerId: string | null | undefined,
  timeShiftMs: number,
): number {
  if (!selectedLayerId || layer.id !== selectedLayerId) {
    return Math.round(layer.offsetMs);
  }

  return Math.round(layer.offsetMs) + clampTimeShiftMs(timeShiftMs);
}

export function formatTimeShiftMs(ms: number): string {
  const value = clampTimeShiftMs(ms);
  if (value > 0) {
    return `+${value} ms`;
  }

  return `${value} ms`;
}
